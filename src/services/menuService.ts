import menuJson from '../data/menuData.json';
import type { MenuCategory, MenuDataset, MenuGroup, MenuItem, ProductVariantOption } from '../types/menu';

const dataset = menuJson as MenuDataset;

export function getMenuDataset(): MenuDataset {
  return dataset;
}

export function getAllItems(): MenuItem[] {
  return dataset.items;
}

export function getCategories(): MenuCategory[] {
  return dataset.categories;
}

export function getCategoryBySlug(slug: string): MenuCategory | undefined {
  return dataset.categories.find((c) => c.slug === slug);
}

export function getItemBySlug(slug: string): MenuItem | undefined {
  return dataset.items.find((i) => i.slug === slug);
}

export function getItemsByCategory(categorySlug: string): MenuItem[] {
  return dataset.items.filter((i) => i.categorySlug === categorySlug);
}

export function getTopSellers(prioritizePhotographed = true): MenuItem[] {
  const sellers = dataset.items.filter((i) => i.isTopSeller);
  if (!prioritizePhotographed) return sellers;
  return [...sellers].sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)));
}

export function getPizzas(): MenuItem[] {
  return dataset.items.filter((i) => i.categorySlug === 'pizzas' && i.halfPrice !== null);
}

export function formatMVR(amount: number): string {
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  return `MVR ${hasDecimals ? amount.toFixed(2) : Math.round(amount)}`;
}

export function getSpiceLabel(level: 0 | 1 | 2 | 3): string | null {
  if (level === 3) return 'Extra Spicy';
  if (level === 2) return 'Very Spicy';
  if (level === 1) return 'Spicy';
  return null;
}

/**
 * Discovers real product variants / pack sizes from the existing Dunk N Dip menu data
 * without inventing any prices or SKUs.
 */
export function getVariantsForItem(item: MenuItem): ProductVariantOption[] {
  // 1. Pizzas: Full vs Half & Half
  if (item.categorySlug === 'pizzas' && item.halfPrice !== null) {
    return [
      {
        label: 'Whole Pizza',
        sublabel: 'Full pie',
        price: item.price,
        active: true,
      },
      {
        label: 'Half & Half',
        sublabel: 'Per half price',
        price: item.halfPrice,
        isHalf: true,
        active: false,
      },
    ];
  }

  // 2. Mini Donut Packs: 12 pcs (Donut Pack) <-> 36 pcs (Party Pack)
  if (item.categorySlug === 'mini-donut-pack') {
    const baseName = item.name
      .replace(/Mini Donut Pack$/i, '')
      .replace(/Donut Pack$/i, '')
      .replace(/Party Pack$/i, '')
      .trim()
      .toLowerCase();

    const siblings = dataset.items.filter((other) => {
      if (other.categorySlug !== 'mini-donut-pack') return false;
      const otherBase = other.name
        .replace(/Mini Donut Pack$/i, '')
        .replace(/Donut Pack$/i, '')
        .replace(/Party Pack$/i, '')
        .trim()
        .toLowerCase();
      return otherBase === baseName;
    });

    if (siblings.length > 1) {
      return siblings
        .sort((a, b) => a.price - b.price)
        .map((s) => ({
          label: /party pack/i.test(s.name) ? 'Party Pack' : 'Regular Pack',
          sublabel: /party pack/i.test(s.name) ? '36 mini donuts' : '12 mini donuts',
          price: s.price,
          slug: s.slug,
          active: s.slug === item.slug,
        }));
    }
  }

  // 3. Espresso shots
  if (item.categorySlug === 'hot-drinks') {
    const shots = dataset.items
      .filter((i) => i.categorySlug === 'hot-drinks')
      .sort((a, b) => a.price - b.price);
    if (shots.length > 1) {
      return shots.map((s) => ({
        label: /double/i.test(s.name) ? 'Double Shot' : 'Single Shot',
        sublabel: 'Lavazza Espresso',
        price: s.price,
        slug: s.slug,
        active: s.slug === item.slug,
      }));
    }
  }

  // 4. Dirty Puddle Cake variants
  if (/dirty puddle cake/i.test(item.name)) {
    const variants = dataset.items
      .filter((i) => /dirty puddle cake/i.test(i.name))
      .sort((a, b) => a.price - b.price);
    if (variants.length > 1) {
      return variants.map((s) => ({
        label: /ice cream/i.test(s.name) ? 'With Ice Cream' : 'Classic',
        sublabel: 'Dessert',
        price: s.price,
        slug: s.slug,
        active: s.slug === item.slug,
      }));
    }
  }

  // 5. Burger Single / Double pairings
  if (item.categorySlug === 'burgers-with-fries') {
    const pairKey = /korean/i.test(item.name)
      ? 'korean'
      : /black pepper/i.test(item.name)
        ? 'black-pepper'
        : 'classic';

    const siblings = dataset.items
      .filter((other) => {
        if (other.categorySlug !== 'burgers-with-fries') return false;
        const otherKey = /korean/i.test(other.name)
          ? 'korean'
          : /black pepper/i.test(other.name)
            ? 'black-pepper'
            : 'classic';
        return otherKey === pairKey;
      })
      .sort((a, b) => a.price - b.price);

    if (siblings.length > 1) {
      return siblings.map((s) => ({
        label: /double/i.test(s.name) ? 'Double Patty' : 'Single Patty',
        sublabel: 'Served with fries',
        price: s.price,
        slug: s.slug,
        active: s.slug === item.slug,
      }));
    }
  }

  return [];
}

export function getRelatedItems(item: MenuItem, limit = 4): MenuItem[] {
  const sameCategory = dataset.items
    .filter((i) => i.categorySlug === item.categorySlug && i.id !== item.id)
    .sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)) || Number(b.isTopSeller) - Number(a.isTopSeller));

  const picked = sameCategory.slice(0, Math.max(2, limit - 1));

  // Add a complementary pairing (e.g., Cold Drink for food/desserts, or Mini Donut for drinks)
  const pairingCategory = item.group === 'drinks' ? 'mini-donut-pack' : 'cold-drinks';
  const pairing = dataset.items.find(
    (i) => i.categorySlug === pairingCategory && i.image && i.isTopSeller && !picked.some((p) => p.id === i.id)
  );

  if (pairing && picked.length < limit) {
    picked.push(pairing);
  }

  return picked.slice(0, limit);
}

export interface MenuSearchFilters {
  query?: string;
  categorySlug?: string;
  group?: MenuGroup | 'all';
  onlyTopSellers?: boolean;
  onlySpicy?: boolean;
  onlyNew?: boolean;
}

export function filterMenuItems(filters: MenuSearchFilters): MenuItem[] {
  const q = (filters.query || '').trim().toLowerCase();

  return dataset.items.filter((item) => {
    if (filters.categorySlug && filters.categorySlug !== 'all' && item.categorySlug !== filters.categorySlug) {
      return false;
    }
    if (filters.group && filters.group !== 'all' && item.group !== filters.group) {
      return false;
    }
    if (filters.onlyTopSellers && !item.isTopSeller) {
      return false;
    }
    if (filters.onlySpicy && item.spiceLevel === 0) {
      return false;
    }
    if (filters.onlyNew && !item.isNew) {
      return false;
    }
    if (q) {
      const haystack = `${item.name} ${item.categoryName} ${item.description}`.toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });
}
