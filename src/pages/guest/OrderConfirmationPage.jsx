import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, MapPin, Package, Printer, ShoppingBag } from 'lucide-react';
import { formatDateTime, formatINR } from '../../utils/formatters.js';

export default function OrderConfirmationPage() {
  const location = useLocation();
  let order = location.state?.order || null;

  if (!order) {
    try {
      const saved = sessionStorage.getItem('nexora_last_order');
      if (saved) order = JSON.parse(saved);
    } catch {
      order = null;
    }
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">No recent order found</h1>
        <p className="mt-2 text-sm text-slate-600">
          Place a demonstration order through checkout to view your generated order ID and receipt.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-xl bg-slate-950 px-6 py-3 text-sm font-bold text-white"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="mt-4 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            Order Confirmed (Demonstration)
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">
            Thank you, {order.customer_name}!
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Your order has been logged for fulfillment and is now visible in the NEXORA Admin Dashboard.
          </p>

          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Order ID</p>
            <p className="font-mono text-lg font-extrabold text-blue-600">{order.order_number}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 border-y border-slate-100 py-6 text-sm sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-blue-600" />
              Delivery Address
            </p>
            <p className="mt-2 font-semibold text-slate-900">{order.customer_name}</p>
            <p className="text-slate-600">{order.shipping_address}</p>
            <p className="text-slate-600">
              {order.city}, {order.state} — {order.pin_code}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {order.customer_phone} • {order.customer_email}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 sm:justify-end">
              <Package className="h-3.5 w-3.5 text-blue-600" />
              Payment &amp; Status
            </p>
            <p className="mt-2 font-semibold text-slate-900">{order.payment_method}</p>
            <p className="text-xs font-semibold text-emerald-700">{order.payment_status}</p>
            <p className="mt-1 text-xs text-slate-500">Placed: {formatDateTime(order.created_at)}</p>
          </div>
        </div>

        {/* Items */}
        <div className="mt-6 space-y-3">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
            Ordered Items
          </h2>
          {(order.items || []).map((item, idx) => (
            <div key={idx} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={item.thumbnail_url}
                  alt={item.product_name}
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{item.product_name}</p>
                  <p className="text-xs text-slate-500">
                    Qty: {item.quantity} × {formatINR(item.unit_price)}
                    {item.variant_label ? ` • ${item.variant_label}` : ''}
                  </p>
                </div>
              </div>
              <span className="font-display text-sm font-bold text-slate-950">
                {formatINR(item.line_total)}
              </span>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          {Number(order.discount_amount) > 0 && (
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Coupon ({order.coupon_code})</span>
              <span>-{formatINR(order.discount_amount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span>{Number(order.shipping_amount) === 0 ? 'FREE' : formatINR(order.shipping_amount)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-slate-950">
            <span>Total Paid (Demo)</span>
            <span className="font-display text-xl">{formatINR(order.total_amount)}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Print Receipt
          </button>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-600"
          >
            <ShoppingBag className="h-4 w-4" />
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
