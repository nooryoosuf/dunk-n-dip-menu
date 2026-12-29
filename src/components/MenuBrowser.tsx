import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Flame, LayoutGrid, List, Pizza, Star } from 'lucide-react';
import { filterMenuItems } from '../services/menuService';
import { useMenuData } from '../context/MenuDataContext';
import { useMenuFilter } from '../context/MenuFilterContext';
import { ProductCard } from './ProductCard';
import { ProductListRow } from './ProductListRow';
import type { MenuGroup } from '../types/menu';

interface MenuBrowserProps {
  initialCategory?: string;
  initialQuery?: string;
}

const SIDEBAR_GROUPS: { id: MenuGroup; label: string }[] = [
  { id: 'desserts', label: 'Desserts' },
  { id: 'food', label: 'Food' },
  { id: 'drinks', label: 'Drinks' },
];

export function MenuBrowser({ initialCategory, initialQuery = '' }: MenuBrowserProps) {
  const { categories, items: allItems } = useMenuData();
  const {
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
  } = useMenuFilter();

  // If opened via /menu/:categorySlug, scroll smoothly to that category on mount
  useEffect(() => {
    if (initialCategory && initialCategory !== 'all') {
      const timer = setTimeout(() => scrollToCategory(initialCategory), 60);
      return () => clearTimeout(timer);
    }
  }, [initialCategory, scrollToCategory]);

  // Always show all categories on the single page (only filtered by Popular / Spicy / Search)
  const filteredItems = useMemo(() => {
    return filterMenuItems(
      {
        query: initialQuery,
        onlyTopSellers: onlyPopular,
        onlySpicy,
      },
      allItems
    );
  }, [initialQuery, onlyPopular, onlySpicy, allItems]);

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

  // Scroll-spy: highlight whichever category section is currently at the top of the viewport
  useEffect(() => {
    if (groupedSections.length === 0) return;

    const handleScroll = () => {
      if (isProgrammaticScroll()) return;
      if (window.scrollY < 160) {
        setActiveCategory('all');
        return;
      }

      const offset = window.innerWidth >= 1024 ? 110 : 145;
      let current = groupedSections[0].category.slug;

      for (const { category } of groupedSections) {
        const el = document.getElementById(`cat-${category.slug}`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          current = category.slug;
        } else {
          break;
        }
      }
      setActiveCategory(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [groupedSections, isProgrammaticScroll, setActiveCategory]);

  const handleSidebarSelect = (slug: string) => {
    if (onlyPopular && slug !== 'all') {
      setOnlyPopular(false);
    }
    scrollToCategory(slug);
  };

  return (
    <section aria-label="Menu items" className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="lg:grid lg:grid-cols-12 lg:gap-9">
        {/* Desktop Sticky Left Category Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="glass-card sticky top-[4.5rem] max-h-[calc(100vh-6rem)] overflow-y-auto no-scrollbar rounded-[24px] p-4">
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handleSidebarSelect('all')}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors ${
                  activeCategory === 'all' && !onlyPopular
                    ? 'bg-[#2A1810] text-[#FAF6F0]'
                    : 'text-[#2A1810] hover:bg-[#FAF6F0]'
                }`}
              >
                <span>All Menu</span>
                <span className="text-xs opacity-65">
                  {allItems.filter((i) => !i.isOutOfStock).length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setOnlyPopular((prev) => !prev);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors ${
                  onlyPopular
                    ? 'bg-[#2A1810] text-[#FAF6F0]'
                    : 'text-[#685042] hover:bg-[#FAF6F0] hover:text-[#2A1810]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 text-[#B56E2E]" />
                  Popular
                </span>
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {SIDEBAR_GROUPS.map((group) => {
                const groupCats = categories.filter((c) => c.group === group.id);
                return (
                  <div key={group.id}>
                    <p className="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#937C6D]">
                      {group.label}
                    </p>
                    <ul className="mt-1.5 space-y-0.5">
                      {groupCats.map((cat) => {
                        const active = !onlyPopular && activeCategory === cat.slug;
                        return (
                          <li key={cat.slug}>
                            <button
                              type="button"
                              onClick={() => handleSidebarSelect(cat.slug)}
                              className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-[13px] transition-colors ${
                                active
                                  ? 'bg-[#EFE5D8] font-semibold text-[#2A1810]'
                                  : 'font-medium text-[#685042] hover:bg-[#FAF6F0] hover:text-[#2A1810]'
                              }`}
                            >
                              <span className="truncate pr-2">{cat.name}</span>
                              <span className="text-[11px] text-[#937C6D]">{cat.count}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Product Area */}
        <div className="lg:col-span-9">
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

          {/* All Categorized Sections on One Single Page */}
          {groupedSections.length === 0 ? (
            <div className="mt-8 rounded-3xl bg-white p-10 text-center border border-[#2A1810]/[0.06]">
              <p className="font-display text-lg font-bold text-[#2A1810]">
                No items match this filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setOnlyPopular(false);
                  setOnlySpicy(false);
                }}
                className="mt-4 rounded-full bg-[#2A1810] px-5 py-2 text-xs font-semibold text-[#FAF6F0]"
              >
                Show all items
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-12 pb-8">
              {groupedSections.map(({ category, items }) => (
                <div
                  key={category.slug}
                  id={`cat-${category.slug}`}
                  className="scroll-mt-[7.5rem] lg:scroll-mt-20"
                >
                  <div className="mb-3.5 flex items-baseline justify-between border-b border-[#2A1810]/[0.07] pb-2">
                    <h2 className="font-display text-xl font-extrabold text-[#2A1810] sm:text-2xl">
                      {category.name}
                    </h2>
                    <span className="text-xs font-medium text-[#937C6D]">{items.length}</span>
                  </div>

                  {/* Subtle Half & Half link right inside the Pizzas section */}
                  {category.slug === 'pizzas' && (
                    <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-[#EFE5D8] px-4 py-2.5 text-xs sm:px-5">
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

                  {viewMode === 'grid' ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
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
        </div>
      </div>
    </section>
  );
}
