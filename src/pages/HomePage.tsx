import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ReceiptText,
  ScanBarcode,
  Search,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCTS, getProductById } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { FoodSticker, PixelStar, SampleDataNote } from '../components/Y2KDecor';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { settings, t, history, savedIds, recordScan, showToast } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return t.greetingMorning;
    if (hour < 18) return t.greetingAfternoon;
    return t.greetingEvening;
  }, [t]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.barcode.includes(q)
    );
  }, [searchQuery]);

  const recentProducts = useMemo(() => {
    const seen = new Set<string>();
    const list: { product: (typeof PRODUCTS)[number]; scannedAt: string; method: string }[] = [];
    for (const item of history) {
      if (seen.has(item.productId)) continue;
      const product = getProductById(item.productId);
      if (product) {
        seen.add(item.productId);
        list.push({ product, scannedAt: item.scannedAt, method: item.method });
      }
      if (list.length >= 4) break;
    }
    return list;
  }, [history]);

  // Dynamic nutrition overview computed from recent scanned or saved items
  const nutritionOverview = useMemo(() => {
    const sourceIds = Array.from(
      new Set([...history.slice(0, 8).map((h) => h.productId), ...savedIds])
    );
    const items = sourceIds
      .map((id) => getProductById(id))
      .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));

    const pool = items.length > 0 ? items : PRODUCTS.slice(0, 4);
    const count = pool.length;
    const avg = (getter: (p: (typeof PRODUCTS)[number]) => number, decimals = 1) => {
      const sum = pool.reduce((acc, p) => acc + getter(p), 0);
      return (sum / count).toFixed(decimals);
    };

    return {
      count: items.length,
      calories: Math.round(
        pool.reduce((acc, p) => acc + p.nutritionPer100.calories, 0) / count
      ),
      sugar: avg((p) => p.nutritionPer100.sugar, 1),
      salt: avg((p) => p.nutritionPer100.salt, 2),
      protein: avg((p) => p.nutritionPer100.protein, 1),
    };
  }, [history, savedIds]);

  // Tailored better-pick suggestions respecting dietary preferences
  const betterPickSuggestions = useMemo(() => {
    const candidates = PRODUCTS.filter((p) => Boolean(p.betterPickReason));
    if (settings.dietaryPreferences.length === 0) return candidates.slice(0, 3);
    const scored = [...candidates].sort((a, b) => {
      const aHits = settings.dietaryPreferences.filter((pref) =>
        a.dietaryTags.includes(pref)
      ).length;
      const bHits = settings.dietaryPreferences.filter((pref) =>
        b.dietaryTags.includes(pref)
      ).length;
      return bHits - aHits;
    });
    return scored.slice(0, 3);
  }, [settings.dietaryPreferences]);

  const handleQuickDemoScan = () => {
    const demoItem = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    recordScan(demoItem.id, 'demo');
    showToast(`Demo scanned: ${demoItem.name}`, 'success');
    navigate(`/product/${demoItem.id}`);
  };

  return (
    <div className="space-y-8">
      {/* Personal Greeting & Search Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{t.tagline}</span>
            {settings.dietaryPreferences.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Focus: {settings.dietaryPreferences.slice(0, 3).join(', ')}</span>
              </>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {greeting}, <span className="y2k-chrome-heading">{settings.displayName}</span>
          </h1>
        </div>

        {/* Product Search Box */}
        <div className="relative w-full lg:w-96">
          <label htmlFor="home-product-search" className="sr-only">
            Search sample snacks, brands, or barcodes
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            id="home-product-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search snacks, brands, or barcodes..."
            className="w-full min-h-[44px] rounded-2xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 pl-10 pr-10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {searchQuery.trim() && (
            <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
              {searchResults.length === 0 ? (
                <div className="p-4 text-sm text-slate-500 dark:text-slate-400">
                  No sample products matched &ldquo;{searchQuery}&rdquo;. Try searching matcha, yuzu, chips, or yogurt.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
                  {searchResults.map((product) => (
                    <li key={product.id}>
                      <Link
                        to={`/product/${product.id}`}
                        onClick={() => {
                          recordScan(product.id, 'manual');
                          setSearchQuery('');
                        }}
                        className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-violet-50/70 dark:hover:bg-slate-800/80 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {product.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {product.brand} · {product.category} · {product.barcode}
                          </div>
                        </div>
                        <span className="font-mono-nums text-xs font-semibold text-violet-700 dark:text-violet-300 shrink-0">
                          {product.nutritionPer100.sugar}g sugar
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Primary Focal Anchor: Large Animated Scanner Hero Card + Quick Shortcuts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#23124B] via-[#4C1D95] to-[#1E3A8A] text-white p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-lg">
          {/* Subtle animated scan beam & reticle motif */}
          <div className="pointer-events-none absolute right-5 top-5 bottom-5 w-44 hidden sm:flex items-center justify-center opacity-85">
            <div className="relative h-44 w-44 rounded-2xl border border-white/25 bg-white/5 backdrop-blur-xs">
              <div className="absolute -top-0.5 -left-0.5 h-5 w-5 border-t-2 border-l-2 border-sky-300 rounded-tl-lg" />
              <div className="absolute -top-0.5 -right-0.5 h-5 w-5 border-t-2 border-r-2 border-sky-300 rounded-tr-lg" />
              <div className="absolute -bottom-0.5 -left-0.5 h-5 w-5 border-b-2 border-l-2 border-pink-300 rounded-bl-lg" />
              <div className="absolute -bottom-0.5 -right-0.5 h-5 w-5 border-b-2 border-r-2 border-pink-300 rounded-br-lg" />
              <div className="h-full w-full flex items-center justify-center">
                <ScanBarcode className="h-16 w-16 text-white/75" />
              </div>
              <div className="animate-scan-beam absolute inset-x-2 top-2 h-1 rounded-full bg-gradient-to-r from-transparent via-pink-400 to-transparent shadow-[0_0_12px_rgba(244,114,182,0.95)]" />
            </div>
          </div>

          <div className="space-y-3 max-w-md relative z-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-200">
              <PixelStar className="h-3.5 w-3.5 text-pink-300" />
              <span>Smart Barcode &amp; Label Decoder</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
              What&apos;s really inside your snack?
            </h2>
            <p className="text-sm text-violet-100/90 leading-relaxed">
              Scan a barcode with your camera, capture a food label, or run an instant demo decode to see sugar, salt, fat, and plain-English ingredient notes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 relative z-10">
            <Link
              to="/scan"
              className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-white text-violet-950 font-semibold text-sm inline-flex items-center gap-2 shadow-md hover:bg-violet-50 transition-colors whitespace-nowrap"
            >
              <ScanBarcode className="h-4 w-4" />
              <span>{t.scanNow}</span>
            </Link>
            <button
              type="button"
              onClick={handleQuickDemoScan}
              className="min-h-[46px] px-5 py-2.5 rounded-2xl border border-white/30 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors whitespace-nowrap"
            >
              Quick Demo Scan
            </button>
          </div>
        </div>

        {/* Right column: Receipt Scanner Shortcut + Quick Product Comparison */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <Link
            to="/receipt"
            className="y2k-surface rounded-2xl p-5 flex items-center justify-between gap-4 hover:border-violet-400 transition-colors group"
          >
            <div className="space-y-1">
              <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                Basket Nutrition OCR
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors">
                {t.receiptScanner}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Upload a receipt or inspect a demo grocery run with item prices and totals.
              </p>
            </div>
            <div className="h-12 w-12 shrink-0 rounded-2xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 flex items-center justify-center">
              <ReceiptText className="h-6 w-6" />
            </div>
          </Link>

          <Link
            to="/compare?a=kettle-cult-sea-salt&b=cloud-pop-lentil-crisps"
            className="y2k-surface rounded-2xl p-5 flex items-center justify-between gap-4 hover:border-pink-400 transition-colors group"
          >
            <div className="space-y-1">
              <div className="text-xs font-semibold text-pink-600 dark:text-pink-400">
                Quick Product Comparison
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">
                Kettle Chips vs Lentil Crisps
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Launch a side-by-side Product Battle on salt, fat, calories, and ingredients.
              </p>
            </div>
            <div className="h-12 w-12 shrink-0 rounded-2xl bg-pink-100 dark:bg-pink-950/60 text-pink-600 dark:text-pink-400 flex items-center justify-center">
              <Swords className="h-6 w-6" />
            </div>
          </Link>
        </div>
      </section>

      {/* Nutrition Overview Strip (4-column full-width row below hero) */}
      <section aria-labelledby="nutrition-overview-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="nutrition-overview-heading"
            className="font-display text-xl font-bold text-slate-900 dark:text-white"
          >
            Nutrition Overview
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Average per 100g/ml across {nutritionOverview.count || 4}{' '}
            {nutritionOverview.count > 0 ? 'recent & saved snacks' : 'sample snacks'}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="y2k-surface rounded-2xl p-4 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Avg Sugar</div>
            <div className="font-mono-nums text-2xl font-bold text-pink-600 dark:text-pink-400">
              {nutritionOverview.sugar}g
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">per 100g/ml</div>
          </div>

          <div className="y2k-surface rounded-2xl p-4 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Avg Salt</div>
            <div className="font-mono-nums text-2xl font-bold text-sky-700 dark:text-sky-300">
              {nutritionOverview.salt}g
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">per 100g/ml</div>
          </div>

          <div className="y2k-surface rounded-2xl p-4 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Avg Calories</div>
            <div className="font-mono-nums text-2xl font-bold text-slate-900 dark:text-white">
              {nutritionOverview.calories}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">kcal per 100g/ml</div>
          </div>

          <div className="y2k-surface rounded-2xl p-4 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Avg Protein</div>
            <div className="font-mono-nums text-2xl font-bold text-violet-700 dark:text-violet-300">
              {nutritionOverview.protein}g
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">per 100g/ml</div>
          </div>
        </div>
      </section>

      {/* Recently Scanned Products */}
      <section aria-labelledby="recent-scans-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2
              id="recent-scans-heading"
              className="font-display text-xl font-bold text-slate-900 dark:text-white"
            >
              Recently Scanned
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Saved locally for offline review
            </p>
          </div>
          <Link
            to="/history"
            className="text-sm font-semibold text-violet-700 dark:text-violet-300 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>View all</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recentProducts.length === 0 ? (
          <div className="y2k-surface rounded-2xl p-8 text-center space-y-3">
            <p className="font-display text-base font-bold text-slate-900 dark:text-white">
              No snacks scanned yet
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Launch the Smart Scanner or try a demo barcode to start building your history.
            </p>
            <Link
              to="/scan"
              className="y2k-gloss-btn inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
            >
              <ScanBarcode className="h-4 w-4" />
              <span>Open Smart Scanner</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentProducts.map(({ product }) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>
        )}
      </section>

      {/* Alternative Product Suggestions (Better Picks Preview) */}
      <section aria-labelledby="better-picks-preview-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FoodSticker variant="citrus" className="h-10 w-10 hidden sm:block" />
            <div>
              <h2
                id="better-picks-preview-heading"
                className="font-display text-xl font-bold text-slate-900 dark:text-white"
              >
                Better Picks For You
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Lower-sugar, lower-salt, or higher-fibre alternatives from the sample catalog
              </p>
            </div>
          </div>
          <Link
            to="/better-picks"
            className="text-sm font-semibold text-violet-700 dark:text-violet-300 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            <span>Explore Better Picks</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {betterPickSuggestions.map((product) => (
            <div
              key={product.id}
              className="y2k-surface rounded-2xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-20 shrink-0 rounded-xl overflow-hidden">
                  <ProductVisual product={product} aspectClass="aspect-square" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {product.brand} · ${product.price.toFixed(2)}
                  </div>
                  <Link
                    to={`/product/${product.id}`}
                    className="font-display text-sm font-bold text-slate-900 dark:text-white hover:text-violet-700 dark:hover:text-violet-300 line-clamp-2"
                  >
                    {product.name}
                  </Link>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                {product.betterPickReason}
              </p>
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2 text-xs">
                <Link
                  to={`/product/${product.id}`}
                  className="font-semibold text-violet-700 dark:text-violet-300 hover:underline"
                >
                  Inspect nutrition
                </Link>
                {product.betterPickForIds?.[0] && (
                  <Link
                    to={`/compare?a=${product.betterPickForIds[0]}&b=${product.id}`}
                    className="font-semibold text-pink-600 dark:text-pink-400 hover:underline"
                  >
                    Compare swap
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <SampleDataNote compact />
    </div>
  );
};
