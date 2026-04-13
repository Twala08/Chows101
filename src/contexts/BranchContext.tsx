import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface BranchContextType {
  selectedBranch: string;
  setSelectedBranch: (branch: string) => void;
  branches: string[];
}

const BranchContext = createContext<BranchContextType | undefined>(undefined);

const BRANCH_KEY = 'chowz_selected_branch';

export function BranchProvider({ children }: { children: ReactNode }) {
  const [selectedBranch, setSelectedBranchState] = useState(() => {
    return localStorage.getItem(BRANCH_KEY) || 'Fourways';
  });

  const branches = ['Fourways', 'Rosebank'];

  const setSelectedBranch = (branch: string) => {
    setSelectedBranchState(branch);
    localStorage.setItem(BRANCH_KEY, branch);
  };

  return (
    <BranchContext.Provider value={{ selectedBranch, setSelectedBranch, branches }}>
      {children}
    </BranchContext.Provider>
  );
}

export function useBranch() {
  const ctx = useContext(BranchContext);
  if (!ctx) throw new Error('useBranch must be used within BranchProvider');
  return ctx;
}
