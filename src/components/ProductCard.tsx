import { useState } from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useMall } from '../context/MallContext';
import { Product } from '../types/mall';
import { formatINR } from '../utils/exportReports';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, wishlistIds, setSelectedProduct } = useMall();
  const [imgError, setImgError] = useState(false);
  const isWishlisted = wishlistIds.includes(product.id);
  const primaryImage = product.images[0];

  return (
    <article className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 flex flex-col">
      <div
        onClick={() => setSelectedProduct(product)}
        className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden cursor-pointer"
      >
        {!imgError && primaryImage ? (
          <img
            src={primaryImage}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 p-4 text-center">
            <ShoppingBag className="w-8 h-8 text-blue-700 dark:text-blue-400 mb-2" />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-2">
              {product.name}
            </span>
          </div>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-purple-700 transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? 'fill-purple-600 text-purple-600' : ''
            }`}
          />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1 truncate">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {product.brand}
            </span>
            <span aria-hidden="true">·</span>
            <span>{product.subcategory}</span>
            {product.discountPercent > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-orange-600 dark:text-orange-400 font-semibold">
                  {product.discountPercent}% off
                </span>
              </>
            )}
          </div>

          <h3
            onClick={() => setSelectedProduct(product)}
            className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 cursor-pointer hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
          >
            {product.name}
          </h3>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-base font-bold text-slate-900 dark:text-white">
                {formatINR(product.discountPrice)}
              </span>
              {product.originalPrice > product.discountPrice && (
                <span className="text-xs text-slate-400 line-through">
                  {formatINR(product.originalPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
              <span>{product.rating.toFixed(1)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-xs font-medium ${
                product.inStock && product.quantity > 0
                  ? product.quantity <= 5
                    ? 'text-orange-600 dark:text-orange-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {product.inStock && product.quantity > 0
                ? product.quantity <= 5
                  ? `Only ${product.quantity} left`
                  : 'In Stock'
                : 'Out of Stock'}
            </span>

            <button
              disabled={!product.inStock || product.quantity <= 0}
              onClick={() => addToCart(product, 1)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white transition-colors whitespace-nowrap"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
