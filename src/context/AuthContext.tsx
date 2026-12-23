import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import type { ReactNode } from 'react';

import type { Session } from '@supabase/supabase-js';

import { supabase } from '@/services/supabase';

type AuthContextType = {
  session: Session | null;
  loading: boolean;
};

type Props = {
  children: ReactNode;
};

const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);

export function AuthProvider({ children }: Props) {
  const [session, setSession] =
    useState<Session | null>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        setSession(currentSession);
        setLoading(false);
      },
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error(
      'useAuth must be used within an AuthProvider.',
    );
  }

  return context;
}