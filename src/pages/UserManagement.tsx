import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Search, Truck, UserPlus, CheckCircle, XCircle, Clock, Shield, Mail, Phone, Car, FileText, ExternalLink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { Tables, Database } from '@/integrations/supabase/types';
import { DEMO_USERS, DEMO_APPLICATIONS } from '@/data/demoData';

type AppRole = Database['public']['Enums']['app_role'];

interface UserWithRoles extends Tables<'profiles'> {
  roles: AppRole[];
}

interface DriverApplication {
  id: string;
  user_id: string;
  name: string;
  email: string | null;
  phone: string;
  vehicle_type: string;
  vehicle_make: string | null;
  vehicle_model: string | null;
  vehicle_year: string | null;
  vehicle_color: string | null;
  vehicle_registration: string | null;
  license_number: string | null;
  license_url: string | null;
  notes: string | null;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export default function UserManagement() {
  const { user, hasRole, profile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [applications, setApplications] = useState<DriverApplication[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [onboardOpen, setOnboardOpen] = useState(false);
  const [onboardForm, setOnboardForm] = useState({ email: '', name: '', phone: '', vehicle_type: 'car', license_number: '', branch: 'Fourways' });
  const [onboarding, setOnboarding] = useState(false);
  const [appFilter, setAppFilter] = useState('pending');

  useEffect(() => {
    if (!DEMO_MODE && (!user || !hasRole('admin'))) { navigate('/'); return; }
    fetchAll();
  }, [user]);

  const DEMO_MODE = true;

  const fetchAll = async () => {
    const [profilesRes, rolesRes, appsRes] = await Promise.all([
      supabase.from('profiles').select('*'),
      supabase.from('user_roles').select('*'),
      supabase.from('driver_applications').select('*').order('created_at', { ascending: false }),
    ]);
    let usersData: UserWithRoles[] = [];
    if (profilesRes.data) {
      usersData = profilesRes.data.map(p => ({
        ...p,
        roles: (rolesRes.data || []).filter(r => r.user_id === p.user_id).map(r => r.role),
      }));
    }
    const realApps = (appsRes.data as DriverApplication[]) || [];
    setUsers(DEMO_MODE ? [...usersData, ...DEMO_USERS.filter(mu => !usersData.some(u => u.user_id === mu.user_id))] : usersData);
    setApplications(DEMO_MODE ? [...realApps, ...DEMO_APPLICATIONS.filter(ma => !realApps.some(a => a.id === ma.id))] : realApps);
    setLoading(false);
  };

  const addRole = async (userId: string, role: AppRole) => {
    const { error } = await supabase.from('user_roles').insert({ user_id: userId, role });
    if (error) {
      if (error.code === '23505') toast.info('User already has this role');
      else toast.error('Failed to add role');
    } else { toast.success(`Role "${role}" added`); fetchAll(); }
  };

  const removeRole = async (userId: string, role: AppRole) => {
    const { error } = await supabase.from('user_roles').delete().eq('user_id', userId).eq('role', role);
    if (error) toast.error('Failed to remove role');
    else { toast.success(`Role "${role}" removed`); fetchAll(); }
  };

  const approveApplication = async (app: DriverApplication) => {
    if (!user) return;
    // Update application status
    const { error: appError } = await supabase.from('driver_applications')
      .update({ status: 'approved' as any, reviewed_by: user.id, reviewed_at: new Date().toISOString() } as any)
      .eq('id', app.id);
    if (appError) { toast.error('Failed to approve'); return; }

    // Add driver role
    await supabase.from('user_roles').insert({ user_id: app.user_id, role: 'driver' as AppRole });

    // Create driver record
    await supabase.from('drivers').insert({
      user_id: app.user_id,
      name: app.name,
      phone: app.phone,
      status: 'Available' as any,
    });

    toast.success(`${app.name} approved as driver!`);
    fetchAll();
  };

  const rejectApplication = async (app: DriverApplication) => {
    if (!user) return;
    const { error } = await supabase.from('driver_applications')
      .update({ status: 'rejected' as any, reviewed_by: user.id, reviewed_at: new Date().toISOString() } as any)
      .eq('id', app.id);
    if (error) toast.error('Failed to reject');
    else { toast.success(`Application from ${app.name} rejected`); fetchAll(); }
  };

  const handleOnboard = async () => {
    if (!onboardForm.name || !onboardForm.phone) { toast.error('Name and phone are required'); return; }
    setOnboarding(true);

    // Find user by email if provided
    let targetUserId: string | null = null;
    if (onboardForm.email) {
      const matchedUser = users.find(u => u.email?.toLowerCase() === onboardForm.email.toLowerCase());
      if (matchedUser) {
        targetUserId = matchedUser.user_id;
      } else {
        toast.error('No user found with that email. They need to sign up first.');
        setOnboarding(false);
        return;
      }
    }

    if (!targetUserId) { toast.error('Please provide an email to find the user'); setOnboarding(false); return; }

    // Add driver role
    await supabase.from('user_roles').insert({ user_id: targetUserId, role: 'driver' as AppRole });

    // Create driver record
    const { error } = await supabase.from('drivers').insert({
      user_id: targetUserId,
      name: onboardForm.name,
      phone: onboardForm.phone,
      assigned_location: onboardForm.branch,
      status: 'Available' as any,
    });

    if (error) { toast.error('Failed to create driver record'); }
    else {
      toast.success(`${onboardForm.name} onboarded as driver at ${onboardForm.branch}!`);
      setOnboardForm({ email: '', name: '', phone: '', vehicle_type: 'car', license_number: '', branch: 'Fourways' });
      setOnboardOpen(false);
      fetchAll();
    }
    setOnboarding(false);
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredApps = applications.filter(a => appFilter === 'all' || a.status === appFilter);
  const pendingCount = applications.filter(a => a.status === 'pending').length;
  const driverCount = users.filter(u => u.roles.includes('driver')).length;
  const customerCount = users.filter(u => u.roles.includes('customer')).length;
  const staffCount = users.filter(u => u.roles.some(r => ['merchant', 'driver', 'admin'].includes(r))).length;

  const ROLE_COLORS: Record<string, string> = {
    admin: 'bg-red-500/20 text-red-400',
    merchant: 'bg-amber-500/20 text-amber-400',
    driver: 'bg-blue-500/20 text-blue-400',
    customer: 'bg-green-500/20 text-green-400',
  };

  const tabs = [
    { key: 'users', label: 'All Users', count: users.length },
    { key: 'applications', label: 'Driver Applications', count: pendingCount, highlight: pendingCount > 0 },
    { key: 'drivers', label: 'Active Drivers', count: driverCount },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-black text-foreground flex items-center gap-3"><Users className="w-8 h-8 text-primary" /> User Management</h1>
            <p className="text-muted-foreground mt-1">Manage users, roles, and driver onboarding</p>
          </div>
          <Dialog open={onboardOpen} onOpenChange={setOnboardOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <UserPlus className="w-4 h-4 mr-2" /> Onboard Driver
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-md">
              <DialogHeader><DialogTitle className="text-foreground">Onboard New Driver</DialogTitle></DialogHeader>
              <p className="text-muted-foreground text-sm">Add an existing user as a driver. They must have signed up first.</p>
              <div className="space-y-4 pt-2">
                <div><label className="text-sm text-muted-foreground mb-1 block">User Email *</label><Input value={onboardForm.email} onChange={e => setOnboardForm(p => ({ ...p, email: e.target.value }))} placeholder="driver@example.com" className="bg-muted border-border text-foreground h-12" /></div>
                <div><label className="text-sm text-muted-foreground mb-1 block">Full Name *</label><Input value={onboardForm.name} onChange={e => setOnboardForm(p => ({ ...p, name: e.target.value }))} placeholder="John Smith" className="bg-muted border-border text-foreground h-12" /></div>
                <div><label className="text-sm text-muted-foreground mb-1 block">Phone *</label><Input value={onboardForm.phone} onChange={e => setOnboardForm(p => ({ ...p, phone: e.target.value }))} placeholder="+27 123 456 7890" className="bg-muted border-border text-foreground h-12" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Vehicle Type</label>
                    <Select value={onboardForm.vehicle_type} onValueChange={v => setOnboardForm(p => ({ ...p, vehicle_type: v }))}>
                      <SelectTrigger className="bg-muted border-border text-foreground h-12"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="car">Car</SelectItem>
                        <SelectItem value="motorcycle">Motorcycle</SelectItem>
                        <SelectItem value="bicycle">Bicycle</SelectItem>
                        <SelectItem value="scooter">Scooter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Branch</label>
                    <Select value={onboardForm.branch} onValueChange={v => setOnboardForm(p => ({ ...p, branch: v }))}>
                      <SelectTrigger className="bg-muted border-border text-foreground h-12"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Fourways">Fourways</SelectItem>
                        <SelectItem value="Rosebank">Rosebank</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div><label className="text-sm text-muted-foreground mb-1 block">License Number</label><Input value={onboardForm.license_number} onChange={e => setOnboardForm(p => ({ ...p, license_number: e.target.value }))} placeholder="Optional" className="bg-muted border-border text-foreground h-12" /></div>
                <Button onClick={handleOnboard} disabled={onboarding} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-12">
                  {onboarding ? 'Onboarding...' : 'Onboard Driver'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-card rounded-xl p-4 border border-border"><p className="text-muted-foreground text-xs uppercase tracking-wider">Total Users</p><p className="text-2xl font-black text-foreground mt-1">{users.length}</p></div>
          <div className="bg-card rounded-xl p-4 border border-border"><p className="text-muted-foreground text-xs uppercase tracking-wider">Customers</p><p className="text-2xl font-black text-foreground mt-1">{customerCount}</p></div>
          <div className="bg-card rounded-xl p-4 border border-border"><p className="text-muted-foreground text-xs uppercase tracking-wider">Drivers</p><p className="text-2xl font-black text-foreground mt-1">{driverCount}</p></div>
          <div className="bg-card rounded-xl p-4 border border-border relative">
            <p className="text-muted-foreground text-xs uppercase tracking-wider">Pending Apps</p>
            <p className="text-2xl font-black text-foreground mt-1">{pendingCount}</p>
            {pendingCount > 0 && <div className="absolute top-3 right-3 w-2.5 h-2.5 bg-primary rounded-full animate-pulse" />}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-muted p-1 rounded-xl w-fit">
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors relative ${activeTab === tab.key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
              {tab.label}
              <span className={`ml-1.5 text-xs ${activeTab === tab.key ? 'text-primary' : 'text-muted-foreground'}`}>({tab.count})</span>
              {tab.highlight && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-primary rounded-full" />}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="mb-4 relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder={activeTab === 'applications' ? 'Search applications...' : 'Search users...'} className="pl-10 bg-muted border-border text-foreground" />
        </div>

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-4 text-muted-foreground text-xs font-medium">User</th>
                    <th className="text-left p-4 text-muted-foreground text-xs font-medium">Contact</th>
                    <th className="text-left p-4 text-muted-foreground text-xs font-medium">Roles</th>
                    <th className="text-left p-4 text-muted-foreground text-xs font-medium">Add Role</th>
                    <th className="text-left p-4 text-muted-foreground text-xs font-medium">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Loading...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No users found</td></tr>
                  ) : filtered.map(u => (
                    <tr key={u.id} className="border-t border-border hover:bg-muted/30 transition-colors">
                      <td className="p-4">
                        <p className="text-foreground font-medium text-sm">{u.name || 'Unnamed'}</p>
                        <p className="text-muted-foreground text-xs">{u.assigned_branch && `📍 ${u.assigned_branch}`}</p>
                      </td>
                      <td className="p-4">
                        <p className="text-muted-foreground text-xs flex items-center gap-1"><Mail className="w-3 h-3" />{u.email || '—'}</p>
                        {u.phone && <p className="text-muted-foreground text-xs flex items-center gap-1 mt-0.5"><Phone className="w-3 h-3" />{u.phone}</p>}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {u.roles.map(role => (
                            <button key={role} onClick={() => removeRole(u.user_id, role)} title="Click to remove"
                              className={`px-2 py-0.5 rounded-full text-xs font-semibold transition-colors hover:opacity-70 ${ROLE_COLORS[role] || 'bg-muted text-foreground'}`}>
                              {role} ×
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="p-4">
                        <Select onValueChange={v => addRole(u.user_id, v as AppRole)}>
                          <SelectTrigger className="w-28 h-7 text-xs bg-muted border-border text-foreground"><SelectValue placeholder="Add role" /></SelectTrigger>
                          <SelectContent>
                            {(['admin', 'merchant', 'driver', 'customer'] as AppRole[])
                              .filter(r => !u.roles.includes(r))
                              .map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="p-4 text-muted-foreground text-xs">{new Date(u.created_at).toLocaleDateString('en-ZA')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Driver Applications Tab */}
        {activeTab === 'applications' && (
          <div>
            <div className="flex gap-2 mb-4">
              {['pending', 'approved', 'rejected', 'all'].map(f => (
                <button key={f} onClick={() => setAppFilter(f)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${appFilter === f ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
                  {f} ({f === 'all' ? applications.length : applications.filter(a => a.status === f).length})
                </button>
              ))}
            </div>

            {filteredApps.length === 0 ? (
              <div className="bg-card rounded-2xl border border-border p-12 text-center">
                <Truck className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-muted-foreground">No {appFilter !== 'all' ? appFilter : ''} applications</p>
                <p className="text-muted-foreground text-sm mt-1">Driver applications will appear here when users apply</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredApps.map(app => (
                  <div key={app.id} className="bg-card rounded-2xl border border-border p-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${app.status === 'pending' ? 'bg-orange-500/20' : app.status === 'approved' ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                          {app.status === 'pending' ? <Clock className="w-5 h-5 text-orange-400" /> :
                           app.status === 'approved' ? <CheckCircle className="w-5 h-5 text-green-400" /> :
                           <XCircle className="w-5 h-5 text-red-400" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-foreground font-bold">{app.name}</p>
                          <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                            {app.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{app.email}</span>}
                            <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{app.phone}</span>
                            <span className="flex items-center gap-1"><Car className="w-3 h-3" />{app.vehicle_type}</span>
                            {app.license_number && <span className="flex items-center gap-1"><Shield className="w-3 h-3" />{app.license_number}</span>}
                          </div>
                          {/* Vehicle details */}
                          {(app.vehicle_make || app.vehicle_model || app.vehicle_registration) && (
                            <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-muted-foreground">
                              {app.vehicle_registration && <span className="font-mono bg-muted px-1.5 py-0.5 rounded">{app.vehicle_registration}</span>}
                              {app.vehicle_make && <span>{app.vehicle_make} {app.vehicle_model || ''}</span>}
                              {app.vehicle_year && <span>{app.vehicle_year}</span>}
                              {app.vehicle_color && <span>{app.vehicle_color}</span>}
                            </div>
                          )}
                          {/* License download */}
                          {app.license_url && (
                            <button
                              onClick={async () => {
                                const { data } = await supabase.storage.from('driver-documents').createSignedUrl(app.license_url!, 60);
                                if (data?.signedUrl) window.open(data.signedUrl, '_blank');
                                else toast.error('Could not load license file');
                              }}
                              className="mt-2 text-xs text-primary hover:underline flex items-center gap-1"
                            >
                              <FileText className="w-3 h-3" /> View License <ExternalLink className="w-3 h-3" />
                            </button>
                          )}
                          {app.notes && <p className="text-muted-foreground text-xs mt-2 italic">"{app.notes}"</p>}
                          <p className="text-muted-foreground text-[10px] mt-2">Applied {new Date(app.created_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      </div>
                      {app.status === 'pending' && (
                        <div className="flex gap-2 flex-shrink-0">
                          <Button onClick={() => approveApplication(app)} size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                            <CheckCircle className="w-4 h-4 mr-1" /> Approve
                          </Button>
                          <Button onClick={() => rejectApplication(app)} size="sm" variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10">
                            <XCircle className="w-4 h-4 mr-1" /> Reject
                          </Button>
                        </div>
                      )}
                      {app.status !== 'pending' && (
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${app.status === 'approved' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                          {app.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Active Drivers Tab */}
        {activeTab === 'drivers' && (
          <div>
            {(() => {
              const driverUsers = filtered.filter(u => u.roles.includes('driver'));
              return driverUsers.length === 0 ? (
                <div className="bg-card rounded-2xl border border-border p-12 text-center">
                  <Truck className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                  <p className="text-muted-foreground">No active drivers</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {driverUsers.map(u => (
                    <div key={u.id} className="bg-card rounded-2xl border border-border p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                          <Truck className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-foreground font-bold">{u.name || 'Unnamed'}</p>
                          <p className="text-muted-foreground text-xs">{u.email}</p>
                        </div>
                      </div>
                      <div className="space-y-1.5 text-xs text-muted-foreground">
                        {u.phone && <p className="flex items-center gap-1.5"><Phone className="w-3 h-3" />{u.phone}</p>}
                        {u.assigned_branch && <p className="flex items-center gap-1.5">📍 {u.assigned_branch}</p>}
                        <p className="flex items-center gap-1.5">Joined {new Date(u.created_at).toLocaleDateString('en-ZA')}</p>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-3">
                        {u.roles.map(role => (
                          <span key={role} className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${ROLE_COLORS[role]}`}>{role}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
