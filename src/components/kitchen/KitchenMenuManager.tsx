import { useState, useEffect, useMemo } from 'react';
import { Search, Package, AlertTriangle, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface StoreAvailability {
  id: string;
  store_branch: string;
  product_id: string;
  is_available: boolean;
}

export default function KitchenMenuManager({ branch }: { branch: string }) {
  const { user } = useAuth();
  const { products, loading: productsLoading } = useProducts();
  const { categories } = useCategories();
  const [availability, setAvailability] = useState<StoreAvailability[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [toggling, setToggling] = useState<string | null>(null);

  const normalizedBranch = branch.toLowerCase();

  useEffect(() => {
    fetchAvailability();
  }, [normalizedBranch]);

  const fetchAvailability = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('store_product_availability')
      .select('*')
      .eq('store_branch', normalizedBranch);
    if (!error && data) setAvailability(data as StoreAvailability[]);
    setLoading(false);
  };

  const getAvailability = (productId: string): boolean => {
    const record = availability.find(a => a.product_id === productId);
    // If no record exists, product is available by default
    return record ? record.is_available : true;
  };

  const toggleAvailability = async (productId: string, currentlyAvailable: boolean) => {
    if (!user) return;
    setToggling(productId);

    const existing = availability.find(a => a.product_id === productId);

    if (existing) {
      const { error } = await supabase
        .from('store_product_availability')
        .update({ is_available: !currentlyAvailable, updated_by: user.id } as any)
        .eq('id', existing.id);
      if (error) {
        toast.error('Failed to update availability');
        setToggling(null);
        return;
      }
    } else {
      const { error } = await supabase
        .from('store_product_availability')
        .insert({
          store_branch: normalizedBranch,
          product_id: productId,
          is_available: !currentlyAvailable,
          updated_by: user.id,
        } as any);
      if (error) {
        toast.error('Failed to update availability');
        setToggling(null);
        return;
      }
    }

    toast.success(!currentlyAvailable ? 'Marked as available' : 'Marked as unavailable');
    await fetchAvailability();
    setToggling(null);
  };

  const availableProducts = products.filter(p => p.available); // Only show globally available products

  const filtered = useMemo(() => {
    return availableProducts
      .filter(p => filterCategory === 'All' || p.category === filterCategory)
      .filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  }, [availableProducts, filterCategory, search]);

  const unavailableCount = filtered.filter(p => !getAvailability(p.id)).length;
  const categoryNames = categories.map(c => c.name);

  if (productsLoading || loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">Loading menu...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
          <Package className="w-5 h-5 text-primary" />
          <div>
            <p className="text-xs text-muted-foreground">Total Items</p>
            <p className="text-lg font-bold text-foreground">{filtered.length}</p>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
          <Check className="w-5 h-5 text-green-600" />
          <div>
            <p className="text-xs text-muted-foreground">Available</p>
            <p className="text-lg font-bold text-foreground">{filtered.length - unavailableCount}</p>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-destructive" />
          <div>
            <p className="text-xs text-muted-foreground">Unavailable</p>
            <p className="text-lg font-bold text-foreground">{unavailableCount}</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search menu items..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['All', ...categoryNames].map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                filterCategory === cat
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product list */}
      <div className="space-y-2">
        {filtered.map(product => {
          const isAvailable = getAvailability(product.id);
          const isToggling = toggling === product.id;

          return (
            <div
              key={product.id}
              className={`bg-card border rounded-xl p-4 flex items-center gap-4 transition-all ${
                isAvailable ? 'border-border' : 'border-destructive/30 bg-destructive/5'
              }`}
            >
              {/* Image */}
              {product.image && (
                <img
                  src={product.image}
                  alt={product.name}
                  className={`w-12 h-12 rounded-lg object-cover flex-shrink-0 ${!isAvailable ? 'opacity-40 grayscale' : ''}`}
                />
              )}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className={`font-semibold text-sm truncate ${!isAvailable ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                    {product.name}
                  </h3>
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 flex-shrink-0">
                    {product.category}
                  </Badge>
                  {product.is_special && (
                    <Badge variant="default" className="text-[10px] px-1.5 py-0 flex-shrink-0 bg-destructive text-destructive-foreground">
                      Special
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  R{product.price}
                  {product.is_special && product.special_price != null && (
                    <span className="ml-2 text-destructive font-semibold">Special: R{product.special_price}</span>
                  )}
                </p>
              </div>

              {/* Status label */}
              <span className={`text-xs font-medium flex-shrink-0 ${isAvailable ? 'text-green-600' : 'text-destructive'}`}>
                {isAvailable ? 'In Stock' : 'Out of Stock'}
              </span>

              {/* Toggle */}
              <Switch
                checked={isAvailable}
                onCheckedChange={() => toggleAvailability(product.id, isAvailable)}
                disabled={isToggling}
              />
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="bg-card rounded-xl p-12 border border-border text-center">
            <Package className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
            <p className="text-muted-foreground">No menu items found</p>
          </div>
        )}
      </div>
    </div>
  );
}
