import { useState } from 'react';
import { Coffee, Cookie, Flame, Pizza, Sandwich, UtensilsCrossed } from 'lucide-react';
import type { MenuGroup } from '../types/menu';

interface FoodImageProps {
  src: string | null;
  alt: string;
  categoryName?: string;
  categorySlug?: string;
  group?: MenuGroup;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  compact?: boolean;
}

function getCategoryIcon(categorySlug?: string, group?: MenuGroup) {
  if (categorySlug === 'pizzas') return Pizza;
  if (categorySlug === 'cold-drinks' || categorySlug === 'hot-drinks') return Coffee;
  if (group === 'desserts') return Cookie;
  if (categorySlug === 'burgers-with-fries' || categorySlug === 'submarine') return Sandwich;
  if (categorySlug === 'chicken-wings' || categorySlug === 'dirty-fries') return Flame;
  return UtensilsCrossed;
}

export function FoodImage({
  src,
  alt,
  categoryName,
  categorySlug,
  group = 'food',
  className = '',
  imgClassName = '',
  priority = false,
  compact = false,
}: FoodImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const hasValidImage = Boolean(src) && !errored;
  const Icon = getCategoryIcon(categorySlug, group);

  if (!hasValidImage) {
    // Refined editorial tasting card fallback when official photography is pending
    const surfaceTone =
      group === 'desserts'
        ? 'bg-[#F3E9DC] text-[#5B341C]'
        : group === 'drinks'
          ? 'bg-[#EFEAE2] text-[#4C392E]'
          : 'bg-[#F4ECE2] text-[#4E2F1E]';

    if (compact) {
      return (
        <div
          className={`relative flex items-center justify-center overflow-hidden select-none ${surfaceTone} ${className}`}
          aria-label={alt}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/75 text-[#B56E2E]">
            <Icon className="h-4 w-4" strokeWidth={1.8} />
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden select-none ${surfaceTone} ${className}`}
        aria-label={alt}
      >
        <div className="pointer-events-none absolute inset-3 rounded-[inherit] border border-[#2A1810]/[0.06]" />
        <div className="flex flex-col items-center justify-center px-5 text-center">
          <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-white/70 text-[#B56E2E] shadow-xs">
            <Icon className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <span className="font-display text-sm font-medium leading-snug text-[#2A1810]/85 line-clamp-2 sm:text-base">
            {alt}
          </span>
          {categoryName && (
            <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#685042]/75">
              {categoryName}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F2EAE0] ${className}`}>
      {!loaded && <div className="img-skeleton absolute inset-0" aria-hidden="true" />}
      <img
        src={src!}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`h-full w-full object-cover transition-all duration-500 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
}
