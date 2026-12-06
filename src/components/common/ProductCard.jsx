import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GitCompareArrows, Heart, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/formatters.js';

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="#f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#64748b" font-family="sans-serif" font-size="22">NEXORA Product</text></svg>'
  );

export default function ProductCard({ product, layout = 'grid' }) {
  const { addToCart, wishlist, toggleWishlist, compareIds, toggleCompare } = useStore();
  const [imgSrc, setImgSrc] = useState(product.thumbnail_url || FALLBACK_SVG);

  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const outOfStock = product.stock_quantity <= 0;

  if (layout === 'list') {
    return (
      <div className="group flex flex-col sm:flex-row gap-5 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-blue-300 hover:shadow-lg">
        <Link
          to={`/products/${product.slug}`}
          className="relative h-48 w-full sm:w-52 shrink-0 overflow-hidden rounded-xl bg-slate-100"
        >
          <img
            src={imgSrc}
            alt={product.name}
            onError={() => setImgSrc(FALLBACK_SVG)}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          {product.discount_percentage > 0 && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white">
              {product.discount_percentage}% OFF
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                {product.brand?.name || 'NEXORA'} • {product.category?.name}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {Number(product.rating).toFixed(1)} ({product.review_count})
              </span>
            </div>

            <Link to={`/products/${product.slug}`}>
              <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900 group-hover:text-blue-600 transition">
                {product.name}
              </h3>
            </Link>
            <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">{product.short_description}</p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-xl font-bold text-slate-950">
                {formatINR(product.price)}
              </span>
              {product.original_price > product.price && (
                <span className="text-sm text-slate-400 line-through">
                  {formatINR(product.original_price)}
                </span>
              )}
              {outOfStock ? (
                <span className="text-xs font-semibold text-rose-600">Out of stock</span>
              ) : product.stock_quantity <= 8 ? (
                <span className="text-xs font-semibold text-amber-600">
                  Only {product.stock_quantity} left
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`rounded-xl border p-2.5 transition ${
                  isWishlisted
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(product.id)}
                title="Compare product"
                className={`rounded-xl border p-2.5 transition ${
                  isCompared
                    ? 'border-blue-200 bg-blue-50 text-blue-600'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <GitCompareArrows className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, 1, product.variants?.[0] || null)}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <ShoppingBag className="h-4 w-4" />
                {outOfStock ? 'Sold Out' : 'Add to Cart'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-xl hover:shadow-slate-200/60">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <Link to={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={imgSrc}
            alt={product.name}
            onError={() => setImgSrc(FALLBACK_SVG)}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.discount_percentage > 0 && (
            <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              -{product.discount_percentage}%
            </span>
          )}
          {product.is_new_arrival && (
            <span className="rounded-full bg-slate-950/85 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
              NEW
            </span>
          )}
        </div>

        {/* Floating quick actions */}
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur transition ${
              isWishlisted
                ? 'border-rose-200 bg-rose-50/95 text-rose-600'
                : 'border-white/70 bg-white/90 text-slate-700 hover:bg-white hover:text-rose-600'
            }`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label="Toggle compare"
            title="Compare (up to 4)"
            className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur transition ${
              isCompared
                ? 'border-blue-300 bg-blue-600 text-white'
                : 'border-white/70 bg-white/90 text-slate-700 hover:bg-white hover:text-blue-600'
            }`}
          >
            <GitCompareArrows className="h-4 w-4" />
          </button>
        </div>

        {outOfStock && (
          <div className="absolute inset-x-0 bottom-0 bg-slate-950/75 py-1.5 text-center text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
            Out of Stock
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {product.brand?.name || 'NEXORA'}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {Number(product.rating).toFixed(1)}
          </span>
        </div>

        <Link to={`/products/${product.slug}`} className="mt-1.5 flex-1">
          <h3 className="font-display text-sm font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-blue-600 transition">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 text-xs text-slate-500 line-clamp-1">{product.subcategory || product.category?.name}</p>

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-base font-extrabold text-slate-950">
              {formatINR(product.price)}
            </span>
            {product.original_price > product.price && (
              <span className="text-xs text-slate-400 line-through">
                {formatINR(product.original_price)}
              </span>
            )}
          </div>
          {!outOfStock && product.stock_quantity <= 8 && (
            <span className="text-[11px] font-semibold text-amber-600">
              {product.stock_quantity} left
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={() => addToCart(product, 1, product.variants?.[0] || null)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          {outOfStock ? 'Unavailable' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
