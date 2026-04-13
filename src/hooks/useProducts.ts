import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ExtraItem {
  name: string;
  price: number;
}

export interface ProductRow {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string | null;
  image: string | null;
  available: boolean;
  variants: any;
  extras: any;
  is_special: boolean;
  special_price: number | null;
  special_label: string | null;
  created_at: string;
}

export function useProducts(branch?: string) {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    setLoading(true);
    const { data: allProducts, error } = await supabase
      .from('products')
      .select('*')
      .order('category')
      .order('name');

    if (error || !allProducts) {
      setProducts([]);
      setLoading(false);
      return;
    }

    // If a branch is specified, check store_product_availability
    if (branch) {
      const normalizedBranch = branch.toLowerCase();
      const { data: availability } = await supabase
        .from('store_product_availability')
        .select('product_id, is_available')
        .eq('store_branch', normalizedBranch);

      const unavailableIds = new Set(
        (availability || []).filter(a => !a.is_available).map(a => a.product_id)
      );

      // Filter out products marked unavailable at this branch
      setProducts(
        (allProducts as ProductRow[]).filter(p => !unavailableIds.has(p.id))
      );
    } else {
      setProducts(allProducts as ProductRow[]);
    }

    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, [branch]);

  return { products, setProducts, loading, refetch: fetchProducts };
}
