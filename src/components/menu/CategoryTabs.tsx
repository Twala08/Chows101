import { cn } from '@/lib/utils';

interface Props {
  categories: string[];
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
}

export default function CategoryTabs({ categories, activeCategory, setActiveCategory }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      <button
        onClick={() => setActiveCategory('All')}
        className={cn(
          'px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all',
          activeCategory === 'All'
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground hover:text-foreground'
        )}
      >
        All
      </button>
      <button
        onClick={() => setActiveCategory('Specials')}
        className={cn(
          'px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all',
          activeCategory === 'Specials'
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground hover:text-foreground'
        )}
      >
        🔥 Specials
      </button>
      {categories.map(cat => (
        <button
          key={cat}
          onClick={() => setActiveCategory(cat)}
          className={cn(
            'px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all',
            activeCategory === cat
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:text-foreground'
          )}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
