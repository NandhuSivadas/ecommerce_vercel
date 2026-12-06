import { useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  GitCompareArrows,
  Heart,
  Layers,
  Menu,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/formatters.js';
import NexoraLogo from '../common/NexoraLogo.jsx';

export default function GuestNavbar() {
  const {
    categories,
    products,
    brands,
    settings,
    cartCount,
    wishlist,
    compareIds,
    dataMode,
  } = useStore();
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef(null);
  const navigate = useNavigate();

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return { products: [], categories: [], brands: [] };
    return {
      products: products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.brand?.name || '').toLowerCase().includes(q) ||
            (p.subcategory || '').toLowerCase().includes(q)
        )
        .slice(0, 5),
      categories: categories.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 3),
      brands: brands.filter((b) => b.name.toLowerCase().includes(q)).slice(0, 3),
    };
  }, [query, products, categories, brands]);

  const hasSuggestions =
    suggestions.products.length > 0 ||
    suggestions.categories.length > 0 ||
    suggestions.brands.length > 0;

  function handleSearchSubmit(e) {
    e.preventDefault();
    setShowSuggestions(false);
    navigate(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Announcement Bar */}
      <div className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-blue-500" />
            <p className="truncate font-medium text-slate-200">
              {settings.announcement_text}
            </p>
          </div>
          <div className="hidden shrink-0 items-center gap-4 md:flex">
            {dataMode === 'demo' && (
              <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                Demo Preview (Local Data)
              </span>
            )}
            <Link to="/deals" className="text-blue-400 hover:text-blue-300 font-semibold">
              View Offers
            </Link>
            <Link to="/admin/login" className="inline-flex items-center gap-1 text-slate-300 hover:text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
              Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link to="/" aria-label="NEXORA Home">
            <NexoraLogo />
          </Link>
        </div>

        {/* Search Bar with Live Suggestions */}
        <div ref={searchRef} className="relative hidden flex-1 max-w-xl md:block">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
              placeholder="Search smartphones, OLED laptops, ergonomic chairs, brands..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/90 py-2.5 pl-10 pr-20 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-16 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-600 transition"
            >
              Search
            </button>
          </form>

          {showSuggestions && query.trim().length >= 2 && (
            <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl z-50">
              {!hasSuggestions ? (
                <div className="p-4 text-sm text-slate-500">
                  No direct matches for &ldquo;{query}&rdquo;. Press Enter to browse catalog.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {suggestions.categories.length > 0 && (
                    <div className="p-2.5">
                      <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Categories
                      </p>
                      <div className="flex flex-wrap gap-1.5 px-2">
                        {suggestions.categories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onMouseDown={() => navigate(`/products?category=${cat.slug}`)}
                            className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {suggestions.brands.length > 0 && (
                    <div className="p-2.5">
                      <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Brands
                      </p>
                      <div className="flex flex-wrap gap-1.5 px-2">
                        {suggestions.brands.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onMouseDown={() => navigate(`/products?brand=${b.slug}`)}
                            className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                          >
                            {b.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {suggestions.products.length > 0 && (
                    <div className="p-2">
                      <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Products
                      </p>
                      {suggestions.products.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onMouseDown={() => navigate(`/products/${prod.slug}`)}
                          className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-slate-50"
                        >
                          <img
                            src={prod.thumbnail_url}
                            alt={prod.name}
                            className="h-10 w-10 rounded-lg object-cover bg-slate-100"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900">{prod.name}</p>
                            <p className="text-xs text-slate-500">{prod.brand?.name}</p>
                          </div>
                          <span className="text-sm font-bold text-slate-900">{formatINR(prod.price)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Desktop Quick Nav & Action Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <nav className="hidden items-center gap-1 lg:flex mr-2">
            {[
              { to: '/products', label: 'Shop All' },
              { to: '/lifestyle', label: 'Lifestyle' },
              { to: '/bundle-builder', label: 'Bundle Builder' },
              { to: '/discover', label: 'Discover' },
              { to: '/deals', label: 'Deals' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/compare"
            title="Compare Products"
            className="relative flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-2 text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/60"
          >
            <GitCompareArrows className="h-4 w-4" />
            {compareIds.length > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-[11px] font-bold text-white">
                {compareIds.length}
              </span>
            )}
          </Link>

          <Link
            to="/wishlist"
            title="Wishlist"
            className="relative flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-2 text-slate-700 transition hover:border-rose-300 hover:bg-rose-50/60"
          >
            <Heart className="h-4 w-4" />
            {wishlist.length > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="relative inline-flex items-center gap-2 rounded-xl bg-slate-950 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-600"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1.5 text-[11px] font-bold text-white">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Category Strip */}
      <div className="border-t border-slate-100 bg-slate-50/80">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 text-xs font-medium text-slate-600 sm:px-6 no-scrollbar">
          <Link
            to="/products"
            className="shrink-0 rounded-lg px-2.5 py-1 font-semibold text-slate-900 hover:bg-white hover:shadow-xs"
          >
            All Categories
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="shrink-0 rounded-lg px-2.5 py-1 text-slate-600 transition hover:bg-white hover:text-blue-600 hover:shadow-xs"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Mobile Drawer + Mobile Search */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white p-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="relative mb-4 md:hidden">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search NEXORA products..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-20 text-sm"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Go
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2">
            {[
              { to: '/products', label: 'All Products', icon: PackageCheck },
              { to: '/lifestyle', label: 'Shop by Lifestyle', icon: Sparkles },
              { to: '/bundle-builder', label: 'Bundle Builder', icon: Layers },
              { to: '/discover', label: 'Discover Feed', icon: Compass },
              { to: '/deals', label: 'Deals & Coupons', icon: Tag },
              { to: '/compare', label: 'Compare Items', icon: GitCompareArrows },
              { to: '/wishlist', label: 'Saved Wishlist', icon: Heart },
              { to: '/admin/login', label: 'Admin Portal', icon: ShieldCheck },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Icon className="h-4 w-4 text-blue-600" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
