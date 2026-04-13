import { MapPin, ChevronDown } from 'lucide-react';
import { useBranch } from '@/contexts/BranchContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function BranchSelector() {
  const { selectedBranch, setSelectedBranch, branches } = useBranch();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted text-foreground text-sm font-semibold hover:bg-muted/80 transition-colors">
        <MapPin className="w-3.5 h-3.5 text-primary" />
        {selectedBranch}
        <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {branches.map(branch => (
          <DropdownMenuItem
            key={branch}
            onClick={() => setSelectedBranch(branch)}
            className={selectedBranch === branch ? 'bg-primary/10 text-primary font-semibold' : ''}
          >
            <MapPin className="w-4 h-4 mr-2" />
            CHOWZ {branch}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
