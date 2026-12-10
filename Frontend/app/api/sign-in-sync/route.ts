import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  const token = request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return Response.json({ error: 'Sign in required' }, { status: 401 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return Response.json({ error: 'Supabase is not configured' }, { status: 503 });
  const client = createClient(url, key, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: { user }, error } = await client.auth.getUser(token);
  if (error || !user) return Response.json({ error: 'Invalid session' }, { status: 401 });
  const { error: profileError } = await client.rpc('record_bookstay_sign_in');
  if (profileError) return Response.json({ error: 'Profile sync failed' }, { status: 503 });

  return new Response(null, { status: 204 });
}
