import { Copy, Tag, Zap } from 'lucide-react';
import ProductCard from '../../components/common/ProductCard.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { formatDate, formatINR } from '../../utils/formatters.js';

export default function DealsPage() {
  const { coupons, products, showToast } = useStore();

  const exclusiveDeals = products.filter((p) => p.is_exclusive_deal);
  const megaDiscounts = products.filter((p) => p.discount_percentage >= 25 && !p.is_exclusive_deal);

  function copyCoupon(code) {
    navigator.clipboard?.writeText(code);
    showToast(`Copied coupon code "${code}" to clipboard!`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-12">
      <div className="rounded-3xl bg-slate-950 p-8 text-white sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-bold text-blue-300">
          <Zap className="h-3.5 w-3.5" />
          Live Offers &amp; Promo Codes
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
          NEXORA Deals &amp; Offers
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Copy any active coupon code below and apply it in your Shopping Cart or Checkout.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {coupons.map((coupon) => (
            <div
              key={coupon.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-base font-extrabold text-blue-400">
                    <Tag className="h-4 w-4" />
                    {coupon.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyCoupon(coupon.code)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-600"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </button>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{coupon.description}</p>
              </div>
              <p className="mt-4 border-t border-slate-800 pt-2.5 text-[11px] text-slate-400">
                Min. order: {formatINR(coupon.min_order_value)}
                {coupon.expires_at ? ` • Valid till ${formatDate(coupon.expires_at)}` : ''}
              </p>
            </div>
          ))}
        </div>
      </div>

      <section>
        <h2 className="mb-5 font-display text-2xl font-extrabold text-slate-950">
          Exclusive Deals ({exclusiveDeals.length})
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {exclusiveDeals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {megaDiscounts.length > 0 && (
        <section>
          <h2 className="mb-5 font-display text-2xl font-extrabold text-slate-950">
            25%+ Price Drops ({megaDiscounts.length})
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {megaDiscounts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
