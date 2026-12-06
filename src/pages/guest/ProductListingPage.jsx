import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Filter,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import ProductCard from '../../components/common/ProductCard.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/formatters.js';

const PAGE_SIZE = 12;

export default function ProductListingPage() {
  const { products, categories, brands, loading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchText, setSearchText] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedBrands, setSelectedBrands] = useState(() => {
    const b = searchParams.get('brand');
    return b ? [b] : [];
  });
  const [maxPrice, setMaxPrice] = useState(150000);
  const [minRating, setMinRating] = useState(0);
  const [minDiscount, setMinDiscount] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [specialFilter, setSpecialFilter] = useState(searchParams.get('filter') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'popular');
  const [viewMode, setViewMode] = useState('grid');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL params when user navigates from navbar/category strip
  useEffect(() => {
    setSearchText(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || '');
    const b = searchParams.get('brand');
    setSelectedBrands(b ? [b] : []);
    setSpecialFilter(searchParams.get('filter') || '');
    setSortBy(searchParams.get('sort') || 'popular');
    setVisibleCount(PAGE_SIZE);
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory && p.category?.slug !== selectedCategory) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand?.slug)) return false;
      if (p.price > maxPrice) return false;
      if (Number(p.rating) < minRating) return false;
      if (Number(p.discount_percentage) < minDiscount) return false;
      if (inStockOnly && p.stock_quantity <= 0) return false;
      if (specialFilter === 'trending' && !p.is_trending) return false;
      if (specialFilter === 'featured' && !p.is_featured) return false;
      if (specialFilter === 'deals' && !p.is_exclusive_deal) return false;

      if (q) {
        const hay = `${p.name} ${p.brand?.name || ''} ${p.category?.name || ''} ${p.subcategory || ''} ${p.short_description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return new Date(b.created_at) - new Date(a.created_at);
      return (b.sold_count || 0) - (a.sold_count || 0);
    });
  }, [
    products,
    searchText,
    selectedCategory,
    selectedBrands,
    maxPrice,
    minRating,
    minDiscount,
    inStockOnly,
    specialFilter,
    sortBy,
  ]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);

  function resetFilters() {
    setSearchText('');
    setSelectedCategory('');
    setSelectedBrands([]);
    setMaxPrice(150000);
    setMinRating(0);
    setMinDiscount(0);
    setInStockOnly(false);
    setSpecialFilter('');
    setSortBy('popular');
    setSearchParams({});
  }

  function toggleBrand(slug) {
    setSelectedBrands((prev) =>
      prev.includes(slug) ? prev.filter((b) => b !== slug) : [...prev, slug]
    );
  }

  const activeFilterCount =
    (selectedCategory ? 1 : 0) +
    selectedBrands.length +
    (maxPrice < 150000 ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (minDiscount > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (specialFilter ? 1 : 0) +
    (searchText.trim() ? 1 : 0);

  const FilterPanel = (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-slate-950">
          <Filter className="h-4 w-4 text-blue-600" />
          Filters
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <RotateCcw className="h-3 w-3" />
            Reset ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Search within results */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Search Within Results
        </label>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Keyword, brand, model..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Category</p>
        <div className="mt-2 space-y-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('')}
            className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition ${
              selectedCategory === '' ? 'bg-blue-50 font-bold text-blue-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition ${
                selectedCategory === cat.slug
                  ? 'bg-blue-50 font-bold text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Max Price</p>
          <span className="text-xs font-bold text-blue-600">{formatINR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={1000}
          max={150000}
          step={1000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-2 w-full accent-blue-600"
        />
        <div className="mt-1 flex justify-between text-[11px] text-slate-400">
          <span>₹1,000</span>
          <span>₹1,50,000</span>
        </div>
      </div>

      {/* Rating Filter */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Customer Rating</p>
        <div className="mt-2 space-y-1.5">
          {[
            { label: 'All Ratings', value: 0 },
            { label: '4.7★ & above', value: 4.7 },
            { label: '4.5★ & above', value: 4.5 },
            { label: '4.0★ & above', value: 4.0 },
          ].map((opt) => (
            <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input
                type="radio"
                name="ratingFilter"
                checked={minRating === opt.value}
                onChange={() => setMinRating(opt.value)}
                className="accent-blue-600"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      {/* Discount Filter */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Discount</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[0, 15, 25, 30].map((disc) => (
            <button
              key={disc}
              type="button"
              onClick={() => setMinDiscount(disc)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                minDiscount === disc
                  ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {disc === 0 ? 'Any' : `${disc}%+`}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-800">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded accent-blue-600"
          />
          Exclude Out-of-Stock Items
        </label>
      </div>

      {/* Brand Filter */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Brands</p>
        <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto pr-1">
          {brands.map((brand) => (
            <label key={brand.id} className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand.slug)}
                onChange={() => toggleBrand(brand.slug)}
                className="rounded accent-blue-600"
              />
              <span>{brand.name}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header & Controls */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">
            {selectedCategory
              ? categories.find((c) => c.slug === selectedCategory)?.name || 'Marketplace'
              : 'All NEXORA Products'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing {displayedProducts.length} of {filteredProducts.length} products
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest Arrivals</option>
          </select>

          <div className="flex rounded-xl border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`rounded-lg p-1.5 ${
                viewMode === 'grid' ? 'bg-slate-950 text-white' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`rounded-lg p-1.5 ${
                viewMode === 'list' ? 'bg-slate-950 text-white' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {selectedCategory && (
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
            >
              Category: {categories.find((c) => c.slug === selectedCategory)?.name}
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedBrands.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => toggleBrand(b)}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"
            >
              Brand: {brands.find((br) => br.slug === b)?.name || b}
              <X className="h-3 w-3" />
            </button>
          ))}
          {maxPrice < 150000 && (
            <button
              type="button"
              onClick={() => setMaxPrice(150000)}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-800"
            >
              Under {formatINR(maxPrice)} <X className="h-3 w-3" />
            </button>
          )}
          {minRating > 0 && (
            <button
              type="button"
              onClick={() => setMinRating(0)}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800"
            >
              Rating {minRating}★+ <X className="h-3 w-3" />
            </button>
          )}
          {minDiscount > 0 && (
            <button
              type="button"
              onClick={() => setMinDiscount(0)}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
            >
              {minDiscount}%+ Off <X className="h-3 w-3" />
            </button>
          )}
          {inStockOnly && (
            <button
              type="button"
              onClick={() => setInStockOnly(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-800"
            >
              In Stock Only <X className="h-3 w-3" />
            </button>
          )}
          {searchText.trim() && (
            <button
              type="button"
              onClick={() => setSearchText('')}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-800"
            >
              Query: &ldquo;{searchText}&rdquo; <X className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">{FilterPanel}</aside>

        {/* Product Results */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200" />
              ))}
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <p className="font-display text-lg font-bold text-slate-900">No matching products found</p>
              <p className="mt-2 text-sm text-slate-500">
                Try broadening your price ceiling, clearing brand filters, or adjusting your search query.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-600"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3'
                    : 'space-y-4'
                }
              >
                {displayedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} layout={viewMode} />
                ))}
              </div>

              {visibleCount < filteredProducts.length && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-xs transition hover:border-blue-500 hover:bg-blue-50"
                  >
                    Load More Products ({filteredProducts.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />
          <div className="relative z-10 h-full w-80 max-w-full overflow-y-auto bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">Filter Catalog</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg bg-white p-1.5 text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
