import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Sparkles, MapPin } from 'lucide-react';
import chowzLogo from '@/assets/chowz-logo.jpeg';
import { Input } from '@/components/ui/input';
import CategoryTabs from '@/components/menu/CategoryTabs';
import ProductCard from '@/components/menu/ProductCard';
import BranchSelector from '@/components/BranchSelector';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { useBranch } from '@/contexts/BranchContext';

export default function Index() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const { selectedBranch } = useBranch();
  const { products, loading } = useProducts(selectedBranch);
  const { categories } = useCategories();

  const categoryNames = categories.map(c => c.name).filter(n => n.toLowerCase() !== 'specials');

  const availableProducts = products.filter(p => p.available);

  const filteredProducts = availableProducts
    .filter(p => activeCategory === 'All' ? true : activeCategory === 'Specials' ? p.is_special : p.category === activeCategory)
    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  // Specials first, then rest
  const specials = filteredProducts.filter(p => p.is_special);
  const regular = filteredProducts.filter(p => !p.is_special);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative h-[40vh] min-h-[300px] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-background" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="relative z-10 h-full max-w-7xl mx-auto px-4 flex flex-col justify-end pb-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex items-center gap-3 mb-3">
              <img src={chowzLogo} alt="Chowz logo" className="w-12 h-12 rounded-xl object-cover" />
              <span className="text-primary font-semibold">Authentic Durban Experience</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-foreground mb-4">
              Crave it.<br />Order it.
            </h1>
            <p className="text-muted-foreground text-lg max-w-md">
              Fresh, flavourful, and delivered to your doorstep in 45-60 minutes.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Search & Categories */}
      <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3 mb-4">
            <BranchSelector />
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search menu..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-12 bg-muted border-border text-foreground placeholder:text-muted-foreground h-12 rounded-xl"
              />
            </div>
          </div>
          <CategoryTabs categories={categoryNames} activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
        </div>
      </div>

      {/* Products */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-20"><p className="text-muted-foreground">Loading menu...</p></div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20"><p className="text-muted-foreground text-lg">No items found</p></div>
        ) : (
          <>
            {/* Specials Banner */}
            {specials.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-black text-foreground">Specials</h2>
                  <div className="h-px flex-1 bg-border" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {specials.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </div>
            )}

            {/* Regular items */}
            {regular.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {regular.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
