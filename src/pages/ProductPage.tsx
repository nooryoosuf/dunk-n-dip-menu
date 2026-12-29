import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pizza, Sparkles, Star } from 'lucide-react';
import {
  formatMVR,
  getItemBySlug,
  getRelatedItems,
  getVariantsForItem,
} from '../services/menuService';
import { useMenuData } from '../context/MenuDataContext';
import { FoodImage } from '../components/FoodImage';
import { ProductCard } from '../components/ProductCard';
import { SpiceIndicator } from '../components/SpiceIndicator';

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { items: allItems } = useMenuData();

  const item = slug ? getItemBySlug(slug, allItems) : undefined;
  const variants = useMemo(() => (item ? getVariantsForItem(item, allItems) : []), [item, allItems]);
  const related = useMemo(() => (item ? getRelatedItems(item, 4, allItems) : []), [item, allItems]);

  const [selectedPizzaMode, setSelectedPizzaMode] = useState<'whole' | 'half'>('whole');

  useEffect(() => {
    setSelectedPizzaMode('whole');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [slug]);

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-medium text-[#2A1810]">Dish not found</h1>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#2A1810] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Menu
        </Link>
      </div>
    );
  }

  const displayedPrice =
    item.halfPrice !== null && selectedPizzaMode === 'half' ? item.halfPrice : item.price;

  return (
    <div className="animate-page-in mx-auto max-w-5xl px-4 pt-5 pb-16 sm:px-6">
      {/* Minimal Back Link */}
      <div className="mb-5">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#685042] border border-[#2A1810]/[0.08] transition-colors hover:text-[#2A1810]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
      </div>

      {/* Clean Split Product Layout */}
      <div className="grid grid-cols-1 gap-7 md:grid-cols-12 md:gap-10">
        {/* Photography */}
        <div className="md:col-span-6">
          <div className="relative overflow-hidden rounded-[26px] bg-[#F2EAE0] aspect-[4/3.6]">
            <FoodImage
              src={item.image}
              alt={item.name}
              categoryName={item.categoryName}
              categorySlug={item.categorySlug}
              group={item.group}
              priority
              className="h-full w-full"
            />

            <div className="pointer-events-none absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
              {item.isTopSeller && (
                <span className="liquid-glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#2A1810]">
                  <Star className="h-3 w-3 fill-[#B56E2E] text-[#B56E2E]" />
                  Popular
                </span>
              )}
              {item.isNew && (
                <span className="liquid-glass-dark inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#FAF6F0]">
                  <Sparkles className="h-3 w-3 text-[#DFAD76]" />
                  New
                </span>
              )}
              {item.spiceLevel > 0 && (
                <span className="liquid-glass-pill inline-flex items-center rounded-full px-2.5 py-1 text-[11px]">
                  <SpiceIndicator level={item.spiceLevel} showLabel size="xs" />
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col justify-center md:col-span-6">
          <Link
            to={`/menu/${item.categorySlug}`}
            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B56E2E] hover:text-[#2A1810]"
          >
            {item.categoryName}
          </Link>

          <h1 className="mt-1.5 font-display text-3xl font-medium leading-tight text-[#2A1810] sm:text-4xl">
            {item.name}
          </h1>

          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-display text-2xl font-medium text-[#2A1810] sm:text-3xl">
              {formatMVR(displayedPrice)}
            </span>
            {item.halfPrice !== null && selectedPizzaMode === 'whole' && (
              <span className="text-xs font-medium text-[#685042]">
                · Half &amp; Half {formatMVR(item.halfPrice)}
              </span>
            )}
          </div>

          {item.description && (
            <p className="mt-4 text-sm leading-relaxed text-[#685042] sm:text-base">
              {item.description}
            </p>
          )}

          {/* Variants & Pack Sizes */}
          {variants.length > 0 && (
            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#937C6D]">
                {item.categorySlug === 'pizzas' ? 'Format' : 'Options'}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                {variants.map((variant) => {
                  const isActive =
                    item.categorySlug === 'pizzas'
                      ? (variant.isHalf ? 'half' : 'whole') === selectedPizzaMode
                      : variant.active;

                  return (
                    <button
                      key={variant.label}
                      type="button"
                      onClick={() => {
                        if (item.categorySlug === 'pizzas') {
                          setSelectedPizzaMode(variant.isHalf ? 'half' : 'whole');
                        } else if (variant.slug && variant.slug !== item.slug) {
                          navigate(`/product/${variant.slug}`);
                        }
                      }}
                      className={`flex flex-col items-start rounded-2xl border p-3.5 text-left ${
                        isActive
                          ? 'border-[#2A1810] bg-[#2A1810] text-[#FAF6F0]'
                          : 'border-[#2A1810]/10 bg-white text-[#2A1810] hover:border-[#B56E2E]/50'
                      }`}
                    >
                      <span className="text-xs font-semibold sm:text-sm">{variant.label}</span>
                      {variant.sublabel && (
                        <span
                          className={`mt-0.5 text-[11px] ${
                            isActive ? 'text-[#FAF6F0]/75' : 'text-[#685042]'
                          }`}
                        >
                          {variant.sublabel}
                        </span>
                      )}
                      <span
                        className={`mt-1.5 text-sm font-bold ${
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

          {item.halfPrice !== null && (
            <div className="mt-6">
              <Link
                to={`/half-and-half?first=${item.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#2A1810] px-5 py-3 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#4A2511] sm:text-sm"
              >
                <Pizza className="h-4 w-4 text-[#DFAD76]" />
                Pair as Half &amp; Half
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14 border-t border-[#2A1810]/[0.07] pt-10">
          <h2 className="font-display text-xl font-medium text-[#2A1810] sm:text-2xl">
            More to try
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((rel) => (
              <ProductCard key={rel.id} item={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
