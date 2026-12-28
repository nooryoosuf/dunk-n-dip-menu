import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Pizza, Sparkles, Star, X } from 'lucide-react';
import { useProductSheet } from '../context/ProductSheetContext';
import {
  formatMVR,
  getItemBySlug,
  getSpiceLabel,
  getVariantsForItem,
} from '../services/menuService';
import { FoodImage } from './FoodImage';

export function ProductBottomSheet() {
  const { activeItem, openProduct, closeProduct } = useProductSheet();

  const [renderedItem, setRenderedItem] = useState(activeItem);
  const [phase, setPhase] = useState<'entering' | 'open' | 'closing'>('open');
  const [pizzaMode, setPizzaMode] = useState<'whole' | 'half'>('whole');
  const [isPortraitImg, setIsPortraitImg] = useState(false);

  // Smooth continuous swipe-down state
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef<number | null>(null);
  const dragStartTime = useRef<number>(0);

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

  // Detect natural image aspect ratio so container fits 4:5 (portrait) or 1:1 (square/standard)
  useEffect(() => {
    if (!renderedItem?.image) {
      setIsPortraitImg(false);
      return;
    }
    const probe = new Image();
    probe.src = renderedItem.image;
    probe.onload = () => {
      if (probe.naturalHeight > probe.naturalWidth * 1.08) {
        setIsPortraitImg(true);
      } else {
        setIsPortraitImg(false);
      }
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
    () => (renderedItem ? getVariantsForItem(renderedItem) : []),
    [renderedItem]
  );

  if (!renderedItem) return null;

  const spiceLabel = getSpiceLabel(renderedItem.spiceLevel);
  const displayedPrice =
    renderedItem.halfPrice !== null && pizzaMode === 'half'
      ? renderedItem.halfPrice
      : renderedItem.price;

  // Continuous touch drag-to-dismiss (works on handle, image, and top of scroll body)
  const handleTouchStart = (e: React.TouchEvent, forceAllow = false) => {
    const scrollTop = scrollRef.current?.scrollTop ?? 0;
    if (!forceAllow && scrollTop > 2) return;
    dragStartY.current = e.touches[0].clientY;
    dragStartTime.current = performance.now();
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (dragStartY.current === null) return;
    const delta = e.touches[0].clientY - dragStartY.current;
    if (delta > 0) {
      setDragY(delta);
    } else {
      setDragY(0);
    }
  };

  const handleTouchEnd = () => {
    if (dragStartY.current === null) return;
    const elapsed = Math.max(1, performance.now() - dragStartTime.current);
    const velocity = dragY / elapsed; // px per ms

    setIsDragging(false);
    dragStartY.current = null;

    if (dragY > 110 || (dragY > 35 && velocity > 0.5)) {
      closeProduct();
    } else {
      setDragY(0);
    }
  };

  // Pointer drag support for desktop handle drag
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragStartY.current = e.clientY;
    dragStartTime.current = performance.now();
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch' || dragStartY.current === null) return;
    const delta = e.clientY - dragStartY.current;
    setDragY(delta > 0 ? delta : 0);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch' || dragStartY.current === null) return;
    handleTouchEnd();
  };

  const sheetTransform =
    phase === 'entering' || phase === 'closing'
      ? 'translateY(105%)'
      : `translateY(${dragY}px)`;

  const backdropOpacity =
    phase === 'entering' || phase === 'closing'
      ? 0
      : Math.max(0.1, 1 - dragY / 380);

  return (
    <div
      style={{
        opacity: backdropOpacity,
        transition: isDragging ? 'none' : 'opacity 260ms ease-out',
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2A1810]/40 backdrop-blur-[4px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={renderedItem.name}
      onClick={closeProduct}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: sheetTransform,
          transition: isDragging
            ? 'none'
            : 'transform 300ms cubic-bezier(0.32, 0.72, 0, 1)',
        }}
        className="relative flex max-h-[88vh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[28px] bg-[#FAF6F0] shadow-[0_-14px_44px_-10px_rgba(42,24,16,0.3)] border border-[#2A1810]/[0.08] sm:rounded-[28px]"
      >
        {/* Swipeable Top Drag Handle */}
        <div
          onTouchStart={(e) => handleTouchStart(e, true)}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="absolute inset-x-0 top-0 z-20 flex cursor-grab justify-center pt-2.5 pb-5 active:cursor-grabbing touch-none"
        >
          <div className="h-1.5 w-11 rounded-full bg-white/85 shadow-sm" />
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={closeProduct}
          aria-label="Close details"
          className="liquid-glass-pill absolute top-3.5 right-3.5 z-20 flex h-8 w-8 items-center justify-center rounded-full text-[#2A1810] transition-transform hover:scale-105 active:scale-95"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Scrollable Sheet Content (also swipeable from top) */}
        <div
          ref={scrollRef}
          onTouchStart={(e) => handleTouchStart(e, false)}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="overflow-y-auto overscroll-contain"
        >
          {/* Image Frame: Adapts to 4:5 (portrait) or 1:1 (square) */}
          <div
            className={`relative w-full overflow-hidden bg-[#F2EAE0] ${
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

            {/* Floating Liquid Glass Micro-Badges */}
            <div className="pointer-events-none absolute bottom-3 left-3.5 flex flex-wrap gap-1.5">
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
              {spiceLabel && (
                <span className="liquid-glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#B93829]">
                  <Flame className="h-3 w-3 fill-[#B93829]/20" />
                  {spiceLabel}
                </span>
              )}
            </div>
          </div>

          {/* Details Body */}
          <div className="px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B56E2E]">
                  {renderedItem.categoryName}
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-medium leading-tight text-[#2A1810]">
                  {renderedItem.name}
                </h2>
              </div>

              <div className="shrink-0 text-right">
                <p className="font-display text-xl font-medium text-[#2A1810] sm:text-2xl">
                  {formatMVR(displayedPrice)}
                </p>
                {renderedItem.halfPrice !== null && pizzaMode === 'whole' && (
                  <p className="text-[11px] font-medium text-[#685042]">
                    Half {formatMVR(renderedItem.halfPrice)}
                  </p>
                )}
              </div>
            </div>

            {renderedItem.description && (
              <p className="mt-3 text-sm leading-relaxed text-[#685042]">
                {renderedItem.description}
              </p>
            )}

            {/* Variants / Pack Sizes */}
            {variants.length > 0 && (
              <div className="mt-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#937C6D]">
                  {renderedItem.categorySlug === 'pizzas' ? 'Format' : 'Options'}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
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
                            const nextItem = getItemBySlug(variant.slug);
                            if (nextItem) openProduct(nextItem);
                          }
                        }}
                        className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left ${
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
                          className={`text-xs font-bold ${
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
              <div className="mt-4 pt-1">
                <Link
                  to={`/half-and-half?first=${renderedItem.slug}`}
                  onClick={closeProduct}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#EFE5D8] px-4 py-2.5 text-xs font-semibold text-[#2A1810] transition-colors hover:bg-[#E5D6C3]"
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
