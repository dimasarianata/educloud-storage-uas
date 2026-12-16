import 'dotenv/config';
import {createClient} from '@supabase/supabase-js';
import express, {NextFunction, Request, Response} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT) || 3000;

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

function normalizeSupabaseOrigin(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    return new URL(trimmed).origin;
  } catch {
    return trimmed.replace(/\/rest\/v1\/?.*$/i, '').replace(/\/+$/, '');
  }
}

function getSupabaseUrls() {
  const rawUrl =
    process.env.VITE_SUPABASE_URL?.trim() || process.env.SUPABASE_URL?.trim() || '';
  const supabaseUrl = normalizeSupabaseOrigin(rawUrl);
  const supabaseAnonKey =
    process.env.VITE_SUPABASE_ANON_KEY?.trim() ||
    process.env.SUPABASE_ANON_KEY?.trim() ||
    '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';

  return {supabaseUrl, supabaseAnonKey, serviceRoleKey};
}

function isLikelyValidSupabaseKey(key: string): boolean {
  if (!key || key.length < 24 || key.includes(' ')) return false;
  if (key.includes('YOUR_SUPABASE_')) return false;
  return true;
}

function getJwtRole(key: string): string | null {
  try {
    const parts = key.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8')) as {
      role?: string;
    };
    return payload.role || null;
  } catch {
    return null;
  }
}

function getSupabaseAdminClient() {
  const {supabaseUrl, serviceRoleKey} = getSupabaseUrls();
  if (!supabaseUrl || !isLikelyValidSupabaseKey(serviceRoleKey)) {
    return null;
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

interface AuthenticatedRequest extends Request {
  adminEmail?: string;
  adminId?: string;
}

async function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    res.status(401).json({error: 'Akses ditolak. Silakan login sebagai Administrator.'});
    return;
  }

  const supabaseAdmin = getSupabaseAdminClient();
  if (!supabaseAdmin) {
    res.status(500).json({
      error: 'Konfigurasi SUPABASE_SERVICE_ROLE_KEY di server belum diisi atau tidak valid.',
    });
    return;
  }

  const {data, error} = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) {
    res.status(401).json({error: 'Sesi login tidak valid atau telah kedaluwarsa.'});
    return;
  }

  req.adminId = data.user.id;
  req.adminEmail = data.user.email || 'administrator';
  next();
}

app.get('/api/health', (_req, res) => {
  const {supabaseUrl, supabaseAnonKey, serviceRoleKey} = getSupabaseUrls();
  res.json({
    ok: true,
    supabasePublicConfigured: Boolean(supabaseUrl && isLikelyValidSupabaseKey(supabaseAnonKey)),
    supabaseAdminConfigured: Boolean(supabaseUrl && isLikelyValidSupabaseKey(serviceRoleKey)),
    serviceKeyRole: getJwtRole(serviceRoleKey) || (serviceRoleKey.startsWith('sb_secret_') ? 'secret' : 'unknown'),
  });
});

app.get('/api/config', (_req, res) => {
  const {supabaseUrl, supabaseAnonKey} = getSupabaseUrls();
  const isValid =
    Boolean(supabaseUrl) &&
    !supabaseUrl.includes('YOUR_PROJECT_ID') &&
    isLikelyValidSupabaseKey(supabaseAnonKey);

  res.json({
    supabaseUrl: isValid ? supabaseUrl : '',
    supabaseAnonKey: isValid ? supabaseAnonKey : '',
    configured: isValid,
  });
});

// Sinkronisasi daftar bucket nyata dari Supabase Storage ke tabel storage_buckets
app.get('/api/buckets', async (_req, res) => {
  const supabaseAdmin = getSupabaseAdminClient();
  if (!supabaseAdmin) {
    res.status(500).json({error: 'Konfigurasi SUPABASE_SERVICE_ROLE_KEY belum aktif.'});
    return;
  }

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

  // Pastikan bucket yang ada di Supabase Storage juga tercatat di metadata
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

  res.json({buckets: activeBuckets});
});

// Membuat 5 bucket wajib & struktur folder awal secara otomatis di Supabase Storage + PostgreSQL
app.post('/api/buckets/init-defaults', requireAdmin, async (req: AuthenticatedRequest, res) => {
  const supabaseAdmin = getSupabaseAdminClient();
  if (!supabaseAdmin) {
    res.status(500).json({error: 'Supabase Admin belum terkonfigurasi di server.'});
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
        created_by: req.adminId,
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
          created_by: req.adminId,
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
    actor_email: req.adminEmail || 'administrator',
  });

  res.status(201).json({ok: true, initialized: REQUIRED_BLUEPRINTS.map((b) => b.name)});
});

// Membuat bucket baru di Supabase Storage (khusus Administrator)
app.post('/api/buckets', requireAdmin, async (req: AuthenticatedRequest, res) => {
  const supabaseAdmin = getSupabaseAdminClient();
  if (!supabaseAdmin) {
    res.status(500).json({error: 'Supabase Admin belum terkonfigurasi di server.'});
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
      created_by: req.adminId,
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
          created_by: req.adminId,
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
    actor_email: req.adminEmail || 'administrator',
  });

  res.status(201).json({ok: true, name: rawName});
});

// Menghapus bucket dari Supabase Storage dan metadata database (khusus Administrator)
app.delete('/api/buckets/:name', requireAdmin, async (req: AuthenticatedRequest, res) => {
  const supabaseAdmin = getSupabaseAdminClient();
  if (!supabaseAdmin) {
    res.status(500).json({error: 'Supabase Admin belum terkonfigurasi di server.'});
    return;
  }

  const bucketName = String(req.params.name || '').trim().toLowerCase();
  if (!bucketName) {
    res.status(400).json({error: 'Nama bucket tidak valid.'});
    return;
  }

  const {error: emptyErr} = await supabaseAdmin.storage.emptyBucket(bucketName);
  if (emptyErr && !emptyErr.message.toLowerCase().includes('not found')) {
    res.status(500).json({error: `Gagal mengosongkan isi bucket: ${emptyErr.message}`});
    return;
  }

  const {error: delErr} = await supabaseAdmin.storage.deleteBucket(bucketName);
  if (delErr && !delErr.message.toLowerCase().includes('not found')) {
    res.status(500).json({error: `Gagal menghapus bucket: ${delErr.message}`});
    return;
  }

  const {error: dbErr} = await supabaseAdmin
    .from('storage_buckets')
    .delete()
    .eq('name', bucketName);

  if (dbErr) {
    res.status(500).json({error: `Gagal menghapus metadata bucket: ${dbErr.message}`});
    return;
  }

  await supabaseAdmin.from('activity_logs').insert({
    action: 'DELETE_BUCKET',
    target_name: bucketName,
    bucket_name: bucketName,
    detail: `Menghapus bucket ${bucketName}`,
    actor_email: req.adminEmail || 'administrator',
  });

  res.json({ok: true, deleted: bucketName});
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build belum dijalankan.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduCloud Storage server berjalan di port ${PORT}`);
  });
}

startServer();
