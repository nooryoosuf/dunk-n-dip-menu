import { formatMVR, getItemBySlug } from '../services/menuService';
import { useMenuData } from '../context/MenuDataContext';
import { useProductSheet } from '../context/ProductSheetContext';
import { FoodImage } from '../components/FoodImage';
import { MenuBrowser } from '../components/MenuBrowser';

export function HomePage() {
  const { items } = useMenuData();
  const { openProduct } = useProductSheet();
  const heroItems = [
    getItemBySlug('signature-mini-donut-pack', items),
    getItemBySlug('dunk-signature-beef-pizza', items),
    getItemBySlug('biscoff-cheesecake', items),
  ].filter((i): i is NonNullable<typeof i> => Boolean(i));

  return (
    <div className="animate-page-in">
      {/* Ultra-Minimal Cafe Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-5 pb-5 sm:px-6 sm:pt-7 sm:pb-6">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B56E2E]">
              Malé · Digital Menu
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-[-0.02em] text-[#2A1810] sm:text-5xl">
              Dunk N Dip
            </h1>
          </div>
          <p className="text-xs font-medium text-[#685042] sm:text-sm">
            Belgian desserts, loaded pizzas &amp; cold drinks
          </p>
        </div>

        {/* Featured Strip (adapts cleanly for both icons and future photos) */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-4">
          {heroItems.map((item) => {
            const hasImg = Boolean(item.image);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openProduct(item)}
                className="glass-card group relative overflow-hidden rounded-[20px] text-left aspect-[4/3.6] sm:aspect-[16/10] active:scale-[0.985] transition-all"
              >
                <FoodImage
                  src={item.image}
                  alt={item.name}
                  categorySlug={item.categorySlug}
                  group={item.group}
                  priority
                  className="h-full w-full"
                  imgClassName="group-hover:scale-[1.04]"
                />
                {hasImg && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#2A1810]/70 to-transparent" />
                )}
                <div
                  className={`absolute inset-x-2.5 bottom-2 flex items-baseline justify-between gap-2 sm:inset-x-3.5 sm:bottom-3 ${
                    hasImg ? 'text-white' : 'text-[#2A1810]'
                  }`}
                >
                  <span className="truncate font-display text-xs font-bold sm:text-sm">
                    {item.name}
                  </span>
                  <span
                    className={`hidden shrink-0 text-xs font-semibold sm:inline ${
                      hasImg ? 'text-[#DFAD76]' : 'text-[#B56E2E]'
                    }`}
                  >
                    {formatMVR(item.price)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Complete Categorized Menu with Grid / List Toggle */}
      <MenuBrowser />
    </div>
  );
}
