import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import defaultMenuJson from '../data/menuData.json';
import type { MenuCategory, MenuDataset, MenuGroup, MenuItem } from '../types/menu';

const STORAGE_KEY = 'dunkndip_admin_menu_v1';

const initialDataset = defaultMenuJson as MenuDataset;

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
}

function recomputeDataset(categories: MenuCategory[], items: MenuItem[]): MenuDataset {
  const updatedCategories = categories.map((cat) => {
    const catItems = items.filter((i) => i.categorySlug === cat.slug);
    const cover =
      catItems.find((i) => i.isTopSeller && i.image)?.image ||
      catItems.find((i) => i.image)?.image ||
      cat.coverImage ||
      null;
    return {
      ...cat,
      count: catItems.length,
      coverImage: cover,
    };
  });

  return {
    syncedAt: new Date().toISOString(),
    source: initialDataset.source,
    stats: {
      totalItems: items.length,
      totalCategories: updatedCategories.length,
      itemsWithImages: items.filter((i) => Boolean(i.image)).length,
      itemsMissingImages: items.filter((i) => !i.image).length,
      topSellersCount: items.filter((i) => i.isTopSeller).length,
      halfAndHalfCount: items.filter((i) => i.halfPrice !== null).length,
    },
    categories: updatedCategories,
    items,
  };
}

export interface ItemDraft {
  name: string;
  description: string;
  categorySlug: string;
  price: number;
  halfPrice: number | null;
  spiceLevel: 0 | 1 | 2 | 3;
  isTopSeller: boolean;
  isNew: boolean;
  isOutOfStock: boolean;
  image: string | null;
}

interface MenuDataContextValue {
  dataset: MenuDataset;
  categories: MenuCategory[];
  items: MenuItem[];
  hasLocalChanges: boolean;
  addItem: (draft: ItemDraft) => MenuItem;
  updateItem: (id: number, draft: ItemDraft) => void;
  deleteItem: (id: number) => void;
  addCategory: (name: string, group: MenuGroup) => MenuCategory;
  updateCategory: (slug: string, updates: { name: string; group: MenuGroup }) => void;
  deleteCategory: (slug: string) => void;
  moveCategory: (slug: string, direction: 'up' | 'down') => void;
  importDataset: (next: MenuDataset) => void;
  resetToDefault: () => void;
  markPublished: () => void;
}

const MenuDataContext = createContext<MenuDataContextValue | null>(null);

export function MenuDataProvider({ children }: { children: ReactNode }) {
  const [dataset, setDataset] = useState<MenuDataset>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as MenuDataset;
        if (parsed && Array.isArray(parsed.items) && Array.isArray(parsed.categories)) {
          return parsed;
        }
      }
    } catch {
      // fallback to bundled JSON
    }
    return initialDataset;
  });

  const [hasLocalChanges, setHasLocalChanges] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  });

  const persist = useCallback((next: MenuDataset) => {
    setDataset(next);
    setHasLocalChanges(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (err) {
      console.error('Failed to save menu to localStorage:', err);
    }
  }, []);

  // Sync across tabs if admin is open in one tab and menu in another
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setDataset(JSON.parse(e.newValue));
          setHasLocalChanges(true);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addItem = useCallback(
    (draft: ItemDraft): MenuItem => {
      const cat = dataset.categories.find((c) => c.slug === draft.categorySlug);
      const maxId = dataset.items.reduce((acc, i) => Math.max(acc, i.id), 1000);
      const baseSlug = slugify(draft.name);
      const uniqueSlug = dataset.items.some((i) => i.slug === baseSlug)
        ? `${baseSlug}-${Date.now().toString().slice(-4)}`
        : baseSlug;

      const newItem: MenuItem = {
        id: maxId + 1,
        slug: uniqueSlug,
        name: draft.name.trim(),
        description: draft.description.trim(),
        categorySlug: cat?.slug || draft.categorySlug,
        categoryName: cat?.name || draft.categorySlug,
        group: cat?.group || 'food',
        price: Number(draft.price) || 0,
        halfPrice: draft.halfPrice && draft.halfPrice > 0 ? Number(draft.halfPrice) : null,
        isTopSeller: draft.isTopSeller,
        isNew: draft.isNew,
        isOutOfStock: draft.isOutOfStock,
        spiceLevel: draft.spiceLevel,
        image: draft.image || null,
        imageMedium: draft.image || null,
        featuredMediaId: 0,
        sourceUrl: '',
      };

      const next = recomputeDataset(dataset.categories, [newItem, ...dataset.items]);
      persist(next);
      return newItem;
    },
    [dataset, persist]
  );

  const updateItem = useCallback(
    (id: number, draft: ItemDraft) => {
      const cat = dataset.categories.find((c) => c.slug === draft.categorySlug);
      const nextItems = dataset.items.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          name: draft.name.trim(),
          description: draft.description.trim(),
          categorySlug: cat?.slug || draft.categorySlug,
          categoryName: cat?.name || item.categoryName,
          group: cat?.group || item.group,
          price: Number(draft.price) || 0,
          halfPrice: draft.halfPrice && draft.halfPrice > 0 ? Number(draft.halfPrice) : null,
          isTopSeller: draft.isTopSeller,
          isNew: draft.isNew,
          isOutOfStock: draft.isOutOfStock,
          spiceLevel: draft.spiceLevel,
          image: draft.image || null,
          imageMedium: draft.image || null,
        };
      });
      persist(recomputeDataset(dataset.categories, nextItems));
    },
    [dataset, persist]
  );

  const deleteItem = useCallback(
    (id: number) => {
      const nextItems = dataset.items.filter((i) => i.id !== id);
      persist(recomputeDataset(dataset.categories, nextItems));
    },
    [dataset, persist]
  );

  const addCategory = useCallback(
    (name: string, group: MenuGroup): MenuCategory => {
      const baseSlug = slugify(name);
      const uniqueSlug = dataset.categories.some((c) => c.slug === baseSlug)
        ? `${baseSlug}-${Date.now().toString().slice(-3)}`
        : baseSlug;
      const maxId = dataset.categories.reduce((acc, c) => Math.max(acc, c.id), 100);

      const newCat: MenuCategory = {
        id: maxId + 1,
        slug: uniqueSlug,
        name: name.trim(),
        group,
        count: 0,
        coverImage: null,
      };
      persist(recomputeDataset([...dataset.categories, newCat], dataset.items));
      return newCat;
    },
    [dataset, persist]
  );

  const updateCategory = useCallback(
    (slug: string, updates: { name: string; group: MenuGroup }) => {
      const nextCats = dataset.categories.map((c) =>
        c.slug === slug ? { ...c, name: updates.name.trim(), group: updates.group } : c
      );
      const nextItems = dataset.items.map((i) =>
        i.categorySlug === slug
          ? { ...i, categoryName: updates.name.trim(), group: updates.group }
          : i
      );
      persist(recomputeDataset(nextCats, nextItems));
    },
    [dataset, persist]
  );

  const deleteCategory = useCallback(
    (slug: string) => {
      const nextCats = dataset.categories.filter((c) => c.slug !== slug);
      const nextItems = dataset.items.filter((i) => i.categorySlug !== slug);
      persist(recomputeDataset(nextCats, nextItems));
    },
    [dataset, persist]
  );

  const moveCategory = useCallback(
    (slug: string, direction: 'up' | 'down') => {
      const idx = dataset.categories.findIndex((c) => c.slug === slug);
      if (idx === -1) return;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= dataset.categories.length) return;
      const nextCats = [...dataset.categories];
      const [moved] = nextCats.splice(idx, 1);
      nextCats.splice(targetIdx, 0, moved);
      persist(recomputeDataset(nextCats, dataset.items));
    },
    [dataset, persist]
  );

  const importDataset = useCallback(
    (next: MenuDataset) => {
      persist(recomputeDataset(next.categories, next.items));
    },
    [persist]
  );

  const resetToDefault = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setDataset(initialDataset);
    setHasLocalChanges(false);
  }, []);

  const markPublished = useCallback(() => {
    setHasLocalChanges(false);
  }, []);

  const value = useMemo<MenuDataContextValue>(
    () => ({
      dataset,
      categories: dataset.categories,
      items: dataset.items,
      hasLocalChanges,
      addItem,
      updateItem,
      deleteItem,
      addCategory,
      updateCategory,
      deleteCategory,
      moveCategory,
      importDataset,
      resetToDefault,
      markPublished,
    }),
    [
      dataset,
      hasLocalChanges,
      addItem,
      updateItem,
      deleteItem,
      addCategory,
      updateCategory,
      deleteCategory,
      moveCategory,
      importDataset,
      resetToDefault,
      markPublished,
    ]
  );

  return <MenuDataContext.Provider value={value}>{children}</MenuDataContext.Provider>;
}

export function useMenuData() {
  const ctx = useContext(MenuDataContext);
  if (!ctx) {
    throw new Error('useMenuData must be used inside MenuDataProvider');
  }
  return ctx;
}
