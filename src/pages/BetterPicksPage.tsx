import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Sparkles, Swords } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCTS, getProductById } from '../data/products';
import type { DietaryTag, ProductCategory } from '../types';
import { ProductVisual } from '../components/ProductVisual';
import { SampleDataNote } from '../components/Y2KDecor';

type GoalFilter = 'all' | 'lower-sugar' | 'lower-salt' | 'higher-protein';
type BudgetFilter = 'any' | 'under-3' | 'under-350' | 'under-4';

const DIETARY_FILTER_OPTIONS: DietaryTag[] = [
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Dairy-Free',
  'Nut-Free',
];

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Sweet Snacks',
  'Beverages',
  'Bars & Granola',
  'Savoury Snacks',
  'Dairy & Yogurt',
];

export const BetterPicksPage: React.FC = () => {
  const { settings, showToast } = useApp();
  const [goal, setGoal] = useState<GoalFilter>('all');
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [budget, setBudget] = useState<BudgetFilter>('any');
  const [dietaryFilters, setDietaryFilters] = useState<DietaryTag[]>(() =>
    settings.dietaryPreferences.filter((t) => DIETARY_FILTER_OPTIONS.includes(t))
  );

  const toggleDietary = (tag: DietaryTag) => {
    setDietaryFilters((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const resetFilters = () => {
    setGoal('all');
    setCategory('All');
    setBudget('any');
    setDietaryFilters([]);
    showToast('Better Picks filters reset', 'info');
  };

  const picks = useMemo(() => {
    return PRODUCTS.filter((p) => {
      // Include curated alternatives or products meeting explicit lower-sugar/lower-salt/higher-protein thresholds
      const isBetterPickCandidate =
        Boolean(p.betterPickReason) ||
        p.dietaryTags.includes('Lower Sugar') ||
        p.dietaryTags.includes('Lower Salt') ||
        p.dietaryTags.includes('Higher Protein');

      if (!isBetterPickCandidate) return false;
      if (category !== 'All' && p.category !== category) return false;

      if (goal === 'lower-sugar' && !p.dietaryTags.includes('Lower Sugar') && p.nutritionPer100.sugar > 14.5) {
        return false;
      }
      if (goal === 'lower-salt' && !p.dietaryTags.includes('Lower Salt')) {
        return false;
      }
      if (goal === 'higher-protein' && !p.dietaryTags.includes('Higher Protein')) {
        return false;
      }

      if (budget === 'under-3' && p.price >= 3) return false;
      if (budget === 'under-350' && p.price >= 3.5) return false;
      if (budget === 'under-4' && p.price >= 4) return false;

      if (dietaryFilters.length > 0) {
        const matchesAll = dietaryFilters.every((tag) => p.dietaryTags.includes(tag));
        if (!matchesAll) return false;
      }

      return true;
    }).sort((a, b) => {
      // Curated swaps with explicit comparisons first
      const aCurated = a.betterPickReason ? 1 : 0;
      const bCurated = b.betterPickReason ? 1 : 0;
      if (bCurated !== aCurated) return bCurated - aCurated;
      if (goal === 'lower-sugar') return a.nutritionPer100.sugar - b.nutritionPer100.sugar;
      if (goal === 'lower-salt') return a.nutritionPer100.salt - b.nutritionPer100.salt;
      if (goal === 'higher-protein') return b.nutritionPer100.protein - a.nutritionPer100.protein;
      return a.price - b.price;
    });
  }, [goal, category, budget, dietaryFilters]);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Lower-sugar &amp; lower-salt alternatives · Budget &amp; dietary filters
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Better <span className="y2k-chrome-heading">Picks</span>
        </h1>
      </header>

      {/* Filter Panel */}
      <section className="y2k-surface rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Nutrition goal segmented controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All Swaps' },
                { id: 'lower-sugar', label: 'Lower Sugar' },
                { id: 'lower-salt', label: 'Lower Salt' },
                { id: 'higher-protein', label: 'Higher Protein' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGoal(opt.id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  goal === opt.id
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[38px] px-3 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Category & Budget selects */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
          <div>
            <label
              htmlFor="bp-category"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              Category
            </label>
            <select
              id="bp-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as 'All' | ProductCategory)}
              className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-white"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="bp-budget"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              Budget Filter
            </label>
            <select
              id="bp-budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value as BudgetFilter)}
              className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-white"
            >
              <option value="any">Any price</option>
              <option value="under-3">Under $3.00</option>
              <option value="under-350">Under $3.50</option>
              <option value="under-4">Under $4.00</option>
            </select>
          </div>
        </div>

        {/* Dietary preferences filter buttons */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Dietary preferences
          </div>
          <div className="flex flex-wrap gap-2">
            {DIETARY_FILTER_OPTIONS.map((tag) => {
              const active = dietaryFilters.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleDietary(tag)}
                  aria-pressed={active}
                  className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-sky-600 border-sky-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Results */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>Showing {picks.length} sample recommendations</span>
        <span>Values per 100g / 100ml</span>
      </div>

      {picks.length === 0 ? (
        <div className="y2k-surface rounded-3xl p-8 text-center space-y-3">
          <Sparkles className="h-8 w-8 mx-auto text-violet-500" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            No sample products match all selected filters
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Try relaxing the budget ceiling or unchecking one of the dietary preferences.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="y2k-gloss-btn min-h-[44px] px-5 rounded-xl text-sm font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {picks.map((product) => {
            const comparedAgainst = product.betterPickForIds?.[0]
              ? getProductById(product.betterPickForIds[0])
              : undefined;

            const explanation =
              product.betterPickReason ??
              `${product.name} offers ${product.nutritionPer100.sugar}g sugar, ${product.nutritionPer100.salt}g salt, and ${product.nutritionPer100.protein}g protein per 100${product.servingUnit} at $${product.price.toFixed(2)}.`;

            return (
              <article
                key={product.id}
                className="y2k-surface rounded-3xl overflow-hidden flex flex-col"
              >
                <div className="grid grid-cols-12 gap-4 p-5 flex-1">
                  <div className="col-span-4">
                    <div className="rounded-2xl overflow-hidden">
                      <ProductVisual product={product} aspectClass="aspect-square" />
                    </div>
                  </div>
                  <div className="col-span-8 flex flex-col gap-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {product.brand} · {product.category} · ${product.price.toFixed(2)}
                    </div>
                    <Link
                      to={`/product/${product.id}`}
                      className="font-display text-lg font-bold text-slate-900 dark:text-white hover:text-violet-700 dark:hover:text-violet-300 leading-snug"
                    >
                      {product.name}
                    </Link>

                    <div className="font-mono-nums text-xs text-slate-700 dark:text-slate-300 flex flex-wrap gap-x-3 gap-y-1">
                      <span>Sugar: {product.nutritionPer100.sugar}g</span>
                      <span>Salt: {product.nutritionPer100.salt}g</span>
                      <span>Protein: {product.nutritionPer100.protein}g</span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                      <strong className="text-slate-800 dark:text-slate-100">Why suggested: </strong>
                      {explanation}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-slate-50/80 dark:bg-slate-900/60 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {comparedAgainst
                      ? `Alternative to ${comparedAgainst.name}`
                      : product.dietaryTags.slice(0, 3).join(' · ')}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/product/${product.id}`}
                      className="min-h-[38px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center hover:border-violet-400 whitespace-nowrap"
                    >
                      Inspect
                    </Link>
                    <Link
                      to={
                        comparedAgainst
                          ? `/compare?a=${comparedAgainst.id}&b=${product.id}`
                          : `/compare?a=${product.id}`
                      }
                      className="y2k-gloss-btn min-h-[38px] px-3.5 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Swords className="h-3.5 w-3.5" />
                      <span>{comparedAgainst ? 'Battle Swap' : 'Compare'}</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <SampleDataNote compact />
    </div>
  );
};
