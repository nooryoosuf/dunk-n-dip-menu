import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, Star, X } from 'lucide-react';
import { filterMenuItems, formatMVR, getTopSellers } from '../services/menuService';
import { useMenuData } from '../context/MenuDataContext';
import { useProductSheet } from '../context/ProductSheetContext';
import { FoodImage } from './FoodImage';
import { SpiceIndicator } from './SpiceIndicator';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_TAGS = [
  'Belgian Donut',
  'Biscoff',
  'Signature Pizza',
  'Dirty Fries',
  'Kebab',
  'Brownie',
  'Iced Tea',
  'Party Pack',
];

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const { items: allItems } = useMenuData();
  const { openProduct } = useProductSheet();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => inputRef.current?.focus(), 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    if (!query.trim()) {
      return getTopSellers(true, allItems).slice(0, 8);
    }
    return filterMenuItems({ query }, allItems).slice(0, 24);
  }, [query, allItems]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#2A1810]/35 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Search Dunk N Dip menu"
      onClick={onClose}
    >
      <div
        className="mx-auto mt-0 flex h-full w-full max-w-3xl flex-col bg-[#FAF6F0] sm:mt-10 sm:h-auto sm:max-h-[82vh] sm:rounded-[28px] sm:border sm:border-[#2A1810]/10 sm:shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 border-b border-[#2A1810]/[0.08] bg-white/85 px-4 py-3.5 sm:px-6 sm:py-4">
          <Search className="h-5 w-5 shrink-0 text-[#B56E2E]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 154 dishes, donuts, pizzas, drinks..."
            className="w-full bg-transparent text-base font-medium text-[#2A1810] placeholder:text-[#937C6D] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-full bg-[#F2EAE0] px-2.5 py-1 text-xs font-medium text-[#685042] hover:text-[#2A1810]"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2EAE0] text-[#2A1810] transition-colors hover:bg-[#E7DACB]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Suggestions */}
        <div className="border-b border-[#2A1810]/[0.06] bg-[#FAF6F0] px-4 py-3 sm:px-6">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setQuery(tag)}
                className="shrink-0 rounded-full border border-[#2A1810]/[0.08] bg-white px-3 py-1 text-xs font-medium text-[#685042] transition-colors hover:border-[#B56E2E]/40 hover:text-[#2A1810]"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#937C6D]">
              {query.trim()
                ? `${results.length} matching ${results.length === 1 ? 'item' : 'items'}`
                : 'Popular picks'}
            </p>
            <Link
              to={`/menu${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B56E2E] hover:text-[#2A1810]"
            >
              Open full menu
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {results.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display text-lg font-medium text-[#2A1810]">
                No dishes found for “{query}”
              </p>
              <p className="mt-1 text-sm text-[#685042]">
                Try searching for donuts, pizza, kebab, brownie, fries, or mojito.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    openProduct(item);
                  }}
                  className="group flex w-full items-center gap-3 rounded-2xl bg-white p-2.5 text-left border border-[#2A1810]/[0.06] transition-all hover:border-[#B56E2E]/35 hover:shadow-sm"
                >
                  {(item.imageMedium || item.image) && (
                    <FoodImage
                      src={item.imageMedium || item.image}
                      alt={item.name}
                      categorySlug={item.categorySlug}
                      group={item.group}
                      compact
                      className="h-14 w-14 shrink-0 rounded-xl"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[10px] font-semibold uppercase tracking-[0.1em] text-[#937C6D]">
                        {item.categoryName}
                      </span>
                      {item.isTopSeller && (
                        <Star className="h-3 w-3 shrink-0 fill-[#B56E2E] text-[#B56E2E]" />
                      )}
                      {item.spiceLevel > 0 && (
                        <SpiceIndicator level={item.spiceLevel} size="xs" className="shrink-0" />
                      )}
                    </div>
                    <p className="truncate font-display text-sm font-medium text-[#2A1810] group-hover:text-[#B56E2E]">
                      {item.name}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs font-bold text-[#2A1810]">
                      <span>{formatMVR(item.price)}</span>
                      {item.halfPrice !== null && (
                        <span className="font-medium text-[#685042]">
                          · Half {formatMVR(item.halfPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
