import {createClient} from '@supabase/supabase-js';

interface VercelReq {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: {name?: string; description?: string};
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

const REQUIRED_BLUEPRINTS = [
  {
    name: 'bucket-akademik',
    description: 'Penyimpanan data mahasiswa, nilai, KRS, dan transkrip nilai.',
    defaultFolders: ['Data_Mahasiswa', 'Data_Nilai', 'Kartu_Rencana_Studi', 'Transkrip_Nilai'],
  },
  {
    name: 'bucket-dosen',
    description: 'Penyimpanan data dosen, RPS, dan materi pengajaran.',
    defaultFolders: ['Data_Dosen', 'RPS', 'Materi_Pengajaran'],
  },
  {
    name: 'bucket-materi',
    description: 'Penyimpanan materi kuliah, modul pembelajaran, dan presentasi.',
    defaultFolders: ['Materi_Kuliah', 'Modul_Pembelajaran', 'Presentasi'],
  },
  {
    name: 'bucket-administrasi',
    description: 'Penyimpanan surat menyurat, dokumen keuangan, dan operasional.',
    defaultFolders: ['Surat_Menyurat', 'Dokumen_Keuangan', 'Dokumen_Operasional'],
  },
  {
    name: 'bucket-arsip',
    description: 'Penyimpanan arsip akademik, arsip mahasiswa, dan arsip dosen.',
    defaultFolders: ['Arsip_Akademik', 'Arsip_Mahasiswa', 'Arsip_Dosen'],
  },
];

function normalizeOrigin(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    return new URL(trimmed).origin;
  } catch {
    return trimmed.replace(/\/rest\/v1\/?.*$/i, '').replace(/\/+$/, '');
  }
}

function getAdminClient() {
  const supabaseUrl = normalizeOrigin(
    process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '',
  );
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!supabaseUrl || !serviceRoleKey || serviceRoleKey.length < 24) {
    return null;
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {autoRefreshToken: false, persistSession: false},
  });
}

export default async function handler(req: VercelReq, res: VercelRes) {
  const supabaseAdmin = getAdminClient();
  if (!supabaseAdmin) {
    res.status(500).json({error: 'Konfigurasi SUPABASE_SERVICE_ROLE_KEY belum aktif.'});
    return;
  }

  if (req.method === 'GET') {
    const {data: storageBuckets, error: storageErr} = await supabaseAdmin.storage.listBuckets();
    if (storageErr) {
      res.status(500).json({error: storageErr.message});
      return;
    }

    const {data: dbBuckets, error: dbErr} = await supabaseAdmin
      .from('storage_buckets')
      .select('*')
      .order('created_at', {ascending: true});

    if (dbErr) {
      res.status(500).json({error: dbErr.message});
      return;
    }

    const dbMap = new Map((dbBuckets || []).map((b) => [b.name, b]));
    for (const sb of storageBuckets || []) {
      if (!dbMap.has(sb.name)) {
        const bp = REQUIRED_BLUEPRINTS.find((item) => item.name === sb.name);
        await supabaseAdmin.from('storage_buckets').upsert(
          {
            name: sb.name,
            description: bp?.description || 'Penyimpanan dokumen cloud',
            is_public: sb.public ?? true,
          },
          {onConflict: 'name'},
        );
      }
    }

    const {data: syncedBuckets} = await supabaseAdmin
      .from('storage_buckets')
      .select('*')
      .order('created_at', {ascending: true});

    const storageSet = new Set((storageBuckets || []).map((b) => b.name));
    const activeBuckets = (syncedBuckets || []).filter((b) => storageSet.has(b.name));
    res.status(200).json({buckets: activeBuckets});
    return;
  }

  if (req.method === 'POST') {
    const rawAuth = req.headers.authorization;
    const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      res.status(401).json({error: 'Akses ditolak. Silakan login sebagai Administrator.'});
      return;
    }

    const {data: userData, error: userErr} = await supabaseAdmin.auth.getUser(token);
    if (userErr || !userData.user) {
      res.status(401).json({error: 'Sesi login tidak valid atau telah kedaluwarsa.'});
      return;
    }

    const rawName = String(req.body?.name || '').trim().toLowerCase();
    const description = String(req.body?.description || '').trim();
    if (!rawName || !/^[a-z0-9-]+$/.test(rawName)) {
      res.status(400).json({
        error: 'Nama bucket hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).',
      });
      return;
    }

    const {data: existingBuckets, error: listErr} = await supabaseAdmin.storage.listBuckets();
    if (listErr) {
      res.status(500).json({error: listErr.message});
      return;
    }

    const alreadyExists = existingBuckets?.some((b) => b.name === rawName);
    if (!alreadyExists) {
      const {error: createErr} = await supabaseAdmin.storage.createBucket(rawName, {
        public: true,
      });
      if (createErr) {
        res.status(500).json({error: `Gagal membuat bucket di Storage: ${createErr.message}`});
        return;
      }
    }

    const matchedBlueprint = REQUIRED_BLUEPRINTS.find((bp) => bp.name === rawName);
    const {error: dbErr} = await supabaseAdmin.from('storage_buckets').upsert(
      {
        name: rawName,
        description: description || matchedBlueprint?.description || 'Penyimpanan dokumen akademik',
        is_public: true,
        created_by: userData.user.id,
      },
      {onConflict: 'name'},
    );

    if (dbErr) {
      res.status(500).json({error: `Gagal menyimpan metadata bucket: ${dbErr.message}`});
      return;
    }

    if (matchedBlueprint) {
      for (const folderName of matchedBlueprint.defaultFolders) {
        await supabaseAdmin.from('storage_folders').upsert(
          {
            bucket_name: rawName,
            folder_path: folderName,
            folder_name: folderName,
            parent_path: null,
            created_by: userData.user.id,
          },
          {onConflict: 'bucket_name,folder_path'},
        );
      }
    }

    await supabaseAdmin.from('activity_logs').insert({
      action: 'CREATE_BUCKET',
      target_name: rawName,
      bucket_name: rawName,
      detail: `Membuat bucket ${rawName}`,
      actor_email: userData.user.email || 'administrator',
    });

    res.status(201).json({ok: true, name: rawName});
    return;
  }

  res.status(405).json({error: 'Method tidak didukung.'});
}
