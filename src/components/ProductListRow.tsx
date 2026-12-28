import { Flame, Sparkles, Star } from 'lucide-react';
import type { MenuItem } from '../types/menu';
import { formatMVR } from '../services/menuService';
import { useProductSheet } from '../context/ProductSheetContext';
import { FoodImage } from './FoodImage';

interface ProductListRowProps {
  item: MenuItem;
}

export function ProductListRow({ item }: ProductListRowProps) {
  const { openProduct } = useProductSheet();

  return (
    <button
      type="button"
      onClick={() => openProduct(item)}
      className="group flex w-full items-center gap-3.5 rounded-2xl bg-white p-2.5 text-left sm:p-3 border border-[#2A1810]/[0.06] transition-all hover:border-[#B56E2E]/35 hover:shadow-[0_8px_24px_-12px_rgba(42,24,16,0.14)] active:scale-[0.99]"
    >
      <FoodImage
        src={item.imageMedium || item.image}
        alt={item.name}
        categorySlug={item.categorySlug}
        group={item.group}
        compact
        className="h-16 w-16 shrink-0 rounded-xl sm:h-[72px] sm:w-[72px]"
        imgClassName="group-hover:scale-[1.05]"
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <h3 className="truncate font-display text-[15px] font-medium text-[#2A1810] transition-colors group-hover:text-[#B56E2E] sm:text-base">
            {item.name}
          </h3>
          {item.isTopSeller && (
            <Star
              className="h-3.5 w-3.5 shrink-0 fill-[#B56E2E] text-[#B56E2E]"
              aria-label="Popular"
            />
          )}
          {item.isNew && (
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#B56E2E]" aria-label="New" />
          )}
          {item.spiceLevel > 0 && (
            <Flame className="h-3.5 w-3.5 shrink-0 text-[#B93829]" aria-label="Spicy" />
          )}
        </div>

        {item.description && (
          <p className="mt-0.5 line-clamp-1 text-xs text-[#685042] sm:line-clamp-2">
            {item.description}
          </p>
        )}
      </div>

      <div className="shrink-0 pl-2 text-right">
        <p className="text-sm font-bold tracking-tight text-[#2A1810] sm:text-[15px]">
          {formatMVR(item.price)}
        </p>
        {item.halfPrice !== null && (
          <p className="mt-0.5 text-[11px] font-medium text-[#685042]">
            ½ {formatMVR(item.halfPrice)}
          </p>
        )}
      </div>
    </button>
  );
}
