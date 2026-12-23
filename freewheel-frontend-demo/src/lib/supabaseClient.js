import { createClient } from "@supabase/supabase-js";

/*
  Shared Supabase client.
  Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local
  (Supabase dashboard → Project Settings → API). Until then this is null
  and features fall back to this device only.
*/
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && anonKey ? createClient(url, anonKey) : null;
export const isSupabaseConfigured = Boolean(supabase);
