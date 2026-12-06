import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock, ShieldCheck, Tag } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';
import { placeGuestOrder, validateCouponCode } from '../../services/storeService.js';
import {
  INDIAN_STATES,
  formatINR,
  isValidEmail,
  isValidIndianMobile,
  isValidIndianPin,
} from '../../utils/formatters.js';

const PAYMENT_METHODS = [
  'UPI',
  'Credit / Debit Card',
  'Net Banking',
  'Cash on Delivery',
];

export default function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    products,
    settings,
    clearCart,
    refreshStore,
    showToast,
  } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: '',
    city: '',
    state: 'Karnataka',
    pinCode: '',
    paymentMethod: 'UPI',
  });
  const [couponCode, setCouponCode] = useState(
    () => sessionStorage.getItem('nexora_checkout_coupon') || ''
  );
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (couponCode && cartSubtotal > 0) {
      validateCouponCode(couponCode, cartSubtotal)
        .then((res) => {
          if (res.valid) setAppliedCoupon(res);
        })
        .catch(() => {});
    }
  }, [couponCode, cartSubtotal]);

  const discountAmount = appliedCoupon?.discount_amount || 0;
  const freeThreshold = Number(settings?.free_shipping_threshold ?? 1499);
  const shipCharge = Number(settings?.shipping_charge ?? 79);
  const shippingAmount =
    cart.length === 0 ? 0 : cartSubtotal - discountAmount >= freeThreshold ? 0 : shipCharge;
  const totalAmount = Math.max(0, cartSubtotal - discountAmount + shippingAmount);

  function validateForm() {
    const errs = {};
    if (!form.customerName.trim() || form.customerName.trim().length < 2) {
      errs.customerName = 'Please enter your full name.';
    }
    if (!isValidEmail(form.customerEmail)) {
      errs.customerEmail = 'Please enter a valid email address.';
    }
    if (!isValidIndianMobile(form.customerPhone)) {
      errs.customerPhone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!form.shippingAddress.trim() || form.shippingAddress.trim().length < 8) {
      errs.shippingAddress = 'Please enter your complete delivery address.';
    }
    if (!form.city.trim()) {
      errs.city = 'City is required.';
    }
    if (!isValidIndianPin(form.pinCode)) {
      errs.pinCode = 'Enter a valid 6-digit Indian PIN code.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleApplyCoupon() {
    if (!couponCode.trim()) return;
    try {
      const res = await validateCouponCode(couponCode, cartSubtotal);
      if (res.valid) {
        setAppliedCoupon(res);
        showToast(res.message);
      } else {
        setAppliedCoupon(null);
        showToast(res.message, 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSubmitOrder(e) {
    e.preventDefault();
    if (!validateForm()) {
      showToast('Please fix the highlighted delivery fields.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const order = await placeGuestOrder({
        ...form,
        couponCode: appliedCoupon?.code || null,
        items: cart,
        catalogProducts: products,
        settings,
      });
      sessionStorage.setItem('nexora_last_order', JSON.stringify(order));
      sessionStorage.removeItem('nexora_checkout_coupon');
      clearCart();
      await refreshStore();
      navigate('/order-confirmation', { state: { order } });
    } catch (err) {
      showToast(err.message || 'Order placement failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">No items to checkout</h1>
        <p className="mt-2 text-sm text-slate-600">Add products to your cart before proceeding to checkout.</p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-xl bg-slate-950 px-6 py-3 text-sm font-bold text-white"
        >
          Browse Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          <Lock className="h-3.5 w-3.5" />
          Guest Checkout • No Registration Needed
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">
          Delivery &amp; Payment
        </h1>
      </div>

      <form onSubmit={handleSubmitOrder} className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Contact & Address */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-950">Delivery Information</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="e.g. Aarav Mehta"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
                {errors.customerName && <p className="mt-1 text-xs text-rose-600">{errors.customerName}</p>}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Email Address *</label>
                <input
                  type="email"
                  value={form.customerEmail}
                  onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                  placeholder="aarav@example.in"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
                {errors.customerEmail && <p className="mt-1 text-xs text-rose-600">{errors.customerEmail}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-700">Mobile Number (India) *</label>
                <input
                  type="tel"
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  placeholder="9845012345"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
                {errors.customerPhone && <p className="mt-1 text-xs text-rose-600">{errors.customerPhone}</p>}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">PIN Code *</label>
                <input
                  type="text"
                  maxLength={6}
                  value={form.pinCode}
                  onChange={(e) => setForm({ ...form, pinCode: e.target.value.replace(/\D/g, '') })}
                  placeholder="560038"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono focus:border-blue-500 focus:outline-none"
                />
                {errors.pinCode && <p className="mt-1 text-xs text-rose-600">{errors.pinCode}</p>}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Street Address / Apartment *</label>
              <textarea
                rows={2}
                value={form.shippingAddress}
                onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                placeholder="Flat 402, Horizon Residency, 100 Feet Road, Indiranagar"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
              {errors.shippingAddress && <p className="mt-1 text-xs text-rose-600">{errors.shippingAddress}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-700">City *</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Bengaluru"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
                {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city}</p>}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">State *</label>
                <select
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Payment Method (Demo) */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-950">Payment Method</h2>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                Mock Payment Confirmation (Demo)
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${
                    form.paymentMethod === method
                      ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={form.paymentMethod === method}
                    onChange={() => setForm({ ...form, paymentMethod: method })}
                    className="accent-blue-600"
                  />
                  <span className="text-sm font-semibold text-slate-900">{method}</span>
                </label>
              ))}
            </div>
            <p className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Final prices, stock checks, and discounts are verified securely on the backend before creating your order.
            </p>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5 sticky top-24">
            <h2 className="font-display text-lg font-bold text-slate-950">Order Summary ({cart.length})</h2>

            <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={`${item.product_id}-${item.variant_id || 'base'}`}
                  className="flex items-center gap-3"
                >
                  <img
                    src={item.thumbnail_url}
                    alt={item.name}
                    className="h-12 w-12 rounded-lg object-cover bg-slate-100"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">{item.name}</p>
                    <p className="text-[11px] text-slate-500">
                      Qty: {item.quantity} {item.variant_label ? `• ${item.variant_label}` : ''}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-slate-900">
                    {formatINR(item.unit_price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 border-t border-slate-100 pt-4">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Coupon code"
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono uppercase"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-200"
              >
                <Tag className="h-3.5 w-3.5" />
                Apply
              </button>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatINR(cartSubtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>{shippingAmount === 0 ? 'FREE' : formatINR(shippingAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-slate-950">
                <span>Total Payable</span>
                <span className="font-display text-xl">{formatINR(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:bg-slate-400"
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Confirming Order...' : `Place Demo Order (${formatINR(totalAmount)})`}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
