import { MenuBrowser } from '../components/MenuBrowser';

export function HomePage() {
  return (
    <div className="animate-page-in">
      {/* Ultra-Minimal Text-Only Cafe Header */}
      <section className="mx-auto max-w-6xl px-4 pt-5 pb-4 sm:px-6 sm:pt-8 sm:pb-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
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
      </section>

      {/* Complete Categorized Menu with Grid / List Toggle */}
      <MenuBrowser />
    </div>
  );
}
