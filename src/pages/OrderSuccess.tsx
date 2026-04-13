import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Package, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';

export default function OrderSuccess() {
  const location = useLocation();
  const state = location.state as { orderId?: string; total?: number } | null;
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-green-600 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-black text-foreground mb-3">Order Placed!</h1>
          <p className="text-muted-foreground text-lg">Your order has been submitted and is being processed</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card rounded-2xl border border-border p-6 mb-6">
          <h2 className="text-xl font-bold text-foreground mb-4">Order Summary</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3"><Package className="w-5 h-5 text-primary" /><div><p className="text-muted-foreground text-xs">Order ID</p><p className="text-foreground font-mono text-sm">#{state?.orderId?.slice(0, 8) || 'N/A'}</p></div></div>
            {state?.total && <div className="flex items-center gap-3"><Package className="w-5 h-5 text-primary" /><div><p className="text-muted-foreground text-xs">Total</p><p className="text-foreground font-bold">R {state.total.toFixed(2)}</p></div></div>}
            <div className="flex items-center gap-3"><Clock className="w-5 h-5 text-primary" /><div><p className="text-muted-foreground text-xs">Estimated Delivery</p><p className="text-foreground">45-60 minutes</p></div></div>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link to={state?.orderId ? `/track?id=${state.orderId}` : '/track'} className="flex-1"><Button className="w-full bg-primary hover:bg-primary/90">Track Your Order</Button></Link>
          <Link to="/menu" className="flex-1"><Button variant="outline" className="w-full border-border text-foreground hover:bg-muted">Back to Menu</Button></Link>
        </div>
      </div>
    </div>
  );
}