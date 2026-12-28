import { Flame, Sparkles, Star } from 'lucide-react';
import type { MenuItem } from '../types/menu';
import { formatMVR } from '../services/menuService';
import { useProductSheet } from '../context/ProductSheetContext';
import { FoodImage } from './FoodImage';

interface ProductCardProps {
  item: MenuItem;
  compact?: boolean;
}

export function ProductCard({ item, compact = false }: ProductCardProps) {
  const { openProduct } = useProductSheet();

  return (
    <button
      type="button"
      onClick={() => openProduct(item)}
      className="group flex w-full flex-col overflow-hidden rounded-[22px] bg-white text-left border border-[#2A1810]/[0.06] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-14px_rgba(42,24,16,0.16)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B56E2E]"
    >
      {/* Image Frame */}
      <div className={`relative w-full overflow-hidden ${compact ? 'aspect-[4/3]' : 'aspect-[4/4] sm:aspect-[4/3]'}`}>
        <FoodImage
          src={item.imageMedium || item.image}
          alt={item.name}
          categoryName={item.categoryName}
          categorySlug={item.categorySlug}
          group={item.group}
          className="h-full w-full"
          imgClassName="group-hover:scale-[1.04]"
        />

        {/* Selective Liquid Glass micro-badges */}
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
            <span
              className="liquid-glass-pill inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-[10px] font-semibold text-[#B93829]"
              title={item.spiceLevel === 3 ? 'Extra Spicy' : item.spiceLevel === 2 ? 'Very Spicy' : 'Spicy'}
            >
              <Flame className="h-3 w-3 fill-[#B93829]/20" />
              {item.spiceLevel > 1 && <span>{item.spiceLevel === 3 ? 'Hot' : 'Spicy'}</span>}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#937C6D]">
            {item.categoryName}
          </p>
          <h3 className="mt-1 font-display text-[15px] font-medium leading-snug text-[#2A1810] transition-colors group-hover:text-[#B56E2E] sm:text-[17px] line-clamp-2">
            {item.name}
          </h3>
          {item.description && !compact && (
            <p className="mt-1.5 hidden text-xs leading-relaxed text-[#685042] sm:line-clamp-2">
              {item.description}
            </p>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 border-t border-[#2A1810]/[0.05] pt-2.5">
          <span className="text-sm font-bold tracking-tight text-[#2A1810] sm:text-[15px]">
            {formatMVR(item.price)}
          </span>
          {item.halfPrice !== null && (
            <span className="rounded-full bg-[#FAF6F0] px-2 py-0.5 text-[10px] font-semibold text-[#685042]">
              Half {formatMVR(item.halfPrice)}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
