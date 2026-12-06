import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Eye, PackageX, Search, X } from 'lucide-react';
import {
  adjustInventoryStock,
  fetchAdminDashboardData,
  updateOrderStatus,
} from '../../services/adminService.js';
import { formatDateTime, formatINR } from '../../utils/formatters.js';

export function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [lowThreshold, setLowThreshold] = useState(8);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState('all');
  const [editingProd, setEditingProd] = useState(null);
  const [newStock, setNewStock] = useState(0);
  const [reason, setReason] = useState('restock');
  const [notes, setNotes] = useState('');

  async function load() {
    setLoading(true);
    try {
      const res = await fetchAdminDashboardData();
      setProducts(res.products);
      setTransactions(res.inventoryTransactions);
      setLowThreshold(res.settings?.low_stock_threshold ?? 8);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const lowStockItems = products.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= lowThreshold);
  const outStockItems = products.filter((p) => p.stock_quantity === 0);

  const visibleProducts = useMemo(() => {
    if (filterMode === 'low') return lowStockItems;
    if (filterMode === 'out') return outStockItems;
    return products;
  }, [products, filterMode, lowStockItems, outStockItems]);

  async function handleAdjustSubmit(e) {
    e.preventDefault();
    try {
      await adjustInventoryStock(editingProd.id, newStock, reason, notes);
      setEditingProd(null);
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-slate-950">Inventory Management</h2>
        <p className="text-xs text-slate-500">Monitor stock thresholds, adjust quantities atomically, and audit stock movements.</p>
      </div>

      {/* Alert Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setFilterMode('all')}
          className={`rounded-2xl border p-4 text-left ${filterMode === 'all' ? 'border-blue-600 bg-blue-50/50' : 'border-slate-200 bg-white'}`}
        >
          <p className="text-xs font-semibold text-slate-500">All Tracked SKUs</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-slate-950">{products.length}</p>
        </button>
        <button
          type="button"
          onClick={() => setFilterMode('low')}
          className={`rounded-2xl border p-4 text-left ${filterMode === 'low' ? 'border-amber-500 bg-amber-50' : 'border-slate-200 bg-white'}`}
        >
          <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
            <AlertTriangle className="h-3.5 w-3.5" /> Low Stock (≤ {lowThreshold})
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-amber-800">{lowStockItems.length}</p>
        </button>
        <button
          type="button"
          onClick={() => setFilterMode('out')}
          className={`rounded-2xl border p-4 text-left ${filterMode === 'out' ? 'border-rose-500 bg-rose-50' : 'border-slate-200 bg-white'}`}
        >
          <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
            <PackageX className="h-3.5 w-3.5" /> Out of Stock
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-rose-700">{outStockItems.length}</p>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Stock Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white lg:col-span-7">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="p-3">SKU / Product</th>
                <th className="p-3">Stock</th>
                <th className="p-3 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={3} className="p-6 text-center">Loading inventory...</td></tr>
              ) : (
                visibleProducts.slice(0, 30).map((p) => (
                  <tr key={p.id}>
                    <td className="p-3">
                      <p className="font-bold text-slate-900">{p.name}</p>
                      <p className="font-mono text-[11px] text-slate-400">{p.sku}</p>
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          p.stock_quantity === 0
                            ? 'bg-rose-100 text-rose-700'
                            : p.stock_quantity <= lowThreshold
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {p.stock_quantity} units
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProd(p);
                          setNewStock(p.stock_quantity);
                          setReason('restock');
                          setNotes('');
                        }}
                        className="rounded-lg bg-slate-950 px-3 py-1.5 font-bold text-white hover:bg-blue-600"
                      >
                        Adjust
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Transaction History */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <h3 className="font-display text-base font-bold text-slate-950">Inventory Adjustment Ledger</h3>
          <div className="mt-4 max-h-[480px] space-y-3 overflow-y-auto pr-1">
            {transactions.map((tx) => (
              <div key={tx.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 truncate">{tx.product_name}</span>
                  <span
                    className={`font-mono font-bold ${
                      tx.change_amount >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {tx.change_amount >= 0 ? `+${tx.change_amount}` : tx.change_amount}
                  </span>
                </div>
                <p className="mt-1 text-slate-600">
                  {tx.previous_stock} → <strong>{tx.new_stock}</strong> • {tx.reason}
                </p>
                {tx.notes && <p className="text-[11px] text-slate-400">{tx.notes}</p>}
                <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(tx.created_at)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      {editingProd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form onSubmit={handleAdjustSubmit} className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Adjust Stock</h3>
              <button type="button" onClick={() => setEditingProd(null)}><X className="h-5 w-5" /></button>
            </div>
            <p className="font-bold text-slate-800">{editingProd.name} ({editingProd.sku})</p>
            <div>
              <label className="font-bold text-slate-700">New Stock Quantity</label>
              <input
                type="number"
                min={0}
                required
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700">Reason</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="restock">Warehouse Restock</option>
                <option value="manual_adjustment">Cycle Count Adjustment</option>
                <option value="return">Customer Return</option>
                <option value="damaged">Damaged / Write-off</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700">Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Supplier batch or reference..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingProd(null)} className="rounded-xl border px-4 py-2 font-bold">Cancel</button>
              <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2 font-bold text-white">Update Stock</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetchAdminDashboardData();
      setOrders(res.orders);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter && o.status !== statusFilter) return false;
      if (q && !`${o.order_number} ${o.customer_name} ${o.customer_email} ${o.city}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [orders, search, statusFilter]);

  async function handleStatusChange(order, newStatus) {
    try {
      await updateOrderStatus(order.id, newStatus, order.order_number);
      await load();
      if (selectedOrder?.id === order.id) {
        setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-slate-950">Order Management ({filtered.length})</h2>
        <p className="text-xs text-slate-500">Review guest checkout orders, customer shipping addresses, and update fulfillment status.</p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, customer name, email, or city..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
            <tr>
              <th className="p-3.5">Order ID</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Payment</th>
              <th className="p-3.5">Total</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={6} className="p-8 text-center">Loading orders...</td></tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="p-3.5">
                    <p className="font-mono font-bold text-slate-900">{o.order_number}</p>
                    <p className="text-[11px] text-slate-400">{formatDateTime(o.created_at)}</p>
                  </td>
                  <td className="p-3.5">
                    <p className="font-bold text-slate-900">{o.customer_name}</p>
                    <p className="text-slate-500">{o.city}, {o.state} • {o.pin_code}</p>
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold text-slate-800">{o.payment_method}</p>
                    <p className="text-[11px] text-slate-500">{o.payment_status}</p>
                  </td>
                  <td className="p-3.5 font-display text-sm font-extrabold text-slate-950">
                    {formatINR(o.total_amount)}
                  </td>
                  <td className="p-3.5">
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(o)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 space-y-5 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-mono text-base font-extrabold text-blue-600">{selectedOrder.order_number}</h3>
                <p className="text-slate-500">Placed {formatDateTime(selectedOrder.created_at)}</p>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)}><X className="h-5 w-5" /></button>
            </div>

            <div className="grid gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="font-bold uppercase text-slate-400">Customer &amp; Contact</p>
                <p className="mt-1 font-bold text-slate-900">{selectedOrder.customer_name}</p>
                <p>{selectedOrder.customer_email}</p>
                <p>{selectedOrder.customer_phone}</p>
              </div>
              <div>
                <p className="font-bold uppercase text-slate-400">Shipping Address</p>
                <p className="mt-1 text-slate-800">{selectedOrder.shipping_address}</p>
                <p>{selectedOrder.city}, {selectedOrder.state} — {selectedOrder.pin_code}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-bold uppercase text-slate-500">Ordered Products</p>
              {(selectedOrder.items || []).map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
                  <div className="flex items-center gap-3">
                    {item.thumbnail_url && (
                      <img src={item.thumbnail_url} alt={item.product_name} className="h-10 w-10 rounded-lg object-cover" />
                    )}
                    <div>
                      <p className="font-bold text-slate-900">{item.product_name}</p>
                      <p className="text-slate-500">Qty {item.quantity} × {formatINR(item.unit_price)}</p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-950">{formatINR(item.line_total)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-3 space-y-1 text-right">
              <p>Subtotal: <strong>{formatINR(selectedOrder.subtotal)}</strong></p>
              {Number(selectedOrder.discount_amount) > 0 && (
                <p className="text-emerald-700">Discount ({selectedOrder.coupon_code}): <strong>-{formatINR(selectedOrder.discount_amount)}</strong></p>
              )}
              <p>Shipping: <strong>{formatINR(selectedOrder.shipping_amount)}</strong></p>
              <p className="text-base font-extrabold text-slate-950">Total: {formatINR(selectedOrder.total_amount)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
