import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://exemple.supabase.co';
const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'cle-manquante';

// Utilisé dans le navigateur
export const supabase = createClient(url, cle);
