import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Star } from 'lucide-react';
import { BRAND } from '../data/brand';
import { useMenuData } from '../context/MenuDataContext';
import { useMenuFilter } from '../context/MenuFilterContext';

interface NavbarProps {
  onOpenSearch: () => void;
}

export function Navbar({ onOpenSearch }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { categories } = useMenuData();
  const { activeCategory, scrollToCategory, onlyPopular, setOnlyPopular } = useMenuFilter();

  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const isHalfPage = location.pathname.startsWith('/half-and-half');

  // Keep active category pill gently scrolled into view on mobile horizontal bar
  useEffect(() => {
    if (isHalfPage) return;
    const btn = pillRefs.current[activeCategory];
    if (btn) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeCategory, isHalfPage]);

  const handlePickCategory = (slug: string) => {
    if (onlyPopular && slug !== 'all') {
      setOnlyPopular(false);
    }
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => scrollToCategory(slug), 80);
    } else {
      scrollToCategory(slug);
    }
  };

  const handleTogglePopular = () => {
    setOnlyPopular((prev) => !prev);
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#2A1810]/[0.08] bg-[#FAF6F0]/88 backdrop-blur-xl">
      {/* Row 1: Compact Brand & Utility Bar */}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 sm:px-6">
        <Link
          to="/"
          onClick={() => scrollToCategory('all')}
          className="flex items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B56E2E]"
          aria-label="Dunk N Dip Menu"
        >
          <img
            src={BRAND.logos.primary}
            alt={BRAND.name}
            className="h-7 w-auto object-contain sm:h-8"
          />
        </Link>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-medium text-[#685042] border border-[#2A1810]/[0.08] transition-colors hover:bg-white hover:text-[#2A1810] sm:px-3.5"
          aria-label="Search menu"
        >
          <Search className="h-3.5 w-3.5 text-[#B56E2E]" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden rounded bg-[#EFE5D8] px-1.5 py-0.5 text-[10px] font-semibold text-[#685042] lg:inline">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Row 2: Sticky Top Categories Section (Mobile & Tablet; Desktop uses Sticky Left Sidebar) */}
      <nav
        aria-label="Menu categories"
        className="border-t border-[#2A1810]/[0.05] bg-[#FAF6F0]/60 lg:hidden"
      >
        <div className="no-scrollbar mx-auto flex max-w-6xl items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6">
          <button
            ref={(el) => {
              pillRefs.current['all'] = el;
            }}
            type="button"
            onClick={() => handlePickCategory('all')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              !isHalfPage && activeCategory === 'all' && !onlyPopular
                ? 'bg-[#2A1810] text-[#FAF6F0]'
                : 'bg-white/75 text-[#685042] border border-[#2A1810]/[0.07] hover:text-[#2A1810]'
            }`}
          >
            All
          </button>

          <button
            type="button"
            onClick={handleTogglePopular}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              !isHalfPage && onlyPopular
                ? 'bg-[#2A1810] text-[#FAF6F0]'
                : 'bg-white/75 text-[#685042] border border-[#2A1810]/[0.07] hover:text-[#2A1810]'
            }`}
          >
            <Star className="h-3 w-3" />
            Popular
          </button>

          {categories.map((cat) => {
            const active = !isHalfPage && !onlyPopular && activeCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                ref={(el) => {
                  pillRefs.current[cat.slug] = el;
                }}
                type="button"
                onClick={() => handlePickCategory(cat.slug)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#2A1810] text-[#FAF6F0]'
                    : 'bg-white/75 text-[#685042] border border-[#2A1810]/[0.07] hover:text-[#2A1810]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
