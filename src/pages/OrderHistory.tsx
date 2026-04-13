import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Tables } from '@/integrations/supabase/types';

const statusColors: Record<string, string> = {
  Received: 'bg-orange-600', Preparing: 'bg-yellow-600', 'Ready for Pickup': 'bg-blue-600',
  'In Transit': 'bg-purple-600', Delivered: 'bg-green-600', Cancelled: 'bg-destructive',
};

export default function OrderHistory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Tables<'orders'>[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    supabase.from('orders').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => {
        setOrders(data || []);
        setLoading(false);
      });
  }, [user]);

  const filtered = orders.filter(o => o.id.includes(searchQuery) || o.customer_name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-black text-foreground mb-2">Order History</h1>
          <p className="text-muted-foreground mb-6">Track and view all your past orders</p>
          <div className="mb-6 relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search orders..." className="pl-10 bg-muted border-border text-foreground" />
          </div>

          {loading ? (
            <div className="text-center py-12 text-muted-foreground">Loading orders...</div>
          ) : filtered.length === 0 ? (
            <div className="bg-card rounded-2xl border border-border p-12 text-center">
              <Package className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-muted-foreground">No orders found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map(order => (
                <Link to={`/track?id=${order.id}`} key={order.id} className="block bg-card rounded-2xl border border-border p-5 hover:border-primary/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-mono text-foreground text-sm">#{order.id.slice(0, 8)}</p>
                      <p className="text-muted-foreground text-sm mt-1">{new Date(order.created_at).toLocaleDateString()} • {(order.items as any[]).length} items</p>
                    </div>
                    <div className="text-right">
                      <Badge className={`${statusColors[order.status] || 'bg-muted'} text-white`}>{order.status}</Badge>
                      <p className="text-foreground font-bold mt-1">R {Number(order.total).toFixed(2)}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
