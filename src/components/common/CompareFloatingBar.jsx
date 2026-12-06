import { Link } from 'react-router-dom';
import { GitCompareArrows, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';

export default function CompareFloatingBar() {
  const { compareIds, products, toggleCompare, clearCompare } = useStore();

  if (!compareIds.length) return null;

  const selectedProducts = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  if (!selectedProducts.length) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-40 w-[94%] max-w-3xl -translate-x-1/2 rounded-2xl border border-slate-700/80 bg-slate-950/95 p-3 text-white shadow-2xl backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600/20 px-2.5 py-1 text-xs font-semibold text-blue-300">
            <GitCompareArrows className="h-3.5 w-3.5" />
            Compare ({selectedProducts.length}/4)
          </span>
          {selectedProducts.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 rounded-lg bg-slate-900 px-2 py-1 text-xs border border-slate-800"
            >
              <img
                src={item.thumbnail_url}
                alt={item.name}
                className="h-6 w-6 rounded object-cover"
              />
              <span className="max-w-[110px] truncate text-slate-200">{item.name}</span>
              <button
                type="button"
                onClick={() => toggleCompare(item.id)}
                className="text-slate-400 hover:text-white"
                aria-label={`Remove ${item.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:text-white"
          >
            Clear
          </button>
          <Link
            to="/compare"
            className="rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500"
          >
            Compare Now
          </Link>
        </div>
      </div>
    </div>
  );
}
