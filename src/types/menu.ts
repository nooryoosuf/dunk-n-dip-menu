export type MenuGroup = 'drinks' | 'desserts' | 'food';

export interface MenuCategory {
  id: number;
  slug: string;
  name: string;
  group: MenuGroup;
  count: number;
  coverImage: string | null;
}

export interface MenuItem {
  id: number;
  slug: string;
  name: string;
  description: string;
  categorySlug: string;
  categoryName: string;
  group: MenuGroup;
  price: number;
  halfPrice: number | null;
  isTopSeller: boolean;
  isNew: boolean;
  isOutOfStock: boolean;
  spiceLevel: 0 | 1 | 2 | 3;
  image: string | null;
  imageMedium: string | null;
  featuredMediaId: number;
  sourceUrl: string;
}

export interface MenuDataset {
  syncedAt: string;
  source: string;
  stats: {
    totalItems: number;
    totalCategories: number;
    itemsWithImages: number;
    itemsMissingImages: number;
    topSellersCount: number;
    halfAndHalfCount: number;
  };
  categories: MenuCategory[];
  items: MenuItem[];
}

export interface ProductVariantOption {
  label: string;
  sublabel?: string;
  price: number;
  slug?: string;
  isHalf?: boolean;
  active: boolean;
}
