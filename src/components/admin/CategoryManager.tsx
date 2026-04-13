import { useState } from 'react';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Category } from '@/hooks/useCategories';

interface Props {
  categories: Category[];
  onRefresh: () => void;
}

export default function CategoryManager({ categories, onRefresh }: Props) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);

  const handleAdd = async () => {
    if (!newName.trim()) { toast.error('Category name required'); return; }
    setSaving(true);
    const maxOrder = categories.reduce((max, c) => Math.max(max, c.sort_order), -1);
    const { error } = await supabase.from('categories').insert([{ name: newName.trim(), sort_order: maxOrder + 1 } as any]);
    if (error) toast.error(error.message);
    else { toast.success(`"${newName}" added`); setNewName(''); setDialogOpen(false); onRefresh(); }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { error } = await supabase.from('categories').delete().eq('id', deleteTarget.id);
    if (error) toast.error(error.message);
    else { toast.success(`"${deleteTarget.name}" removed`); setDeleteTarget(null); onRefresh(); }
  };

  return (
    <>
      <div className="flex items-center gap-2 flex-wrap">
        {categories.map(cat => (
          <div key={cat.id} className="flex items-center gap-1 bg-muted rounded-full px-3 py-1.5 text-sm text-foreground">
            <GripVertical className="w-3 h-3 text-muted-foreground" />
            <span className="font-medium">{cat.name}</span>
            <button onClick={() => setDeleteTarget(cat)} className="ml-1 text-muted-foreground hover:text-destructive">
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => setDialogOpen(true)} className="h-8 text-xs">
          <Plus className="w-3 h-3 mr-1" /> Add Category
        </Button>
      </div>

      {/* Add dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border max-w-sm">
          <DialogHeader><DialogTitle className="text-foreground">Add Category</DialogTitle></DialogHeader>
          <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Category name..." className="bg-muted border-border text-foreground h-11" />
          <Button onClick={handleAdd} disabled={saving} className="w-full bg-primary text-primary-foreground font-bold h-11">
            {saving ? 'Adding...' : 'Add Category'}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="bg-card border-border max-w-sm">
          <DialogHeader><DialogTitle className="text-foreground">Delete Category</DialogTitle></DialogHeader>
          <p className="text-muted-foreground text-sm">
            Remove <strong className="text-foreground">{deleteTarget?.name}</strong>? Products in this category won't be deleted.
          </p>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteTarget(null)} className="flex-1">Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} className="flex-1">Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
