import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  Factory,
  GitCompareArrows,
  Globe,
  Heart,
  Info,
  Leaf,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  TrendingDown,
  Truck,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ProductCard from '../../components/common/ProductCard.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { fetchProductReviews, submitGuestReview } from '../../services/storeService.js';
import { formatDate, formatINR } from '../../utils/formatters.js';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    products,
    loading,
    addToCart,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    recordProductView,
    showToast,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const [selectedImage, setSelectedImage] = useState('');
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  // Guest review form state
  const [revForm, setRevForm] = useState({
    reviewerName: '',
    reviewerCity: 'Bengaluru',
    rating: 5,
    title: '',
    comment: '',
  });
  const [revSubmitting, setRevSubmitting] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedImage(product.images?.[0]?.image_url || product.thumbnail_url);
    setSelectedVariant(product.variants?.[0] || null);
    setQuantity(1);
    recordProductView(product.id);

    setReviewsLoading(true);
    fetchProductReviews(product.id)
      .then((list) => setReviews(list))
      .catch(() => setReviews([]))
      .finally(() => setReviewsLoading(false));
  }, [product, recordProductView]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.category_id === product.category_id)
      .slice(0, 4);
  }, [products, product]);

  const frequentlyBoughtTogether = useMemo(() => {
    if (!product) return [];
    const cross = products.filter(
      (p) =>
        p.id !== product.id &&
        p.stock_quantity > 0 &&
        p.category_id !== product.category_id &&
        p.price <= 5000
    );
    return cross.slice(0, 2);
  }, [products, product]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Product not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This item may have been removed or is currently unavailable.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
        >
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const gallery =
    product.images?.length > 0
      ? product.images
      : [{ id: 'main', image_url: product.thumbnail_url, alt_text: product.name }];

  const liveUnitPrice = Math.max(0, Number(product.price) + Number(selectedVariant?.price_delta || 0));
  const liveOriginalPrice = Math.max(
    liveUnitPrice,
    Number(product.original_price) + Number(selectedVariant?.price_delta || 0)
  );
  const outOfStock = product.stock_quantity <= 0;
  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  const fbtTotal =
    liveUnitPrice + frequentlyBoughtTogether.reduce((sum, p) => sum + Number(p.price), 0);

  function handleBuyNow() {
    if (outOfStock) return;
    addToCart(product, quantity, selectedVariant);
    navigate('/checkout');
  }

  function handleAddFBT() {
    addToCart(product, 1, selectedVariant);
    frequentlyBoughtTogether.forEach((p) => addToCart(p, 1, p.variants?.[0] || null));
    showToast('Added Frequently Bought Together combo to cart!');
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!revForm.reviewerName.trim() || !revForm.title.trim() || !revForm.comment.trim()) {
      showToast('Please complete all review fields.', 'error');
      return;
    }
    setRevSubmitting(true);
    try {
      const res = await submitGuestReview({
        productId: product.id,
        ...revForm,
      });
      showToast(res.message);
      setRevForm({
        reviewerName: '',
        reviewerCity: 'Bengaluru',
        rating: 5,
        title: '',
        comment: '',
      });
    } catch (err) {
      showToast(err.message || 'Could not submit review', 'error');
    } finally {
      setRevSubmitting(false);
    }
  }

  const passport = product.passport;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-14">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link to="/" className="hover:text-slate-900">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/products" className="hover:text-slate-900">Products</Link>
        {product.category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to={`/products?category=${product.category.slug}`} className="hover:text-slate-900">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-slate-900 font-semibold">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200 bg-white">
            <img
              src={selectedImage || product.thumbnail_url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {gallery.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImage(img.image_url)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === img.image_url
                      ? 'border-blue-600 ring-2 ring-blue-500/20'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.image_url}
                    alt={img.alt_text || product.name}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Purchase Column */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              to={`/products?brand=${product.brand?.slug || ''}`}
              className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700"
            >
              {product.brand?.name || 'NEXORA'}
            </Link>
            <span className="font-mono text-xs text-slate-400">SKU: {product.sku}</span>
          </div>

          <h1 className="mt-3 font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {Number(product.rating).toFixed(1)} • {product.review_count} ratings
            </span>
            {outOfStock ? (
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
                Out of Stock
              </span>
            ) : (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                In Stock ({product.stock_quantity} available)
              </span>
            )}
          </div>

          {/* Pricing */}
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold text-slate-950">
                {formatINR(liveUnitPrice)}
              </span>
              {liveOriginalPrice > liveUnitPrice && (
                <>
                  <span className="text-lg text-slate-400 line-through">
                    {formatINR(liveOriginalPrice)}
                  </span>
                  <span className="rounded-lg bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                    Save {product.discount_percentage}%
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">Inclusive of all GST taxes • Eligible for bundle &amp; coupon offers</p>

            {/* Variant Selector */}
            {product.variants?.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Select {product.variants[0].variant_type}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const active = selectedVariant?.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                          active
                            ? 'border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {variant.variant_value}
                        {Number(variant.price_delta) !== 0 &&
                          ` (${variant.price_delta > 0 ? '+' : ''}${formatINR(variant.price_delta)})`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & CTA Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-slate-600 hover:text-slate-950"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-slate-900">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock_quantity), q + 1))}
                  className="p-3 text-slate-600 hover:text-slate-950"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, quantity, selectedVariant)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <ShoppingBag className="h-4 w-4" />
                {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </button>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition ${
                  isWishlisted
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
                {isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(product.id)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition ${
                  isCompared
                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <GitCompareArrows className="h-4 w-4" />
                {isCompared ? 'Added to Compare' : 'Compare Product'}
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
              Overview
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{product.description}</p>
          </div>

          {/* Delivery, Return & Warranty Strip */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <Truck className="h-4 w-4 text-blue-600" />
              <p className="mt-1.5 text-xs font-bold text-slate-900">Delivery</p>
              <p className="mt-0.5 text-[11px] text-slate-600">{product.delivery_info}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <RotateCcw className="h-4 w-4 text-blue-600" />
              <p className="mt-1.5 text-xs font-bold text-slate-900">Returns</p>
              <p className="mt-0.5 text-[11px] text-slate-600">{product.return_policy}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <p className="mt-1.5 text-xs font-bold text-slate-900">Warranty</p>
              <p className="mt-0.5 text-[11px] text-slate-600">{product.warranty_info}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications + Sample Historical Price Chart */}
      <div className="grid gap-8 lg:grid-cols-12">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <h2 className="font-display text-lg font-extrabold text-slate-950">
            Technical Specifications
          </h2>
          <div className="mt-4 divide-y divide-slate-100">
            {(product.specifications || []).map((spec) => (
              <div key={spec.id} className="grid grid-cols-3 gap-3 py-3 text-sm">
                <span className="font-semibold text-slate-500">{spec.spec_key}</span>
                <span className="col-span-2 font-medium text-slate-900">{spec.spec_value}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-slate-950">
                <TrendingDown className="h-5 w-5 text-blue-600" />
                Product Price History (6 Months)
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Track price trends before buying.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
              <Info className="h-3.5 w-3.5" />
              Sample Historical Demo Data
            </span>
          </div>

          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={product.price_history || []}>
                <defs>
                  <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="recorded_month" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  width={52}
                />
                <Tooltip
                  formatter={(value) => [formatINR(value), 'Sample Price']}
                  contentStyle={{ borderRadius: '12px', borderColor: '#E2E8F0', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="recorded_price"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#priceFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            Note: Chart values reflect <strong>sample demonstration historical data</strong> for UI preview,
            not verified live market price history.
          </p>
        </section>
      </div>

      {/* Product Passport */}
      {passport && (
        <section className="rounded-3xl border border-blue-200/80 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-bold text-blue-300">
                <Sparkles className="h-3.5 w-3.5" />
                NEXORA TRANSPARENCY
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold">Product Passport</h2>
            </div>
            <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300">
              Demonstration Passport Record
            </span>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Globe, label: 'Country of Origin', value: passport.country_of_origin },
              { icon: Factory, label: 'Manufacturer / Brand', value: passport.manufacturer },
              { icon: ShieldCheck, label: 'Materials Composition', value: passport.materials },
              { icon: Check, label: 'Warranty Coverage', value: passport.warranty_terms },
              { icon: Info, label: 'Care Instructions', value: passport.care_instructions },
              { icon: Leaf, label: 'Sustainability Profile', value: passport.sustainability_info },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">{item.value}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Frequently Bought Together */}
      {frequentlyBoughtTogether.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-extrabold text-slate-950">
            Frequently Bought Together
          </h2>
          <div className="mt-4 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-3">
              {[product, ...frequentlyBoughtTogether].map((item, idx) => (
                <div key={item.id} className="flex items-center gap-3">
                  {idx > 0 && <span className="text-xl font-bold text-slate-400">+</span>}
                  <Link
                    to={`/products/${item.slug}`}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 p-2.5 hover:border-blue-300"
                  >
                    <img
                      src={item.thumbnail_url}
                      alt={item.name}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                    <div className="max-w-[160px]">
                      <p className="truncate text-xs font-bold text-slate-900">{item.name}</p>
                      <p className="text-xs font-semibold text-blue-600">{formatINR(item.price)}</p>
                    </div>
                  </Link>
                </div>
              ))}
            </div>

            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
              <div className="sm:text-right">
                <p className="text-xs text-slate-500">Combined Combo Price</p>
                <p className="font-display text-xl font-extrabold text-slate-950">{formatINR(fbtTotal)}</p>
              </div>
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddFBT}
                className="rounded-xl bg-slate-950 px-5 py-3 text-xs font-bold text-white transition hover:bg-blue-600 disabled:bg-slate-300"
              >
                Add All {frequentlyBoughtTogether.length + 1} to Cart
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Customer Reviews + Guest Review Submission */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-extrabold text-slate-950">
            Verified Customer Reviews ({reviews.length})
          </h2>
          {reviewsLoading ? (
            <p className="text-sm text-slate-500">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              No approved reviews yet for this product. Be the first guest to share your feedback!
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {rev.rating}
                    </span>
                    <h3 className="font-display text-sm font-bold text-slate-950">{rev.title}</h3>
                  </div>
                  <span className="text-xs text-slate-400">{formatDate(rev.created_at)}</span>
                </div>
                <p className="mt-2 text-sm text-slate-700">{rev.comment}</p>
                <p className="mt-2 text-xs font-medium text-slate-500">
                  — {rev.reviewer_name}, {rev.reviewer_city}
                </p>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 self-start space-y-4"
        >
          <h3 className="font-display text-lg font-extrabold text-slate-950">
            Write a Guest Review
          </h3>
          <p className="text-xs text-slate-500">
            No login needed. Reviews are moderated by the NEXORA admin before publishing.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Your Name"
              value={revForm.reviewerName}
              onChange={(e) => setRevForm({ ...revForm, reviewerName: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="City (e.g., Bengaluru)"
              value={revForm.reviewerCity}
              onChange={(e) => setRevForm({ ...revForm, reviewerCity: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Rating</label>
            <select
              value={revForm.rating}
              onChange={(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            required
            placeholder="Review headline"
            value={revForm.title}
            onChange={(e) => setRevForm({ ...revForm, title: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Share what stood out about build quality, value, or delivery..."
            value={revForm.comment}
            onChange={(e) => setRevForm({ ...revForm, comment: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={revSubmitting}
            className="w-full rounded-xl bg-slate-950 py-3 text-sm font-bold text-white transition hover:bg-blue-600 disabled:bg-slate-400"
          >
            {revSubmitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="mb-6 font-display text-2xl font-extrabold text-slate-950">
            Related in {product.category?.name}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
