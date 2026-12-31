import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, Check, Search, Shuffle, Star } from 'lucide-react';
import { formatMVR, getPizzas } from '../services/menuService';
import { useMenuData } from '../context/MenuDataContext';
import { FoodImage } from '../components/FoodImage';
import { SpiceIndicator } from '../components/SpiceIndicator';

export function HalfAndHalfPage() {
  const { items: allItems } = useMenuData();
  const pizzas = useMemo(() => getPizzas(allItems), [allItems]);
  const [searchParams] = useSearchParams();

  const defaultFirst = useMemo(() => {
    const paramSlug = searchParams.get('first');
    return (
      pizzas.find((p) => p.slug === paramSlug) ||
      pizzas.find((p) => p.slug === 'dunk-signature-beef-pizza') ||
      pizzas[0]
    );
  }, [pizzas, searchParams]);

  const defaultSecond = useMemo(() => {
    return (
      pizzas.find((p) => p.slug === 'butter-chicken-pizza' && p.slug !== defaultFirst?.slug) ||
      pizzas.find((p) => p.slug !== defaultFirst?.slug && p.image) ||
      pizzas[1] ||
      pizzas[0]
    );
  }, [pizzas, defaultFirst]);

  const [firstHalf, setFirstHalf] = useState(defaultFirst);
  const [secondHalf, setSecondHalf] = useState(defaultSecond);
  const [activeSlot, setActiveSlot] = useState<1 | 2>(1);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setFirstHalf(defaultFirst);
  }, [defaultFirst]);

  const filteredPizzas = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? pizzas.filter(
          (p) =>
            p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
        )
      : pizzas;

    return [...list].sort(
      (a, b) =>
        Number(Boolean(b.image)) - Number(Boolean(a.image)) ||
        Number(b.isTopSeller) - Number(a.isTopSeller)
    );
  }, [pizzas, query]);

  const totalPrice = (firstHalf?.halfPrice || 0) + (secondHalf?.halfPrice || 0);

  const handleSelectPizza = (pizza: (typeof pizzas)[number]) => {
    if (activeSlot === 1) {
      setFirstHalf(pizza);
      setActiveSlot(2);
    } else {
      setSecondHalf(pizza);
    }
  };

  const handleSwap = () => {
    const prevFirst = firstHalf;
    setFirstHalf(secondHalf);
    setSecondHalf(prevFirst);
  };

  const handleSurprise = () => {
    const photographed = pizzas.filter((p) => p.image);
    const pool = photographed.length >= 2 ? photographed : pizzas;
    const i = Math.floor(Math.random() * pool.length);
    let j = Math.floor(Math.random() * pool.length);
    if (j === i) j = (i + 1) % pool.length;
    setFirstHalf(pool[i]);
    setSecondHalf(pool[j]);
  };

  return (
    <div className="animate-page-in mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B56E2E]">
            Mix Two Flavours
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium text-[#2A1810] sm:text-4xl">
            Half &amp; Half Pizza
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#2A1810] border border-[#2A1810]/10 hover:border-[#B56E2E]/50"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#B56E2E]" />
            Swap
          </button>
          <button
            type="button"
            onClick={handleSurprise}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#2A1810] border border-[#2A1810]/10 hover:border-[#B56E2E]/50"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#B56E2E]" />
            Surprise
          </button>
        </div>
      </div>

      {/* Live Split Preview Card */}
      <div className="mt-5 overflow-hidden rounded-[26px] bg-white border border-[#2A1810]/[0.08]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Split Photo Visual */}
          <div className="grid grid-cols-2 gap-0.5 bg-[#FAF6F0] lg:col-span-7 lg:min-h-[340px]">
            <button
              type="button"
              onClick={() => setActiveSlot(1)}
              className={`group relative aspect-[4/4.2] h-full overflow-hidden text-left transition-all sm:aspect-[4/3.4] lg:aspect-auto ${
                activeSlot === 1 ? 'ring-2 ring-inset ring-[#B56E2E]' : 'opacity-90 hover:opacity-100'
              }`}
            >
              <FoodImage
                src={firstHalf?.image || null}
                alt={firstHalf?.name || 'First Half'}
                categorySlug="pizzas"
                className="h-full w-full"
              />
              {firstHalf?.image && (
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2A1810]/80 via-[#2A1810]/15 to-transparent" />
              )}
              <div className="absolute top-3 left-3">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold ${
                    activeSlot === 1
                      ? 'bg-[#B56E2E] text-white'
                      : 'liquid-glass-pill text-[#2A1810]'
                  }`}
                >
                  Half 1
                </span>
              </div>
              <div
                className={`absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 ${
                  firstHalf?.image ? 'text-white' : 'text-[#2A1810]'
                }`}
              >
                <p className="font-display text-base font-bold leading-tight sm:text-xl">
                  {firstHalf?.name}
                </p>
                <p
                  className={`mt-1 text-xs font-semibold ${
                    firstHalf?.image ? 'text-[#DFAD76]' : 'text-[#B56E2E]'
                  }`}
                >
                  {formatMVR(firstHalf?.halfPrice || 0)}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveSlot(2)}
              className={`group relative aspect-[4/4.2] h-full overflow-hidden text-left transition-all sm:aspect-[4/3.4] lg:aspect-auto ${
                activeSlot === 2 ? 'ring-2 ring-inset ring-[#B56E2E]' : 'opacity-90 hover:opacity-100'
              }`}
            >
              <FoodImage
                src={secondHalf?.image || null}
                alt={secondHalf?.name || 'Second Half'}
                categorySlug="pizzas"
                className="h-full w-full"
              />
              {secondHalf?.image && (
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2A1810]/80 via-[#2A1810]/15 to-transparent" />
              )}
              <div className="absolute top-3 right-3">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold ${
                    activeSlot === 2
                      ? 'bg-[#B56E2E] text-white'
                      : 'liquid-glass-pill text-[#2A1810]'
                  }`}
                >
                  Half 2
                </span>
              </div>
              <div
                className={`absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 ${
                  secondHalf?.image ? 'text-white' : 'text-[#2A1810]'
                }`}
              >
                <p className="font-display text-base font-bold leading-tight sm:text-xl">
                  {secondHalf?.name}
                </p>
                <p
                  className={`mt-1 text-xs font-semibold ${
                    secondHalf?.image ? 'text-[#DFAD76]' : 'text-[#B56E2E]'
                  }`}
                >
                  {formatMVR(secondHalf?.halfPrice || 0)}
                </p>
              </div>
            </button>
          </div>

          {/* Clean Summary Panel */}
          <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
            <div className="space-y-2.5">
              <div
                onClick={() => setActiveSlot(1)}
                className={`cursor-pointer rounded-2xl border p-3.5 transition-all ${
                  activeSlot === 1
                    ? 'border-[#B56E2E] bg-[#FAF6F0]'
                    : 'border-[#2A1810]/[0.08] bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#B56E2E]">
                    Half 1
                  </span>
                  <span className="text-sm font-bold text-[#2A1810]">
                    {formatMVR(firstHalf?.halfPrice || 0)}
                  </span>
                </div>
                <p className="mt-0.5 font-display text-base font-medium text-[#2A1810]">
                  {firstHalf?.name}
                </p>
              </div>

              <div
                onClick={() => setActiveSlot(2)}
                className={`cursor-pointer rounded-2xl border p-3.5 transition-all ${
                  activeSlot === 2
                    ? 'border-[#B56E2E] bg-[#FAF6F0]'
                    : 'border-[#2A1810]/[0.08] bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#B56E2E]">
                    Half 2
                  </span>
                  <span className="text-sm font-bold text-[#2A1810]">
                    {formatMVR(secondHalf?.halfPrice || 0)}
                  </span>
                </div>
                <p className="mt-0.5 font-display text-base font-medium text-[#2A1810]">
                  {secondHalf?.name}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-baseline justify-between border-t border-[#2A1810]/[0.08] pt-4">
              <span className="text-sm font-medium text-[#685042]">Total</span>
              <span className="font-display text-3xl font-medium text-[#2A1810]">
                {formatMVR(totalPrice)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Picker Controls */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="liquid-glass inline-flex self-start rounded-full p-1">
          <button
            type="button"
            onClick={() => setActiveSlot(1)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
              activeSlot === 1 ? 'bg-[#2A1810] text-[#FAF6F0]' : 'text-[#685042]'
            }`}
          >
            Choose Half 1
          </button>
          <button
            type="button"
            onClick={() => setActiveSlot(2)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
              activeSlot === 2 ? 'bg-[#2A1810] text-[#FAF6F0]' : 'text-[#685042]'
            }`}
          >
            Choose Half 2
          </button>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#B56E2E]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter pizzas..."
            className="w-full rounded-full bg-white py-2.5 pr-4 pl-10 text-sm text-[#2A1810] placeholder:text-[#937C6D] border border-[#2A1810]/10 focus:border-[#B56E2E] focus:outline-none"
          />
        </div>
      </div>

      {/* Pizza Selection Grid */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredPizzas.map((pizza) => {
          const isFirst = firstHalf?.id === pizza.id;
          const isSecond = secondHalf?.id === pizza.id;
          const isActiveChoice = (activeSlot === 1 && isFirst) || (activeSlot === 2 && isSecond);

          return (
            <button
              key={pizza.id}
              type="button"
              onClick={() => handleSelectPizza(pizza)}
              className={`group flex items-center gap-3.5 rounded-2xl border p-3 text-left transition-all ${
                isActiveChoice
                  ? 'border-[#2A1810] bg-[#EFE5D8]/80'
                  : 'border-[#2A1810]/[0.07] bg-white hover:border-[#B56E2E]/45'
              }`}
            >
              {(pizza.imageMedium || pizza.image) && (
                <FoodImage
                  src={pizza.imageMedium || pizza.image}
                  alt={pizza.name}
                  categorySlug="pizzas"
                  compact
                  className="h-14 w-14 shrink-0 rounded-xl"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-display text-sm font-medium text-[#2A1810]">
                    {pizza.name}
                  </p>
                  {pizza.isTopSeller && (
                    <Star className="h-3 w-3 shrink-0 fill-[#B56E2E] text-[#B56E2E]" />
                  )}
                  {pizza.spiceLevel > 0 && (
                    <SpiceIndicator level={pizza.spiceLevel} size="xs" className="shrink-0" />
                  )}
                </div>
                {pizza.description && (
                  <p className="mt-0.5 line-clamp-1 text-xs text-[#685042]">{pizza.description}</p>
                )}
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#B56E2E]">
                    {formatMVR(pizza.halfPrice || 0)} / half
                  </span>
                  {(isFirst || isSecond) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#2A1810] px-2 py-0.5 text-[10px] font-semibold text-[#FAF6F0]">
                      <Check className="h-2.5 w-2.5" />
                      {isFirst && isSecond ? 'Both' : isFirst ? 'Half 1' : 'Half 2'}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
