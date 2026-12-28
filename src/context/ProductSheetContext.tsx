import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { MenuItem } from '../types/menu';

interface ProductSheetContextValue {
  activeItem: MenuItem | null;
  openProduct: (item: MenuItem) => void;
  closeProduct: () => void;
}

const ProductSheetContext = createContext<ProductSheetContextValue | null>(null);

export function ProductSheetProvider({ children }: { children: ReactNode }) {
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);

  const openProduct = useCallback((item: MenuItem) => {
    setActiveItem(item);
  }, []);

  const closeProduct = useCallback(() => {
    setActiveItem(null);
  }, []);

  return (
    <ProductSheetContext.Provider value={{ activeItem, openProduct, closeProduct }}>
      {children}
    </ProductSheetContext.Provider>
  );
}

export function useProductSheet() {
  const ctx = useContext(ProductSheetContext);
  if (!ctx) {
    throw new Error('useProductSheet must be used inside ProductSheetProvider');
  }
  return ctx;
}
