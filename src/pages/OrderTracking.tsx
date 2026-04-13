import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Send, Ban, AlertTriangle, Store, Truck, X, MessageCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import OrderStatus from '@/components/order/OrderStatus';
import FeedbackForm from '@/components/order/FeedbackForm';
import { CancellationDisclaimer } from '@/components/order/Disclaimers';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';

import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';



const CANCELLABLE_STATUSES = ['Received', 'Preparing'];

export default function OrderTracking() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [searchId, setSearchId] = useState(searchParams.get('id') || '');
  const [order, setOrder] = useState<Tables<'orders'> | null>(null);
  const [messages, setMessages] = useState<Tables<'messages'>[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [storePopupOpen, setStorePopupOpen] = useState(false);
  const [storeReply, setStoreReply] = useState('');
  const [lastSeenStoreCount, setLastSeenStoreCount] = useState(0);

  const fetchOrder = async (id: string) => {
    setLoading(true);
    const { data, error } = await supabase.from('orders').select('*').eq('id', id).single();
    if (error || !data) { toast.error('Order not found'); setOrder(null); }
    else {
      setOrder(data);
      const { data: msgs } = await supabase.from('messages').select('*').eq('order_id', id).order('created_at', { ascending: true });
      setMessages(msgs || []);
      setLastSeenStoreCount((msgs || []).filter(m => m.sender_type === 'merchant').length);
    }
    setLoading(false);
  };

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) { setSearchId(id); fetchOrder(id); }
  }, [searchParams]);

  // Realtime subscription
  useEffect(() => {
    if (!order) return;
    const channel = supabase.channel(`order-${order.id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${order.id}` }, (payload) => {
        setOrder(payload.new as Tables<'orders'>);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `order_id=eq.${order.id}` }, (payload) => {
        const newMsg = payload.new as Tables<'messages'>;
        setMessages(prev => [...prev, newMsg]);
        // Auto-open store popup when store sends a message
        if (newMsg.sender_type === 'merchant') {
          setStorePopupOpen(true);
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [order?.id]);

  const isCancelled = order?.status === 'Cancelled';
  const isDelivered = order?.status === 'Delivered';
  const canCancel = order ? CANCELLABLE_STATUSES.includes(order.status) : false;

  // Split messages by sender type
  const driverMsgs = messages.filter(m => m.sender_type === 'driver' || (m.sender_type === 'customer' && !isStoreReply(m)));
  const storeMsgs = messages.filter(m => m.sender_type === 'merchant' || isStoreReply(m));

  const hasUnreadStore = storeMsgs.filter(m => m.sender_type === 'merchant').length > lastSeenStoreCount;

  const sendDriverMessage = async () => {
    if (!newMessage.trim() || !order || !user) return;
    await supabase.from('messages').insert({
      order_id: order.id, sender_id: user.id, sender_type: 'customer', sender_name: 'Customer', content: newMessage.trim(),
    });
    setNewMessage('');
  };

  const sendStoreReply = async () => {
    if (!storeReply.trim() || !order || !user) return;
    await supabase.from('messages').insert({
      order_id: order.id, sender_id: user.id, sender_type: 'store_reply', sender_name: 'Customer', content: storeReply.trim(),
    });
    setStoreReply('');
  };

  const openStoreChat = () => {
    setLastSeenStoreCount(storeMsgs.filter(m => m.sender_type === 'merchant').length);
    setStorePopupOpen(true);
  };

  const handleCancelOrder = async () => {
    if (!order || !user) return;
    setCancelling(true);
    const cancellationFee = Number(order.total) * 0.5;
    const { error } = await supabase.from('orders').update({
      status: 'Cancelled' as any,
      cancellation_fee: cancellationFee,
      notes: `${order.notes ? order.notes + ' | ' : ''}CANCELLED by customer — 50% charge: R${cancellationFee.toFixed(2)}. Order available for in-store pickup.`,
    }).eq('id', order.id);
    if (error) {
      toast.error('Failed to cancel order');
    } else {
      toast.success(`Order cancelled. A 50% charge of R${cancellationFee.toFixed(2)} applies.`);
      setOrder(prev => prev ? { ...prev, status: 'Cancelled' as any, cancellation_fee: cancellationFee } : null);
    }
    setCancelling(false);
    setCancelDialogOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-black text-foreground mb-8">Track Your Order</h1>
        <div className="flex gap-3 mb-8">
          <Input value={searchId} onChange={e => setSearchId(e.target.value)} placeholder="Enter Order ID" className="bg-muted border-border text-foreground h-12 flex-1" />
          <Button onClick={() => fetchOrder(searchId)} disabled={loading} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-12 px-6"><Search className="w-5 h-5" /></Button>
        </div>

        {order && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Order status card */}
            <div className="bg-card rounded-2xl p-6 border border-border">
              <div className="flex items-center justify-between mb-6">
                <div><p className="text-muted-foreground text-sm">Order ID</p><p className="text-foreground font-mono">{order.id.slice(0, 8)}</p></div>
                <div className={`px-4 py-2 rounded-full font-semibold text-sm ${isCancelled ? 'bg-destructive/20 text-destructive' : 'bg-primary/20 text-primary'}`}>{order.status}</div>
              </div>
              {!isCancelled && <OrderStatus currentStatus={order.status} />}
              {isCancelled && (
                <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 mt-4">
                  <p className="text-destructive font-semibold text-sm">This order has been cancelled</p>
                  {Number(order.cancellation_fee) > 0 && (
                    <p className="text-muted-foreground text-xs mt-1">
                      Cancellation fee: <span className="text-destructive font-bold">R {Number(order.cancellation_fee).toFixed(2)}</span> (50% of order total)
                    </p>
                  )}
                  <p className="text-muted-foreground text-xs mt-1">This order is available for in-store pickup.</p>
                </div>
              )}
              <div className="mt-6 pt-4 border-t border-border">
                <p className="text-muted-foreground text-sm">Total: <span className="text-foreground font-bold">R {Number(order.total).toFixed(2)}</span></p>
                <p className="text-muted-foreground text-sm">Placed: {new Date(order.created_at).toLocaleString()}</p>
                {order.allergy_notes && (
                  <div className="mt-2 flex items-start gap-2 text-xs bg-muted rounded-lg p-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">Allergies: {order.allergy_notes}</span>
                  </div>
                )}
              </div>

              {canCancel && user && (
                <div className="mt-4">
                  <Button variant="outline" onClick={() => setCancelDialogOpen(true)} className="w-full border-destructive/30 text-destructive hover:bg-destructive/10">
                    <Ban className="w-4 h-4 mr-2" /> Cancel Order
                  </Button>
                </div>
              )}
            </div>

            {/* Driver Chat - two-way, always visible when there's a driver or order is in transit+ */}
            {user && !isCancelled && (
              <div className="bg-card rounded-2xl p-6 border border-border">
                <h3 className="font-bold text-foreground mb-2 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-primary" /> Driver Chat
                </h3>
                <p className="text-xs text-muted-foreground mb-3">
                  Chat directly with your delivery driver
                </p>
                <div className="space-y-3 max-h-60 overflow-y-auto mb-4">
                  {driverMsgs.length === 0 && <p className="text-muted-foreground text-sm">No driver messages yet</p>}
                  {driverMsgs.map(msg => (
                    <div key={msg.id} className={`p-3 rounded-xl text-sm ${msg.sender_id === user.id ? 'bg-primary/20 ml-8' : 'bg-muted mr-8'}`}>
                      <p className="text-xs text-muted-foreground mb-1">{msg.sender_name} {msg.sender_type === 'driver' && '🚗'}</p>
                      <p className="text-foreground">{msg.content}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendDriverMessage()}
                    placeholder="Message your driver..."
                    className="bg-muted border-border text-foreground"
                  />
                  <Button onClick={sendDriverMessage} size="icon" className="bg-primary hover:bg-primary/90">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Store Messages - notification banner */}
            {user && !isCancelled && storeMsgs.length > 0 && (
              <button
                onClick={openStoreChat}
                className="w-full bg-card rounded-2xl p-4 border border-border hover:border-primary/50 transition-all flex items-center gap-3 text-left relative"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground text-sm flex items-center gap-2">
                    Store Messages
                    {hasUnreadStore && (
                      <span className="w-2.5 h-2.5 bg-primary rounded-full animate-pulse" />
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {storeMsgs[storeMsgs.length - 1]?.content}
                  </p>
                </div>
                <MessageCircle className="w-5 h-5 text-muted-foreground shrink-0" />
              </button>
            )}

            {isDelivered && user && <FeedbackForm orderId={order.id} />}
          </motion.div>
        )}
      </div>

      {/* Store message popup */}
      <AnimatePresence>
        {storePopupOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-[400px] z-50"
          >
            <div className="bg-card rounded-2xl border border-border shadow-xl overflow-hidden">
              <div className="bg-primary/10 px-4 py-3 flex items-center justify-between border-b border-border">
                <div className="flex items-center gap-2">
                  <Store className="w-5 h-5 text-primary" />
                  <h4 className="font-bold text-foreground text-sm">Store Messages</h4>
                </div>
                <button onClick={() => setStorePopupOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
                {storeMsgs.map(msg => (
                  <div key={msg.id} className={`p-3 rounded-xl text-sm ${msg.sender_type === 'store_reply' ? 'bg-primary/20 ml-8' : 'bg-muted mr-8'}`}>
                    <p className="text-xs text-muted-foreground mb-1">
                      {msg.sender_type === 'merchant' ? '🏪 Store' : 'You'}
                    </p>
                    <p className="text-foreground">{msg.content}</p>
                  </div>
                ))}
              </div>
              <div className="p-3 border-t border-border flex gap-2">
                <Input
                  value={storeReply}
                  onChange={e => setStoreReply(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendStoreReply()}
                  placeholder="Reply to store..."
                  className="bg-muted border-border text-foreground text-sm h-10"
                />
                <Button onClick={sendStoreReply} size="icon" className="bg-primary hover:bg-primary/90 h-10 w-10">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cancel confirmation dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Order?</DialogTitle>
            <DialogDescription>Are you sure you want to cancel this order?</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <CancellationDisclaimer />
            {order && (
              <div className="bg-muted rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Order total</span>
                  <span className="text-foreground font-bold">R {Number(order.total).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Cancellation fee (50%)</span>
                  <span className="text-destructive font-bold">R {(Number(order.total) * 0.5).toFixed(2)}</span>
                </div>
              </div>
            )}
            <p className="text-xs text-muted-foreground">Your cancelled order will remain available for in-store pickup.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>Keep Order</Button>
            <Button variant="destructive" onClick={handleCancelOrder} disabled={cancelling}>
              {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Helper to identify customer replies to store
function isStoreReply(msg: Tables<'messages'>): boolean {
  return msg.sender_type === 'store_reply';
}
