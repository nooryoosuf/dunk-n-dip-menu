import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pizza, Sparkles, Star, X } from 'lucide-react';
import { useProductSheet } from '../context/ProductSheetContext';
import { useMenuData } from '../context/MenuDataContext';
import {
  formatMVR,
  getItemBySlug,
  getVariantsForItem,
} from '../services/menuService';
import { FoodImage } from './FoodImage';
import { SpiceIndicator } from './SpiceIndicator';

export function ProductBottomSheet() {
  const { activeItem, openProduct, closeProduct } = useProductSheet();
  const { items: allItems } = useMenuData();

  const [renderedItem, setRenderedItem] = useState(activeItem);
  const [phase, setPhase] = useState<'entering' | 'open' | 'closing'>('open');
  const [pizzaMode, setPizzaMode] = useState<'whole' | 'half'>('whole');
  const [isPortraitImg, setIsPortraitImg] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : false
  );

  // Smooth continuous swipe-down state (mobile)
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef<number | null>(null);
  const dragStartTime = useRef<number>(0);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (activeItem) {
      setRenderedItem(activeItem);
      setPizzaMode('whole');
      setDragY(0);
      setIsDragging(false);
      setIsPortraitImg(false);
      setPhase('entering');
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setPhase('open'));
      });
      return () => cancelAnimationFrame(raf);
    } else if (renderedItem) {
      setPhase('closing');
      const timer = setTimeout(() => {
        setRenderedItem(null);
        setDragY(0);
        setIsDragging(false);
      }, 280);
      return () => clearTimeout(timer);
    }
  }, [activeItem, renderedItem]);

  useEffect(() => {
    if (!renderedItem?.image) {
      setIsPortraitImg(false);
      return;
    }
    const probe = new Image();
    probe.src = renderedItem.image;
    probe.onload = () => {
      setIsPortraitImg(probe.naturalHeight > probe.naturalWidth * 1.08);
    };
  }, [renderedItem?.image]);

  useEffect(() => {
    if (!renderedItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeProduct();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [renderedItem, closeProduct]);

  const variants = useMemo(
    () => (renderedItem ? getVariantsForItem(renderedItem, allItems) : []),
    [renderedItem, allItems]
  );

  if (!renderedItem) return null;

  const hasPhoto = Boolean(renderedItem.image);
  const displayedPrice =
    renderedItem.halfPrice !== null && pizzaMode === 'half'
      ? renderedItem.halfPrice
      : renderedItem.price;

  const handleTouchStart = (e: React.TouchEvent, forceAllow = false) => {
    if (isDesktop) return;
    const scrollTop = scrollRef.current?.scrollTop ?? 0;
    if (!forceAllow && scrollTop > 2) return;
    dragStartY.current = e.touches[0].clientY;
    dragStartTime.current = performance.now();
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDesktop || dragStartY.current === null) return;
    const delta = e.touches[0].clientY - dragStartY.current;
    setDragY(delta > 0 ? delta : 0);
  };

  const handleTouchEnd = () => {
    if (isDesktop || dragStartY.current === null) return;
    const elapsed = Math.max(1, performance.now() - dragStartTime.current);
    const velocity = dragY / elapsed;

    setIsDragging(false);
    dragStartY.current = null;

    if (dragY > 110 || (dragY > 35 && velocity > 0.5)) {
      closeProduct();
    } else {
      setDragY(0);
    }
  };

  const sheetTransform = isDesktop
    ? phase === 'entering' || phase === 'closing'
      ? 'scale(0.96) translateY(8px)'
      : 'scale(1) translateY(0px)'
    : phase === 'entering' || phase === 'closing'
      ? 'translateY(105%)'
      : `translateY(${dragY}px)`;

  const sheetOpacity = isDesktop && (phase === 'entering' || phase === 'closing') ? 0 : 1;
  const backdropOpacity = phase === 'entering' || phase === 'closing' ? 0 : 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={renderedItem.name}
    >
      {/* Independent Backdrop Layer — sheet itself never fades when swiped down */}
      <div
        onClick={closeProduct}
        style={{
          opacity: backdropOpacity,
          transition: 'opacity 260ms ease-out',
        }}
        className="absolute inset-0 bg-[#2A1810]/42 backdrop-blur-[5px]"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: sheetTransform,
          opacity: sheetOpacity,
          transition: isDragging
            ? 'none'
            : isDesktop
              ? 'transform 280ms cubic-bezier(0.32, 0.72, 0, 1), opacity 220ms ease-out'
              : 'transform 300ms cubic-bezier(0.32, 0.72, 0, 1)',
        }}
        className={`glass-sheet relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-[28px] md:rounded-[30px] ${
          hasPhoto
            ? 'max-w-[430px] md:max-h-[600px] md:max-w-[780px]'
            : 'max-w-[430px] md:max-w-[480px]'
        }`}
      >
        {/* Mobile Swipeable Top Drag Handle */}
        <div
          onTouchStart={(e) => handleTouchStart(e, true)}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className={`z-20 flex justify-center pt-2.5 touch-none md:hidden ${
            hasPhoto ? 'absolute inset-x-0 top-0 pb-5' : 'pb-1'
          }`}
        >
          <div
            className={`h-1.5 w-11 rounded-full ${
              hasPhoto ? 'bg-white/85 shadow-sm' : 'bg-[#2A1810]/15'
            }`}
          />
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={closeProduct}
          aria-label="Close details"
          className="liquid-glass-pill absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full text-[#2A1810] transition-transform hover:scale-105 active:scale-95 md:top-4 md:right-4"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Responsive Content */}
        <div
          ref={scrollRef}
          onTouchStart={(e) => handleTouchStart(e, false)}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className={`overflow-y-auto overscroll-contain ${
            hasPhoto ? 'md:grid md:grid-cols-12 md:overflow-hidden' : ''
          }`}
        >
          {/* Optional Photo Column (shown only if a real photo is attached) */}
          {hasPhoto && (
            <div
              className={`relative w-full overflow-hidden bg-[#F2EAE0] md:col-span-6 md:aspect-auto md:h-full md:min-h-[430px] md:max-h-none ${
                isPortraitImg ? 'aspect-[4/5] max-h-[52vh]' : 'aspect-square max-h-[46vh]'
              }`}
            >
              <FoodImage
                src={renderedItem.image}
                alt={renderedItem.name}
                categoryName={renderedItem.categoryName}
                categorySlug={renderedItem.categorySlug}
                group={renderedItem.group}
                priority
                className="h-full w-full"
              />

              <div className="pointer-events-none absolute bottom-3 left-3.5 flex flex-wrap gap-1.5 md:top-4 md:bottom-auto md:left-4">
                {renderedItem.isTopSeller && (
                  <span className="liquid-glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#2A1810]">
                    <Star className="h-3 w-3 fill-[#B56E2E] text-[#B56E2E]" />
                    Popular
                  </span>
                )}
                {renderedItem.isNew && (
                  <span className="liquid-glass-dark inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#FAF6F0]">
                    <Sparkles className="h-3 w-3 text-[#DFAD76]" />
                    New
                  </span>
                )}
                {renderedItem.spiceLevel > 0 && (
                  <span className="liquid-glass-pill inline-flex items-center rounded-full px-2.5 py-1 text-[11px]">
                    <SpiceIndicator level={renderedItem.spiceLevel} showLabel size="xs" />
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Details Column */}
          <div
            className={`px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] md:px-7 md:py-7 ${
              hasPhoto
                ? 'pt-4 md:col-span-6 md:flex md:max-h-[600px] md:flex-col md:justify-center md:overflow-y-auto md:px-8 md:py-8'
                : 'pt-4'
            }`}
          >
            {/* Badges inline when text-only */}
            {!hasPhoto && (renderedItem.isTopSeller || renderedItem.isNew || renderedItem.spiceLevel > 0) && (
              <div className="mb-3 flex flex-wrap items-center gap-1.5 pr-10">
                {renderedItem.isTopSeller && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE5D8] px-2.5 py-1 text-[11px] font-semibold text-[#4A2511]">
                    <Star className="h-3 w-3 fill-[#B56E2E] text-[#B56E2E]" />
                    Popular
                  </span>
                )}
                {renderedItem.isNew && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#2A1810] px-2.5 py-1 text-[11px] font-semibold text-[#FAF6F0]">
                    <Sparkles className="h-3 w-3 text-[#DFAD76]" />
                    New
                  </span>
                )}
                {renderedItem.spiceLevel > 0 && (
                  <span className="inline-flex items-center rounded-full bg-white/80 px-2.5 py-1 text-[11px] border border-[#2A1810]/[0.06]">
                    <SpiceIndicator level={renderedItem.spiceLevel} showLabel size="xs" />
                  </span>
                )}
              </div>
            )}

            <div className="flex items-start justify-between gap-4 md:block">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B56E2E] md:text-[11px]">
                  {renderedItem.categoryName}
                </p>
                <h2 className="mt-0.5 pr-8 font-display text-2xl font-extrabold leading-tight text-[#2A1810] md:mt-1 md:text-3xl">
                  {renderedItem.name}
                </h2>
              </div>

              <div className="shrink-0 text-right md:mt-3 md:flex md:items-baseline md:gap-2.5 md:text-left">
                <p className="font-display text-xl font-bold text-[#2A1810] md:text-2xl">
                  {formatMVR(displayedPrice)}
                </p>
                {renderedItem.halfPrice !== null && pizzaMode === 'whole' && (
                  <p className="text-[11px] font-medium text-[#685042] md:text-xs">
                    · Half {formatMVR(renderedItem.halfPrice)}
                  </p>
                )}
              </div>
            </div>

            {renderedItem.description && (
              <p className="mt-3 text-sm leading-relaxed text-[#685042] md:mt-4 md:text-[15px]">
                {renderedItem.description}
              </p>
            )}

            {/* Variants / Pack Sizes */}
            {variants.length > 0 && (
              <div className="mt-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#937C6D]">
                  {renderedItem.categorySlug === 'pizzas' ? 'Format' : 'Options'}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  {variants.map((variant) => {
                    const isActive =
                      renderedItem.categorySlug === 'pizzas'
                        ? (variant.isHalf ? 'half' : 'whole') === pizzaMode
                        : variant.active;

                    return (
                      <button
                        key={variant.label}
                        type="button"
                        onClick={() => {
                          if (renderedItem.categorySlug === 'pizzas') {
                            setPizzaMode(variant.isHalf ? 'half' : 'whole');
                          } else if (variant.slug && variant.slug !== renderedItem.slug) {
                            const nextItem = getItemBySlug(variant.slug, allItems);
                            if (nextItem) openProduct(nextItem);
                          }
                        }}
                        className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left md:flex-col md:items-start md:gap-1 md:p-3.5 ${
                          isActive
                            ? 'border-[#4A2511] bg-[#4A2511] text-[#FAF6F0]'
                            : 'border-[#2A1810]/10 bg-white text-[#2A1810] hover:border-[#B56E2E]/50'
                        }`}
                      >
                        <div>
                          <span className="block text-xs font-semibold">{variant.label}</span>
                          {variant.sublabel && (
                            <span
                              className={`block text-[10px] ${
                                isActive ? 'text-[#FAF6F0]/75' : 'text-[#685042]'
                              }`}
                            >
                              {variant.sublabel}
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-xs font-bold md:mt-1 md:text-sm ${
                            isActive ? 'text-[#DFAD76]' : 'text-[#B56E2E]'
                          }`}
                        >
                          {formatMVR(variant.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pizza Half & Half quick link */}
            {renderedItem.halfPrice !== null && (
              <div className="mt-5 pt-1">
                <Link
                  to={`/half-and-half?first=${renderedItem.slug}`}
                  onClick={closeProduct}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#EFE5D8] px-4 py-2.5 text-xs font-semibold text-[#2A1810] transition-colors hover:bg-[#E5D6C3] md:py-3"
                >
                  <Pizza className="h-3.5 w-3.5 text-[#B56E2E]" />
                  Pair as Half &amp; Half Pizza
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
