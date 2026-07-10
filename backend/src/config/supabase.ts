// Supabase clients.
//
// `supabaseAdmin` uses the service_role key for all database access. It bypasses
// RLS and must never be exposed to the browser.
//
// `supabaseAuth` uses the anon key and is used only to verify user JWTs via
// supabase.auth.getUser(token).

import { createClient } from '@supabase/supabase-js';
import { env } from './env';

export const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export const supabaseAuth = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
