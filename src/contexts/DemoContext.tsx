import { createContext, useContext, useState, ReactNode } from 'react';

interface DemoContextType {
  isDemoMode: boolean;
  toggleDemoMode: () => void;
  demoRole: string | null;
  setDemoRole: (role: string | null) => void;
}

const DemoContext = createContext<DemoContextType | undefined>(undefined);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [demoRole, setDemoRole] = useState<string | null>(null);

  const toggleDemoMode = () => setIsDemoMode(prev => !prev);

  return (
    <DemoContext.Provider value={{ isDemoMode, toggleDemoMode, demoRole, setDemoRole }}>
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used within DemoProvider');
  return ctx;
}
