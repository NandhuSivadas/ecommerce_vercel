import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/formatters.js';

export default function WishlistPage() {
  const { products, wishlist, toggleWishlist, addToCart } = useStore();
  const savedProducts = wishlist.map((id) => products.find((p) => p.id === id)).filter(Boolean);

  if (savedProducts.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
          <Heart className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-950">Your Wishlist is Empty</h1>
        <p className="mt-2 text-sm text-slate-600">
          Tap the heart icon on any product to save it here for quick comparison or later checkout.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-xl bg-slate-950 px-6 py-3 text-sm font-bold text-white hover:bg-blue-600"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">
          Saved Wishlist ({savedProducts.length})
        </h1>
        <p className="mt-1 text-sm text-slate-500">Saved locally in your browser without requiring sign-in.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {savedProducts.map((product) => (
          <div
            key={product.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <Link to={`/products/${product.slug}`} className="aspect-[4/3] bg-slate-100 overflow-hidden">
              <img
                src={product.thumbnail_url}
                alt={product.name}
                className="h-full w-full object-cover transition hover:scale-105"
              />
            </Link>
            <div className="flex flex-1 flex-col p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {product.brand?.name}
              </span>
              <Link
                to={`/products/${product.slug}`}
                className="mt-1 font-display text-sm font-bold text-slate-900 hover:text-blue-600 line-clamp-2"
              >
                {product.name}
              </Link>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-base font-extrabold text-slate-950">
                  {formatINR(product.price)}
                </span>
                {product.original_price > product.price && (
                  <span className="text-xs text-slate-400 line-through">
                    {formatINR(product.original_price)}
                  </span>
                )}
              </div>

              <div className="mt-auto flex gap-2 pt-4">
                <button
                  type="button"
                  disabled={product.stock_quantity <= 0}
                  onClick={() => addToCart(product, 1, product.variants?.[0] || null)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-950 py-2 text-xs font-bold text-white hover:bg-blue-600 disabled:bg-slate-300"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Move to Cart
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
