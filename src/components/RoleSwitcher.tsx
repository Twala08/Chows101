import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Shield, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import type { Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

const ALL_ROLES: AppRole[] = ['admin', 'merchant', 'driver', 'customer'];

const ROLE_COLORS: Record<AppRole, string> = {
  admin: 'text-red-400',
  merchant: 'text-amber-400',
  driver: 'text-blue-400',
  customer: 'text-green-400',
};

export default function RoleSwitcher() {
  const { user, roles, refreshProfile } = useAuth();
  const [loading, setLoading] = useState<AppRole | null>(null);

  if (!user) return null;

  const toggleRole = async (role: AppRole) => {
    setLoading(role);
    try {
      const hasIt = roles.includes(role);
      if (hasIt) {
        if (roles.length <= 1) {
          toast.error('You must have at least one role');
          return;
        }
        const { error } = await supabase
          .from('user_roles')
          .delete()
          .eq('user_id', user.id)
          .eq('role', role);
        if (error) throw error;
        toast.success(`Removed ${role} role`);
      } else {
        const { error } = await supabase
          .from('user_roles')
          .insert({ user_id: user.id, role });
        if (error) throw error;
        toast.success(`Added ${role} role`);
      }
      await refreshProfile();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update role');
    } finally {
      setLoading(null);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-1 p-2 text-muted-foreground hover:text-foreground transition-colors" title="Switch Roles">
        <Shield className="w-5 h-5" />
        <ChevronDown className="w-3 h-3" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel className="text-xs text-muted-foreground">Dev Mode — Roles</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {ALL_ROLES.map((role) => (
          <DropdownMenuCheckboxItem
            key={role}
            checked={roles.includes(role)}
            disabled={loading === role}
            onCheckedChange={() => toggleRole(role)}
            className="capitalize"
          >
            <span className={ROLE_COLORS[role]}>{role}</span>
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
