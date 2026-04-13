import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Search, Package, X, ImageIcon, Eye, EyeOff, Sparkles, Tag, Upload, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useCategories } from '@/hooks/useCategories';
import { useProducts, ProductRow } from '@/hooks/useProducts';
import CategoryManager from '@/components/admin/CategoryManager';

interface VariantItem { label: string; price: number; }
interface ExtraItem { name: string; price: number; }

export default function ProductManagement() {
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();
  const { categories, refetch: refetchCategories } = useCategories();
  const { products, setProducts, loading, refetch: refetchProducts } = useProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductRow | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<ProductRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categoryNames = categories.map(c => c.name);

  const emptyForm = {
    name: '', category: categoryNames[0] || 'Bites', price: 0, description: '',
    image: '', available: true, variants: [] as VariantItem[], extras: [] as ExtraItem[],
    is_special: false, special_price: null as number | null, special_label: '',
  };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!user || !hasRole('admin')) { /* skip redirect in demo */ }
  }, [user]);

  const openAdd = () => {
    setEditingProduct(null);
    setForm({ ...emptyForm, category: categoryNames[0] || 'Bites' });
    setDialogOpen(true);
  };

  const openEdit = (product: ProductRow) => {
    setEditingProduct(product);
    setForm({
      name: product.name, category: product.category, price: product.price,
      description: product.description || '', image: product.image || '',
      available: product.available,
      variants: Array.isArray(product.variants) ? product.variants : [],
      extras: Array.isArray(product.extras) ? product.extras : [],
      is_special: product.is_special, special_price: product.special_price,
      special_label: product.special_label || '',
    });
    setDialogOpen(true);
  };

  const openDelete = (product: ProductRow) => { setDeletingProduct(product); setDeleteDialogOpen(true); };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }

    setUploading(true);
    const ext = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage.from('product-images').upload(fileName, file);
    if (error) { toast.error('Upload failed: ' + error.message); setUploading(false); return; }

    const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(fileName);
    setForm(f => ({ ...f, image: urlData.publicUrl }));
    toast.success('Image uploaded');
    setUploading(false);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Product name is required'); return; }
    if (form.price <= 0) { toast.error('Price must be greater than 0'); return; }
    setSaving(true);
    const payload = {
      name: form.name.trim(), category: form.category, price: form.price,
      description: form.description.trim() || null, image: form.image.trim() || null,
      available: form.available,
      variants: form.variants.length > 0 ? (form.variants as any) : null,
      extras: form.extras.length > 0 ? (form.extras as any) : null,
      is_special: form.is_special,
      special_price: form.is_special && form.special_price ? form.special_price : null,
      special_label: form.is_special && form.special_label?.trim() ? form.special_label.trim() : null,
    };
    if (editingProduct) {
      const { error } = await supabase.from('products').update(payload).eq('id', editingProduct.id);
      if (error) toast.error(error.message);
      else { toast.success(`"${form.name}" updated`); setDialogOpen(false); refetchProducts(); }
    } else {
      const { error } = await supabase.from('products').insert([payload] as any);
      if (error) toast.error(error.message);
      else { toast.success(`"${form.name}" added`); setDialogOpen(false); refetchProducts(); }
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deletingProduct) return;
    const { error } = await supabase.from('products').delete().eq('id', deletingProduct.id);
    if (error) toast.error(error.message);
    else { toast.success(`"${deletingProduct.name}" removed`); setDeleteDialogOpen(false); setDeletingProduct(null); refetchProducts(); }
  };

  const toggleAvailability = async (product: ProductRow) => {
    const { error } = await supabase.from('products').update({ available: !product.available }).eq('id', product.id);
    if (error) toast.error(error.message);
    else {
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, available: !p.available } : p));
      toast.success(`${product.name} is now ${!product.available ? 'available' : 'unavailable'}`);
    }
  };

  const toggleSpecial = async (product: ProductRow) => {
    const newVal = !product.is_special;
    const { error } = await supabase.from('products').update({
      is_special: newVal,
      special_price: newVal ? null : null,
      special_label: newVal ? null : null,
    }).eq('id', product.id);
    if (error) toast.error(error.message);
    else {
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, is_special: newVal, special_price: null, special_label: null } : p));
      toast.success(newVal ? `${product.name} marked as special` : `${product.name} removed from specials`);
    }
  };

  const addVariant = () => setForm(f => ({ ...f, variants: [...f.variants, { label: '', price: f.price }] }));
  const updateVariant = (i: number, field: keyof VariantItem, value: string | number) => {
    setForm(f => ({ ...f, variants: f.variants.map((v, idx) => idx === i ? { ...v, [field]: value } : v) }));
  };
  const removeVariant = (i: number) => setForm(f => ({ ...f, variants: f.variants.filter((_, idx) => idx !== i) }));

  const addExtra = () => setForm(f => ({ ...f, extras: [...f.extras, { name: '', price: 0 }] }));
  const updateExtra = (i: number, field: keyof ExtraItem, value: string | number) => {
    setForm(f => ({ ...f, extras: f.extras.map((e, idx) => idx === i ? { ...e, [field]: value } : e) }));
  };
  const removeExtra = (i: number) => setForm(f => ({ ...f, extras: f.extras.filter((_, idx) => idx !== i) }));

  const filtered = products
    .filter(p => categoryFilter === 'all' || p.category === categoryFilter)
    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const groupedByCategory = filtered.reduce<Record<string, ProductRow[]>>((acc, p) => {
    if (!acc[p.category]) acc[p.category] = [];
    acc[p.category].push(p);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-black text-foreground">Menu Management</h1>
            <p className="text-muted-foreground mt-1">{products.length} items • {products.filter(p => p.available).length} available • {products.filter(p => p.is_special).length} on special</p>
          </div>
          <Button onClick={openAdd} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
            <Plus className="w-4 h-4 mr-2" /> Add Item
          </Button>
        </div>

        {/* Category Manager */}
        <div className="mb-6 p-4 bg-card rounded-xl border border-border">
          <h2 className="text-sm font-bold text-foreground mb-3">Categories</h2>
          <CategoryManager categories={categories} onRefresh={refetchCategories} />
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search products..." className="pl-10 bg-muted border-border text-foreground h-11" />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-48 bg-muted border-border text-foreground h-11">
              <Package className="w-3 h-3 mr-1 text-primary" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categoryNames.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Products list */}
        {loading ? (
          <div className="text-center py-20"><p className="text-muted-foreground">Loading products...</p></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">No products found</p>
            <Button onClick={openAdd} variant="outline" className="mt-4">Add your first item</Button>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedByCategory).map(([category, items]) => (
              <div key={category}>
                <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                  {category}
                  <span className="text-sm font-normal text-muted-foreground">({items.length})</span>
                </h2>
                <div className="grid gap-3">
                  {items.map(product => (
                    <motion.div key={product.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className={`bg-card rounded-xl border border-border p-4 flex items-center gap-4 transition-opacity ${!product.available ? 'opacity-60' : ''}`}
                    >
                      {/* Image */}
                      <div className="w-16 h-16 rounded-lg bg-muted flex-shrink-0 overflow-hidden relative">
                        {product.image ? (
                          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><ImageIcon className="w-6 h-6 text-muted-foreground" /></div>
                        )}
                        {product.is_special && (
                          <div className="absolute top-0 right-0 bg-destructive text-destructive-foreground w-5 h-5 flex items-center justify-center rounded-bl-lg">
                            <Sparkles className="w-3 h-3" />
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-foreground font-semibold text-sm truncate">{product.name}</h3>
                          {product.available ? (
                            <span className="text-[10px] bg-primary/15 text-primary px-2 py-0.5 rounded-full font-medium flex items-center gap-1"><Eye className="w-3 h-3" /> Published</span>
                          ) : (
                            <span className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded-full font-medium flex items-center gap-1"><EyeOff className="w-3 h-3" /> Hidden</span>
                          )}
                          {product.is_special && (
                            <span className="text-[10px] bg-destructive/15 text-destructive px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                              <Tag className="w-3 h-3" />
                              {product.special_label || 'Special'}
                              {product.special_price && ` • R${product.special_price}`}
                            </span>
                          )}
                        </div>
                        <p className="text-muted-foreground text-xs truncate">{product.description || 'No description'}</p>
                      </div>

                      {/* Price */}
                      <div className="text-right flex-shrink-0">
                        {product.is_special && product.special_price ? (
                          <div>
                            <p className="text-foreground font-black text-lg">R {product.special_price}</p>
                            <p className="text-muted-foreground text-xs line-through">R {product.price}</p>
                          </div>
                        ) : (
                          <p className="text-foreground font-black text-lg">R {product.price}</p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Button size="sm" variant={product.is_special ? "default" : "outline"} onClick={() => toggleSpecial(product)}
                          className={`text-xs h-8 ${product.is_special ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : 'border-border text-muted-foreground hover:text-foreground'}`}>
                          <Sparkles className="w-3 h-3 mr-1" /> {product.is_special ? 'On Special' : 'Add Special'}
                        </Button>
                        <Button size="sm" variant={product.available ? "outline" : "default"} onClick={() => toggleAvailability(product)}
                          className={`text-xs h-8 ${product.available ? 'border-border text-muted-foreground hover:text-foreground' : 'bg-primary text-primary-foreground'}`}>
                          {product.available ? <><EyeOff className="w-3 h-3 mr-1" /> Hide</> : <><Eye className="w-3 h-3 mr-1" /> Publish</>}
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => openEdit(product)} className="text-muted-foreground hover:text-foreground">
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => openDelete(product)} className="text-muted-foreground hover:text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground">{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Name *</label>
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Mutton Bunny" className="bg-muted border-border text-foreground h-11" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Category *</label>
                <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger className="bg-muted border-border text-foreground h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categoryNames.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Price (R) *</label>
                <Input type="number" min={0} step={5} value={form.price || ''} onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))} placeholder="85" className="bg-muted border-border text-foreground h-11" />
              </div>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Description</label>
              <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Short description..." className="bg-muted border-border text-foreground min-h-[80px]" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Product Image</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              {form.image ? (
                <div className="relative w-full h-32 rounded-lg overflow-hidden bg-muted border border-border">
                  <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute top-2 right-2 flex gap-1">
                    <Button type="button" size="icon" variant="secondary" className="h-7 w-7" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                      <Upload className="w-3 h-3" />
                    </Button>
                    <Button type="button" size="icon" variant="destructive" className="h-7 w-7" onClick={() => setForm(f => ({ ...f, image: '' }))}>
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-full h-32 rounded-lg border-2 border-dashed border-border bg-muted hover:bg-muted/80 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground"
                >
                  {uploading ? (
                    <><Loader2 className="w-6 h-6 animate-spin" /><span className="text-xs">Uploading...</span></>
                  ) : (
                    <><Upload className="w-6 h-6" /><span className="text-xs">Click to upload image</span></>
                  )}
                </button>
              )}
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-foreground font-medium">Available</label>
              <Switch checked={form.available} onCheckedChange={v => setForm(f => ({ ...f, available: v }))} />
            </div>

            {/* Special section */}
            <div className="border border-border rounded-lg p-3 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm text-foreground font-medium flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-destructive" /> Mark as Special
                </label>
                <Switch checked={form.is_special} onCheckedChange={v => setForm(f => ({ ...f, is_special: v }))} />
              </div>
              {form.is_special && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Special Price (R)</label>
                    <Input type="number" min={0} step={5} value={form.special_price || ''} onChange={e => setForm(f => ({ ...f, special_price: Number(e.target.value) || null }))} placeholder="e.g. 59" className="bg-muted border-border text-foreground h-9 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Label (e.g. "20% OFF")</label>
                    <Input value={form.special_label} onChange={e => setForm(f => ({ ...f, special_label: e.target.value }))} placeholder="e.g. In-App Promo" className="bg-muted border-border text-foreground h-9 text-sm" />
                  </div>
                </div>
              )}
            </div>

            {/* Variants */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-muted-foreground">Variants (optional)</label>
                <Button type="button" variant="outline" size="sm" onClick={addVariant} className="text-xs h-7"><Plus className="w-3 h-3 mr-1" /> Add Variant</Button>
              </div>
              {form.variants.map((v, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <Input value={v.label} onChange={e => updateVariant(i, 'label', e.target.value)} placeholder="e.g. Quarter" className="bg-muted border-border text-foreground h-9 text-sm flex-1" />
                  <Input type="number" value={v.price || ''} onChange={e => updateVariant(i, 'price', Number(e.target.value))} placeholder="Price" className="bg-muted border-border text-foreground h-9 text-sm w-24" />
                  <Button type="button" size="icon" variant="ghost" onClick={() => removeVariant(i)} className="h-9 w-9 text-muted-foreground hover:text-destructive"><X className="w-3 h-3" /></Button>
                </div>
              ))}
            </div>

            {/* Extras (add-ons) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-muted-foreground">Extras / Add-ons (optional)</label>
                <Button type="button" variant="outline" size="sm" onClick={addExtra} className="text-xs h-7"><Plus className="w-3 h-3 mr-1" /> Add Extra</Button>
              </div>
              {form.extras.map((e, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <Input value={e.name} onChange={ev => updateExtra(i, 'name', ev.target.value)} placeholder="e.g. Extra Cheese" className="bg-muted border-border text-foreground h-9 text-sm flex-1" />
                  <Input type="number" min={0} step={1} value={e.price || ''} onChange={ev => updateExtra(i, 'price', Number(ev.target.value))} placeholder="Price" className="bg-muted border-border text-foreground h-9 text-sm w-24" />
                  <Button type="button" size="icon" variant="ghost" onClick={() => removeExtra(i)} className="h-9 w-9 text-muted-foreground hover:text-destructive"><X className="w-3 h-3" /></Button>
                </div>
              ))}
            </div>

            <Button onClick={handleSave} disabled={saving} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-12">
              {saving ? 'Saving...' : editingProduct ? 'Update Product' : 'Add Product'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="bg-card border-border max-w-sm">
          <DialogHeader><DialogTitle className="text-foreground">Delete Product</DialogTitle></DialogHeader>
          <p className="text-muted-foreground text-sm">
            Are you sure you want to delete <strong className="text-foreground">{deletingProduct?.name}</strong>? This cannot be undone.
          </p>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="flex-1">Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} className="flex-1">Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
