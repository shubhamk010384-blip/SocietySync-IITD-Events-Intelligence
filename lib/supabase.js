import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) console.warn('Missing Supabase env vars');
export const supabase = createClient(url || 'https://placeholder.supabase.co', key || 'placeholder');
