import { useState } from 'react';
import {
  CakeSlice,
  Coffee,
  Cookie,
  CupSoda,
  Drumstick,
  Flame,
  Package,
  Pizza,
  Sandwich,
  UtensilsCrossed,
} from 'lucide-react';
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
  switch (categorySlug) {
    case 'cold-drinks':
      return CupSoda;
    case 'hot-drinks':
      return Coffee;
    case 'pizzas':
      return Pizza;
    case 'cake':
    case 'belgian-brownie':
    case 'waffles':
    case 'trayzy':
      return CakeSlice;
    case 'mini-donut-pack':
      return Cookie;
    case 'chicken-wings':
    case 'chicken-strips':
      return Drumstick;
    case 'burgers-with-fries':
    case 'submarine':
      return Sandwich;
    case 'dirty-fries':
    case 'dips':
      return Flame;
    case 'packs-deals':
      return Package;
    default:
      if (group === 'desserts') return Cookie;
      if (group === 'drinks') return CupSoda;
      return UtensilsCrossed;
  }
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
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-[#B56E2E]">
            <Icon className="h-4 w-4" strokeWidth={1.85} />
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden select-none ${surfaceTone} ${className}`}
        aria-label={alt}
      >
        <div className="pointer-events-none absolute inset-3 rounded-[inherit] border border-[#2A1810]/[0.05]" />
        <div className="flex flex-col items-center justify-center px-5 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/80 text-[#B56E2E] shadow-xs">
            <Icon className="h-5 w-5" strokeWidth={1.8} />
          </div>
          {categoryName && (
            <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#685042]/75">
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
