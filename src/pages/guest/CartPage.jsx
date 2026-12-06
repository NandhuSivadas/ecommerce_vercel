import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';
import { validateCouponCode } from '../../services/storeService.js';
import { formatINR } from '../../utils/formatters.js';

export default function CartPage() {
  const {
    cart,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    settings,
    coupons,
    showToast,
  } = useStore();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const discountAmount = appliedCoupon?.discount_amount || 0;
  const freeThreshold = Number(settings?.free_shipping_threshold ?? 1499);
  const shipCharge = Number(settings?.shipping_charge ?? 79);
  const shippingAmount = cart.length === 0 ? 0 : cartSubtotal - discountAmount >= freeThreshold ? 0 : shipCharge;
  const finalTotal = Math.max(0, cartSubtotal - discountAmount + shippingAmount);

  async function handleApplyCoupon(codeToApply) {
    const code = (codeToApply ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setCouponLoading(true);
    try {
      const res = await validateCouponCode(code, cartSubtotal);
      if (res.valid) {
        setAppliedCoupon(res);
        setCouponInput(res.code);
        showToast(res.message);
      } else {
        setAppliedCoupon(null);
        showToast(res.message, 'error');
      }
    } catch (err) {
      showToast(err.message || 'Coupon validation failed', 'error');
    } finally {
      setCouponLoading(false);
    }
  }

  function handleProceedCheckout() {
    if (appliedCoupon) {
      sessionStorage.setItem('nexora_checkout_coupon', appliedCoupon.code);
    } else {
      sessionStorage.removeItem('nexora_checkout_coupon');
    }
    navigate('/checkout');
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-950">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-600">
          Explore 72+ curated products or build a multi-category bundle to unlock instant savings.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/products"
            className="rounded-xl bg-slate-950 px-6 py-3 text-sm font-bold text-white hover:bg-blue-600"
          >
            Browse Products
          </Link>
          <Link
            to="/bundle-builder"
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-900 hover:bg-slate-50"
          >
            Build a Bundle
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Persisted automatically in your browser. No account required.
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Items */}
        <div className="space-y-4 lg:col-span-8">
          {cart.map((item) => (
            <div
              key={`${item.product_id}-${item.variant_id || 'base'}`}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
            >
              <Link
                to={`/products/${item.slug}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100"
              >
                <img
                  src={item.thumbnail_url}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {item.brand_name}
                </p>
                <Link
                  to={`/products/${item.slug}`}
                  className="font-display text-base font-bold text-slate-900 hover:text-blue-600"
                >
                  {item.name}
                </Link>
                {item.variant_label && (
                  <p className="mt-0.5 text-xs text-slate-500">{item.variant_label}</p>
                )}
                <p className="mt-1.5 font-display text-base font-extrabold text-slate-950">
                  {formatINR(item.unit_price)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                  <button
                    type="button"
                    onClick={() =>
                      updateCartQuantity(item.product_id, item.variant_id, item.quantity - 1)
                    }
                    className="p-2 text-slate-600 hover:text-slate-950"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateCartQuantity(item.product_id, item.variant_id, item.quantity + 1)
                    }
                    className="p-2 text-slate-600 hover:text-slate-950"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="text-right">
                  <p className="font-display text-sm font-extrabold text-slate-950">
                    {formatINR(item.unit_price * item.quantity)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.product_id, item.variant_id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary & Coupon */}
        <aside className="lg:col-span-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5 sticky top-24">
            <h2 className="font-display text-lg font-extrabold text-slate-950">Order Summary</h2>

            {/* Coupon Box */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Apply Coupon Code
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="e.g. NEXORA10"
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono uppercase focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={couponLoading}
                  onClick={() => handleApplyCoupon()}
                  className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-bold text-white hover:bg-blue-600"
                >
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>

              {coupons.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {coupons.slice(0, 3).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleApplyCoupon(c.code)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/70 px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      <Tag className="h-3 w-3" />
                      {c.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">{formatINR(cartSubtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span className="font-bold">-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-semibold text-slate-900">
                  {shippingAmount === 0 ? (
                    <span className="text-emerald-700 font-bold">FREE</span>
                  ) : (
                    formatINR(shippingAmount)
                  )}
                </span>
              </div>
              {shippingAmount > 0 && (
                <p className="flex items-center gap-1.5 rounded-xl bg-blue-50 p-2.5 text-xs text-blue-800">
                  <Truck className="h-4 w-4 shrink-0" />
                  Add {formatINR(freeThreshold - (cartSubtotal - discountAmount))} more for Free Express Shipping.
                </p>
              )}
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-slate-950">
                <span>Estimated Total</span>
                <span className="font-display text-xl">{formatINR(finalTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedCheckout}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
