import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShoppingBag, Sparkles } from 'lucide-react';
import ProductCard from '../../components/common/ProductCard.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/formatters.js';

export default function LifestylePage() {
  const { lifestyles, products, addToCart, showToast } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSlug = searchParams.get('collection') || lifestyles[0]?.id || 'work-from-home';
  const [activeId, setActiveId] = useState(initialSlug);

  useEffect(() => {
    const param = searchParams.get('collection');
    if (param) setActiveId(param);
  }, [searchParams]);

  const activeCollection = lifestyles.find((l) => l.id === activeId) || lifestyles[0];
  const matchingProducts = products.filter((p) => (p.lifestyle_tags || []).includes(activeCollection?.id));
  const starterKit = matchingProducts.filter((p) => p.stock_quantity > 0).slice(0, 4);
  const starterKitTotal = starterKit.reduce((sum, p) => sum + Number(p.price), 0);

  function selectCollection(id) {
    setActiveId(id);
    setSearchParams({ collection: id });
  }

  function handleAddStarterKit() {
    if (!starterKit.length) return;
    starterKit.forEach((p) => addToCart(p, 1, p.variants?.[0] || null));
    showToast(`Added ${starterKit.length}-item "${activeCollection.name}" starter kit to cart!`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-10">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          <Sparkles className="h-3.5 w-3.5" />
          Curated Multi-Category Collections
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">
          Shop by Lifestyle
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Explore 7 cross-category setups designed around how you work, play, train, and travel.
        </p>
      </div>

      {/* Lifestyle Selector Cards */}
      <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
        {lifestyles.map((col) => {
          const active = col.id === activeCollection?.id;
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => selectCollection(col.id)}
              className={`shrink-0 rounded-2xl border px-4 py-3 text-left transition ${
                active
                  ? 'border-blue-600 bg-slate-950 text-white shadow-md'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300'
              }`}
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                {col.badge}
              </p>
              <p className="mt-0.5 font-display text-sm font-bold">{col.name}</p>
            </button>
          );
        })}
      </div>

      {/* Active Collection Hero */}
      {activeCollection && (
        <div className="relative overflow-hidden rounded-3xl bg-slate-950 text-white">
          <img
            src={activeCollection.image_url}
            alt={activeCollection.name}
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="relative z-10 flex flex-col justify-between gap-6 p-8 sm:flex-row sm:items-end sm:p-10">
            <div className="max-w-xl">
              <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                {activeCollection.badge}
              </span>
              <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-4xl">
                {activeCollection.name}
              </h2>
              <p className="mt-2 text-sm text-slate-200">{activeCollection.description}</p>
            </div>

            {starterKit.length > 0 && (
              <div className="rounded-2xl border border-white/15 bg-slate-900/85 p-4 backdrop-blur-md">
                <p className="text-xs text-slate-300">
                  {starterKit.length}-Piece Curated Starter Kit
                </p>
                <p className="font-display text-xl font-extrabold text-white">
                  {formatINR(starterKitTotal)}
                </p>
                <button
                  type="button"
                  onClick={handleAddStarterKit}
                  className="mt-2.5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Add Starter Kit to Cart
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Matching Products */}
      <div>
        <h3 className="mb-5 font-display text-xl font-extrabold text-slate-950">
          Products in {activeCollection?.name} ({matchingProducts.length})
        </h3>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {matchingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
