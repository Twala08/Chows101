import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Percent, Tag, ChevronDown, ChevronUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart, SelectedExtra } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';

interface Variant {
  label: string;
  price: number;
}

interface ExtraOption {
  name: string;
  price: number;
}

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    price: number;
    description: string | null;
    image: string | null;
    variants?: any;
    extras?: any;
    is_special?: boolean;
    special_price?: number | null;
    special_label?: string | null;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, cart, updateQuantity } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const variants: Variant[] = Array.isArray(product.variants) && product.variants.length > 0
    ? product.variants
    : [];
  const hasVariants = variants.length > 1;

  const extraOptions: ExtraOption[] = Array.isArray(product.extras) ? product.extras : [];
  const hasExtras = extraOptions.length > 0;

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedExtras, setSelectedExtras] = useState<SelectedExtra[]>([]);
  const [showExtras, setShowExtras] = useState(false);

  const selectedVariant = variants[selectedVariantIdx];
  const variantLabel = selectedVariant?.label || 'Regular';
  const variantPrice = selectedVariant?.price ?? product.price;

  const cartItem = cart.find(i => i.product_id === product.id && i.variant_label === variantLabel);
  const qtyInCart = cartItem?.quantity || 0;

  const isOnSpecial = product.is_special && product.special_price != null;
  const displayPrice = isOnSpecial && !hasVariants ? product.special_price! : variantPrice;
  const discountPercent = isOnSpecial && !hasVariants
    ? Math.round(((product.price - product.special_price!) / product.price) * 100)
    : 0;

  const extrasTotal = selectedExtras.reduce((s, e) => s + e.price, 0);

  const toggleExtra = (extra: ExtraOption) => {
    setSelectedExtras(prev => {
      const exists = prev.find(e => e.name === extra.name);
      if (exists) return prev.filter(e => e.name !== extra.name);
      return [...prev, { name: extra.name, price: extra.price }];
    });
  };

  const handleAdd = () => {
    if (!user) {
      toast.info('Please sign in to add items to your cart');
      navigate('/auth?redirect=/menu');
      return;
    }
    addToCart({
      product_id: product.id,
      product_name: product.name,
      variant_label: variantLabel,
      price: displayPrice,
      quantity: 1,
      image: product.image || '',
      extras: selectedExtras.length > 0 ? selectedExtras : undefined,
    });
    // Reset extras after adding
    setSelectedExtras([]);
    setShowExtras(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl border border-border overflow-hidden group relative"
    >
      {/* Special badge */}
      {product.is_special && (
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
          {product.special_label && (
            <span className="bg-destructive text-destructive-foreground text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg">
              <Tag className="w-3 h-3" />
              {product.special_label}
            </span>
          )}
          {isOnSpecial && discountPercent > 0 && (
            <span className="bg-primary text-primary-foreground text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg">
              <Percent className="w-3 h-3" />
              {discountPercent}% OFF
            </span>
          )}
        </div>
      )}

      <div className="relative h-44 overflow-hidden">
        <img
          src={product.image || '/placeholder.svg'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
      </div>
      <div className="p-4">
        <h3 className="font-bold text-foreground text-base">{product.name}</h3>
        <p className="text-muted-foreground text-xs mt-1 line-clamp-2">{product.description}</p>

        {/* Variant selector */}
        {hasVariants && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {variants.map((v, idx) => (
              <button
                key={v.label}
                onClick={() => setSelectedVariantIdx(idx)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors ${
                  idx === selectedVariantIdx
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-muted text-muted-foreground border-border hover:border-primary/50'
                }`}
              >
                {v.label} · R{v.price}
              </button>
            ))}
          </div>
        )}

        {/* Extras toggle */}
        {hasExtras && (
          <div className="mt-3">
            <button
              onClick={() => setShowExtras(!showExtras)}
              className="text-xs font-medium text-primary flex items-center gap-1 hover:underline"
            >
              {showExtras ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              Add extras ({extraOptions.length})
            </button>
            {showExtras && (
              <div className="mt-2 space-y-1.5 bg-muted/50 rounded-lg p-2.5 border border-border">
                {extraOptions.map((extra) => {
                  const isSelected = selectedExtras.some(e => e.name === extra.name);
                  return (
                    <label
                      key={extra.name}
                      className="flex items-center gap-2 cursor-pointer text-xs"
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleExtra(extra)}
                        className="h-4 w-4"
                      />
                      <span className="flex-1 text-foreground">{extra.name}</span>
                      <span className="text-muted-foreground font-medium">+R{extra.price}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2">
            <span className="text-lg font-black text-foreground">
              R{displayPrice + extrasTotal}
            </span>
            {isOnSpecial && !hasVariants && extrasTotal === 0 && (
              <span className="text-sm text-muted-foreground line-through">R{product.price}</span>
            )}
            {extrasTotal > 0 && (
              <span className="text-[10px] text-primary font-medium">+R{extrasTotal} extras</span>
            )}
          </div>
          {qtyInCart > 0 && selectedExtras.length === 0 ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(product.id, variantLabel, qtyInCart - 1)}
                className="w-8 h-8 rounded-full bg-muted text-foreground flex items-center justify-center hover:bg-muted/80 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <motion.span
                key={`${variantLabel}-${qtyInCart}`}
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                className="text-sm font-bold text-foreground w-5 text-center"
              >
                {qtyInCart}
              </motion.span>
              <button
                onClick={handleAdd}
                className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
