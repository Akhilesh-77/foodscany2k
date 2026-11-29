import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, BookmarkPlus, CheckCircle2, Swords } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCTS, getPerServingNutrition, getProductById } from '../data/products';
import { ProductVisual } from '../components/ProductVisual';
import { PixelStar, SampleDataNote } from '../components/Y2KDecor';

const PRESET_BATTLES = [
  {
    label: 'Chips vs Lentil Crisps',
    a: 'kettle-cult-sea-salt',
    b: 'cloud-pop-lentil-crisps',
  },
  {
    label: 'Peach Fizz vs Yuzu Soda',
    a: 'neon-peach-energy',
    b: 'yuzu-spark-soda',
  },
  {
    label: 'Matcha Sticks vs Mint Cacao',
    a: 'zenith-matcha-sticks',
    b: 'mint-cacao-bites',
  },
];

export const ProductBattlePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { saveComparison, showToast } = useApp();

  const initialA = getProductById(searchParams.get('a') ?? '')?.id ?? 'zenith-matcha-sticks';
  const initialB =
    getProductById(searchParams.get('b') ?? '')?.id ??
    (initialA === 'mint-cacao-bites' ? 'berry-crunch-oat-bar' : 'mint-cacao-bites');

  const [productAId, setProductAId] = useState(initialA);
  const [productBId, setProductBId] = useState(initialB);
  const [basis, setBasis] = useState<'per100' | 'serving'>('per100');

  useEffect(() => {
    const paramA = searchParams.get('a');
    const paramB = searchParams.get('b');
    if (paramA && getProductById(paramA)) {
      setProductAId(paramA);
      if (!paramB) {
        const alt = PRODUCTS.find((p) => p.betterPickForIds?.includes(paramA)) ?? PRODUCTS.find((p) => p.id !== paramA);
        if (alt) setProductBId(alt.id);
      }
    }
    if (paramB && getProductById(paramB)) {
      setProductBId(paramB);
    }
  }, [searchParams]);

  const productA = getProductById(productAId) ?? PRODUCTS[0];
  const productB = getProductById(productBId) ?? PRODUCTS[1];

  const nutA = basis === 'per100' ? productA.nutritionPer100 : getPerServingNutrition(productA);
  const nutB = basis === 'per100' ? productB.nutritionPer100 : getPerServingNutrition(productB);

  const metrics = [
    { key: 'calories', label: 'Calories', unit: 'kcal', a: nutA.calories, b: nutB.calories, preferLower: true },
    { key: 'sugar', label: 'Sugar', unit: 'g', a: nutA.sugar, b: nutB.sugar, preferLower: true },
    { key: 'salt', label: 'Salt', unit: 'g', a: nutA.salt, b: nutB.salt, preferLower: true },
    { key: 'fat', label: 'Total Fat', unit: 'g', a: nutA.fat, b: nutB.fat, preferLower: true },
    { key: 'protein', label: 'Protein', unit: 'g', a: nutA.protein, b: nutB.protein, preferLower: false },
    { key: 'fibre', label: 'Dietary Fibre', unit: 'g', a: nutA.fibre, b: nutB.fibre, preferLower: false },
  ];

  // Shared vs unique ingredients
  const ingredientAnalysis = useMemo(() => {
    const normalize = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, '').trim();
    const setB = new Set(productB.ingredients.map((i) => normalize(i.name)));
    const setA = new Set(productA.ingredients.map((i) => normalize(i.name)));

    const shared = productA.ingredients
      .filter((i) => {
        const norm = normalize(i.name);
        return Array.from(setB).some((b) => b.includes(norm) || norm.includes(b));
      })
      .map((i) => i.name);

    const uniqueA = productA.ingredients
      .filter((i) => !shared.includes(i.name))
      .map((i) => i.name);

    const uniqueB = productB.ingredients
      .filter((i) => {
        const norm = normalize(i.name);
        return !Array.from(setA).some((a) => a.includes(norm) || norm.includes(a));
      })
      .map((i) => i.name);

    return { shared, uniqueA, uniqueB };
  }, [productA, productB]);

  // Balanced factual comparison summary (no unsupported health claims)
  const summaryPoints = useMemo(() => {
    const points: string[] = [];
    const sugarDiff = Math.abs(nutA.sugar - nutB.sugar).toFixed(1);
    if (nutA.sugar !== nutB.sugar) {
      const lower = nutA.sugar < nutB.sugar ? productA.name : productB.name;
      points.push(`${lower} contains ${sugarDiff}g less sugar (${basis === 'per100' ? 'per 100g/ml' : 'per serving'}).`);
    } else {
      points.push('Both snacks have identical sugar levels for the selected basis.');
    }

    const saltDiff = Math.abs(nutA.salt - nutB.salt).toFixed(2);
    if (nutA.salt !== nutB.salt) {
      const lower = nutA.salt < nutB.salt ? productA.name : productB.name;
      points.push(`${lower} contains ${saltDiff}g less salt.`);
    }

    const calDiff = Math.abs(nutA.calories - nutB.calories);
    if (calDiff > 0) {
      const lower = nutA.calories < nutB.calories ? productA.name : productB.name;
      points.push(`${lower} provides ${calDiff} fewer calories.`);
    }

    const protDiff = Math.abs(nutA.protein - nutB.protein).toFixed(1);
    if (nutA.protein !== nutB.protein) {
      const higher = nutA.protein > nutB.protein ? productA.name : productB.name;
      points.push(`${higher} delivers ${protDiff}g more protein.`);
    }

    const priceDiff = Math.abs(productA.price - productB.price).toFixed(2);
    if (productA.price !== productB.price) {
      const cheaper = productA.price < productB.price ? productA.name : productB.name;
      points.push(`${cheaper} is $${priceDiff} lower in sample shelf price.`);
    }

    return points;
  }, [nutA, nutB, productA, productB, basis]);

  const handleSelectPair = (a: string, b: string) => {
    setProductAId(a);
    setProductBId(b);
    setSearchParams({ a, b });
  };

  const handleSwap = () => {
    handleSelectPair(productB.id, productA.id);
    showToast('Swapped Product A and Product B', 'info');
  };

  const handleSaveBattle = () => {
    const note = `${productA.name} (${productA.nutritionPer100.sugar}g sugar) vs ${productB.name} (${productB.nutritionPer100.sugar}g sugar)`;
    saveComparison(productA.id, productB.id, note);
  };

  return (
    <div className="space-y-6">
      {/* Arena Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-pink-600 dark:text-pink-400">
            <PixelStar className="h-3.5 w-3.5" />
            <span>Head-to-Head Nutrition Arena</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Product <span className="y2k-chrome-heading">Battle</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSwap}
            className="y2k-silver-btn min-h-[42px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span>Swap Sides</span>
          </button>
          <button
            type="button"
            onClick={handleSaveBattle}
            className="y2k-gloss-btn min-h-[42px] px-4 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <BookmarkPlus className="h-4 w-4" />
            <span>Save Comparison</span>
          </button>
        </div>
      </header>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
          Quick matchups:
        </span>
        {PRESET_BATTLES.map((preset) => {
          const isCurrent = productA.id === preset.a && productB.id === preset.b;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => handleSelectPair(preset.a, preset.b)}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                isCurrent
                  ? 'bg-violet-600 border-violet-600 text-white'
                  : 'bg-white/80 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-violet-400'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Split-Screen Product A vs Product B Cards */}
      <section className="relative grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6 items-stretch">
        {/* Corner A */}
        <div className="rounded-3xl p-5 bg-gradient-to-br from-violet-100/90 via-white to-white dark:from-violet-950/60 dark:via-slate-900 dark:to-slate-900 border border-violet-300/70 dark:border-violet-700/60 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-xs font-extrabold tracking-wide text-violet-700 dark:text-violet-300">
              CORNER A
            </span>
            <Link
              to={`/product/${productA.id}`}
              className="text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline"
            >
              Full details
            </Link>
          </div>

          <label className="sr-only" htmlFor="battle-select-a">
            Select Product A
          </label>
          <select
            id="battle-select-a"
            value={productA.id}
            onChange={(e) => handleSelectPair(e.target.value, productB.id)}
            className="w-full min-h-[44px] rounded-xl border border-violet-300/80 dark:border-violet-700 bg-white dark:bg-slate-950 px-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
          >
            {PRODUCTS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.brand})
              </option>
            ))}
          </select>

          <div className="rounded-2xl overflow-hidden">
            <ProductVisual product={productA} aspectClass="aspect-[16/10]" />
          </div>

          <div className="space-y-1">
            <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
              {productA.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {productA.brand} · {productA.servingLabel} · ${productA.price.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Center VS Emblem */}
        <div
          aria-hidden="true"
          className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 h-14 w-14 rounded-2xl bg-gradient-to-br from-slate-900 via-violet-800 to-pink-600 text-white font-display font-extrabold text-base items-center justify-center shadow-xl ring-4 ring-[#F6F5FC] dark:ring-[#0D0B18]"
        >
          VS
        </div>

        {/* Corner B */}
        <div className="rounded-3xl p-5 bg-gradient-to-br from-sky-100/90 via-white to-pink-50/70 dark:from-sky-950/60 dark:via-slate-900 dark:to-pink-950/30 border border-sky-300/70 dark:border-sky-700/60 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-xs font-extrabold tracking-wide text-sky-700 dark:text-sky-300">
              CORNER B
            </span>
            <Link
              to={`/product/${productB.id}`}
              className="text-xs font-semibold text-sky-700 dark:text-sky-300 hover:underline"
            >
              Full details
            </Link>
          </div>

          <label className="sr-only" htmlFor="battle-select-b">
            Select Product B
          </label>
          <select
            id="battle-select-b"
            value={productB.id}
            onChange={(e) => handleSelectPair(productA.id, e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-sky-300/80 dark:border-sky-700 bg-white dark:bg-slate-950 px-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            {PRODUCTS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.brand})
              </option>
            ))}
          </select>

          <div className="rounded-2xl overflow-hidden">
            <ProductVisual product={productB} aspectClass="aspect-[16/10]" />
          </div>

          <div className="space-y-1">
            <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
              {productB.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {productB.brand} · {productB.servingLabel} · ${productB.price.toFixed(2)}
            </p>
          </div>
        </div>
      </section>

      {/* Animated Head-to-Head Nutritional Bars */}
      <section className="y2k-surface rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Nutritional Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Side-by-side comparison of calories, sugar, salt, fat, protein, and fibre
            </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-200/75 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setBasis('per100')}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                basis === 'per100'
                  ? 'bg-white dark:bg-slate-900 text-violet-700 dark:text-violet-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Per 100g / ml
            </button>
            <button
              type="button"
              onClick={() => setBasis('serving')}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                basis === 'serving'
                  ? 'bg-white dark:bg-slate-900 text-violet-700 dark:text-violet-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Per Serving
            </button>
          </div>
        </div>

        <div className="space-y-5">
          {metrics.map((m) => {
            const maxVal = Math.max(m.a, m.b, 0.1);
            const pctA = Math.round((m.a / maxVal) * 100);
            const pctB = Math.round((m.b / maxVal) * 100);
            const aEdge = m.a !== m.b && (m.preferLower ? m.a < m.b : m.a > m.b);
            const bEdge = m.a !== m.b && (m.preferLower ? m.b < m.a : m.b > m.a);
            const edgeNote =
              m.a === m.b
                ? 'Equal'
                : m.preferLower
                ? aEdge
                  ? 'Lower in A'
                  : 'Lower in B'
                : aEdge
                ? 'Higher in A'
                : 'Higher in B';

            return (
              <div key={m.key} className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                  <span
                    className={`font-mono-nums font-bold ${
                      aEdge
                        ? 'text-violet-700 dark:text-violet-300'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m.a}
                    {m.unit}
                  </span>
                  <div className="text-center">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {m.label}
                    </span>
                    <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{edgeNote}</span>
                  </div>
                  <span
                    className={`font-mono-nums font-bold ${
                      bEdge
                        ? 'text-sky-700 dark:text-sky-300'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m.b}
                    {m.unit}
                  </span>
                </div>

                {/* Split duel bars */}
                <div className="grid grid-cols-2 gap-2 items-center">
                  <div className="h-3 rounded-full bg-slate-200/75 dark:bg-slate-800 overflow-hidden flex justify-end">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-violet-600 to-purple-400 transition-all duration-500"
                      style={{ width: `${Math.max(4, pctA)}%` }}
                    />
                  </div>
                  <div className="h-3 rounded-full bg-slate-200/75 dark:bg-slate-800 overflow-hidden flex justify-start">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-pink-400 transition-all duration-500"
                      style={{ width: `${Math.max(4, pctB)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Ingredient Comparison & Plain-English Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 y2k-surface rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Swords className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Comparison Summary
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Factual differences based on sample catalog figures. The better choice depends on your personal taste, budget, and nutrition priorities.
          </p>
          <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
            {summaryPoints.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-violet-600 dark:text-violet-400 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6 y2k-surface rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Ingredient Comparison
          </h2>

          <div className="space-y-3 text-sm">
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Shared ingredients ({ingredientAnalysis.shared.length})
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                {ingredientAnalysis.shared.length > 0
                  ? ingredientAnalysis.shared.join(', ')
                  : 'No overlapping base ingredients.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200/70 dark:border-slate-700/70">
              <div>
                <div className="text-xs font-semibold text-violet-700 dark:text-violet-300 mb-1">
                  Only in {productA.brand} ({productA.ingredients.length} total)
                </div>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {ingredientAnalysis.uniqueA.map((name) => (
                    <li key={name}>· {name}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs font-semibold text-sky-700 dark:text-sky-300 mb-1">
                  Only in {productB.brand} ({productB.ingredients.length} total)
                </div>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {ingredientAnalysis.uniqueB.map((name) => (
                    <li key={name}>· {name}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SampleDataNote compact />
    </div>
  );
};
