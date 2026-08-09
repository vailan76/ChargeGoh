import { createBrowserClient } from '@supabase/ssr';

export function cleanSupabaseUrl(url: string | undefined): string {
  if (!url) return '';
  let cleaned = url.trim().replace(/^["']|["']$/g, '');
  cleaned = cleaned.replace(/\/+$/, '');
  cleaned = cleaned.replace(/\/(auth|rest)\/v\d+.*$/i, '');
  return cleaned;
}

export function cleanSupabaseKey(key: string | undefined): string {
  if (!key) return '';
  return key.trim().replace(/^["']|["']$/g, '');
}

function isValidUrl(urlString: string) {
  try {
    const url = new URL(urlString);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function createClient() {
  const rawUrl = cleanSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const rawKey = cleanSupabaseKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  const supabaseUrl = isValidUrl(rawUrl) ? rawUrl : 'https://demo-project.supabase.co';
  const supabaseAnonKey = rawKey || 'demo-anon-key-placeholder';

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
