/**
 * Syncs the live WordPress REST API menu from https://dunkndip.mv/wp-json/wp/v2/
 * into src/data/menuData.json while preserving all product data, prices, half-and-half
 * prices, badges, categories, and photography URLs.
 *
 * Usage: npm run sync:menu
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const API_BASE = 'https://dunkndip.mv/wp-json/wp/v2';

function decodeHtml(str = '') {
  return str
    .replace(/<[^>]*>/g, '')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&#8217;/g, '’')
    .replace(/&#8216;/g, '‘')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&#038;/g, '&')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchAllPages(endpoint) {
  const results = [];
  let page = 1;
  while (true) {
    const url = `${API_BASE}/${endpoint}?per_page=100&page=${page}`;
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 400 && page > 1) break;
      throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
    }
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) break;
    results.push(...data);
    const totalPages = Number(res.headers.get('x-wp-totalpages') || '1');
    if (page >= totalPages) break;
    page += 1;
  }
  return results;
}

const CATEGORY_ORDER = [
  'cold-drinks',
  'hot-drinks',
  'mini-donut-pack',
  'belgian-brownie',
  'trayzy',
  'cake',
  'waffles',
  'pizzas',
  'chicken-wings',
  'dips',
  'burgers-with-fries',
  'chicken-strips',
  'kebab-with-fries',
  'shawarma-with-fries',
  'dirty-fries',
  'submarine',
  'packs-deals',
];

const CATEGORY_GROUP_MAP = {
  'cold-drinks': 'drinks',
  'hot-drinks': 'drinks',
  'mini-donut-pack': 'desserts',
  'belgian-brownie': 'desserts',
  'trayzy': 'desserts',
  'cake': 'desserts',
  'waffles': 'desserts',
  'pizzas': 'food',
  'chicken-wings': 'food',
  'dips': 'food',
  'burgers-with-fries': 'food',
  'chicken-strips': 'food',
  'kebab-with-fries': 'food',
  'shawarma-with-fries': 'food',
  'dirty-fries': 'food',
  'submarine': 'food',
  'packs-deals': 'food',
};

async function main() {
  console.log('Fetching live Dunk N Dip menu from WordPress REST API...');

  const [rawItems, rawCategories, rawBadges, rawMedia] = await Promise.all([
    fetchAllPages('restaurant-menu-item'),
    fetchAllPages('menu-category'),
    fetchAllPages('badge'),
    fetchAllPages('media'),
  ]);

  const mediaMap = new Map();
  for (const m of rawMedia) {
    const sizes = m.media_details?.sizes || {};
    mediaMap.set(m.id, {
      id: m.id,
      url: m.source_url,
      medium: sizes.medium_large?.source_url || sizes.large?.source_url || sizes.medium?.source_url || m.source_url,
      width: m.media_details?.width || null,
      height: m.media_details?.height || null,
      alt: decodeHtml(m.alt_text || m.title?.rendered || ''),
    });
  }

  const badgeMap = new Map();
  for (const b of rawBadges) {
    badgeMap.set(b.id, {
      id: b.id,
      name: decodeHtml(b.name),
      slug: b.slug,
    });
  }

  const categoryById = new Map();
  for (const c of rawCategories) {
    categoryById.set(c.id, {
      id: c.id,
      name: decodeHtml(c.name),
      slug: c.slug,
      parent: c.parent || 0,
      count: c.count || 0,
    });
  }

  const items = rawItems.map((item) => {
    const acf = item.acf || {};
    const price = Number(acf.price) || 0;
    const halfPriceRaw = acf.half_price;
    const halfPrice =
      halfPriceRaw !== undefined && halfPriceRaw !== null && halfPriceRaw !== '' && Number(halfPriceRaw) > 0
        ? Number(halfPriceRaw)
        : null;

    const catIds = Array.isArray(item['menu-category']) ? item['menu-category'] : [];
    const leafCat =
      catIds
        .map((id) => categoryById.get(id))
        .find((c) => c && c.slug !== 'drinks') || categoryById.get(catIds[0]);

    const badgeSlugs = (Array.isArray(item.badge) ? item.badge : [])
      .map((id) => badgeMap.get(id)?.slug)
      .filter(Boolean);

    const media = item.featured_media ? mediaMap.get(item.featured_media) || null : null;

    const spiceLevel = acf.super_spicy
      ? 3
      : acf.very_spicy
        ? 2
        : acf.spicy || badgeSlugs.includes('spicy')
          ? 1
          : 0;

    return {
      id: item.id,
      slug: item.slug,
      name: decodeHtml(item.title?.rendered || ''),
      description: decodeHtml(item.content?.rendered || ''),
      categorySlug: leafCat?.slug || 'uncategorized',
      categoryName: leafCat?.name || 'Menu',
      group: CATEGORY_GROUP_MAP[leafCat?.slug] || 'food',
      price,
      halfPrice,
      isTopSeller: Boolean(acf.best_seller) || badgeSlugs.includes('top-seller'),
      isNew: Boolean(acf.new) || badgeSlugs.includes('new'),
      isOutOfStock: Boolean(acf.out_of_stock),
      spiceLevel,
      image: media ? media.url : null,
      imageMedium: media ? media.medium : null,
      featuredMediaId: item.featured_media || 0,
      sourceUrl: item.link,
    };
  });

  // Sort items to preserve natural WordPress menu order (or ascending ID / title within category)
  // Build leaf categories in exact site order with cover images picked from their best photographed item
  const categories = CATEGORY_ORDER.map((slug) => {
    const cat = [...categoryById.values()].find((c) => c.slug === slug);
    const catItems = items.filter((i) => i.categorySlug === slug);
    const heroItem =
      catItems.find((i) => i.isTopSeller && i.image) ||
      catItems.find((i) => i.image) ||
      null;

    return {
      id: cat?.id || 0,
      slug,
      name: cat?.name || slug,
      group: CATEGORY_GROUP_MAP[slug] || 'food',
      count: catItems.length,
      coverImage: heroItem?.image || null,
    };
  }).filter((c) => c.count > 0);

  const output = {
    syncedAt: new Date().toISOString(),
    source: 'https://dunkndip.mv/wp-json/wp/v2',
    stats: {
      totalItems: items.length,
      totalCategories: categories.length,
      itemsWithImages: items.filter((i) => Boolean(i.image)).length,
      itemsMissingImages: items.filter((i) => !i.image).length,
      topSellersCount: items.filter((i) => i.isTopSeller).length,
      halfAndHalfCount: items.filter((i) => i.halfPrice !== null).length,
    },
    categories,
    items,
  };

  const outPath = path.join(ROOT, 'src', 'data', 'menuData.json');
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(output, null, 2), 'utf8');

  console.log('Menu synced successfully to src/data/menuData.json');
  console.log(output.stats);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
