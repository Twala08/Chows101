import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  DollarSign, Package, Clock, Check, Truck, Search, User, Store, Plus,
  TrendingUp, TrendingDown, ShoppingBag, AlertTriangle, Activity, Calendar,
  BarChart3, PieChart, Users, MapPin, RefreshCw, XCircle
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart as RePieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import type { Tables } from '@/integrations/supabase/types';


function StatCard({ title, value, icon: Icon, color, trend }: { title: string; value: string | number; icon: any; color: string; trend?: { value: string; positive: boolean } }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl p-5 border border-border">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-xs uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-black text-foreground mt-1">{value}</p>
          {trend && (
            <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${trend.positive ? 'text-green-400' : 'text-red-400'}`}>
              {trend.positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {trend.value}
            </div>
          )}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}><Icon className="w-5 h-5 text-white" /></div>
      </div>
    </motion.div>
  );
}

interface StoreRow { id: string; name: string; address: string | null; branch_key: string; created_at: string; }

const STATUS_COLORS: Record<string, string> = {
  Received: '#f97316', Preparing: '#eab308', 'Ready for Pickup': '#3b82f6',
  'In Transit': '#8b5cf6', Delivered: '#22c55e', Cancelled: '#ef4444',
};

const PIE_COLORS = ['#f97316', '#eab308', '#3b82f6', '#8b5cf6', '#22c55e', '#ef4444'];

export default function AdminDashboard() {
  const { user, hasRole, loading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Tables<'orders'>[]>([]);
  const [drivers, setDrivers] = useState<Tables<'drivers'>[]>([]);
  const [profiles, setProfiles] = useState<Tables<'profiles'>[]>([]);
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('today');
  const [addStoreOpen, setAddStoreOpen] = useState(false);
  const [newStore, setNewStore] = useState({ name: '', address: '', branch_key: '' });
  const [addingStore, setAddingStore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user || !hasRole('admin')) { navigate('/'); return; }
    fetchData();
    const channel = supabase.channel('admin-all')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => fetchData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'drivers' }, () => fetchData())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, loading]);

  const fetchData = async () => {
    const [ordersRes, driversRes, storesRes, profilesRes] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('drivers').select('*'),
      supabase.from('stores').select('*').order('created_at', { ascending: true }),
      supabase.from('profiles').select('*'),
    ]);
    setOrders(ordersRes.data || []);
    setDrivers(driversRes.data || []);
    setStores((storesRes.data as StoreRow[]) || []);
    setProfiles(profilesRes.data || []);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
    toast.success('Dashboard refreshed');
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    const { error } = await supabase.from('orders').update({ status: newStatus as any }).eq('id', orderId);
    if (error) toast.error('Failed'); else toast.success(`Updated to ${newStatus}`);
  };

  const handleAddStore = async () => {
    if (!newStore.name || !newStore.branch_key) { toast.error('Name and branch key are required'); return; }
    setAddingStore(true);
    const { error } = await supabase.from('stores').insert({
      name: newStore.name, address: newStore.address || null, branch_key: newStore.branch_key,
    } as any);
    if (error) { toast.error(error.message.includes('unique') ? 'Branch key already exists' : error.message); }
    else { toast.success(`Store "${newStore.name}" added!`); setNewStore({ name: '', address: '', branch_key: '' }); setAddStoreOpen(false); fetchData(); }
    setAddingStore(false);
  };

  // Date filtering
  const getDateFilter = () => {
    const now = new Date();
    switch (dateRange) {
      case 'today': return new Date(now.getFullYear(), now.getMonth(), now.getDate());
      case 'week': { const d = new Date(now); d.setDate(d.getDate() - 7); return d; }
      case 'month': { const d = new Date(now); d.setMonth(d.getMonth() - 1); return d; }
      case 'all': return new Date(0);
      default: return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }
  };

  const branchOrders = selectedBranch === 'all' ? orders : orders.filter(o => o.branch === selectedBranch);
  const dateFilterStart = getDateFilter();
  const periodOrders = branchOrders.filter(o => new Date(o.created_at) >= dateFilterStart);
  const todayOrders = branchOrders.filter(o => new Date(o.created_at).toDateString() === new Date().toDateString());

  // Stats
  const periodRevenue = periodOrders.reduce((s, o) => s + Number(o.total), 0);
  const todayRevenue = todayOrders.reduce((s, o) => s + Number(o.total), 0);
  const pending = periodOrders.filter(o => !['Delivered', 'Cancelled'].includes(o.status));
  const delivered = periodOrders.filter(o => o.status === 'Delivered');
  const cancelled = periodOrders.filter(o => o.status === 'Cancelled');
  const cancellationRate = periodOrders.length > 0 ? ((cancelled.length / periodOrders.length) * 100).toFixed(1) : '0';
  const avgOrderValue = periodOrders.length > 0 ? (periodRevenue / periodOrders.length).toFixed(2) : '0.00';
  const avgDeliveryFee = periodOrders.length > 0 ? (periodOrders.reduce((s, o) => s + Number(o.delivery_fee), 0) / periodOrders.length).toFixed(2) : '0.00';

  // Revenue by day (respects dateRange)
  const revenueByDay = useMemo(() => {
    const days: { date: string; revenue: number; orders: number }[] = [];
    const numDays = dateRange === 'today' ? 1 : dateRange === 'week' ? 7 : dateRange === 'month' ? 30 : 30;
    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const dateStr = d.toDateString();
      const dayOrders = branchOrders.filter(o => new Date(o.created_at).toDateString() === dateStr);
      days.push({
        date: numDays <= 7
          ? d.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric' })
          : d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' }),
        revenue: dayOrders.reduce((s, o) => s + Number(o.total), 0),
        orders: dayOrders.length,
      });
    }
    return days;
  }, [branchOrders, dateRange]);

  // Orders by status
  const ordersByStatus = useMemo(() => {
    const statuses = ['Received', 'Preparing', 'Ready for Pickup', 'In Transit', 'Delivered', 'Cancelled'];
    return statuses.map(s => ({ name: s, value: periodOrders.filter(o => o.status === s).length })).filter(s => s.value > 0);
  }, [periodOrders]);

  // Top products
  const topProducts = useMemo(() => {
    const productMap: Record<string, { name: string; quantity: number; revenue: number }> = {};
    periodOrders.forEach(o => {
      (o.items as any[])?.forEach((item: any) => {
        const key = item.product_name || item.name;
        if (!productMap[key]) productMap[key] = { name: key, quantity: 0, revenue: 0 };
        productMap[key].quantity += item.quantity || 1;
        productMap[key].revenue += (item.price || 0) * (item.quantity || 1);
      });
    });
    return Object.values(productMap).sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  }, [periodOrders]);

  // Peak hours
  const peakHours = useMemo(() => {
    const hours: Record<number, number> = {};
    periodOrders.forEach(o => {
      const h = new Date(o.created_at).getHours();
      hours[h] = (hours[h] || 0) + 1;
    });
    return Array.from({ length: 24 }, (_, i) => ({
      hour: `${i.toString().padStart(2, '0')}:00`,
      orders: hours[i] || 0,
    }));
  }, [periodOrders]);

  // Recent activity
  const recentActivity = useMemo(() => {
    return branchOrders.slice(0, 8).map(o => ({
      id: o.id,
      text: `${o.customer_name} — ${o.status}`,
      time: new Date(o.created_at).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' }),
      date: new Date(o.created_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' }),
      status: o.status,
      total: Number(o.total),
    }));
  }, [branchOrders]);

  const filtered = periodOrders
    .filter(o => statusFilter === 'all' || o.status === statusFilter)
    .filter(o => o.id.includes(searchQuery) || o.customer_name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-black text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              {selectedBranch === 'all' ? 'All stores' : stores.find(s => s.branch_key === selectedBranch)?.name} • {profiles.length} customers • {drivers.length} drivers
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-32 bg-muted border-border text-foreground">
                <Calendar className="w-3 h-3 mr-1 text-primary" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">Last 7 days</SelectItem>
                <SelectItem value="month">Last 30 days</SelectItem>
                <SelectItem value="all">All time</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedBranch} onValueChange={setSelectedBranch}>
              <SelectTrigger className="w-48 bg-muted border-border text-foreground">
                <Store className="w-3 h-3 mr-1 text-primary" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stores</SelectItem>
                {stores.map(s => <SelectItem key={s.id} value={s.branch_key}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button size="icon" variant="outline" onClick={handleRefresh} className="border-border text-muted-foreground hover:text-foreground">
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/admin/products')} className="border-border text-foreground hover:bg-muted"><Package className="w-4 h-4 mr-1" /> Menu</Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/admin/users')} className="border-border text-foreground hover:bg-muted"><Users className="w-4 h-4 mr-1" /> Users</Button>
            <Dialog open={addStoreOpen} onOpenChange={setAddStoreOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground"><Plus className="w-4 h-4 mr-1" /> Add Store</Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader><DialogTitle className="text-foreground">Add New Store</DialogTitle></DialogHeader>
                <div className="space-y-4 pt-2">
                  <div><label className="text-sm text-muted-foreground mb-1 block">Store Name *</label><Input value={newStore.name} onChange={e => setNewStore(p => ({ ...p, name: e.target.value }))} placeholder="CHOWZ Sandton" className="bg-muted border-border text-foreground h-12" /></div>
                  <div><label className="text-sm text-muted-foreground mb-1 block">Branch Key *</label><Input value={newStore.branch_key} onChange={e => setNewStore(p => ({ ...p, branch_key: e.target.value }))} placeholder="Sandton" className="bg-muted border-border text-foreground h-12" /><p className="text-xs text-muted-foreground mt-1">Unique identifier for order routing</p></div>
                  <div><label className="text-sm text-muted-foreground mb-1 block">Address</label><Input value={newStore.address} onChange={e => setNewStore(p => ({ ...p, address: e.target.value }))} placeholder="Sandton, Johannesburg" className="bg-muted border-border text-foreground h-12" /></div>
                  <Button onClick={handleAddStore} disabled={addingStore} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-12">{addingStore ? 'Adding...' : 'Add Store'}</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Store pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button onClick={() => setSelectedBranch('all')} className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedBranch === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
            All ({orders.length})
          </button>
          {stores.map(s => {
            const count = orders.filter(o => o.branch === s.branch_key).length;
            return (
              <button key={s.id} onClick={() => setSelectedBranch(s.branch_key)} className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedBranch === s.branch_key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
                {s.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Stat cards — 6 */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          <StatCard title="Revenue" value={`R ${periodRevenue.toFixed(0)}`} icon={DollarSign} color="bg-green-600" />
          <StatCard title="Orders" value={periodOrders.length} icon={Package} color="bg-blue-600" />
          <StatCard title="Pending" value={pending.length} icon={Clock} color="bg-orange-600" />
          <StatCard title="Delivered" value={delivered.length} icon={Check} color="bg-primary" />
          <StatCard title="Avg Order" value={`R ${avgOrderValue}`} icon={ShoppingBag} color="bg-purple-600" />
          <StatCard title="Cancel Rate" value={`${cancellationRate}%`} icon={XCircle} color="bg-red-600" />
        </div>

        {/* Charts row */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Revenue chart */}
          <div className="lg:col-span-2 bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-foreground font-bold flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" /> Revenue ({dateRange === 'today' ? 'Today' : dateRange === 'week' ? '7 days' : dateRange === 'month' ? '30 days' : 'All time'})</h3>
            </div>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueByDay}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(352, 83%, 49%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(352, 83%, 49%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fill: 'hsl(0,0%,60%)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'hsl(0,0%,60%)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `R${v}`} />
                  <Tooltip contentStyle={{ background: 'hsl(0,0%,10%)', border: '1px solid hsl(0,0%,20%)', borderRadius: 12, color: '#fff' }} formatter={(v: number) => [`R ${v.toFixed(2)}`, 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(352, 83%, 49%)" fill="url(#revGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Order status pie */}
          <div className="bg-card rounded-2xl p-6 border border-border">
            <h3 className="text-foreground font-bold mb-4 flex items-center gap-2"><PieChart className="w-4 h-4 text-primary" /> Order Status</h3>
            {ordersByStatus.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No orders in period</p>
            ) : (
              <>
                <div className="h-[160px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie data={ordersByStatus} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                        {ordersByStatus.map((entry, i) => <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: 'hsl(0,0%,10%)', border: '1px solid hsl(0,0%,20%)', borderRadius: 12, color: '#fff' }} />
                    </RePieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1 mt-2">
                  {ordersByStatus.map(s => (
                    <div key={s.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.name] }} />
                        <span className="text-muted-foreground">{s.name}</span>
                      </div>
                      <span className="text-foreground font-medium">{s.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Peak hours + Top products */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-card rounded-2xl p-6 border border-border">
            <h3 className="text-foreground font-bold mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-primary" /> Peak Hours</h3>
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={peakHours.filter(h => h.orders > 0)}>
                  <XAxis dataKey="hour" tick={{ fill: 'hsl(0,0%,60%)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'hsl(0,0%,60%)', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: 'hsl(0,0%,10%)', border: '1px solid hsl(0,0%,20%)', borderRadius: 12, color: '#fff' }} />
                  <Bar dataKey="orders" fill="hsl(352, 83%, 49%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-card rounded-2xl p-6 border border-border">
            <h3 className="text-foreground font-bold mb-4 flex items-center gap-2"><ShoppingBag className="w-4 h-4 text-primary" /> Top Products</h3>
            {topProducts.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No product data</p>
            ) : (
              <div className="space-y-3">
                {topProducts.map((p, i) => (
                  <div key={p.name} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-muted-foreground w-5">#{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground text-sm font-medium truncate">{p.name}</p>
                      <div className="w-full bg-muted rounded-full h-1.5 mt-1">
                        <div className="bg-primary h-1.5 rounded-full" style={{ width: `${(p.quantity / (topProducts[0]?.quantity || 1)) * 100}%` }} />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-foreground text-sm font-bold">{p.quantity}×</p>
                      <p className="text-muted-foreground text-xs">R {p.revenue.toFixed(0)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main content: Orders + Sidebar */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-card rounded-2xl border border-border overflow-hidden">
              <div className="p-4 border-b border-border">
                <h2 className="text-lg font-bold text-foreground mb-4">
                  Orders {selectedBranch !== 'all' && `— ${stores.find(s => s.branch_key === selectedBranch)?.name}`}
                </h2>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search orders..." className="pl-10 bg-muted border-border text-foreground" />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40 bg-muted border-border text-foreground"><SelectValue placeholder="Filter status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      {['Received', 'Preparing', 'Ready for Pickup', 'In Transit', 'Delivered', 'Cancelled'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-3 text-muted-foreground text-xs font-medium">Order</th>
                      <th className="text-left p-3 text-muted-foreground text-xs font-medium">Customer</th>
                      <th className="text-left p-3 text-muted-foreground text-xs font-medium">Branch</th>
                      <th className="text-left p-3 text-muted-foreground text-xs font-medium">Status</th>
                      <th className="text-left p-3 text-muted-foreground text-xs font-medium">Total</th>
                      <th className="text-left p-3 text-muted-foreground text-xs font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No orders found</td></tr>
                    ) : filtered.slice(0, 50).map(order => (
                      <tr key={order.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                        <td className="p-3 font-mono text-foreground text-xs">#{order.id.slice(0, 8)}</td>
                        <td className="p-3 text-foreground text-sm">{order.customer_name}</td>
                        <td className="p-3 text-muted-foreground text-xs">{order.branch || '—'}</td>
                        <td className="p-3">
                          <Select value={order.status} onValueChange={v => updateOrderStatus(order.id, v)}>
                            <SelectTrigger className="w-36 h-7 text-xs bg-muted border-border text-foreground"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {['Received', 'Preparing', 'Ready for Pickup', 'In Transit', 'Delivered', 'Cancelled'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="p-3 text-foreground font-bold text-xs">R {Number(order.total).toFixed(2)}</td>
                        <td className="p-3 text-muted-foreground text-xs">{new Date(order.created_at).toLocaleString('en-ZA', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filtered.length > 50 && (
                <div className="p-3 text-center border-t border-border">
                  <p className="text-muted-foreground text-xs">Showing 50 of {filtered.length} orders</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {/* Stores */}
            <div className="bg-card rounded-2xl p-5 border border-border">
              <h3 className="text-foreground font-bold mb-3 flex items-center gap-2"><Store className="w-4 h-4 text-primary" /> Stores ({stores.length})</h3>
              <div className="space-y-2">
                {stores.map(s => {
                  const storeOrders = orders.filter(o => o.branch === s.branch_key);
                  const storeRevenue = storeOrders.reduce((sum, o) => sum + Number(o.total), 0);
                  const storeToday = storeOrders.filter(o => new Date(o.created_at).toDateString() === new Date().toDateString());
                  return (
                    <button key={s.id} onClick={() => setSelectedBranch(s.branch_key)}
                      className={`w-full text-left p-3 rounded-xl border transition-colors ${selectedBranch === s.branch_key ? 'bg-primary/10 border-primary/30' : 'bg-muted border-border hover:border-primary/20'}`}>
                      <div className="flex items-center justify-between">
                        <p className="text-foreground font-semibold text-sm">{s.name}</p>
                        <span className="text-primary font-bold text-sm">R {storeRevenue.toFixed(0)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{s.address}</p>
                      <div className="flex gap-3 mt-1.5 text-xs text-muted-foreground">
                        <span>{storeOrders.length} total</span>
                        <span>{storeToday.length} today</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recent activity */}
            <div className="bg-card rounded-2xl p-5 border border-border">
              <h3 className="text-foreground font-bold mb-3 flex items-center gap-2"><Activity className="w-4 h-4 text-primary" /> Recent Activity</h3>
              {recentActivity.length === 0 ? (
                <p className="text-muted-foreground text-sm text-center py-4">No recent activity</p>
              ) : (
                <div className="space-y-2">
                  {recentActivity.map(a => (
                    <div key={a.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: STATUS_COLORS[a.status] || '#666' }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-foreground text-xs truncate">{a.text}</p>
                        <p className="text-muted-foreground text-[10px]">{a.date} {a.time}</p>
                      </div>
                      <span className="text-foreground text-xs font-bold">R {a.total.toFixed(0)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Drivers */}
            <div className="bg-card rounded-2xl p-5 border border-border">
              <h3 className="text-foreground font-bold mb-3 flex items-center gap-2"><Truck className="w-4 h-4 text-primary" /> Drivers ({drivers.length})</h3>
              {drivers.length === 0 ? (
                <p className="text-muted-foreground text-sm">No drivers registered</p>
              ) : drivers.map(driver => (
                <div key={driver.id} className="flex items-center justify-between p-2.5 bg-muted rounded-xl mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center"><User className="w-3.5 h-3.5 text-primary-foreground" /></div>
                    <div>
                      <p className="text-foreground font-medium text-sm">{driver.name}</p>
                      <p className={`text-[10px] font-medium ${driver.status === 'Available' ? 'text-green-400' : driver.status === 'Busy' ? 'text-orange-400' : 'text-muted-foreground'}`}>{driver.status}</p>
                    </div>
                  </div>
                  {driver.assigned_location && <span className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{driver.assigned_location}</span>}
                </div>
              ))}
            </div>

            {/* Customers */}
            <div className="bg-card rounded-2xl p-5 border border-border">
              <h3 className="text-foreground font-bold mb-3 flex items-center gap-2"><Users className="w-4 h-4 text-primary" /> Customers ({profiles.length})</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Total Customers</span><span className="text-foreground font-bold">{profiles.length}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">With Address</span><span className="text-foreground font-bold">{profiles.filter(p => p.delivery_address).length}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Avg Delivery Fee</span><span className="text-foreground font-bold">R {avgDeliveryFee}</span></div>
              </div>
            </div>

            {/* Financial */}
            <div className="bg-card rounded-2xl p-5 border border-border">
              <h3 className="text-foreground font-bold mb-3 flex items-center gap-2"><DollarSign className="w-4 h-4 text-primary" /> Financials</h3>
              <div className="space-y-3">
                <div className="flex justify-between"><span className="text-muted-foreground text-sm">Period Revenue</span><span className="text-xl font-black text-primary">R {periodRevenue.toFixed(2)}</span></div>
                <div className="h-px bg-border" />
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Today</span><span className="text-foreground font-bold">R {todayRevenue.toFixed(2)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Delivery Fees</span><span className="text-foreground font-bold">R {periodOrders.reduce((s, o) => s + Number(o.delivery_fee), 0).toFixed(2)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotals</span><span className="text-foreground font-bold">R {periodOrders.reduce((s, o) => s + Number(o.subtotal), 0).toFixed(2)}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
