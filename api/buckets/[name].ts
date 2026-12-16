import {createClient} from '@supabase/supabase-js';

interface VercelReq {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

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
  if (req.method !== 'DELETE') {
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

  const rawParam = req.query?.name;
  const bucketName = String(Array.isArray(rawParam) ? rawParam[0] : rawParam || '')
    .trim()
    .toLowerCase();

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
    actor_email: userData.user.email || 'administrator',
  });

  res.status(200).json({ok: true, deleted: bucketName});
}
