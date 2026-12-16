import {createClient} from '@supabase/supabase-js';

interface VercelReq {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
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

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    res.status(405).json({error: 'Method tidak didukung.'});
    return;
  }

  const supabaseUrl = normalizeOrigin(
    process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '',
  );
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!supabaseUrl || !serviceRoleKey || serviceRoleKey.length < 24) {
    res.status(500).json({error: 'Supabase Admin belum terkonfigurasi di server.'});
    return;
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {autoRefreshToken: false, persistSession: false},
  });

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

  const {data: existingBuckets, error: listErr} = await supabaseAdmin.storage.listBuckets();
  if (listErr) {
    res.status(500).json({error: `Gagal membaca daftar bucket: ${listErr.message}`});
    return;
  }

  const existingSet = new Set((existingBuckets || []).map((b) => b.name));

  for (const bp of REQUIRED_BLUEPRINTS) {
    if (!existingSet.has(bp.name)) {
      const {error: createErr} = await supabaseAdmin.storage.createBucket(bp.name, {
        public: true,
      });
      if (createErr) {
        res.status(500).json({
          error: `Gagal membuat bucket ${bp.name}: ${createErr.message}`,
        });
        return;
      }
    }

    const {error: upsertBucketErr} = await supabaseAdmin.from('storage_buckets').upsert(
      {
        name: bp.name,
        description: bp.description,
        is_public: true,
        created_by: userData.user.id,
      },
      {onConflict: 'name'},
    );
    if (upsertBucketErr) {
      res.status(500).json({error: upsertBucketErr.message});
      return;
    }

    for (const folderName of bp.defaultFolders) {
      await supabaseAdmin.from('storage_folders').upsert(
        {
          bucket_name: bp.name,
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
    target_name: '5 Bucket Wajib',
    bucket_name: 'bucket-akademik',
    detail: 'Menginisialisasi 5 bucket wajib dan struktur folder awal',
    actor_email: userData.user.email || 'administrator',
  });

  res.status(201).json({ok: true, initialized: REQUIRED_BLUEPRINTS.map((b) => b.name)});
}
