
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cwdiqqpgvlxxbyvthbqc.supabase.co';
const supabaseKey = 'sb_publishable_NZUIDFqueqTYXxJ4L6p8Pw_AKu906cU';

export const supabase = createClient(supabaseUrl, supabaseKey);
