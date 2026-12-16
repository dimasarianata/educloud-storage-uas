import {SupabaseClient, createClient} from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;
let cachedConfigured = false;
let initPromise: Promise<{client: SupabaseClient | null; configured: boolean}> | null = null;

function buildClient(url: string, anonKey: string): SupabaseClient {
  return createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

function normalizeSupabaseOrigin(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    return new URL(trimmed).origin;
  } catch {
    return trimmed.replace(/\/rest\/v1\/?.*$/i, '').replace(/\/+$/, '');
  }
}

export async function initSupabase(): Promise<{
  client: SupabaseClient | null;
  configured: boolean;
}> {
  if (cachedClient) {
    return {client: cachedClient, configured: cachedConfigured};
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const envUrl = normalizeSupabaseOrigin(import.meta.env.VITE_SUPABASE_URL || '');
    const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

    if (
      envUrl &&
      envKey &&
      !envUrl.includes('YOUR_PROJECT_ID') &&
      !envKey.includes('YOUR_SUPABASE_ANON_KEY') &&
      envKey.length >= 24 &&
      !envKey.includes(' ')
    ) {
      cachedClient = buildClient(envUrl, envKey);
      cachedConfigured = true;
      return {client: cachedClient, configured: true};
    }

    try {
      const response = await fetch('/api/config');
      if (response.ok) {
        const data = (await response.json()) as {
          supabaseUrl?: string;
          supabaseAnonKey?: string;
          configured?: boolean;
        };
        if (data.configured && data.supabaseUrl && data.supabaseAnonKey) {
          cachedClient = buildClient(data.supabaseUrl, data.supabaseAnonKey);
          cachedConfigured = true;
          return {client: cachedClient, configured: true};
        }
      }
    } catch {
      // Backend mungkin belum merespons saat startup
    }

    return {client: null, configured: false};
  })();

  return initPromise;
}

export function getSupabaseClientSync(): SupabaseClient | null {
  return cachedClient;
}
