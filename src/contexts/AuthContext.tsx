import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

const SSO_STATE_KEY = 'hackradar_sso_state';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signInWithHackLab: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  loading: true,
  signInWithHackLab: () => {},
  signOut: async () => {},
});

function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithHackLab = () => {
    const authBase =
      (import.meta.env.VITE_HACKLAB_AUTH_URL as string | undefined) ||
      'https://hacklab.scalyth.tech';
    const nonce = generateNonce();
    try {
      sessionStorage.setItem(SSO_STATE_KEY, nonce);
    } catch {
      // ignore storage errors
    }
    const callbackUrl = `${window.location.origin}/auth/callback`;
    window.location.href = `${authBase.replace(/\/$/, '')}/sso?redirect=${encodeURIComponent(
      callbackUrl
    )}&app=HACKRADAR&state=${encodeURIComponent(nonce)}`;
  };

  const signOut = async () => {
    try {
      sessionStorage.removeItem(SSO_STATE_KEY);
      sessionStorage.removeItem('hackradar_pending_ad_listing');
    } catch {
      // ignore
    }
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore network errors during sign-out
      }
    }
    setUser(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signInWithHackLab, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
