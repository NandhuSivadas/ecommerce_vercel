import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitCompareArrows, Plus, ShoppingBag, Star, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/formatters.js';

export default function ComparePage() {
  const { products, compareIds, toggleCompare, clearCompare, addToCart } = useStore();
  const [highlightDiffs, setHighlightDiffs] = useState(true);
  const [pickerValue, setPickerValue] = useState('');

  const compared = useMemo(
    () => compareIds.map((id) => products.find((p) => p.id === id)).filter(Boolean),
    [compareIds, products]
  );

  const allSpecKeys = useMemo(() => {
    const keys = new Set();
    compared.forEach((p) => {
      (p.specifications || []).forEach((s) => keys.add(s.spec_key));
    });
    return Array.from(keys);
  }, [compared]);

  function rowHasDifference(values) {
    if (values.length <= 1) return false;
    return new Set(values.map((v) => String(v ?? '—'))).size > 1;
  }

  function handleAddFromPicker(id) {
    if (!id) return;
    toggleCompare(id);
    setPickerValue('');
  }

  const availableToAdd = products.filter((p) => !compareIds.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            <GitCompareArrows className="h-3.5 w-3.5" />
            Side-by-Side Comparison (Up to 4)
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">
            Product Comparison
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {compared.length < 4 && (
            <div className="flex items-center gap-2">
              <select
                value={pickerValue}
                onChange={(e) => handleAddFromPicker(e.target.value)}
                className="max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800"
              >
                <option value="">+ Add product to compare...</option>
                {availableToAdd.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatINR(p.price)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {compared.length > 1 && (
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={highlightDiffs}
                onChange={(e) => setHighlightDiffs(e.target.checked)}
                className="accent-blue-600"
              />
              Highlight Differences
            </label>
          )}

          {compared.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {compared.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
          <GitCompareArrows className="mx-auto h-10 w-10 text-blue-600" />
          <h2 className="mt-4 font-display text-xl font-bold text-slate-950">
            No products selected for comparison
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Pick products using the dropdown above or click the compare icon on any product card.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {products.slice(0, 2).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleCompare(p.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 hover:border-blue-400 hover:bg-blue-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add {p.name.slice(0, 28)}...
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="w-48 bg-slate-50 p-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Product
                </th>
                {compared.map((prod) => (
                  <th key={prod.id} className="w-60 p-4 align-top">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => toggleCompare(prod.id)}
                        className="absolute right-0 top-0 rounded-full bg-slate-100 p-1 text-slate-500 hover:bg-rose-100 hover:text-rose-600"
                        aria-label="Remove from comparison"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <Link to={`/products/${prod.slug}`} className="block">
                        <img
                          src={prod.thumbnail_url}
                          alt={prod.name}
                          className="h-36 w-full rounded-xl object-cover bg-slate-100"
                        />
                        <p className="mt-3 font-display text-sm font-bold text-slate-950 hover:text-blue-600 line-clamp-2">
                          {prod.name}
                        </p>
                      </Link>
                      <button
                        type="button"
                        disabled={prod.stock_quantity <= 0}
                        onClick={() => addToCart(prod, 1, prod.variants?.[0] || null)}
                        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-950 py-2 text-xs font-bold text-white hover:bg-blue-600 disabled:bg-slate-300"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Add to Cart
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                {
                  label: 'Selling Price',
                  values: compared.map((p) => formatINR(p.price)),
                  bold: true,
                },
                {
                  label: 'Original MRP',
                  values: compared.map((p) => formatINR(p.original_price)),
                },
                {
                  label: 'Discount',
                  values: compared.map((p) => `${p.discount_percentage}% OFF`),
                },
                {
                  label: 'Brand',
                  values: compared.map((p) => p.brand?.name || '—'),
                },
                {
                  label: 'Category',
                  values: compared.map((p) => p.category?.name || '—'),
                },
                {
                  label: 'Rating',
                  values: compared.map((p) => `${Number(p.rating).toFixed(1)} ★ (${p.review_count})`),
                },
                {
                  label: 'Availability',
                  values: compared.map((p) =>
                    p.stock_quantity > 0 ? `In Stock (${p.stock_quantity})` : 'Out of Stock'
                  ),
                },
                {
                  label: 'Warranty',
                  values: compared.map((p) => p.warranty_info),
                },
                {
                  label: 'Origin (Passport)',
                  values: compared.map((p) => p.passport?.country_of_origin || 'India'),
                },
                ...allSpecKeys.map((specKey) => ({
                  label: specKey,
                  values: compared.map(
                    (p) =>
                      p.specifications?.find((s) => s.spec_key === specKey)?.spec_value || '—'
                  ),
                })),
              ].map((row) => {
                const isDiff = highlightDiffs && rowHasDifference(row.values);
                return (
                  <tr key={row.label} className={isDiff ? 'bg-blue-50/50' : ''}>
                    <td className="bg-slate-50/80 p-4 text-xs font-bold text-slate-600">
                      <div className="flex items-center justify-between gap-2">
                        <span>{row.label}</span>
                        {isDiff && (
                          <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
                            Diff
                          </span>
                        )}
                      </div>
                    </td>
                    {row.values.map((val, idx) => (
                      <td
                        key={idx}
                        className={`p-4 text-xs ${
                          row.bold ? 'font-display text-base font-extrabold text-slate-950' : 'text-slate-700'
                        }`}
                      >
                        {row.label === 'Rating' ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {val}
                          </span>
                        ) : (
                          val
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
