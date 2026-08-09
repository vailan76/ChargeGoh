import { createBrowserClient } from '@supabase/ssr';

function isValidUrl(urlString: string) {
  try {
    const url = new URL(urlString);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function createClient() {
  const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const rawKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

  const supabaseUrl = isValidUrl(rawUrl) ? rawUrl : 'https://demo-project.supabase.co';
  const supabaseAnonKey = rawKey || 'demo-anon-key-placeholder';

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
