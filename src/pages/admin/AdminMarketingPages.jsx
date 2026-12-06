import { useEffect, useState } from 'react';
import { Check, Edit3, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import {
  deleteAdminBanner,
  deleteAdminCoupon,
  deleteReview,
  fetchAdminDashboardData,
  saveAdminBanner,
  saveAdminCoupon,
  saveStoreSettings,
  toggleProductFlag,
  updateReviewStatus,
  uploadMediaFile,
} from '../../services/adminService.js';
import { formatDate, formatINR } from '../../utils/formatters.js';

export function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 10,
    max_discount: 2000,
    min_order_value: 999,
    expires_at: '2027-12-31',
    is_active: true,
  });

  async function load() {
    setLoading(true);
    try {
      const res = await fetchAdminDashboardData();
      setCoupons(res.coupons);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    try {
      await saveAdminCoupon(form, editingId);
      setModalOpen(false);
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-950">Offers &amp; Coupons</h2>
          <p className="text-xs text-slate-500">Create percentage or fixed INR discount codes validated server-side.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm({
              code: '',
              description: '',
              discount_type: 'percentage',
              discount_value: 10,
              max_discount: 2000,
              min_order_value: 1499,
              expires_at: '2027-12-31',
              is_active: true,
            });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" /> New Coupon
        </button>
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coupons.map((c) => (
            <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-extrabold text-blue-600">{c.code}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${c.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                  {c.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="text-xs text-slate-600">{c.description}</p>
              <div className="text-[11px] text-slate-500 space-y-0.5">
                <p>Value: <strong>{c.discount_type === 'percentage' ? `${c.discount_value}%` : formatINR(c.discount_value)}</strong></p>
                <p>Min Order: <strong>{formatINR(c.min_order_value)}</strong></p>
                {c.expires_at && <p>Expires: {formatDate(c.expires_at)}</p>}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(c.id);
                    setForm({
                      code: c.code,
                      description: c.description || '',
                      discount_type: c.discount_type,
                      discount_value: c.discount_value,
                      max_discount: c.max_discount || '',
                      min_order_value: c.min_order_value,
                      expires_at: c.expires_at ? c.expires_at.slice(0, 10) : '',
                      is_active: c.is_active,
                    });
                    setModalOpen(true);
                  }}
                  className="rounded-lg border p-1.5 text-slate-700"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Delete coupon ${c.code}?`)) {
                      await deleteAdminCoupon(c.id, c.code);
                      await load();
                    }
                  }}
                  className="rounded-lg border p-1.5 text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form onSubmit={handleSave} className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{editingId ? 'Edit Coupon' : 'Create Coupon'}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <input required placeholder="CODE (e.g. SAVE20)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="w-full rounded-xl border px-3 py-2 font-mono text-sm uppercase" />
            <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value })} className="rounded-xl border px-3 py-2 text-sm">
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
              <input type="number" required min={1} placeholder="Value" value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" min={0} placeholder="Min Order ₹" value={form.min_order_value} onChange={(e) => setForm({ ...form, min_order_value: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
              <input type="date" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
            </div>
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              Coupon Active
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-bold">Cancel</button>
              <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2 font-bold text-white">Save Coupon</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminContentPage() {
  const [banners, setBanners] = useState([]);
  const [products, setProducts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    badge_text: '',
    cta_label: 'Explore Now',
    cta_link: '/products',
    image_url: '',
    placement: 'hero',
    sort_order: 1,
    is_active: true,
  });

  async function load() {
    const res = await fetchAdminDashboardData();
    setBanners(res.banners);
    setProducts(res.products);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleBannerUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, 'banners');
      setForm((prev) => ({ ...prev, image_url: url }));
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveBanner(e) {
    e.preventDefault();
    try {
      await saveAdminBanner(form, editingId);
      setModalOpen(false);
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-950">Homepage Content &amp; Banners</h2>
          <p className="text-xs text-slate-500">Control dynamic hero slides, mid banners, and featured/trending product sections.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm({ title: '', subtitle: '', badge_text: 'NEW DROP', cta_label: 'Shop Now', cta_link: '/products', image_url: '', placement: 'hero', sort_order: banners.length + 1, is_active: true });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" /> Add Banner
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {banners.map((b) => (
          <div key={b.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <img src={b.image_url} alt={b.title} className="h-40 w-full object-cover" />
            <div className="p-4 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="rounded bg-slate-100 px-2 py-0.5 font-bold uppercase text-slate-700">{b.placement}</span>
                <span className={`font-bold ${b.is_active ? 'text-emerald-700' : 'text-slate-400'}`}>
                  {b.is_active ? 'Active' : 'Disabled'}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-slate-950">{b.title}</h3>
              <p className="text-slate-500 line-clamp-2">{b.subtitle}</p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(b.id);
                    setForm({ ...b });
                    setModalOpen(true);
                  }}
                  className="rounded-lg border p-1.5 text-slate-700"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Delete banner "${b.title}"?`)) {
                      await deleteAdminBanner(b.id, b.title);
                      await load();
                    }
                  }}
                  className="rounded-lg border p-1.5 text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Featured & Trending Spotlight Toggles */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-display text-base font-bold text-slate-950">Homepage Merchandising Flags</h3>
        <p className="text-xs text-slate-500">Toggle which products appear in Trending, Featured, and Exclusive Deals on the homepage.</p>
        <div className="mt-4 max-h-80 overflow-y-auto divide-y divide-slate-100 text-xs">
          {products.slice(0, 24).map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <span className="font-bold text-slate-800">{p.name}</span>
              <div className="flex gap-1.5">
                {[
                  ['is_featured', 'Featured'],
                  ['is_trending', 'Trending'],
                  ['is_exclusive_deal', 'Exclusive Deal'],
                ].map(([field, label]) => (
                  <button
                    key={field}
                    type="button"
                    onClick={async () => {
                      await toggleProductFlag(p.id, { [field]: !p[field] }, p.name);
                      await load();
                    }}
                    className={`rounded-lg px-2.5 py-1 font-bold ${
                      p[field] ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form onSubmit={handleSaveBanner} className="w-full max-w-lg rounded-3xl bg-white p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{editingId ? 'Edit Banner' : 'Add Banner'}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <input required placeholder="Headline" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
            <textarea rows={2} placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Badge Text" value={form.badge_text} onChange={(e) => setForm({ ...form, badge_text: e.target.value })} className="rounded-xl border px-3 py-2" />
              <select value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })} className="rounded-xl border px-3 py-2">
                <option value="hero">Hero Carousel</option>
                <option value="mid_banner">Mid-Page Spotlight</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="CTA Label" value={form.cta_label} onChange={(e) => setForm({ ...form, cta_label: e.target.value })} className="rounded-xl border px-3 py-2" />
              <input placeholder="CTA Link (e.g. /products)" value={form.cta_link} onChange={(e) => setForm({ ...form, cta_link: e.target.value })} className="rounded-xl border px-3 py-2" />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold">Banner Image *</span>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-950 px-3 py-1.5 text-white">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? 'Uploading...' : 'Upload to Storage'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleBannerUpload} />
                </label>
              </div>
              <input required type="url" placeholder="https://..." value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="w-full rounded-xl border px-3 py-2" />
            </div>
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              Banner Active
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-bold">Cancel</button>
              <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2 font-bold text-white">Save Banner</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await fetchAdminDashboardData();
      setReviews(res.reviews);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-slate-950">Reviews Moderation ({reviews.length})</h2>
        <p className="text-xs text-slate-500">Approve pending guest reviews, reject spam, or remove inappropriate entries.</p>
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
              <div className="space-y-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 font-bold text-amber-800">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {r.rating}
                  </span>
                  <span className="font-bold text-slate-950">{r.title}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      r.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : r.status === 'rejected'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
                <p className="text-slate-600">{r.comment}</p>
                <p className="text-[11px] text-slate-400">
                  {r.reviewer_name} ({r.reviewer_city}) on <strong>{r.product_name}</strong>
                </p>
              </div>

              <div className="flex shrink-0 gap-2 text-xs">
                <button
                  type="button"
                  onClick={async () => {
                    await updateReviewStatus(r.id, 'approved', r.reviewer_name);
                    await load();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-500"
                >
                  <Check className="h-3.5 w-3.5" /> Approve
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await updateReviewStatus(r.id, 'rejected', r.reviewer_name);
                    await load();
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm('Delete this review permanently?')) {
                      await deleteReview(r.id, r.reviewer_name);
                      await load();
                    }
                  }}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminSettingsPage() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    fetchAdminDashboardData().then((res) => setForm(res.settings));
  }, []);

  if (!form) {
    return <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />;
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      await saveStoreSettings(form);
      setSavedMsg('Store settings updated successfully.');
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-slate-950">Store Settings</h2>
        <p className="text-xs text-slate-500">Configure storefront contact details, announcement bar, shipping thresholds, and return policies.</p>
      </div>

      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
          {savedMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 text-xs">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="font-bold text-slate-700">Store Name</label>
            <input required value={form.store_name} onChange={(e) => setForm({ ...form, store_name: e.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Support Email</label>
            <input required type="email" value={form.store_email} onChange={(e) => setForm({ ...form, store_email: e.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="font-bold text-slate-700">Contact Number</label>
            <input required value={form.contact_number} onChange={(e) => setForm({ ...form, contact_number: e.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Low-Stock Alert Threshold</label>
            <input required type="number" min={1} value={form.low_stock_threshold} onChange={(e) => setForm({ ...form, low_stock_threshold: e.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
          </div>
        </div>

        <div>
          <label className="font-bold text-slate-700">Top Announcement Bar Text</label>
          <input required value={form.announcement_text} onChange={(e) => setForm({ ...form, announcement_text: e.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
        </div>

        <div>
          <label className="font-bold text-slate-700">Store Address</label>
          <textarea rows={2} required value={form.store_address} onChange={(e) => setForm({ ...form, store_address: e.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="font-bold text-slate-700">Standard Shipping Charge (₹)</label>
            <input required type="number" min={0} value={form.shipping_charge} onChange={(e) => setForm({ ...form, shipping_charge: e.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Free Shipping Threshold (₹)</label>
            <input required type="number" min={0} value={form.free_shipping_threshold} onChange={(e) => setForm({ ...form, free_shipping_threshold: e.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
          </div>
        </div>

        <div>
          <label className="font-bold text-slate-700">Return Policy Information</label>
          <textarea rows={2} required value={form.return_policy_info} onChange={(e) => setForm({ ...form, return_policy_info: e.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-500">
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
