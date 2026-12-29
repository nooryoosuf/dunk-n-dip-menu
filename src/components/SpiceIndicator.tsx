import { Flame } from 'lucide-react';

interface SpiceIndicatorProps {
  level: 0 | 1 | 2 | 3;
  showLabel?: boolean;
  size?: 'xs' | 'sm';
  className?: string;
}

const SPICE_LABELS: Record<1 | 2 | 3, string> = {
  1: 'Spicy',
  2: 'Very Spicy',
  3: 'Extra Spicy',
};

export function SpiceIndicator({
  level,
  showLabel = false,
  size = 'xs',
  className = '',
}: SpiceIndicatorProps) {
  if (!level) return null;

  const iconClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-3 w-3';
  const label = SPICE_LABELS[level];

  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[#C93B2B] ${className}`}
      title={label}
      aria-label={`${label} (level ${level} of 3)`}
    >
      {Array.from({ length: level }).map((_, idx) => (
        <Flame
          key={idx}
          className={`${iconClass} fill-[#C93B2B] text-[#C93B2B]`}
          strokeWidth={2}
        />
      ))}
      {showLabel && <span className="ml-1 font-semibold">{label}</span>}
    </span>
  );
}
