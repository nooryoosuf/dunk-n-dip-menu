import { Sparkles, Star } from 'lucide-react';
import type { MenuItem } from '../types/menu';
import { formatMVR } from '../services/menuService';
import { useProductSheet } from '../context/ProductSheetContext';
import { FoodImage } from './FoodImage';
import { SpiceIndicator } from './SpiceIndicator';

interface ProductListRowProps {
  item: MenuItem;
}

export function ProductListRow({ item }: ProductListRowProps) {
  const { openProduct } = useProductSheet();
  const hasPhoto = Boolean(item.imageMedium || item.image);

  return (
    <button
      type="button"
      onClick={() => openProduct(item)}
      className="glass-card group flex w-full items-center gap-3.5 rounded-2xl px-4 py-3.5 text-left transition-all active:scale-[0.99]"
    >
      {hasPhoto && (
        <FoodImage
          src={item.imageMedium || item.image}
          alt={item.name}
          categorySlug={item.categorySlug}
          group={item.group}
          compact
          className="h-14 w-14 shrink-0 rounded-xl sm:h-16 sm:w-16"
          imgClassName="group-hover:scale-[1.05]"
        />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="truncate font-display text-[15px] font-bold text-[#2A1810] transition-colors group-hover:text-[#B56E2E] sm:text-base">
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
            <SpiceIndicator level={item.spiceLevel} size="xs" className="shrink-0" />
          )}
        </div>

        {item.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#685042]">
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
