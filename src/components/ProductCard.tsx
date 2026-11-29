import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Heart, Swords } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
  onCompareClick?: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  compact = false,
  onCompareClick,
}) => {
  const { savedIds, favouriteIds, toggleSaved, toggleFavourite } = useApp();
  const isSaved = savedIds.includes(product.id);
  const isFavourite = favouriteIds.includes(product.id);

  return (
    <article className="group y2k-surface rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <Link
        to={`/product/${product.id}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
      >
        <ProductVisual product={product} aspectClass={compact ? 'aspect-[16/10]' : 'aspect-[4/3]'} />
      </Link>

      <div className="p-4 flex-1 flex flex-col gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate">{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{product.category}</span>
          </div>
          <Link
            to={`/product/${product.id}`}
            className="block font-display text-base font-bold text-slate-900 dark:text-white leading-snug hover:text-violet-700 dark:hover:text-violet-300 transition-colors"
          >
            {product.name}
          </Link>
        </div>

        {/* Clean tabular nutrition summary per 100g/ml */}
        <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-200/70 dark:border-slate-700/70 text-xs">
          <div>
            <div className="text-slate-500 dark:text-slate-400">Calories</div>
            <div className="font-mono-nums font-semibold text-slate-900 dark:text-white">
              {product.nutritionPer100.calories} kcal
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Sugar</div>
            <div className="font-mono-nums font-semibold text-slate-900 dark:text-white">
              {product.nutritionPer100.sugar}g
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Salt</div>
            <div className="font-mono-nums font-semibold text-slate-900 dark:text-white">
              {product.nutritionPer100.salt}g
            </div>
          </div>
        </div>

        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <span className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
            ${product.price.toFixed(2)} / {product.servingSize}
            {product.servingUnit}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => toggleFavourite(product.id)}
              aria-label={isFavourite ? `Remove ${product.name} from favourites` : `Add ${product.name} to favourites`}
              className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl transition-colors ${
                isFavourite
                  ? 'bg-pink-50 dark:bg-pink-950/50 text-pink-600 dark:text-pink-400'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavourite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => toggleSaved(product.id)}
              aria-label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
              className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl transition-colors ${
                isSaved
                  ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
            {onCompareClick ? (
              <button
                type="button"
                onClick={() => onCompareClick(product.id)}
                aria-label={`Battle ${product.name}`}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-sky-50 hover:text-sky-700 dark:text-slate-400 dark:hover:bg-sky-950/50 dark:hover:text-sky-300 transition-colors"
              >
                <Swords className="h-4 w-4" />
              </button>
            ) : (
              <Link
                to={`/compare?a=${product.id}`}
                aria-label={`Battle ${product.name}`}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-sky-50 hover:text-sky-700 dark:text-slate-400 dark:hover:bg-sky-950/50 dark:hover:text-sky-300 transition-colors"
              >
                <Swords className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
