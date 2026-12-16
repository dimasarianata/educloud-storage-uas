interface VercelReq {
  method?: string;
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

function isValidKey(key: string): boolean {
  return Boolean(key && key.length >= 24 && !key.includes(' ') && !key.includes('YOUR_SUPABASE_'));
}

export default function handler(_req: VercelReq, res: VercelRes) {
  const supabaseUrl = normalizeOrigin(
    process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '',
  );
  const supabaseAnonKey = (
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();

  const isValid =
    Boolean(supabaseUrl) &&
    !supabaseUrl.includes('YOUR_PROJECT_ID') &&
    isValidKey(supabaseAnonKey);

  res.status(200).json({
    supabaseUrl: isValid ? supabaseUrl : '',
    supabaseAnonKey: isValid ? supabaseAnonKey : '',
    configured: isValid,
  });
}
