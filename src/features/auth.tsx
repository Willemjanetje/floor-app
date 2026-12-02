import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { dutchAuthError } from '@/services/supabase/auth-errors';
import { supabase } from '@/services/supabase/client';

type AuthResult = { error?: string; confirmEmail?: boolean };

type AuthValue = {
  configured: boolean;
  ready: boolean;
  session: Session | null;
  email: string | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

async function withAuth(
  client: SupabaseClient,
  action: () => Promise<{ error: { message: string } | null; session: Session | null }>,
): Promise<AuthResult> {
  try {
    const result = await action();
    if (result.error) return { error: dutchAuthError(result.error.message) };
    if (!result.session) return { confirmEmail: true };
    return {};
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    return { error: dutchAuthError(message) };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(!supabase);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!alive) return;
        setSession(data.session);
        setReady(true);
      })
      .catch(() => {
        if (alive) setReady(true);
      });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthValue>(() => {
    const client = supabase;
    return {
      configured: Boolean(client),
      ready,
      session,
      email: session?.user.email ?? null,
      signIn: async (email, password) => {
        if (!client) return { error: 'Cloud is nog niet ingesteld op deze computer.' };
        return withAuth(client, async () => {
          const { data, error } = await client.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
          return { error, session: data.session };
        });
      },
      signUp: async (email, password) => {
        if (!client) return { error: 'Cloud is nog niet ingesteld op deze computer.' };
        return withAuth(client, async () => {
          const { data, error } = await client.auth.signUp({
            email: email.trim(),
            password,
          });
          return { error, session: data.session };
        });
      },
      signOut: async () => {
        if (!client) return;
        await client.auth.signOut();
      },
    };
  }, [ready, session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return value;
}
