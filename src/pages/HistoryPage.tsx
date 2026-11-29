import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Clock,
  Heart,
  ScanBarcode,
  Search,
  Swords,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getProductById } from '../data/products';
import type { ProductCategory } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';

type CollectionTab = 'history' | 'saved' | 'favourites' | 'comparisons';

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Sweet Snacks',
  'Beverages',
  'Bars & Granola',
  'Savoury Snacks',
  'Dairy & Yogurt',
];

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const HistoryPage: React.FC = () => {
  const {
    history,
    savedIds,
    favouriteIds,
    comparisons,
    removeHistoryItem,
    clearHistory,
    removeComparison,
  } = useApp();

  const [tab, setTab] = useState<CollectionTab>('history');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | ProductCategory>('All');

  const q = query.trim().toLowerCase();

  const filteredHistory = useMemo(() => {
    return history
      .map((entry) => ({ entry, product: getProductById(entry.productId) }))
      .filter((row): row is { entry: (typeof history)[number]; product: NonNullable<ReturnType<typeof getProductById>> } => {
        if (!row.product) return false;
        if (category !== 'All' && row.product.category !== category) return false;
        if (
          q &&
          !row.product.name.toLowerCase().includes(q) &&
          !row.product.brand.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });
  }, [history, category, q]);

  const savedProducts = useMemo(() => {
    return savedIds
      .map((id) => getProductById(id))
      .filter((p): p is NonNullable<ReturnType<typeof getProductById>> => {
        if (!p) return false;
        if (category !== 'All' && p.category !== category) return false;
        if (q && !p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      });
  }, [savedIds, category, q]);

  const favouriteProducts = useMemo(() => {
    return favouriteIds
      .map((id) => getProductById(id))
      .filter((p): p is NonNullable<ReturnType<typeof getProductById>> => {
        if (!p) return false;
        if (category !== 'All' && p.category !== category) return false;
        if (q && !p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      });
  }, [favouriteIds, category, q]);

  const filteredComparisons = useMemo(() => {
    return comparisons
      .map((c) => ({
        record: c,
        a: getProductById(c.productAId),
        b: getProductById(c.productBId),
      }))
      .filter((row): row is { record: (typeof comparisons)[number]; a: NonNullable<ReturnType<typeof getProductById>>; b: NonNullable<ReturnType<typeof getProductById>> } => {
        if (!row.a || !row.b) return false;
        if (category !== 'All' && row.a.category !== category && row.b.category !== category) {
          return false;
        }
        if (
          q &&
          !row.a.name.toLowerCase().includes(q) &&
          !row.b.name.toLowerCase().includes(q) &&
          !row.record.note.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });
  }, [comparisons, category, q]);

  const tabs: Array<{ id: CollectionTab; label: string; count: number; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'history', label: 'Scan History', count: history.length, icon: Clock },
    { id: 'saved', label: 'Saved', count: savedIds.length, icon: Bookmark },
    { id: 'favourites', label: 'Favourites', count: favouriteIds.length, icon: Heart },
    { id: 'comparisons', label: 'Comparisons', count: comparisons.length, icon: Swords },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Stored locally on this device for instant offline access
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            My <span className="y2k-chrome-heading">Collection</span>
          </h1>
        </div>

        {tab === 'history' && history.length > 0 && (
          <button
            type="button"
            onClick={clearHistory}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-pink-400 hover:text-pink-600 transition-colors whitespace-nowrap"
          >
            Clear Scan History
          </button>
        )}
      </header>

      {/* Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Collection sections"
        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80"
      >
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-slate-900 text-violet-700 dark:text-violet-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
              <span className="font-mono-nums text-xs opacity-75">({item.count})</span>
            </button>
          );
        })}
      </div>

      {/* Search & Category Filter */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <label htmlFor="collection-search" className="sr-only">
            Filter collection
          </label>
          <input
            id="collection-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by product name or brand..."
            className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 pl-10 pr-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
          />
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="collection-category" className="sr-only">
            Filter by category
          </label>
          <select
            id="collection-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as 'All' | ProductCategory)}
            className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-3 text-sm text-slate-900 dark:text-white"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tab Content: SCAN HISTORY */}
      {tab === 'history' && (
        filteredHistory.length === 0 ? (
          <EmptyCollectionState
            title="No scan history entries"
            description="Scan a barcode, run a demo scan, or log a receipt to populate your local scan log."
            ctaLabel="Open Smart Scanner"
            ctaTo="/scan"
          />
        ) : (
          <div className="y2k-surface rounded-3xl divide-y divide-slate-200/70 dark:divide-slate-700/70 overflow-hidden">
            {filteredHistory.map(({ entry, product }) => (
              <div
                key={entry.id}
                className="p-4 flex items-center justify-between gap-4 hover:bg-violet-50/40 dark:hover:bg-slate-800/40 transition-colors"
              >
                <Link
                  to={`/product/${product.id}`}
                  className="flex items-center gap-3.5 min-w-0 flex-1"
                >
                  <div className="w-16 shrink-0 rounded-xl overflow-hidden">
                    <ProductVisual product={product} aspectClass="aspect-square" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                      {product.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {product.brand} · {product.category} · Scanned via {entry.method}
                    </div>
                    <div className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(entry.scannedAt)} · {product.nutritionPer100.sugar}g sugar / 100
                      {product.servingUnit}
                    </div>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => removeHistoryItem(entry.id)}
                  aria-label={`Remove ${product.name} from scan history`}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-pink-600 hover:bg-pink-50 dark:hover:bg-pink-950/40 shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {/* Tab Content: SAVED */}
      {tab === 'saved' && (
        savedProducts.length === 0 ? (
          <EmptyCollectionState
            title="No saved snacks yet"
            description="Tap the bookmark icon on any product to keep it available offline in your collection."
            ctaLabel="Browse Better Picks"
            ctaTo="/better-picks"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )
      )}

      {/* Tab Content: FAVOURITES */}
      {tab === 'favourites' && (
        favouriteProducts.length === 0 ? (
          <EmptyCollectionState
            title="No favourite snacks yet"
            description="Tap the heart icon on snacks you buy regularly to keep them pinned here."
            ctaLabel="Scan a Snack"
            ctaTo="/scan"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favouriteProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )
      )}

      {/* Tab Content: PREVIOUS COMPARISONS */}
      {tab === 'comparisons' && (
        filteredComparisons.length === 0 ? (
          <EmptyCollectionState
            title="No saved comparisons"
            description="Head into Product Battle and click Save Comparison to keep matchups here."
            ctaLabel="Open Product Battle"
            ctaTo="/compare"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredComparisons.map(({ record, a, b }) => (
              <article key={record.id} className="y2k-surface rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(record.createdAt)}
                    </div>
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {a.name} vs {b.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeComparison(record.id)}
                    aria-label="Delete saved comparison"
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-pink-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300">{record.note}</p>

                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2">
                  <span className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                    Sugar: {a.nutritionPer100.sugar}g vs {b.nutritionPer100.sugar}g
                  </span>
                  <Link
                    to={`/compare?a=${a.id}&b=${b.id}`}
                    className="text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline inline-flex items-center gap-1"
                  >
                    <Swords className="h-3.5 w-3.5" />
                    <span>Re-open Battle</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )
      )}
    </div>
  );
};

const EmptyCollectionState: React.FC<{
  title: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
}> = ({ title, description, ctaLabel, ctaTo }) => (
  <div className="y2k-surface rounded-3xl p-8 text-center space-y-3">
    <ScanBarcode className="h-8 w-8 mx-auto text-violet-500" />
    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
    <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">{description}</p>
    <Link
      to={ctaTo}
      className="y2k-gloss-btn inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl text-sm font-semibold text-white"
    >
      {ctaLabel}
    </Link>
  </div>
);
