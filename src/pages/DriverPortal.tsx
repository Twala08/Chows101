import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Truck, Package, User, Send, DollarSign, TrendingUp, Calendar, MapPin, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';



// Simple coordinate lookup for demo addresses (approximate JHB coords)
const ADDRESS_COORDS: Record<string, [number, number]> = {
  'sandton': [-26.107, 28.057],
  'rivonia': [-26.057, 28.062],
  'fourways': [-26.018, 28.009],
  'rosebank': [-26.147, 28.043],
  'randburg': [-26.094, 27.999],
  'melrose': [-26.148, 28.068],
  'blackheath': [-26.094, 27.960],
  'parktown': [-26.173, 28.041],
};

function getApproxCoords(address: string): [number, number] | null {
  const lower = address.toLowerCase();
  for (const [key, coords] of Object.entries(ADDRESS_COORDS)) {
    if (lower.includes(key)) return coords;
  }
  return null;
}

function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = (b[0] - a[0]) * Math.PI / 180;
  const dLon = (b[1] - a[1]) * Math.PI / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

interface OrderGroup {
  label: string;
  orders: Tables<'orders'>[];
  totalFee: number;
}

function groupNearbyOrders(orders: Tables<'orders'>[], radiusKm = 2): OrderGroup[] {
  const assigned = new Set<string>();
  const groups: OrderGroup[] = [];

  for (const order of orders) {
    if (assigned.has(order.id)) continue;
    const coordsA = getApproxCoords(order.delivery_address);
    const group: Tables<'orders'>[] = [order];
    assigned.add(order.id);

    if (coordsA) {
      for (const other of orders) {
        if (assigned.has(other.id)) continue;
        const coordsB = getApproxCoords(other.delivery_address);
        if (coordsB && haversineKm(coordsA, coordsB) <= radiusKm) {
          group.push(other);
          assigned.add(other.id);
        }
      }
    }

    if (group.length > 1) {
      groups.push({
        label: `${group.length} orders nearby`,
        orders: group,
        totalFee: group.reduce((sum, o) => sum + Number(o.delivery_fee), 0),
      });
    } else {
      groups.push({
        label: '',
        orders: group,
        totalFee: Number(order.delivery_fee),
      });
    }
  }

  return groups;
}

export default function DriverPortal() {
  const { user, hasRole, profile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('available');
  const [orders, setOrders] = useState<Tables<'orders'>[]>([]);
  const [messages, setMessages] = useState<Record<string, Tables<'messages'>[]>>({});
  const [newMessage, setNewMessage] = useState<Record<string, string>>({});
  const [earningsPeriod, setEarningsPeriod] = useState<'today' | 'week' | 'month' | 'all'>('week');

  useEffect(() => {
    if (!user) return;
    fetchOrders();
    const channel = supabase.channel('driver-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => fetchOrders())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const fetchOrders = async () => {
    if (!user) return;
    const { data: available } = await supabase.from('orders').select('*').eq('status', 'Ready for Pickup').eq('delivery_type', 'delivery').is('driver_id', null);
    const { data: active } = await supabase.from('orders').select('*').eq('driver_id', user.id).eq('status', 'In Transit');
    const { data: completed } = await supabase.from('orders').select('*').eq('driver_id', user.id).eq('status', 'Delivered').order('updated_at', { ascending: false }).limit(100);
    setOrders([...(available || []), ...(active || []), ...(completed || [])]);
  };

  const acceptOrder = async (orderId: string) => {
    if (!user) return;
    const { error } = await supabase.from('orders').update({ driver_id: user.id, status: 'In Transit' as any }).eq('id', orderId);
    if (error) toast.error('Failed to accept order');
    else toast.success('Order accepted — delivering now!');
  };

  const acceptGroup = async (group: OrderGroup) => {
    for (const order of group.orders) {
      await acceptOrder(order.id);
    }
    toast.success(`Accepted ${group.orders.length} grouped orders!`);
  };

  const markDelivered = async (orderId: string) => {
    const { error } = await supabase.from('orders').update({ status: 'Delivered' as any }).eq('id', orderId);
    if (error) toast.error('Failed to update');
    else toast.success('Order delivered!');
  };

  const sendMessage = async (orderId: string) => {
    const content = newMessage[orderId]?.trim();
    if (!content || !user) return;
    await supabase.from('messages').insert({ order_id: orderId, sender_id: user.id, sender_type: 'driver', sender_name: profile?.name || 'Driver', content });
    setNewMessage(prev => ({ ...prev, [orderId]: '' }));
    toast.success('Message sent to customer');
  };

  const available = orders.filter(o => o.status === 'Ready for Pickup' && !o.driver_id);
  const active = orders.filter(o => o.status === 'In Transit' && o.driver_id === user?.id);
  const completed = orders.filter(o => o.status === 'Delivered' && o.driver_id === user?.id);

  // Group available orders by proximity
  const availableGroups = useMemo(() => groupNearbyOrders(available, 5), [available]);

  // Earnings calculations
  const filteredEarnings = useMemo(() => {
    const now = new Date();
    return completed.filter(d => {
      const date = new Date(d.updated_at);
      if (earningsPeriod === 'today') return date.toDateString() === now.toDateString();
      if (earningsPeriod === 'week') { const wa = new Date(now); wa.setDate(wa.getDate() - 7); return date >= wa; }
      if (earningsPeriod === 'month') { const ma = new Date(now); ma.setMonth(ma.getMonth() - 1); return date >= ma; }
      return true;
    });
  }, [completed, earningsPeriod]);

  const totalEarnings = useMemo(() => filteredEarnings.reduce((sum, d) => sum + Number(d.delivery_fee), 0), [filteredEarnings]);
  const avgPerTrip = filteredEarnings.length > 0 ? totalEarnings / filteredEarnings.length : 0;

  const tabs = [
    { key: 'available', label: 'Available', count: available.length },
    { key: 'active', label: 'Active', count: active.length },
    { key: 'past', label: 'Past Orders', count: completed.length },
    { key: 'earnings', label: 'Earnings', count: null },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center"><User className="w-6 h-6 text-primary-foreground" /></div>
            <div><h1 className="text-xl font-bold text-foreground">{profile?.name || 'Driver'}</h1><p className="text-muted-foreground text-sm">Driver Portal</p></div>
          </div>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map(tab => (
            <Button key={tab.key} variant={activeTab === tab.key ? 'default' : 'outline'} onClick={() => setActiveTab(tab.key)}
              className={activeTab === tab.key ? 'bg-primary hover:bg-primary/90' : 'border-border text-foreground hover:bg-muted'}>
              {tab.label}{tab.count !== null ? ` (${tab.count})` : ''}
            </Button>
          ))}
        </div>

        {/* Available tab with grouping */}
        {activeTab === 'available' && (
          <>
            {available.length === 0 ? (
              <div className="text-center py-12 bg-card rounded-2xl border border-border">
                <Package className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-muted-foreground">No available orders</p>
              </div>
            ) : (
              <div className="space-y-4">
                {availableGroups.map((group, gi) => (
                  <div key={gi}>
                    {/* Group header if multi-order */}
                    {group.orders.length > 1 && (
                      <div className="bg-primary/10 border border-primary/30 rounded-xl p-3 mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Layers className="w-5 h-5 text-primary" />
                          <span className="text-sm font-bold text-foreground">{group.label}</span>
                          <Badge variant="secondary" className="text-xs">Within 5km radius</Badge>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-primary font-bold">Total fee: R {group.totalFee.toFixed(2)}</span>
                          <Button size="sm" onClick={() => acceptGroup(group)} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                            <Truck className="w-4 h-4 mr-1" /> Accept All
                          </Button>
                        </div>
                      </div>
                    )}
                    {group.orders.map(order => (
                      <div key={order.id} className={`bg-card rounded-2xl border border-border p-5 ${group.orders.length > 1 ? 'ml-4 border-l-4 border-l-primary/30' : ''}`}>
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-mono text-foreground">#{order.id.slice(0, 8)}</p>
                              <Badge variant="outline" className="text-[10px]">{order.branch}</Badge>
                            </div>
                            <p className="text-muted-foreground text-sm">{order.customer_name} • {order.delivery_address}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-foreground font-bold">R {Number(order.total).toFixed(2)}</p>
                            <p className="text-xs text-primary font-medium">Fee: R {Number(order.delivery_fee).toFixed(2)}</p>
                          </div>
                        </div>
                        <p className="text-muted-foreground text-xs mb-3">{(order.items as any[]).map((i: any) => `${i.quantity}x ${i.product_name}`).join(', ')}</p>
                        {group.orders.length <= 1 && (
                          <Button onClick={() => acceptOrder(order.id)} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                            <Truck className="w-4 h-4 mr-2" /> Accept & Deliver
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Active tab */}
        {activeTab === 'active' && (
          <>
            {active.length === 0 ? (
              <div className="text-center py-12 bg-card rounded-2xl border border-border">
                <Package className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-muted-foreground">No active orders</p>
              </div>
            ) : (
              <div className="space-y-4">
                {active.map(order => (
                  <div key={order.id} className="bg-card rounded-2xl border border-border p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-mono text-foreground">#{order.id.slice(0, 8)}</p>
                          <Badge variant="outline" className="text-[10px]">{order.branch}</Badge>
                        </div>
                        <p className="text-muted-foreground text-sm">{order.customer_name} • {order.delivery_address}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-foreground font-bold">R {Number(order.total).toFixed(2)}</p>
                        <p className="text-xs text-primary font-medium">Fee: R {Number(order.delivery_fee).toFixed(2)}</p>
                      </div>
                    </div>
                    <p className="text-muted-foreground text-xs mb-3">{(order.items as any[]).map((i: any) => `${i.quantity}x ${i.product_name}`).join(', ')}</p>
                    <div className="space-y-3">
                      <Button onClick={() => markDelivered(order.id)} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">Mark Delivered</Button>
                      {/* Driver-to-customer chat */}
                      <div className="flex gap-2">
                        <Input value={newMessage[order.id] || ''} onChange={e => setNewMessage(prev => ({ ...prev, [order.id]: e.target.value }))}
                          onKeyDown={e => e.key === 'Enter' && sendMessage(order.id)} placeholder="Message customer..." className="bg-muted border-border text-foreground" />
                        <Button onClick={() => sendMessage(order.id)} size="icon" className="bg-primary hover:bg-primary/90"><Send className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Past Orders tab */}
        {activeTab === 'past' && (
          <>
            {completed.length === 0 ? (
              <div className="text-center py-12 bg-card rounded-2xl border border-border">
                <Package className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-muted-foreground">No past orders yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {completed.map((order, i) => (
                  <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-mono text-foreground text-sm font-bold">#{order.id.slice(0, 8)}</p>
                        <span className="text-xs text-muted-foreground">{order.customer_name}</span>
                        <Badge variant="outline" className="text-[10px]">{order.branch}</Badge>
                        <Badge className="text-[10px] bg-primary/10 text-primary border-primary/20">Delivered</Badge>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" /><span className="truncate">{order.delivery_address}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(order.updated_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-foreground font-bold">R {Number(order.total).toFixed(2)}</p>
                      <p className="text-xs text-primary font-medium">Fee: R {Number(order.delivery_fee).toFixed(2)}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Earnings tab */}
        {activeTab === 'earnings' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex gap-2 mb-6">
              {([['today', 'Today'], ['week', 'This Week'], ['month', 'This Month'], ['all', 'All Time']] as const).map(([key, label]) => (
                <Button key={key} variant={earningsPeriod === key ? 'default' : 'outline'} size="sm" onClick={() => setEarningsPeriod(key)}
                  className={earningsPeriod === key ? 'bg-primary hover:bg-primary/90' : 'border-border text-foreground hover:bg-muted'}>
                  {label}
                </Button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-card rounded-2xl border border-border p-5">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center"><DollarSign className="w-4 h-4 text-primary" /></div>
                  <span className="text-xs text-muted-foreground font-medium">Total Earned</span>
                </div>
                <p className="text-2xl font-black text-foreground">R {totalEarnings.toFixed(2)}</p>
              </div>
              <div className="bg-card rounded-2xl border border-border p-5">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center"><Truck className="w-4 h-4 text-primary" /></div>
                  <span className="text-xs text-muted-foreground font-medium">Deliveries</span>
                </div>
                <p className="text-2xl font-black text-foreground">{filteredEarnings.length}</p>
              </div>
              <div className="bg-card rounded-2xl border border-border p-5">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center"><TrendingUp className="w-4 h-4 text-primary" /></div>
                  <span className="text-xs text-muted-foreground font-medium">Avg / Trip</span>
                </div>
                <p className="text-2xl font-black text-foreground">R {avgPerTrip.toFixed(2)}</p>
              </div>
            </div>

            <h2 className="text-lg font-bold text-foreground mb-4">Delivery History</h2>
            {filteredEarnings.length === 0 ? (
              <div className="text-center py-12 bg-card rounded-2xl border border-border">
                <Package className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-muted-foreground">No deliveries for this period</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredEarnings.map((d, i) => (
                  <motion.div key={d.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-mono text-foreground text-sm font-bold">#{d.id.slice(0, 8)}</p>
                        <span className="text-xs text-muted-foreground">{d.customer_name}</span>
                        <Badge variant="outline" className="text-[10px]">{d.branch}</Badge>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" /><span className="truncate">{d.delivery_address}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(d.updated_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-primary font-bold text-lg">R {Number(d.delivery_fee).toFixed(2)}</p>
                      <p className="text-[10px] text-muted-foreground">delivery fee earned</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
