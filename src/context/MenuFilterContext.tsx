import { createContext, useContext, useState, type ReactNode } from 'react';

interface MenuFilterContextValue {
  selectedCategory: string;
  setSelectedCategory: (slug: string) => void;
  onlyPopular: boolean;
  setOnlyPopular: (val: boolean | ((prev: boolean) => boolean)) => void;
  onlySpicy: boolean;
  setOnlySpicy: (val: boolean | ((prev: boolean) => boolean)) => void;
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
}

const MenuFilterContext = createContext<MenuFilterContextValue | null>(null);

export function MenuFilterProvider({ children }: { children: ReactNode }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [onlyPopular, setOnlyPopular] = useState(false);
  const [onlySpicy, setOnlySpicy] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  return (
    <MenuFilterContext.Provider
      value={{
        selectedCategory,
        setSelectedCategory,
        onlyPopular,
        setOnlyPopular,
        onlySpicy,
        setOnlySpicy,
        viewMode,
        setViewMode,
      }}
    >
      {children}
    </MenuFilterContext.Provider>
  );
}

export function useMenuFilter() {
  const ctx = useContext(MenuFilterContext);
  if (!ctx) {
    throw new Error('useMenuFilter must be used inside MenuFilterProvider');
  }
  return ctx;
}
