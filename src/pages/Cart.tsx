import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Minus, Plus, Trash2, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, toggleCutlery, subtotal } = useCart();

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
        <ShoppingBag className="w-16 h-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold text-foreground mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-6">Add some delicious items from the menu</p>
        <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-12 px-8">
          <Link to="/menu">Browse Menu</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-black text-foreground mb-8">Your Cart</h1>

        <div className="space-y-4 mb-8">
          {cart.map((item, idx) => {
            const extrasTotal = (item.extras || []).reduce((s, e) => s + e.price, 0);
            const itemTotal = (item.price + extrasTotal) * item.quantity;

            return (
              <div key={`${item.product_id}-${item.variant_label}-${idx}`} className="bg-card rounded-2xl border border-border p-4 flex gap-4">
                {item.image && (
                  <img src={item.image} alt={item.product_name} className="w-20 h-20 rounded-xl object-cover" />
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-foreground">{item.product_name}</h3>
                  <p className="text-xs text-muted-foreground">{item.variant_label}</p>
                  {/* Show selected extras */}
                  {item.extras && item.extras.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {item.extras.map(e => (
                        <span key={e.name} className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                          +{e.name} (R{e.price})
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-foreground font-bold mt-1">R{itemTotal.toFixed(2)}</p>
                  {/* Cutlery toggle */}
                  <button
                    onClick={() => toggleCutlery(item.product_id, item.variant_label)}
                    className={`mt-2 flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full transition-colors ${
                      item.include_cutlery
                        ? 'bg-primary/20 text-primary font-semibold'
                        : 'bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <UtensilsCrossed className="w-3 h-3" />
                    {item.include_cutlery ? 'Cutlery included' : 'Add cutlery'}
                  </button>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <button onClick={() => removeFromCart(item.product_id, item.variant_label, item.extras)}>
                    <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive transition-colors" />
                  </button>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => updateQuantity(item.product_id, item.variant_label, item.quantity - 1, item.extras)}
                      className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-foreground"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-foreground font-bold w-4 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product_id, item.variant_label, item.quantity + 1, item.extras)}
                      className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-3">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>R {subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground text-sm">
            <span>Delivery fee</span>
            <span className="text-xs italic">Calculated at checkout</span>
          </div>
          <div className="h-px bg-border" />
          <div className="flex justify-between text-xl font-black text-foreground">
            <span>Subtotal</span>
            <span>R {subtotal.toFixed(2)}</span>
          </div>
        </div>

        <Button asChild className="w-full mt-6 bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-14 text-lg rounded-2xl">
          <Link to="/checkout">Proceed to Checkout</Link>
        </Button>
      </motion.div>
    </div>
  );
};

export default Cart;
