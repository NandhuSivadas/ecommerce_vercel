import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Boxes,
  Clock,
  FolderTree,
  IndianRupee,
  Package,
  PackageX,
  ShoppingCart,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchAdminDashboardData } from '../../services/adminService.js';
import { formatDate, formatDateTime, formatINR } from '../../utils/formatters.js';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAdminDashboardData()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const analytics = useMemo(() => {
    if (!data) return null;
    const lowThreshold = data.settings?.low_stock_threshold ?? 8;
    const validOrders = data.orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((s, o) => s + Number(o.total_amount), 0);
    const pendingOrders = data.orders.filter((o) => o.status === 'Pending').length;
    const lowStock = data.products.filter(
      (p) => p.stock_quantity > 0 && p.stock_quantity <= lowThreshold
    );
    const outOfStock = data.products.filter((p) => p.stock_quantity === 0);

    // Group sales by date from DB orders
    const byDate = {};
    [...validOrders]
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      .forEach((o) => {
        const day = formatDate(o.created_at);
        byDate[day] = (byDate[day] || 0) + Number(o.total_amount);
      });
    const salesChart = Object.entries(byDate).map(([date, revenue]) => ({ date, revenue }));

    // Category-wise sales from DB order_items
    const byCategory = {};
    validOrders.forEach((o) => {
      (o.items || []).forEach((item) => {
        const cat = item.category_name || 'Uncategorized';
        byCategory[cat] = (byCategory[cat] || 0) + Number(item.line_total);
      });
    });
    const categoryChart = Object.entries(byCategory)
      .map(([category, revenue]) => ({ category, revenue }))
      .sort((a, b) => b.revenue - a.revenue);

    const bestSelling = [...data.products]
      .sort((a, b) => (b.sold_count || 0) - (a.sold_count || 0))
      .slice(0, 5);

    return {
      totalProducts: data.products.length,
      totalCategories: data.categories.length,
      totalOrders: data.orders.length,
      totalRevenue,
      pendingOrders,
      lowStockCount: lowStock.length,
      outOfStockCount: outOfStock.length,
      salesChart,
      categoryChart,
      bestSelling,
      recentOrders: data.orders.slice(0, 5),
      recentLogs: data.activityLogs.slice(0, 6),
    };
  }, [data]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  const statCards = [
    { label: 'Total Revenue', value: formatINR(analytics.totalRevenue), icon: IndianRupee, tone: 'bg-blue-50 text-blue-600' },
    { label: 'Total Orders', value: analytics.totalOrders, icon: ShoppingCart, tone: 'bg-indigo-50 text-indigo-600' },
    { label: 'Pending Orders', value: analytics.pendingOrders, icon: Clock, tone: 'bg-amber-50 text-amber-600' },
    { label: 'Total Products', value: analytics.totalProducts, icon: Package, tone: 'bg-slate-100 text-slate-700' },
    { label: 'Categories', value: analytics.totalCategories, icon: FolderTree, tone: 'bg-emerald-50 text-emerald-600' },
    { label: 'Low-Stock Alerts', value: analytics.lowStockCount, icon: AlertTriangle, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Out of Stock', value: analytics.outOfStockCount, icon: PackageX, tone: 'bg-rose-50 text-rose-600' },
    { label: 'Active Inventory', value: analytics.totalProducts - analytics.outOfStockCount, icon: Boxes, tone: 'bg-cyan-50 text-cyan-700' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-950">Analytics Overview</h2>
          <p className="text-xs text-slate-500">Live metrics computed directly from Supabase PostgreSQL tables.</p>
        </div>
        <Link
          to="/admin/products"
          className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-bold text-white hover:bg-blue-600"
        >
          + Manage Products
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{card.label}</span>
                <span className={`rounded-xl p-2 ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold text-slate-950">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-display text-base font-bold text-slate-950">Order Revenue Trend</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.salesChart}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} width={54} />
                <Tooltip formatter={(val) => [formatINR(val), 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={2.5} fill="url(#revFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-display text-base font-bold text-slate-950">Category-Wise Sales</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.categoryChart} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <YAxis type="category" dataKey="category" width={115} tick={{ fontSize: 11, fill: '#334155' }} />
                <Tooltip formatter={(val) => [formatINR(val), 'Category Sales']} />
                <Bar dataKey="revenue" fill="#4F46E5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Orders, Best Sellers & Admin Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-950">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs font-semibold text-blue-600">View all</Link>
          </div>
          <div className="mt-4 space-y-3">
            {analytics.recentOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <p className="font-mono font-bold text-slate-900">{o.order_number}</p>
                  <p className="text-slate-500">{o.customer_name} • {o.city}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-950">{formatINR(o.total_amount)}</p>
                  <span className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4">
          <h3 className="font-display text-base font-bold text-slate-950">Best-Selling Products</h3>
          <div className="mt-4 space-y-3">
            {analytics.bestSelling.map((p) => (
              <div key={p.id} className="flex items-center gap-3 text-xs">
                <img src={p.thumbnail_url} alt={p.name} className="h-10 w-10 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-900">{p.name}</p>
                  <p className="text-slate-500">{p.sold_count} sold • {formatINR(p.price)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-3">
          <h3 className="font-display text-base font-bold text-slate-950">Recent Admin Activity</h3>
          <div className="mt-4 space-y-3">
            {analytics.recentLogs.map((log) => (
              <div key={log.id} className="border-l-2 border-blue-500 pl-3 text-xs">
                <p className="font-bold text-slate-900">{log.action}</p>
                <p className="text-slate-600 truncate">{log.entity_name}</p>
                <p className="text-[10px] text-slate-400">{formatDateTime(log.created_at)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
