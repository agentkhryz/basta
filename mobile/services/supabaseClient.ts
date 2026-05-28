import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://pgvdtiagexxzfyjaoqom.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBndmR0aWFnZXh4emZ5amFvcW9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk5Mzk2MTEsImV4cCI6MjA5NTUxNTYxMX0.4281_ObWVwC3X_ypKYDYiNjoxybDQh-X2EShvoFTx3o';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export default supabase;
