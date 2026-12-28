import { ShoppingBag } from 'lucide-react';

interface BottomOrderBarProps {
  onOpenOrder: () => void;
}

export function BottomOrderBar({ onOpenOrder }: BottomOrderBarProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-5 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-2">
      <button
        type="button"
        onClick={onOpenOrder}
        className="animate-gentle-float pointer-events-auto inline-flex w-full max-w-[300px] items-center justify-center gap-2.5 rounded-full bg-[#4A2511] px-8 py-3.5 text-sm font-semibold tracking-wide text-[#FAF6F0] shadow-[0_12px_30px_-6px_rgba(42,24,16,0.48)] transition-colors hover:bg-[#5B2E16] active:scale-[0.98] sm:max-w-[320px]"
      >
        <ShoppingBag className="h-4 w-4 text-[#DFAD76]" />
        <span>Order Now</span>
      </button>
    </div>
  );
}
