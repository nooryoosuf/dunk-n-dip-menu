import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

interface MenuFilterContextValue {
  activeCategory: string;
  setActiveCategory: (slug: string) => void;
  scrollToCategory: (slug: string) => void;
  isProgrammaticScroll: () => boolean;
  onlyPopular: boolean;
  setOnlyPopular: (val: boolean | ((prev: boolean) => boolean)) => void;
  onlySpicy: boolean;
  setOnlySpicy: (val: boolean | ((prev: boolean) => boolean)) => void;
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
}

const MenuFilterContext = createContext<MenuFilterContextValue | null>(null);

export function MenuFilterProvider({ children }: { children: ReactNode }) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [onlyPopular, setOnlyPopular] = useState(false);
  const [onlySpicy, setOnlySpicy] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const scrollLockUntil = useRef<number>(0);

  const isProgrammaticScroll = useCallback(() => {
    return Date.now() < scrollLockUntil.current;
  }, []);

  const scrollToCategory = useCallback((slug: string) => {
    setActiveCategory(slug);
    scrollLockUntil.current = Date.now() + 750;

    if (slug === 'all') {
      setOnlyPopular(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const doScroll = () => {
      const el = document.getElementById(`cat-${slug}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    // Wait a tick in case Popular/Spicy filter was just cleared or route just changed
    requestAnimationFrame(() => requestAnimationFrame(doScroll));
  }, []);

  return (
    <MenuFilterContext.Provider
      value={{
        activeCategory,
        setActiveCategory,
        scrollToCategory,
        isProgrammaticScroll,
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
