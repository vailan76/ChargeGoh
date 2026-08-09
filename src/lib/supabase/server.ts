import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { cleanSupabaseUrl, cleanSupabaseKey } from './client';

function isValidUrl(urlString: string) {
  try {
    const url = new URL(urlString);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function createClient() {
  const cookieStore = await cookies();

  const rawUrl = cleanSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const rawKey = cleanSupabaseKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  const supabaseUrl = isValidUrl(rawUrl) ? rawUrl : 'https://demo-project.supabase.co';
  const supabaseAnonKey = rawKey || 'demo-anon-key-placeholder';

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component.
        }
      },
    },
  });
}
