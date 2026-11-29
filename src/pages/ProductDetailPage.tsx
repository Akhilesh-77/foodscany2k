import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Heart,
  Info,
  Sparkles,
  Swords,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCTS, getPerServingNutrition, getProductById } from '../data/products';
import { ProductVisual } from '../components/ProductVisual';
import { SampleDataNote } from '../components/Y2KDecor';

function getNutrientLevel(
  type: 'sugar' | 'salt' | 'fat' | 'saturatedFat',
  per100Val: number,
  isDrink: boolean
): { label: string; colorClass: string; barClass: string } {
  const thresholds = isDrink
    ? {
        sugar: [2.5, 6.3],
        salt: [0.3, 0.75],
        fat: [1.5, 8.75],
        saturatedFat: [0.75, 2.5],
      }
    : {
        sugar: [5, 22.5],
        salt: [0.3, 1.5],
        fat: [3, 17.5],
        saturatedFat: [1.5, 5],
      };

  const [low, high] = thresholds[type];
  if (per100Val <= low) {
    return {
      label: 'Low',
      colorClass: 'text-emerald-700 dark:text-emerald-400',
      barClass: 'bg-emerald-500',
    };
  }
  if (per100Val <= high) {
    return {
      label: 'Moderate',
      colorClass: 'text-amber-700 dark:text-amber-400',
      barClass: 'bg-amber-500',
    };
  }
  return {
    label: 'Higher',
    colorClass: 'text-pink-700 dark:text-pink-400',
    barClass: 'bg-pink-500',
  };
}

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { savedIds, favouriteIds, toggleSaved, toggleFavourite } = useApp();

  const product = id ? getProductById(id) : undefined;
  const [basis, setBasis] = useState<'per100' | 'serving'>('per100');
  const [expandedIngredients, setExpandedIngredients] = useState<Record<string, boolean>>({});
  const [expandAll, setExpandAll] = useState(false);

  const betterAlternatives = useMemo(() => {
    if (!product) return [];
    return PRODUCTS.filter(
      (p) =>
        p.id !== product.id &&
        (p.betterPickForIds?.includes(product.id) ||
          (p.category === product.category &&
            p.nutritionPer100.sugar < product.nutritionPer100.sugar))
    ).slice(0, 2);
  }, [product]);

  if (!product) {
    return (
      <div className="y2k-surface rounded-3xl p-8 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Product not found
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This product ID does not exist in the sample catalog.
        </p>
        <Link
          to="/scan"
          className="y2k-gloss-btn inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
        >
          Back to Smart Scanner
        </Link>
      </div>
    );
  }

  const isSaved = savedIds.includes(product.id);
  const isFavourite = favouriteIds.includes(product.id);
  const isDrink = product.servingUnit === 'ml';
  const perServing = getPerServingNutrition(product);
  const activeNutrition = basis === 'per100' ? product.nutritionPer100 : perServing;

  // Macro calorie share calculation (4 kcal/g carb, 4 kcal/g protein, 9 kcal/g fat)
  const carbCals = product.nutritionPer100.carbs * 4;
  const proteinCals = product.nutritionPer100.protein * 4;
  const fatCals = product.nutritionPer100.fat * 9;
  const macroTotal = Math.max(1, carbCals + proteinCals + fatCals);
  const carbPct = Math.round((carbCals / macroTotal) * 100);
  const fatPct = Math.round((fatCals / macroTotal) * 100);
  const proteinPct = Math.max(0, 100 - carbPct - fatPct);

  // SVG Donut ring geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const carbDash = (carbPct / 100) * circumference;
  const fatDash = (fatPct / 100) * circumference;
  const proteinDash = (proteinPct / 100) * circumference;

  const toggleAllIngredients = () => {
    const next = !expandAll;
    setExpandAll(next);
    const map: Record<string, boolean> = {};
    product.ingredients.forEach((ing) => {
      map[ing.name] = next;
    });
    setExpandedIngredients(map);
  };

  const nutrientBars = [
    {
      key: 'sugar' as const,
      label: 'Sugar',
      value: activeNutrition.sugar,
      per100: product.nutritionPer100.sugar,
      maxRef: isDrink ? 14 : 40,
      unit: 'g',
    },
    {
      key: 'salt' as const,
      label: 'Salt',
      value: activeNutrition.salt,
      per100: product.nutritionPer100.salt,
      maxRef: isDrink ? 1 : 2.2,
      unit: 'g',
    },
    {
      key: 'fat' as const,
      label: 'Total Fat',
      value: activeNutrition.fat,
      per100: product.nutritionPer100.fat,
      maxRef: isDrink ? 10 : 36,
      unit: 'g',
    },
    {
      key: 'saturatedFat' as const,
      label: 'Saturated Fat',
      value: activeNutrition.saturatedFat,
      per100: product.nutritionPer100.saturatedFat,
      maxRef: isDrink ? 5 : 18,
      unit: 'g',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="min-h-[40px] px-3 -ml-3 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>
        <span className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
          Barcode {product.barcode}
        </span>
      </div>

      {/* Product Header Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 y2k-surface rounded-3xl overflow-hidden flex flex-col">
          <ProductVisual product={product} aspectClass="aspect-[4/3] lg:h-full" />
        </div>

        <div className="lg:col-span-7 y2k-surface rounded-3xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-violet-700 dark:text-violet-300">
                {product.brand}
              </span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>Serving: {product.servingLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-nums">Est. ${product.price.toFixed(2)}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {product.name}
            </h1>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Dietary traits: {product.dietaryTags.join(' · ')}
            </p>

            {product.allergens.length > 0 && (
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300 pt-1">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Contains allergens: {product.allergens.join(', ')}</span>
              </div>
            )}
          </div>

          {/* Primary Actions: Save, Favourite, Compare */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <Link
              to={`/compare?a=${product.id}`}
              className="y2k-gloss-btn min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Swords className="h-4 w-4" />
              <span>Compare in Battle</span>
            </Link>

            <button
              type="button"
              onClick={() => toggleSaved(product.id)}
              className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                isSaved
                  ? 'bg-violet-50 dark:bg-violet-950/60 border-violet-400 text-violet-800 dark:text-violet-200'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-violet-400'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleFavourite(product.id)}
              className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                isFavourite
                  ? 'bg-pink-50 dark:bg-pink-950/60 border-pink-400 text-pink-700 dark:text-pink-300'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-pink-400'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavourite ? 'fill-current' : ''}`} />
              <span>{isFavourite ? 'Favourited' : 'Favourite'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Nutrition Breakdown & Visualisation */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Nutrient Meters & Values Table */}
        <div className="lg:col-span-7 y2k-surface rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Nutritional Facts
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between per 100{product.servingUnit} and serving size ({product.servingLabel})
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
                Per 100{product.servingUnit}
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
                Per Serving ({product.servingSize}
                {product.servingUnit})
              </button>
            </div>
          </div>

          {/* Primary 4 macro tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Calories</div>
              <div className="font-mono-nums text-xl font-bold text-slate-900 dark:text-white">
                {activeNutrition.calories}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">kcal</div>
            </div>
            <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Protein</div>
              <div className="font-mono-nums text-xl font-bold text-violet-700 dark:text-violet-300">
                {activeNutrition.protein}g
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">grams</div>
            </div>
            <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Carbs</div>
              <div className="font-mono-nums text-xl font-bold text-sky-700 dark:text-sky-300">
                {activeNutrition.carbs}g
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">grams</div>
            </div>
            <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Fibre</div>
              <div className="font-mono-nums text-xl font-bold text-emerald-700 dark:text-emerald-400">
                {activeNutrition.fibre}g
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">grams</div>
            </div>
          </div>

          {/* Animated Nutrient Bars with Explicit Text Level Labels */}
          <div className="space-y-4 pt-2">
            {nutrientBars.map((item) => {
              const level = getNutrientLevel(item.key, item.per100, isDrink);
              const pct = Math.min(100, Math.round((item.per100 / item.maxRef) * 100));
              return (
                <div key={item.key} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {item.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold ${level.colorClass}`}>
                        {level.label}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                        ·
                      </span>
                      <span className="font-mono-nums font-bold text-slate-900 dark:text-white">
                        {item.value}
                        {item.unit}
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${level.barClass}`}
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Calorie Energy Split Donut & Highlights */}
        <div className="lg:col-span-5 space-y-5">
          <div className="y2k-surface rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Macro Energy Split
            </h2>
            <div className="flex items-center gap-6">
              <svg viewBox="0 0 132 132" className="h-32 w-32 shrink-0 -rotate-90" aria-hidden="true">
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="16"
                  className="text-slate-200 dark:text-slate-800"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="16"
                  strokeDasharray={`${carbDash} ${circumference}`}
                  strokeDashoffset="0"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="#EC4899"
                  strokeWidth="16"
                  strokeDasharray={`${fatDash} ${circumference}`}
                  strokeDashoffset={-carbDash}
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="16"
                  strokeDasharray={`${proteinDash} ${circumference}`}
                  strokeDashoffset={-(carbDash + fatDash)}
                />
              </svg>

              <dl className="space-y-2.5 text-sm flex-1">
                <div className="flex items-center justify-between">
                  <dt className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <span className="h-2.5 w-2.5 rounded-xs bg-sky-400" />
                    Carbohydrates
                  </dt>
                  <dd className="font-mono-nums font-bold text-slate-900 dark:text-white">
                    {carbPct}%
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <span className="h-2.5 w-2.5 rounded-xs bg-pink-500" />
                    Fat
                  </dt>
                  <dd className="font-mono-nums font-bold text-slate-900 dark:text-white">
                    {fatPct}%
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <span className="h-2.5 w-2.5 rounded-xs bg-violet-600" />
                    Protein
                  </dt>
                  <dd className="font-mono-nums font-bold text-slate-900 dark:text-white">
                    {proteinPct}%
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="y2k-surface rounded-3xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Ingredient Highlights
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-violet-600 dark:bg-violet-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Interactive Ingredient Decoder */}
      <section className="y2k-surface rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Ingredient List &amp; Simple Explanations
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tap any ingredient to read what it does in plain language
            </p>
          </div>
          <button
            type="button"
            onClick={toggleAllIngredients}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-violet-400 whitespace-nowrap"
          >
            {expandAll ? 'Collapse All' : 'Expand All'}
          </button>
        </div>

        <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
          {product.ingredients.map((ing) => {
            const isOpen = Boolean(expandedIngredients[ing.name]);
            return (
              <div key={ing.name} className="py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedIngredients((prev) => ({ ...prev, [ing.name]: !prev[ing.name] }))
                  }
                  aria-expanded={isOpen}
                  className="w-full min-h-[44px] flex items-center justify-between gap-3 text-left"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-sm text-slate-900 dark:text-white">
                      {ing.name}
                      {ing.allergen && (
                        <span className="ml-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                          (Allergen)
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{ing.role}</div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2 pb-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                    {ing.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Related Better Picks if available */}
      {betterAlternatives.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Lower-Sugar or Lower-Salt Alternatives
            </h2>
            <Link
              to="/better-picks"
              className="text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline inline-flex items-center gap-1"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>All Better Picks</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {betterAlternatives.map((alt) => (
              <div
                key={alt.id}
                className="y2k-surface rounded-2xl p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-16 shrink-0 rounded-xl overflow-hidden">
                    <ProductVisual product={alt} aspectClass="aspect-square" />
                  </div>
                  <div className="min-w-0">
                    <Link
                      to={`/product/${alt.id}`}
                      className="font-display text-sm font-bold text-slate-900 dark:text-white hover:text-violet-700 dark:hover:text-violet-300 block truncate"
                    >
                      {alt.name}
                    </Link>
                    <p className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                      {alt.nutritionPer100.sugar}g sugar · {alt.nutritionPer100.salt}g salt / 100
                      {alt.servingUnit}
                    </p>
                  </div>
                </div>
                <Link
                  to={`/compare?a=${product.id}&b=${alt.id}`}
                  className="y2k-silver-btn min-h-[40px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Swords className="h-3.5 w-3.5" />
                  <span>Battle</span>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Data source transparency */}
      <section className="y2k-surface rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300">
        <Info className="h-4 w-4 text-violet-600 dark:text-violet-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-slate-900 dark:text-white">
            Product Data Source: {product.dataSource}
          </div>
          <p>
            Values shown here are illustrative sample figures for educational and prototype demonstration. Always check the physical package label for verified allergen and nutrition information.
          </p>
        </div>
      </section>

      <SampleDataNote compact />
    </div>
  );
};
