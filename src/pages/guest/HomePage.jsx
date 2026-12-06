import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Mail,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
} from 'lucide-react';
import ProductCard from '../../components/common/ProductCard.jsx';
import { useStore } from '../../context/StoreContext.jsx';

function SectionHeader({ badge, title, subtitle, linkTo, linkLabel = 'View All' }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        {badge && (
          <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-700">
            {badge}
          </span>
        )}
        <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  const {
    categories,
    products,
    banners,
    lifestyles,
    recentlyViewedIds,
    loading,
    error,
    showToast,
  } = useStore();

  const heroBanners = banners.filter((b) => b.placement === 'hero');
  const midBanner = banners.find((b) => b.placement === 'mid_banner');
  const [heroIdx, setHeroIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    if (heroBanners.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroBanners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroBanners.length]);

  const activeHero = heroBanners[heroIdx] || heroBanners[0];

  const trendingProducts = products.filter((p) => p.is_trending).slice(0, 8);
  const bestSellers = products.filter((p) => p.is_best_seller).slice(0, 8);
  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 4);
  const exclusiveDeals = products.filter((p) => p.is_exclusive_deal).slice(0, 4);
  const recommended = products.filter((p) => p.is_featured).slice(0, 4);
  const recentlyViewed = recentlyViewedIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 4);
  const discoveryPreview = [
    products[8],
    products[18],
    products[24],
    products[52],
  ].filter(Boolean);

  function handleNewsletter(e) {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setSubscribed(true);
    setNewsletterEmail('');
    showToast('Subscribed to NEXORA weekly drops & curated deals!');
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="h-80 animate-pulse rounded-3xl bg-slate-200" />
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8">
          <h2 className="font-display text-xl font-bold text-rose-900">Unable to load marketplace</h2>
          <p className="mt-2 text-sm text-rose-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-16 pb-8">
      {/* 1. Dynamic Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {activeHero ? (
          <div className="relative overflow-hidden rounded-3xl bg-slate-950 text-white shadow-xl">
            <img
              src={activeHero.image_url}
              alt={activeHero.title}
              className="absolute inset-0 h-full w-full object-cover opacity-40 transition duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/30" />

            <div className="relative z-10 grid items-center gap-8 px-6 py-14 sm:px-12 sm:py-20 lg:grid-cols-12">
              <div className="lg:col-span-7">
                {activeHero.badge_text && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    {activeHero.badge_text}
                  </span>
                )}
                <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                  {activeHero.title}
                </h1>
                <p className="mt-4 max-w-xl text-base text-slate-300 sm:text-lg">
                  {activeHero.subtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    to={activeHero.cta_link || '/products'}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500"
                  >
                    {activeHero.cta_label || 'Explore Now'}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/bundle-builder"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3.5 text-sm font-semibold text-white transition hover:border-slate-500 hover:bg-slate-800"
                  >
                    <Layers className="h-4 w-4 text-blue-400" />
                    Build Your Bundle
                  </Link>
                </div>
              </div>

              {/* Hero Trust Pillars */}
              <div className="grid grid-cols-2 gap-3 lg:col-span-5">
                {[
                  { icon: ShieldCheck, title: 'Product Passports', desc: 'Origin, materials & warranty on every item' },
                  { icon: Layers, title: 'Smart Bundles', desc: 'Mix across categories & save up to 15%' },
                  { icon: Truck, title: 'Pan-India Dispatch', desc: 'Free delivery above ₹1,499' },
                  { icon: Tag, title: 'Transparent Pricing', desc: 'Sample price history & instant coupons' },
                ].map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md"
                    >
                      <Icon className="h-5 w-5 text-blue-400" />
                      <h3 className="mt-2 font-display text-sm font-bold text-white">{pillar.title}</h3>
                      <p className="mt-1 text-xs text-slate-300 leading-relaxed">{pillar.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {heroBanners.length > 1 && (
              <div className="absolute bottom-4 right-6 z-10 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHeroIdx((heroIdx - 1 + heroBanners.length) % heroBanners.length)}
                  className="rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex gap-1.5">
                  {heroBanners.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setHeroIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === heroIdx ? 'w-6 bg-blue-500' : 'w-2 bg-white/40'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setHeroIdx((heroIdx + 1) % heroBanners.length)}
                  className="rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25"
                  aria-label="Next slide"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        ) : null}
      </section>

      {/* 2. Shop by Category (8 Categories) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge="8 Curated Departments"
          title="Shop by Category"
          subtitle="Everything from flagship electronics to everyday travel carry."
          linkTo="/products"
          linkLabel="Browse All 72+ Products"
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-3 text-center transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg"
            >
              <div className="aspect-square w-full overflow-hidden rounded-xl bg-slate-100">
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <span className="mt-3 font-display text-xs font-bold text-slate-900 group-hover:text-blue-600 line-clamp-2">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Shop by Lifestyle */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge="Cross-Category Curation"
          title="Shop by Lifestyle"
          subtitle="Thoughtfully assembled setups combining products across departments."
          linkTo="/lifestyle"
          linkLabel="Explore All 7 Lifestyles"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {lifestyles.slice(0, 4).map((life) => (
            <Link
              key={life.id}
              to={`/lifestyle?collection=${life.id}`}
              className="group relative h-64 overflow-hidden rounded-2xl bg-slate-900 shadow-sm"
            >
              <img
                src={life.image_url}
                alt={life.name}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105 opacity-80"
              />
              <div className={`absolute inset-0 bg-gradient-to-t ${life.accent}`} />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                  {life.badge}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold">{life.name}</h3>
                <p className="mt-1 text-xs text-slate-200 line-clamp-2">{life.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Trending Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge="In Demand"
          title="Trending Now"
          subtitle="Most explored and compared products across India this week."
          linkTo="/products?filter=trending"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {trendingProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 5. Exclusive Deals + Build Your Bundle Split Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl bg-slate-950 p-8 text-white lg:col-span-5 flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-300">
                <Layers className="h-3.5 w-3.5" />
                NEXORA INNOVATION
              </span>
              <h2 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">
                Build Your Own Multi-Category Bundle
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Pair a laptop with an ergonomic chair, desk lamp, and insulated tumbler. Unlock automatic
                tiered discounts up to <strong className="text-white">15% OFF</strong> on custom combinations.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/bundle-builder"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
              >
                Launch Bundle Builder
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <SectionHeader
              badge="Limited Window"
              title="Exclusive Deals"
              linkTo="/deals"
              linkLabel="All Deals & Coupons"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {exclusiveDeals.slice(0, 2).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge="Customer Favorites"
          title="Best Sellers"
          subtitle="Highest-rated essentials trusted across thousands of Indian households."
          linkTo="/products?sort=popular"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 7. Mid Banner (Admin Managed) */}
      {midBanner && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-8 text-white sm:p-12">
            <img
              src={midBanner.image_url}
              alt={midBanner.title}
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="relative z-10 max-w-2xl">
              {midBanner.badge_text && (
                <span className="rounded-full bg-blue-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                  {midBanner.badge_text}
                </span>
              )}
              <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-4xl">
                {midBanner.title}
              </h2>
              <p className="mt-2 text-sm text-slate-200 sm:text-base">{midBanner.subtitle}</p>
              <Link
                to={midBanner.cta_link || '/products'}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-blue-50"
              >
                {midBanner.cta_label || 'Explore'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 8. New Arrivals & Recommended */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge="Just Landed"
          title="New Arrivals"
          subtitle="Fresh releases across tech, lifestyle, and design."
          linkTo="/products?sort=newest"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge="Handpicked"
          title="Recommended for You"
          subtitle="Flagship picks with standout ratings and verified Product Passports."
          linkTo="/products?filter=featured"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recommended.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 9. Recently Viewed (shown when user has browsed products) */}
      {recentlyViewed.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader
            badge="Your History"
            title="Recently Viewed"
            subtitle="Pick up right where you left off."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewed.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 10. Discover Something New */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10">
          <SectionHeader
            badge="Visual Inspiration"
            title="Discover Something New"
            subtitle="Unexpected gems, cross-category pairings, and interest-driven finds."
            linkTo="/discover"
            linkLabel="Open Discover Feed"
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {discoveryPreview.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="mt-6 flex justify-center">
            <Link
              to="/discover"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:border-blue-300 hover:bg-blue-50"
            >
              <Compass className="h-4 w-4 text-blue-600" />
              Explore Full Discover Feed
            </Link>
          </div>
        </div>
      </section>

      {/* 11. Newsletter (No Customer Account Required) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl bg-slate-950 px-6 py-12 text-center text-white sm:px-12">
          <div className="mx-auto max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-300">
              <Mail className="h-3.5 w-3.5" />
              Guest Updates • Zero Account Needed
            </span>
            <h2 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">
              Get Curated Drops &amp; Coupon Alerts
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Weekly highlights of new arrivals, bundle discounts, and lifestyle guides — no login required.
            </p>

            {subscribed ? (
              <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-300">
                Thank you! You&apos;re subscribed to NEXORA curated dispatches.
              </div>
            ) : (
              <form
                onSubmit={handleNewsletter}
                className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-center"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:max-w-xs"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
