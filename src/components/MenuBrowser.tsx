import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Flame, LayoutGrid, List, Pizza } from 'lucide-react';
import { filterMenuItems, getCategories } from '../services/menuService';
import { useMenuFilter } from '../context/MenuFilterContext';
import { ProductCard } from './ProductCard';
import { ProductListRow } from './ProductListRow';

interface MenuBrowserProps {
  initialCategory?: string;
  initialQuery?: string;
}

export function MenuBrowser({ initialCategory, initialQuery = '' }: MenuBrowserProps) {
  const categories = getCategories();
  const {
    selectedCategory,
    setSelectedCategory,
    onlyPopular,
    setOnlyPopular,
    onlySpicy,
    setOnlySpicy,
    viewMode,
    setViewMode,
  } = useMenuFilter();

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
      setOnlyPopular(false);
    }
  }, [initialCategory, setSelectedCategory, setOnlyPopular]);

  const filteredItems = useMemo(() => {
    return filterMenuItems({
      query: initialQuery,
      categorySlug: selectedCategory === 'all' ? 'all' : selectedCategory,
      onlyTopSellers: onlyPopular,
      onlySpicy,
    });
  }, [initialQuery, selectedCategory, onlyPopular, onlySpicy]);

  const groupedSections = useMemo(() => {
    const map = new Map<string, typeof filteredItems>();
    for (const item of filteredItems) {
      const list = map.get(item.categorySlug) || [];
      list.push(item);
      map.set(item.categorySlug, list);
    }
    return categories
      .filter((c) => map.has(c.slug))
      .map((c) => ({ category: c, items: map.get(c.slug)! }));
  }, [categories, filteredItems]);

  return (
    <section aria-label="Menu items" className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* Compact Toolbar: Spicy Filter + Grid / List Toggle */}
      <div className="flex items-center justify-between gap-2 py-2">
        <button
          type="button"
          onClick={() => setOnlySpicy((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold border transition-all ${
            onlySpicy
              ? 'border-[#B93829] bg-[#B93829] text-white'
              : 'border-[#2A1810]/10 bg-white/85 text-[#685042] hover:border-[#B93829]/40'
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          Spicy
        </button>

        <div
          className="liquid-glass inline-flex items-center rounded-full p-1"
          role="group"
          aria-label="View layout"
        >
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-pressed={viewMode === 'grid'}
            aria-label="Grid view"
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
              viewMode === 'grid'
                ? 'bg-[#2A1810] text-[#FAF6F0]'
                : 'text-[#685042] hover:text-[#2A1810]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Grid</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
            aria-label="List view"
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
              viewMode === 'list'
                ? 'bg-[#2A1810] text-[#FAF6F0]'
                : 'text-[#685042] hover:text-[#2A1810]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>List</span>
          </button>
        </div>
      </div>

      {/* Subtle Half & Half link when browsing Pizzas */}
      {selectedCategory === 'pizzas' && (
        <div className="mt-2 flex items-center justify-between gap-3 rounded-2xl bg-[#EFE5D8] px-4 py-3 text-xs sm:px-5">
          <span className="flex items-center gap-2 font-medium text-[#2A1810]">
            <Pizza className="h-4 w-4 text-[#B56E2E]" />
            All pizzas available as Half &amp; Half
          </span>
          <Link
            to="/half-and-half"
            className="shrink-0 font-semibold text-[#B56E2E] hover:text-[#2A1810]"
          >
            Mix two halves →
          </Link>
        </div>
      )}

      {/* Categorized Product Grid or List */}
      {groupedSections.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-white p-10 text-center border border-[#2A1810]/[0.06]">
          <p className="font-display text-lg font-medium text-[#2A1810]">
            No items match this filter
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setOnlyPopular(false);
              setOnlySpicy(false);
            }}
            className="mt-4 rounded-full bg-[#2A1810] px-5 py-2 text-xs font-semibold text-[#FAF6F0]"
          >
            Show all items
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-10 pb-8">
          {groupedSections.map(({ category, items }) => (
            <div key={category.slug} id={category.slug}>
              <div className="mb-3.5 flex items-baseline justify-between border-b border-[#2A1810]/[0.07] pb-2">
                <h2 className="font-display text-xl font-medium text-[#2A1810] sm:text-2xl">
                  {category.name}
                </h2>
                <span className="text-xs font-medium text-[#937C6D]">{items.length}</span>
              </div>

              {viewMode === 'grid' ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                  {items.map((item) => (
                    <ProductCard key={item.id} item={item} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {items.map((item) => (
                    <ProductListRow key={item.id} item={item} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
