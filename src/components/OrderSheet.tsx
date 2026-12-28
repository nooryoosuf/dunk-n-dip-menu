import { useEffect, useRef, useState } from 'react';
import { ExternalLink, MessageCircle, Phone, X } from 'lucide-react';
import { BRAND } from '../data/brand';

interface OrderSheetProps {
  open: boolean;
  onClose: () => void;
}

export function OrderSheet({ open, onClose }: OrderSheetProps) {
  const [visible, setVisible] = useState(open);
  const [phase, setPhase] = useState<'entering' | 'open' | 'closing'>('open');
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartY = useRef<number | null>(null);
  const dragStartTime = useRef<number>(0);

  useEffect(() => {
    if (open) {
      setVisible(true);
      setDragY(0);
      setIsDragging(false);
      setPhase('entering');
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setPhase('open'));
      });
      return () => cancelAnimationFrame(raf);
    } else if (visible) {
      setPhase('closing');
      const timer = setTimeout(() => {
        setVisible(false);
        setDragY(0);
        setIsDragging(false);
      }, 280);
      return () => clearTimeout(timer);
    }
  }, [open, visible]);

  useEffect(() => {
    if (!visible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [visible, onClose]);

  if (!visible) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    dragStartY.current = e.touches[0].clientY;
    dragStartTime.current = performance.now();
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (dragStartY.current === null) return;
    const delta = e.touches[0].clientY - dragStartY.current;
    setDragY(delta > 0 ? delta : 0);
  };

  const handleTouchEnd = () => {
    if (dragStartY.current === null) return;
    const elapsed = Math.max(1, performance.now() - dragStartTime.current);
    const velocity = dragY / elapsed;
    setIsDragging(false);
    dragStartY.current = null;
    if (dragY > 95 || (dragY > 30 && velocity > 0.5)) {
      onClose();
    } else {
      setDragY(0);
    }
  };

  const sheetTransform =
    phase === 'entering' || phase === 'closing'
      ? 'translateY(105%)'
      : `translateY(${dragY}px)`;

  const backdropOpacity =
    phase === 'entering' || phase === 'closing'
      ? 0
      : Math.max(0.1, 1 - dragY / 360);

  return (
    <div
      style={{
        opacity: backdropOpacity,
        transition: isDragging ? 'none' : 'opacity 260ms ease-out',
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2A1810]/40 backdrop-blur-[4px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Order from Dunk N Dip"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: sheetTransform,
          transition: isDragging
            ? 'none'
            : 'transform 300ms cubic-bezier(0.32, 0.72, 0, 1)',
        }}
        className="relative w-full max-w-md rounded-t-[28px] bg-[#FAF6F0] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-14px_44px_-10px_rgba(42,24,16,0.3)] border border-[#2A1810]/[0.08] sm:rounded-[28px] sm:p-6"
      >
        <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-[#2A1810]/15 sm:hidden" />

        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-medium text-[#2A1810]">Order Now</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFE5D8] text-[#2A1810] hover:bg-[#E4D5C3]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {/* Malé Viber */}
          <a
            href={BRAND.ordering.male.url}
            className="flex items-center justify-between rounded-2xl bg-[#4A2511] px-4 py-3.5 text-[#FAF6F0] transition-colors hover:bg-[#5B2E16]"
          >
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DFAD76]">
                Malé
              </p>
              <p className="font-display text-base font-medium">Order on Viber</p>
              <p className="text-xs text-[#FAF6F0]/75">{BRAND.contact.viberDisplay}</p>
            </div>
            <MessageCircle className="h-5 w-5 text-[#DFAD76]" />
          </a>

          {/* Hulhumalé Phase 1 & 2 */}
          <div className="rounded-2xl bg-white p-3.5 border border-[#2A1810]/[0.07]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#937C6D]">
              Hulhumalé Phase 1 &amp; 2
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {BRAND.ordering.hulhumale.map((partner) => (
                <a
                  key={partner.name}
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl bg-[#FAF6F0] px-3.5 py-2.5 text-xs font-semibold text-[#2A1810] border border-[#2A1810]/[0.07] hover:border-[#B56E2E]/40"
                >
                  <span>{partner.name}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#B56E2E]" />
                </a>
              ))}
            </div>
          </div>

          <a
            href={`tel:${BRAND.contact.viberNumber}`}
            className="flex items-center justify-center gap-2 rounded-full bg-[#EFE5D8] py-2.5 text-xs font-semibold text-[#2A1810] hover:bg-[#E4D5C3]"
          >
            <Phone className="h-3.5 w-3.5 text-[#B56E2E]" />
            Call {BRAND.contact.viberDisplay}
          </a>
        </div>
      </div>
    </div>
  );
}
