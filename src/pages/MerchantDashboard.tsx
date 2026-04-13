import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, Package, ChefHat, Check, Clock, MessageSquare, User, Phone, MapPin, FileText, Bell, TrendingUp, Timer, ChevronDown, ChevronUp, RefreshCw, History, Truck, Store, UtensilsCrossed, Send } from 'lucide-react';
import KitchenMenuManager from '@/components/kitchen/KitchenMenuManager';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';

// Old mock data removed — using centralized demo data from demoData.ts

function timeAgo(date: string) {
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  return `${Math.floor(diff / 3600)}h ${Math.floor((diff % 3600) / 60)}m`;
}

function urgencyColor(date: string) {
  const mins = (Date.now() - new Date(date).getTime()) / 60000;
  if (mins > 30) return 'text-destructive animate-pulse';
  if (mins > 15) return 'text-orange-500';
  return 'text-muted-foreground';
}

export default function MerchantDashboard({ branch }: { branch?: string }) {
  const { user, hasRole, profile } = useAuth();
  const navigate = useNavigate();
  const fixedBranch = branch || profile?.assigned_branch || 'Fourways';
  const [selectedBranch] = useState(fixedBranch);
  const [orders, setOrders] = useState<Tables<'orders'>[]>([]);
  const [completedOrders, setCompletedOrders] = useState<Tables<'orders'>[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [noteDialog, setNoteDialog] = useState<{ orderId: string; note: string } | null>(null);
  const [msgDialog, setMsgDialog] = useState<{ orderId: string; customerName: string } | null>(null);
  const [msgContent, setMsgContent] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!user) return;
    fetchOrders();
    fetchCompletedOrders();
    const channel = supabase.channel('merchant-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders();
        fetchCompletedOrders();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, selectedBranch]);

  // Live timer tick every 30s
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    let query = supabase.from('orders').select('*')
      .in('status', ['Received', 'Preparing', 'Ready for Pickup'])
      .eq('branch', fixedBranch)
      .order('created_at', { ascending: false });
    const { data } = await query;
    setOrders(data || []);
    setLoading(false);
  };

  const fetchCompletedOrders = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { data } = await supabase.from('orders').select('*')
      .in('status', ['In Transit', 'Delivered', 'Cancelled'])
      .eq('branch', fixedBranch)
      .gte('created_at', today.toISOString())
      .order('created_at', { ascending: false });
    setCompletedOrders(data || []);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchOrders(), fetchCompletedOrders()]);
    setRefreshing(false);
    toast.success('Refreshed');
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    const order = orders.find(o => o.id === orderId);
    console.log('Updating order', orderId, 'to', newStatus);
    const { error, data } = await supabase.from('orders').update({ status: newStatus as any }).eq('id', orderId).select();
    console.log('Update result:', { error, data });
    if (error) { toast.error(`Failed to update: ${error.message}`); return; }
    if (!data || data.length === 0) { toast.error('Update blocked by permissions — check your role'); return; }
    toast.success(`Order → ${newStatus}`);
    // Immediately refresh orders so the card moves columns
    fetchOrders();
    fetchCompletedOrders();
    if (newStatus === 'Ready for Pickup' && user) {
      const isDelivery = order?.delivery_type === 'delivery';
      const msgContent = isDelivery
        ? `🔔 Order #${orderId.slice(0, 8)} is ready — calling for a driver now!`
        : `🔔 Order #${orderId.slice(0, 8)} is ready for collection at ${selectedBranch}!`;
      await supabase.from('messages').insert({
        order_id: orderId, sender_id: user.id, sender_type: 'merchant', sender_name: 'Kitchen',
        content: msgContent,
      });
    }
  };

  const updateNote = async () => {
    if (!noteDialog) return;
    const { error } = await supabase.from('orders').update({ notes: noteDialog.note } as any).eq('id', noteDialog.orderId);
    if (error) toast.error('Failed'); else toast.success('Note saved');
    setNoteDialog(null);
    fetchOrders();
  };

  const grouped = {
    received: orders.filter(o => o.status === 'Received'),
    preparing: orders.filter(o => o.status === 'Preparing'),
    ready: orders.filter(o => o.status === 'Ready for Pickup'),
  };

  const todayAll = useMemo(() => {
    const all = [...orders, ...completedOrders];
    return all.filter(o => new Date(o.created_at).toDateString() === new Date().toDateString());
  }, [orders, completedOrders]);

  const stats = useMemo(() => {
    const revenue = todayAll.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + Number(o.total), 0);
    const completed = todayAll.filter(o => o.status === 'Delivered').length;
    const cancelled = todayAll.filter(o => o.status === 'Cancelled').length;
    const avgOrderValue = todayAll.length > 0 ? revenue / Math.max(todayAll.filter(o => o.status !== 'Cancelled').length, 1) : 0;
    const avgPrepMins = 0; // would need timestamps per status change
    return { revenue, total: todayAll.length, completed, cancelled, active: orders.length, avgOrderValue };
  }, [todayAll, orders]);

  const OrderCard = ({ order, action, actionLabel }: { order: Tables<'orders'>; action: () => void; actionLabel: string }) => {
    const isExpanded = expandedOrder === order.id;
    const items = order.items as any[];
    return (
      <div className="bg-card rounded-xl border border-border overflow-hidden transition-all">
        {/* Header */}
        <div
          className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
          onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
        >
          <div className="flex justify-between items-start mb-1">
            <div className="flex items-center gap-2">
              <p className="font-mono text-foreground font-bold text-sm">#{order.id.slice(0, 8)}</p>
              <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${order.delivery_type === 'pickup' ? 'border-primary/50 text-primary' : 'border-border text-muted-foreground'}`}>
                {order.delivery_type === 'pickup' ? <><Store className="w-2.5 h-2.5 mr-0.5" />Pickup</> : <><Truck className="w-2.5 h-2.5 mr-0.5" />Delivery</>}
              </Badge>
              <div className={`flex items-center gap-1 text-xs ${urgencyColor(order.created_at)}`}>
                <Timer className="w-3 h-3" />
                {timeAgo(order.created_at)}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-foreground font-bold text-sm">R {Number(order.total).toFixed(2)}</p>
              {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
            </div>
          </div>
          <p className="text-foreground text-sm font-medium">{order.customer_name}</p>
          <p className="text-muted-foreground text-xs mt-1 line-clamp-1">
            {items.map((i: any) => `${i.quantity}× ${i.product_name}${i.include_cutlery ? ' 🍴' : ''}`).join(' · ')}
          </p>
          {order.notes && (
            <div className="mt-2 px-2 py-1 rounded bg-primary/10 border border-primary/20">
              <p className="text-xs text-primary"><FileText className="w-3 h-3 inline mr-1" />Note: {order.notes}</p>
            </div>
          )}
          {order.allergy_notes && (
            <div className="mt-2 px-2 py-1 rounded bg-destructive/10 border border-destructive/20">
              <p className="text-xs text-destructive font-semibold">⚠️ Allergy: {order.allergy_notes}</p>
            </div>
          )}
        </div>

        {/* Expanded details */}
        {isExpanded && (
          <div className="border-t border-border px-4 pb-4 pt-3 bg-muted/30 space-y-3">
            {/* Item breakdown */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Items</p>
              <div className="space-y-1.5">
                {items.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between text-sm">
                    <div className="flex items-center gap-1.5">
                      <span className="text-foreground">{item.quantity}× {item.product_name}</span>
                      {item.include_cutlery && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/40 text-primary gap-0.5">
                          <UtensilsCrossed className="w-2.5 h-2.5" />Cutlery
                        </Badge>
                      )}
                    </div>
                    <span className="text-muted-foreground">R {(Number(item.price) * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border mt-2 pt-2 flex justify-between text-sm font-semibold">
                <span className="text-foreground">Total</span>
                <span className="text-foreground">R {Number(order.total).toFixed(2)}</span>
              </div>
            </div>

            {/* Customer info */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Customer</p>
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2 text-foreground"><User className="w-3.5 h-3.5 text-muted-foreground" />{order.customer_name}</div>
                {order.customer_phone && <div className="flex items-center gap-2 text-foreground"><Phone className="w-3.5 h-3.5 text-muted-foreground" />{order.customer_phone}</div>}
                <div className="flex items-center gap-2 text-foreground"><MapPin className="w-3.5 h-3.5 text-muted-foreground" />{order.delivery_address}</div>
              </div>
            </div>

            {/* Payment */}
            <div className="flex items-center gap-2">
              <Badge variant={order.payment_status === 'paid' ? 'default' : 'secondary'} className="text-xs">
                {order.payment_status || 'pending'}
              </Badge>
              {order.payment_reference && <span className="text-xs text-muted-foreground">Ref: {order.payment_reference}</span>}
            </div>

            {/* Driver info */}
            {order.driver_id && (
              <div className="flex items-center gap-2 text-sm text-green-600">
                <Check className="w-4 h-4" /> Driver assigned
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <Button size="sm" variant="outline" className="flex-1 text-xs" onClick={() => setNoteDialog({ orderId: order.id, note: order.notes || '' })}>
                <MessageSquare className="w-3 h-3 mr-1" /> Add Note
              </Button>
              <Button size="sm" variant="outline" className="flex-1 text-xs" onClick={() => { setMsgDialog({ orderId: order.id, customerName: order.customer_name }); setMsgContent(''); }}>
                <Send className="w-3 h-3 mr-1" /> Message Customer
              </Button>
              {order.customer_phone && (
                <Button size="sm" variant="outline" className="text-xs" asChild>
                  <a href={`tel:${order.customer_phone}`}><Phone className="w-3 h-3" /></a>
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Action button */}
        <div className="px-4 pb-4 pt-1">
          {actionLabel ? (
            <Button onClick={action} size="sm" className="w-full">{actionLabel}</Button>
          ) : order.delivery_type === 'pickup' ? (
            <div className="text-center py-2 rounded-lg bg-primary/10 border border-primary/30">
              <p className="text-xs text-primary font-semibold"><Store className="w-3 h-3 inline mr-1" />Waiting for customer to collect</p>
              <Button size="sm" variant="outline" className="mt-2 text-xs w-full" onClick={() => updateStatus(order.id, 'Delivered')}>
                Mark Collected
              </Button>
            </div>
          ) : (
            <div className="text-center py-2 rounded-lg bg-primary/10 border border-primary/30">
              <p className="text-xs text-primary font-semibold"><Truck className="w-3 h-3 inline mr-1" />Waiting for driver</p>
              {order.driver_id && <p className="text-xs text-foreground mt-1">✓ Driver assigned</p>}
            </div>
          )}
        </div>
      </div>
    );
  };

  const columns = [
    { title: 'New Orders', items: grouped.received, icon: Package, color: 'bg-orange-600', action: (o: Tables<'orders'>) => () => updateStatus(o.id, 'Preparing'), label: 'Start Preparing' },
    { title: 'Preparing', items: grouped.preparing, icon: ChefHat, color: 'bg-yellow-600', action: (o: Tables<'orders'>) => () => updateStatus(o.id, 'Ready for Pickup'), label: 'Mark Ready' },
    { title: 'Ready for Pickup', items: grouped.ready, icon: Check, color: 'bg-primary', action: () => () => {}, label: '' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-black text-foreground">CHOWZ {fixedBranch} Kitchen</h1>
            <p className="text-muted-foreground text-sm mt-1">Real-time order management</p>
          </div>
          <div className="flex items-center gap-3">
            <Button size="sm" variant="outline" onClick={handleRefresh} disabled={refreshing}>
              <RefreshCw className={`w-4 h-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
            </Button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {[
            { label: 'Revenue', value: `R ${stats.revenue.toFixed(0)}`, icon: DollarSign, color: 'text-green-600' },
            { label: 'Active', value: stats.active, icon: Clock, color: 'text-orange-500' },
            { label: 'Total Orders', value: stats.total, icon: Package, color: 'text-primary' },
            { label: 'Completed', value: stats.completed, icon: Check, color: 'text-green-600' },
            { label: 'Avg Value', value: `R ${stats.avgOrderValue.toFixed(0)}`, icon: TrendingUp, color: 'text-primary' },
          ].map(s => (
            <div key={s.label} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
              <div className={`${s.color}`}><s.icon className="w-5 h-5" /></div>
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-lg font-bold text-foreground">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Urgent alerts */}
        {grouped.received.length > 0 && (
          <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-3 mb-6 flex items-center gap-3">
            <Bell className="w-5 h-5 text-orange-500 animate-pulse" />
            <p className="text-sm text-foreground font-medium">
              {grouped.received.length} new order{grouped.received.length > 1 ? 's' : ''} waiting to be accepted!
            </p>
          </div>
        )}

        <Tabs defaultValue="active" className="space-y-4">
          <TabsList>
            <TabsTrigger value="active" className="gap-2">
              <ChefHat className="w-4 h-4" /> Active Orders
              {orders.length > 0 && <Badge variant="secondary" className="ml-1 text-xs">{orders.length}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="completed" className="gap-2">
              <History className="w-4 h-4" /> Today's Completed
              {completedOrders.length > 0 && <Badge variant="secondary" className="ml-1 text-xs">{completedOrders.length}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="menu" className="gap-2">
              <UtensilsCrossed className="w-4 h-4" /> Menu Management
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {columns.map(col => (
                <div key={col.title}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 ${col.color} rounded-lg flex items-center justify-center`}>
                      <col.icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-foreground">{col.title}</h2>
                      <p className="text-muted-foreground text-xs">{col.items.length} order{col.items.length !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {col.items.length === 0 ? (
                      <div className="bg-card rounded-xl p-8 border border-border text-center">
                        <col.icon className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
                        <p className="text-muted-foreground text-sm">No orders</p>
                      </div>
                    ) : col.items.map(order => (
                      <OrderCard key={order.id} order={order} action={col.action(order)} actionLabel={col.label} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="completed">
            <div className="space-y-3">
              {completedOrders.length === 0 ? (
                <div className="bg-card rounded-xl p-12 border border-border text-center">
                  <History className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
                  <p className="text-muted-foreground">No completed orders today yet</p>
                </div>
              ) : completedOrders.map(order => (
                <div key={order.id} className="bg-card rounded-xl p-4 border border-border flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <p className="font-mono text-sm text-foreground font-bold">#{order.id.slice(0, 8)}</p>
                    <p className="text-sm text-foreground">{order.customer_name}</p>
                    <p className="text-xs text-muted-foreground">{(order.items as any[]).map((i: any) => `${i.quantity}× ${i.product_name}`).join(' · ')}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={order.status === 'Delivered' ? 'default' : order.status === 'Cancelled' ? 'destructive' : 'secondary'} className="text-xs">
                      {order.status}
                    </Badge>
                    <p className="text-sm font-bold text-foreground">R {Number(order.total).toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="menu">
            <KitchenMenuManager branch={fixedBranch} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Note dialog */}
      <Dialog open={!!noteDialog} onOpenChange={open => !open && setNoteDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Order Note</DialogTitle></DialogHeader>
          <Textarea
            value={noteDialog?.note || ''}
            onChange={e => setNoteDialog(prev => prev ? { ...prev, note: e.target.value } : null)}
            placeholder="Add preparation notes, allergies, special requests..."
            rows={4}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setNoteDialog(null)}>Cancel</Button>
            <Button onClick={updateNote}>Save Note</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Message Customer dialog */}
      <Dialog open={!!msgDialog} onOpenChange={open => !open && setMsgDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Message Customer</DialogTitle>
            <DialogDescription>Send a message to {msgDialog?.customerName}</DialogDescription>
          </DialogHeader>
          <Textarea
            value={msgContent}
            onChange={e => setMsgContent(e.target.value)}
            placeholder="e.g. We're out of Sprite, would you like Coke instead?"
            rows={3}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setMsgDialog(null)}>Cancel</Button>
            <Button onClick={async () => {
              if (!msgDialog || !msgContent.trim() || !user) return;
              const { error } = await supabase.from('messages').insert({
                order_id: msgDialog.orderId,
                sender_id: user.id,
                sender_type: 'merchant',
                sender_name: `Kitchen (${fixedBranch})`,
                content: msgContent.trim(),
              });
              if (error) toast.error('Failed to send message');
              else { toast.success('Message sent to customer'); setMsgDialog(null); setMsgContent(''); }
            }}>
              <Send className="w-4 h-4 mr-1" /> Send Message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
