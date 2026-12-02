import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { hasSupabaseConfig } from '@/services/supabase/config';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// The web server has no window. A memory box avoids a crash while the page is built.
// On the phone and in the browser, the login is stored with AsyncStorage.
const canStoreLogin = typeof window !== 'undefined';
const loginStorage = canStoreLogin
  ? AsyncStorage
  : {
      getItem: async () => null,
      setItem: async () => undefined,
      removeItem: async () => undefined,
    };

export const supabase: SupabaseClient | null = hasSupabaseConfig(url, anonKey)
  ? createClient(url!.trim(), anonKey!.trim(), {
      auth: {
        storage: loginStorage,
        autoRefreshToken: canStoreLogin,
        persistSession: canStoreLogin,
        detectSessionInUrl: false,
      },
    })
  : null;
