import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://mhvrnwuagwjooybfbxuo.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_NaQHvtFBy8eKMMCNP5JaEQ_F8X6yCZL';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});
