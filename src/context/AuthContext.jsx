import { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  async function verifyAdminMembership(sessionUser) {
    if (!sessionUser || !supabase) {
      setUser(null);
      setIsAdmin(false);
      return false;
    }

    const { data, error } = await supabase
      .from('admin_users')
      .select('user_id, email, full_name')
      .eq('user_id', sessionUser.id)
      .maybeSingle();

    if (error || !data) {
      setUser(sessionUser);
      setIsAdmin(false);
      return false;
    }

    setUser({ ...sessionUser, adminName: data.full_name });
    setIsAdmin(true);
    return true;
  }

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      if (session?.user) {
        await verifyAdminMembership(session.user);
      }
      if (mounted) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        await verifyAdminMembership(session.user);
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signInAdmin(email, password) {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase Auth is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file and configure an admin user in Supabase Auth.'
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      throw new Error(error.message);
    }

    const allowed = await verifyAdminMembership(data.user);
    if (!allowed) {
      await supabase.auth.signOut();
      throw new Error(
        'Access denied: This account is not registered in the public.admin_users allowlist.'
      );
    }
    return data.user;
  }

  async function signOutAdmin() {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setIsAdmin(false);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        isSupabaseConfigured,
        signInAdmin,
        signOutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
