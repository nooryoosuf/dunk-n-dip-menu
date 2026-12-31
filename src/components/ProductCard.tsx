import { Sparkles, Star } from 'lucide-react';
import type { MenuItem } from '../types/menu';
import { formatMVR } from '../services/menuService';
import { useProductSheet } from '../context/ProductSheetContext';
import { FoodImage } from './FoodImage';
import { SpiceIndicator } from './SpiceIndicator';

interface ProductCardProps {
  item: MenuItem;
  compact?: boolean;
}

export function ProductCard({ item, compact = false }: ProductCardProps) {
  const { openProduct } = useProductSheet();
  const hasPhoto = Boolean(item.imageMedium || item.image);

  return (
    <button
      type="button"
      onClick={() => openProduct(item)}
      className="glass-card group flex w-full flex-col justify-between overflow-hidden rounded-[22px] text-left transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B56E2E]"
    >
      {/* Only render photo frame if a real product photo exists */}
      {hasPhoto && (
        <div
          className={`relative w-full overflow-hidden ${
            compact ? 'aspect-[4/3]' : 'aspect-[4/4] sm:aspect-[4/3]'
          }`}
        >
          <FoodImage
            src={item.imageMedium || item.image}
            alt={item.name}
            categoryName={item.categoryName}
            categorySlug={item.categorySlug}
            group={item.group}
            className="h-full w-full"
            imgClassName="group-hover:scale-[1.04]"
          />
          <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {item.isTopSeller && (
                <span className="liquid-glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#2A1810]">
                  <Star className="h-3 w-3 fill-[#B56E2E] text-[#B56E2E]" />
                  Popular
                </span>
              )}
              {item.isNew && (
                <span className="liquid-glass-dark inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#FAF6F0]">
                  <Sparkles className="h-2.5 w-2.5 text-[#DFAD76]" />
                  New
                </span>
              )}
            </div>
            {item.spiceLevel > 0 && (
              <span className="liquid-glass-pill inline-flex items-center rounded-full px-2 py-1">
                <SpiceIndicator level={item.spiceLevel} size="xs" />
              </span>
            )}
          </div>
        </div>
      )}

      {/* Typography-First Content */}
      <div className={`flex flex-1 flex-col justify-between ${hasPhoto ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'}`}>
        <div>
          {!hasPhoto && (item.isTopSeller || item.isNew || item.spiceLevel > 0) && (
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              {item.isTopSeller && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE5D8] px-2 py-0.5 text-[10px] font-semibold text-[#4A2511]">
                  <Star className="h-2.5 w-2.5 fill-[#B56E2E] text-[#B56E2E]" />
                  Popular
                </span>
              )}
              {item.isNew && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#2A1810] px-2 py-0.5 text-[10px] font-semibold text-[#FAF6F0]">
                  <Sparkles className="h-2.5 w-2.5 text-[#DFAD76]" />
                  New
                </span>
              )}
              {item.spiceLevel > 0 && <SpiceIndicator level={item.spiceLevel} size="xs" />}
            </div>
          )}

          <h3 className="font-display text-[15px] font-bold leading-snug text-[#2A1810] transition-colors group-hover:text-[#B56E2E] sm:text-[16px] line-clamp-2">
            {item.name}
          </h3>

          {item.description && !compact && (
            <p className="mt-1.5 text-xs leading-relaxed text-[#685042] line-clamp-2">
              {item.description}
            </p>
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 border-t border-[#2A1810]/[0.06] pt-2.5">
          <span className="text-sm font-bold tracking-tight text-[#2A1810] sm:text-[15px]">
            {formatMVR(item.price)}
          </span>
          {item.halfPrice !== null && (
            <span className="rounded-full bg-[#EFE5D8]/80 px-2 py-0.5 text-[10px] font-semibold text-[#685042]">
              Half {formatMVR(item.halfPrice)}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
