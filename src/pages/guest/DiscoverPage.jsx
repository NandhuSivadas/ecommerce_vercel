import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, RefreshCw, ShoppingBag, Sparkles } from 'lucide-react';
import ProductCard from '../../components/common/ProductCard.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/formatters.js';

const INTERESTS = [
  { id: 'all', label: 'All Interests' },
  { id: 'work-from-home', label: 'Desk & Productivity' },
  { id: 'ultimate-gaming', label: 'Gaming & Esports' },
  { id: 'minimalist-living', label: 'Minimalist Living' },
  { id: 'fitness-lifestyle', label: 'Fitness & Recovery' },
  { id: 'travel-essentials', label: 'Travel & EDC' },
  { id: 'smart-home', label: 'Smart Home' },
];

export default function DiscoverPage() {
  const { products, recentlyViewedIds, addToCart, showToast } = useStore();
  const [selectedInterest, setSelectedInterest] = useState('all');
  const [seedOffset, setSeedOffset] = useState(0);

  const interestProducts = useMemo(() => {
    const pool =
      selectedInterest === 'all'
        ? products
        : products.filter((p) => (p.lifestyle_tags || []).includes(selectedInterest));
    return pool.slice(0, 8);
  }, [products, selectedInterest]);

  const trending = useMemo(
    () => products.filter((p) => p.is_trending).slice(0, 4),
    [products]
  );

  const unexpectedDiscoveries = useMemo(() => {
    if (!products.length) return [];
    const picks = [];
    for (let i = 0; i < 4; i++) {
      const idx = (seedOffset + i * 17 + 5) % products.length;
      picks.push(products[idx]);
    }
    return picks;
  }, [products, seedOffset]);

  const recentlyViewed = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 4),
    [recentlyViewedIds, products]
  );

  const popularCombos = useMemo(() => {
    if (products.length < 65) return [];
    return [
      {
        title: 'Deep-Focus Desk Duo',
        subtitle: 'Wireless Mechanical Acoustics + Asymmetric Desk Lighting',
        items: [products[52], products[28]].filter(Boolean),
      },
      {
        title: 'Weekend Cabin Escape',
        subtitle: 'Polycarbonate Trolley + Insulated Ceramic Tumbler',
        items: [products[64], products[70]].filter(Boolean),
      },
    ];
  }, [products]);

  function addComboToCart(combo) {
    combo.items.forEach((p) => addToCart(p, 1, p.variants?.[0] || null));
    showToast(`Added "${combo.title}" combo to cart!`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-12">
      {/* Header + Interest Pills */}
      <div className="rounded-3xl bg-slate-950 p-8 text-white sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-bold text-blue-300">
          <Compass className="h-3.5 w-3.5" />
          Visual Discovery Engine
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
          NEXORA Discover Feed
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Explore trending drops, cross-category combinations, and unexpected gems tailored to your selected interests.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {INTERESTS.map((interest) => (
            <button
              key={interest.id}
              type="button"
              onClick={() => setSelectedInterest(interest.id)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                selectedInterest === interest.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {interest.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interest-Based Feed */}
      <section>
        <h2 className="mb-5 font-display text-2xl font-extrabold text-slate-950">
          Curated for {INTERESTS.find((i) => i.id === selectedInterest)?.label}
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {interestProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Unexpected Discoveries */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <Sparkles className="h-3.5 w-3.5" />
              Serendipity Pick
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-950">
              Unexpected Discoveries
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSeedOffset((s) => s + 11)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Shuffle Discoveries
          </button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {unexpectedDiscoveries.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Popular Combinations */}
      {popularCombos.length > 0 && (
        <section>
          <h2 className="mb-5 font-display text-2xl font-extrabold text-slate-950">
            Popular Combinations
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {popularCombos.map((combo) => {
              const total = combo.items.reduce((s, item) => s + Number(item.price), 0);
              return (
                <div
                  key={combo.title}
                  className="rounded-3xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-slate-950">{combo.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">{combo.subtitle}</p>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {combo.items.map((item) => (
                        <Link
                          key={item.id}
                          to={`/products/${item.slug}`}
                          className="rounded-2xl border border-slate-100 bg-slate-50 p-3 hover:border-blue-300"
                        >
                          <img
                            src={item.thumbnail_url}
                            alt={item.name}
                            className="h-28 w-full rounded-xl object-cover"
                          />
                          <p className="mt-2 truncate text-xs font-bold text-slate-900">{item.name}</p>
                          <p className="text-xs font-semibold text-blue-600">{formatINR(item.price)}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-500">Pair Total</p>
                      <p className="font-display text-lg font-extrabold text-slate-950">{formatINR(total)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addComboToCart(combo)}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-600"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add Pair to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Trending + Recently Viewed */}
      <section>
        <h2 className="mb-5 font-display text-2xl font-extrabold text-slate-950">Trending Across India</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {trending.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {recentlyViewed.length > 0 && (
        <section>
          <h2 className="mb-5 font-display text-2xl font-extrabold text-slate-950">Recently Viewed</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewed.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
