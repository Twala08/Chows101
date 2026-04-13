import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ChefHat, Truck, Shield, UtensilsCrossed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import chowzLogo from '@/assets/chowz-logo.jpeg';

const roleConfig: Record<string, { label: string; icon: React.ElementType; redirect: string; color: string }> = {
  'merchant-fourways': { label: 'Fourways Kitchen', icon: ChefHat, redirect: '/kitchen/fourways', color: 'text-amber-400' },
  'merchant-rosebank': { label: 'Rosebank Kitchen', icon: ChefHat, redirect: '/kitchen/rosebank', color: 'text-orange-400' },
  driver: { label: 'Driver Portal', icon: Truck, redirect: '/driver', color: 'text-blue-400' },
  admin: { label: 'Chowz Admin', icon: Shield, redirect: '/admin', color: 'text-red-400' },
  customer: { label: 'Customer', icon: UtensilsCrossed, redirect: '/menu', color: 'text-primary' },
};

export default function Auth() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading, hasRole, refreshProfile } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [pendingRedirect, setPendingRedirect] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const role = searchParams.get('role') || 'customer';
  const branch = searchParams.get('branch') || '';
  const redirectTo = searchParams.get('redirect') || '';
  const configKey = role === 'merchant' && branch ? `merchant-${branch}` : role;
  const config = roleConfig[configKey] || roleConfig.customer;
  const Icon = config.icon;

  const targetRedirect = redirectTo || config.redirect;
  const signupRole = (role === 'admin' || role === 'merchant' || role === 'driver' ? role : 'customer') as 'admin' | 'merchant' | 'driver' | 'customer';

  // Redirect only when auth has fully loaded AND user has the required role
  useEffect(() => {
    if (authLoading || !user) return;
    // If we have a pending redirect from form submit, wait for roles to load then go
    if (pendingRedirect) {
      if (signupRole === 'customer' || hasRole(signupRole)) {
        navigate(pendingRedirect, { replace: true });
        setPendingRedirect(null);
      }
      return;
    }
    // Already logged in with correct role — redirect
    if (signupRole === 'customer' || hasRole(signupRole)) {
      navigate(targetRedirect, { replace: true });
    }
  }, [user, authLoading, signupRole, hasRole, targetRedirect, pendingRedirect, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill in all fields'); return; }
    if (!isLogin && !name) { toast.error('Please enter your name'); return; }

    const ensureSignedInSession = async () => {
      const { data: { session: existingSession } } = await supabase.auth.getSession();
      if (existingSession) return existingSession;

      const signInResult = await supabase.auth.signInWithPassword({ email, password });
      if (signInResult.error) throw signInResult.error;
      return signInResult.data.session;
    };

    setLoading(true);
    try {
      let result;
      if (isLogin) {
        result = await supabase.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;

        const signedInUserId = result.data.user?.id;
        if (signupRole !== 'customer' && signedInUserId) {
          const { data: roleRows, error: roleFetchError } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', signedInUserId);

          if (roleFetchError) throw roleFetchError;

          const hasPortalAccess = (roleRows ?? []).some(r => r.role === signupRole);
          if (!hasPortalAccess) {
            await supabase.auth.signOut();
            toast.error(`This account doesn't have ${config.label} access`);
            return;
          }
        }

        toast.success('Welcome back!');
      } else {
        result = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name, requested_role: role, requested_branch: branch },
            emailRedirectTo: window.location.origin,
          },
        });
        if (result.error) throw result.error;

        const newUserId = result.data.user?.id;
        if (!newUserId) throw new Error('Unable to create account. Please try again.');

        await ensureSignedInSession();

        if (signupRole !== 'customer') {
          const { error: roleError } = await supabase
            .from('user_roles')
            .insert({ user_id: newUserId, role: signupRole });
          if (roleError && !roleError.message.toLowerCase().includes('duplicate key')) throw roleError;
        }

        if (signupRole === 'merchant' && branch) {
          const { data: updatedProfiles, error: profileUpdateError } = await supabase
            .from('profiles')
            .update({ assigned_branch: branch })
            .eq('user_id', newUserId)
            .select('id');

          if (profileUpdateError) throw profileUpdateError;

          if (!updatedProfiles || updatedProfiles.length === 0) {
            const { error: profileInsertError } = await supabase
              .from('profiles')
              .insert({ user_id: newUserId, name, email, assigned_branch: branch });
            if (profileInsertError && !profileInsertError.message.toLowerCase().includes('duplicate key')) throw profileInsertError;
          }
        }

        toast.success('Account created! Signing you in…');
      }

      setPendingRedirect(targetRedirect);
      void refreshProfile();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="bg-card rounded-3xl p-8 border border-border">
          <div className="text-center mb-8">
            <img src={chowzLogo} alt="Chowz logo" className="w-20 h-20 rounded-2xl object-cover mx-auto mb-4" />
            <h1 className="text-2xl font-black text-foreground">CHOWZ</h1>
            {role !== 'customer' && (
              <div className={`flex items-center justify-center gap-2 mt-2 ${config.color}`}>
                <Icon className="w-4 h-4" />
                <span className="text-sm font-semibold">{config.label}</span>
              </div>
            )}
            <p className="text-muted-foreground mt-2 text-sm">{isLogin ? 'Sign in to your account' : 'Create a new account'}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="Full Name" className="bg-muted border-border text-foreground h-12" />
            )}
            <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" type="email" className="bg-muted border-border text-foreground h-12" />
            <Input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" className="bg-muted border-border text-foreground h-12" />
            <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-12">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-muted-foreground text-sm mt-6">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button onClick={() => setIsLogin(!isLogin)} className="text-primary font-semibold hover:underline">
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>

        <div className="text-center mt-6">
          <button onClick={() => navigate(role !== 'customer' ? '/portal' : '/')} className="text-muted-foreground text-sm hover:text-foreground transition-colors">
            ← Back to {role !== 'customer' ? 'Portal' : 'Home'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

