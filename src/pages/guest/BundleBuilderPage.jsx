import { useMemo, useState } from 'react';
import { Check, Layers, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/formatters.js';

export default function BundleBuilderPage() {
  const {
    categories,
    products,
    bundleIds,
    toggleBundleItem,
    clearBundle,
    addToCart,
    showToast,
  } = useStore();
  const [activeCatSlug, setActiveCatSlug] = useState('all');

  const selectedProducts = useMemo(
    () => bundleIds.map((id) => products.find((p) => p.id === id)).filter(Boolean),
    [bundleIds, products]
  );

  const visibleProducts = useMemo(() => {
    return products.filter(
      (p) => p.stock_quantity > 0 && (activeCatSlug === 'all' || p.category?.slug === activeCatSlug)
    );
  }, [products, activeCatSlug]);

  const combinedPrice = selectedProducts.reduce((sum, p) => sum + Number(p.price), 0);
  const uniqueCategoriesCount = new Set(selectedProducts.map((p) => p.category_id)).size;

  // Sample tiered bundle discount calculation
  const bundleDiscountPct =
    selectedProducts.length >= 5 ? 15 : selectedProducts.length >= 3 ? 12 : selectedProducts.length >= 2 ? 8 : 0;
  const bundleSavings = Math.round((combinedPrice * bundleDiscountPct) / 100);
  const finalBundlePrice = Math.max(0, combinedPrice - bundleSavings);

  function handleAddBundleToCart() {
    if (selectedProducts.length < 2) {
      showToast('Select at least 2 products to create a bundle.', 'error');
      return;
    }
    selectedProducts.forEach((p) => addToCart(p, 1, p.variants?.[0] || null));
    showToast(
      `Added ${selectedProducts.length} bundle items to cart! Apply coupon NEXORA10 at checkout for additional savings.`
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            <Layers className="h-3.5 w-3.5" />
            Build Your Own Bundle
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">
            Multi-Category Bundle Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Mix 2–6 products across categories: 2 items = 8% sample bundle discount, 3–4 items = 12%, 5–6 items = 15%.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Product Picker */}
        <div className="lg:col-span-8 space-y-5">
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveCatSlug('all')}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeCatSlug === 'all'
                  ? 'bg-slate-950 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              All Departments
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCatSlug(cat.slug)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  activeCatSlug === cat.slug
                    ? 'bg-slate-950 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibleProducts.slice(0, 24).map((prod) => {
              const selected = bundleIds.includes(prod.id);
              return (
                <div
                  key={prod.id}
                  className={`flex flex-col rounded-2xl border p-3.5 transition ${
                    selected
                      ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
                    <img
                      src={prod.thumbnail_url}
                      alt={prod.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {prod.category?.name}
                  </p>
                  <h3 className="mt-0.5 font-display text-sm font-bold text-slate-900 line-clamp-2">
                    {prod.name}
                  </h3>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <span className="font-display text-base font-extrabold text-slate-950">
                      {formatINR(prod.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleBundleItem(prod.id)}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        selected
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-950 text-white hover:bg-blue-600'
                      }`}
                    >
                      {selected ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Added
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" /> Add
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bundle Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5 sticky top-24">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-slate-950">
                Your Bundle ({selectedProducts.length}/6)
              </h2>
              {selectedProducts.length > 0 && (
                <button
                  type="button"
                  onClick={clearBundle}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                >
                  Reset
                </button>
              )}
            </div>

            {selectedProducts.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-4 text-xs text-slate-500">
                Pick at least 2 products from the catalog to preview your live bundle discount.
              </p>
            ) : (
              <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {selectedProducts.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-2.5"
                  >
                    <img
                      src={item.thumbnail_url}
                      alt={item.name}
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900">{item.name}</p>
                      <p className="text-[11px] text-slate-500">{formatINR(item.price)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBundleItem(item.id)}
                      className="p-1 text-slate-400 hover:text-rose-600"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Categories Combined</span>
                <span className="font-semibold text-slate-900">{uniqueCategoriesCount}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Combined Individual Price</span>
                <span className="font-semibold text-slate-900">{formatINR(combinedPrice)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Sample Bundle Discount ({bundleDiscountPct}%)</span>
                <span>-{formatINR(bundleSavings)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-slate-950">
                <span>Bundle Estimate</span>
                <span className="font-display text-xl text-blue-600">{formatINR(finalBundlePrice)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={selectedProducts.length < 2}
              onClick={handleAddBundleToCart}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 py-3.5 text-sm font-bold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <ShoppingBag className="h-4 w-4" />
              Add Bundle Items to Cart
            </button>
            <p className="text-[11px] text-slate-400 text-center">
              Sample bundle preview pricing; checkout applies verified backend catalog prices &amp; active coupons.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
