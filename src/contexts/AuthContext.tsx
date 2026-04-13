import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User, Session } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  roles: AppRole[];
  profile: Database['public']['Tables']['profiles']['Row'] | null;
  hasRole: (role: AppRole) => boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [profile, setProfile] = useState<Database['public']['Tables']['profiles']['Row'] | null>(null);

  const resetUserState = () => {
    setRoles([]);
    setProfile(null);
  };

  const fetchUserData = async (userId: string) => {
    const [rolesRes, profileRes] = await Promise.all([
      supabase.from('user_roles').select('role').eq('user_id', userId),
      supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
    ]);

    if (rolesRes.error || profileRes.error) {
      resetUserState();
      return;
    }

    setRoles(rolesRes.data?.map(r => r.role) ?? []);
    setProfile(profileRes.data ?? null);
  };

  useEffect(() => {
    let isMounted = true;

    const applySession = (activeSession: Session | null) => {
      if (!isMounted) return null;

      setSession(activeSession);
      setUser(activeSession?.user ?? null);
      resetUserState();

      return activeSession?.user?.id ?? null;
    };

    const hydrateUserData = (userId: string) => {
      window.setTimeout(() => {
        if (!isMounted) return;
        void fetchUserData(userId);
      }, 0);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      const userId = applySession(nextSession);
      setLoading(false);
      if (userId) hydrateUserData(userId);
    });

    (async () => {
      setLoading(true);
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      const userId = applySession(currentSession);
      if (userId) await fetchUserData(userId);
      if (isMounted) setLoading(false);
    })();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const hasRole = (role: AppRole) => roles.includes(role);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    resetUserState();
  };

  const refreshProfile = async () => {
    if (!user) return;
    await fetchUserData(user.id);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, roles, profile, hasRole, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
