import { useEffect, useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import {
  deleteAdminProduct,
  fetchAdminDashboardData,
  saveAdminProduct,
  toggleProductFlag,
  uploadMediaFile,
} from '../../services/adminService.js';
import { formatINR } from '../../utils/formatters.js';

const EMPTY_FORM = {
  sku: '',
  name: '',
  category_id: '',
  brand_id: '',
  subcategory: '',
  short_description: '',
  description: '',
  price: '',
  original_price: '',
  stock_quantity: 20,
  thumbnail_url: '',
  extra_images: [],
  warranty_info: '1 Year Manufacturer Warranty',
  return_policy: '7 Days Easy Replacement & Return',
  delivery_info: 'Free delivery in 2-4 business days across India',
  is_featured: false,
  is_trending: false,
  is_best_seller: false,
  is_new_arrival: false,
  is_exclusive_deal: false,
  is_active: true,
  specifications: [{ spec_key: '', spec_value: '' }],
  variants: [{ variant_type: 'Color', variant_value: '', price_delta: 0 }],
  passport: {
    country_of_origin: 'India',
    manufacturer: '',
    materials: '',
    warranty_terms: '1 Year Brand Warranty',
    care_instructions: 'Clean with soft dry cloth.',
    sustainability_info: 'FSC-certified recyclable packaging',
  },
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState('');

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetchAdminDashboardData();
      setProducts(res.products);
      setCategories(res.categories);
      setBrands(res.brands);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter && p.category_id !== catFilter) return false;
      if (q && !`${p.name} ${p.sku} ${p.brand?.name || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, search, catFilter]);

  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function openCreate() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sku: `NXR-NEW-${Math.floor(100 + Math.random() * 899)}`,
      category_id: categories[0]?.id || '',
      brand_id: brands[0]?.id || '',
    });
    setModalOpen(true);
  }

  function openEdit(prod) {
    setEditingId(prod.id);
    setForm({
      sku: prod.sku,
      name: prod.name,
      category_id: prod.category_id || '',
      brand_id: prod.brand_id || '',
      subcategory: prod.subcategory || '',
      short_description: prod.short_description || '',
      description: prod.description || '',
      price: prod.price,
      original_price: prod.original_price,
      stock_quantity: prod.stock_quantity,
      thumbnail_url: prod.thumbnail_url,
      extra_images: (prod.images || [])
        .map((i) => i.image_url)
        .filter((url) => url !== prod.thumbnail_url),
      warranty_info: prod.warranty_info || '',
      return_policy: prod.return_policy || '',
      delivery_info: prod.delivery_info || '',
      is_featured: prod.is_featured,
      is_trending: prod.is_trending,
      is_best_seller: prod.is_best_seller,
      is_new_arrival: prod.is_new_arrival,
      is_exclusive_deal: prod.is_exclusive_deal,
      is_active: prod.is_active,
      specifications:
        prod.specifications?.length > 0
          ? prod.specifications.map((s) => ({ spec_key: s.spec_key, spec_value: s.spec_value }))
          : [{ spec_key: '', spec_value: '' }],
      variants:
        prod.variants?.length > 0
          ? prod.variants.map((v) => ({
              variant_type: v.variant_type,
              variant_value: v.variant_value,
              price_delta: v.price_delta,
            }))
          : [{ variant_type: 'Color', variant_value: '', price_delta: 0 }],
      passport: prod.passport || EMPTY_FORM.passport,
    });
    setModalOpen(true);
  }

  async function handleFileUpload(e, target = 'main') {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, 'products');
      if (target === 'main') {
        setForm((prev) => ({ ...prev, thumbnail_url: url }));
      } else {
        setForm((prev) => ({ ...prev, extra_images: [...prev.extra_images, url] }));
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveAdminProduct(form, editingId);
      setModalOpen(false);
      await loadData();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(prod) {
    if (!confirm(`Delete product "${prod.name}"? Order history snapshots will be preserved.`)) return;
    try {
      await deleteAdminProduct(prod.id, prod.name);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  }

  async function quickToggle(prod, field) {
    try {
      await toggleProductFlag(prod.id, { [field]: !prod[field] }, prod.name);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-950">Product Catalog ({filtered.length})</h2>
          <p className="text-xs text-slate-500">Manage SKUs, pricing, images, variants, specifications, and Product Passports.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {feedback && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{feedback}</div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by product name, SKU, or brand..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="p-3.5">Product</th>
              <th className="p-3.5">Category / Brand</th>
              <th className="p-3.5">Price</th>
              <th className="p-3.5">Stock</th>
              <th className="p-3.5">Flags</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">Loading products...</td>
              </tr>
            ) : (
              paged.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <img src={p.thumbnail_url} alt={p.name} className="h-11 w-11 rounded-lg object-cover bg-slate-100" />
                      <div>
                        <p className="font-bold text-slate-900 line-clamp-1">{p.name}</p>
                        <p className="font-mono text-[11px] text-slate-400">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold text-slate-800">{p.category?.name || '—'}</p>
                    <p className="text-slate-500">{p.brand?.name || '—'}</p>
                  </td>
                  <td className="p-3.5">
                    <p className="font-bold text-slate-950">{formatINR(p.price)}</p>
                    {p.discount_percentage > 0 && (
                      <p className="text-[11px] text-emerald-700">{p.discount_percentage}% off</p>
                    )}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-bold ${
                        p.stock_quantity === 0
                          ? 'bg-rose-100 text-rose-700'
                          : p.stock_quantity <= 8
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {p.stock_quantity}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1">
                      {[
                        ['is_featured', 'Featured'],
                        ['is_trending', 'Trending'],
                        ['is_active', 'Active'],
                      ].map(([field, label]) => (
                        <button
                          key={field}
                          type="button"
                          onClick={() => quickToggle(p, field)}
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            p[field]
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
                        title="Edit"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-display text-xl font-extrabold text-slate-950">
                {editingId ? 'Edit Product' : 'Create New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-5 text-xs">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">SKU *</label>
                  <input
                    required
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="font-bold text-slate-700">Category *</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700">Brand *</label>
                  <select
                    value={form.brand_id}
                    onChange={(e) => setForm({ ...form, brand_id: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700">Subcategory</label>
                  <input
                    type="text"
                    value={form.subcategory}
                    onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="font-bold text-slate-700">Selling Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Original MRP (₹) *</label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.original_price}
                    onChange={(e) => setForm({ ...form, original_price: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Stock Quantity *</label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.stock_quantity}
                    onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Thumbnail & Supabase Storage Upload */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-bold text-slate-800">Primary Product Image *</label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-600">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload to Supabase Storage'}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'main')} />
                  </label>
                </div>
                <input
                  required
                  type="url"
                  value={form.thumbnail_url}
                  onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <div className="flex items-center justify-between pt-2">
                  <span className="font-bold text-slate-700">Additional Gallery Images ({form.extra_images.length})</span>
                  <label className="cursor-pointer text-xs font-bold text-blue-600 hover:underline">
                    + Upload Extra Image
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'extra')} />
                  </label>
                </div>
                {form.extra_images.map((url, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="url"
                      value={url}
                      onChange={(e) => {
                        const next = [...form.extra_images];
                        next[idx] = e.target.value;
                        setForm({ ...form, extra_images: next });
                      }}
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, extra_images: form.extra_images.filter((_, i) => i !== idx) })
                      }
                      className="text-rose-600 font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="font-bold text-slate-700">Short Summary</label>
                <input
                  type="text"
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700">Full Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              {/* Specifications */}
              <div className="rounded-2xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Specifications</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        specifications: [...form.specifications, { spec_key: '', spec_value: '' }],
                      })
                    }
                    className="font-bold text-blue-600"
                  >
                    + Add Spec
                  </button>
                </div>
                {form.specifications.map((s, idx) => (
                  <div key={idx} className="grid grid-cols-5 gap-2">
                    <input
                      placeholder="Key (e.g. Display)"
                      value={s.spec_key}
                      onChange={(e) => {
                        const next = [...form.specifications];
                        next[idx].spec_key = e.target.value;
                        setForm({ ...form, specifications: next });
                      }}
                      className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5"
                    />
                    <input
                      placeholder="Value"
                      value={s.spec_value}
                      onChange={(e) => {
                        const next = [...form.specifications];
                        next[idx].spec_value = e.target.value;
                        setForm({ ...form, specifications: next });
                      }}
                      className="col-span-3 rounded-lg border border-slate-200 px-2.5 py-1.5"
                    />
                  </div>
                ))}
              </div>

              {/* Product Passport */}
              <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
                <span className="font-bold text-slate-800">Product Passport (Demonstration Metadata)</span>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    placeholder="Country of Origin"
                    value={form.passport.country_of_origin}
                    onChange={(e) =>
                      setForm({ ...form, passport: { ...form.passport, country_of_origin: e.target.value } })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2"
                  />
                  <input
                    placeholder="Manufacturer"
                    value={form.passport.manufacturer}
                    onChange={(e) =>
                      setForm({ ...form, passport: { ...form.passport, manufacturer: e.target.value } })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2"
                  />
                  <input
                    placeholder="Materials"
                    value={form.passport.materials}
                    onChange={(e) =>
                      setForm({ ...form, passport: { ...form.passport, materials: e.target.value } })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2"
                  />
                  <input
                    placeholder="Sustainability Info"
                    value={form.passport.sustainability_info}
                    onChange={(e) =>
                      setForm({ ...form, passport: { ...form.passport, sustainability_info: e.target.value } })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-4">
                {[
                  ['is_featured', 'Featured'],
                  ['is_trending', 'Trending'],
                  ['is_best_seller', 'Best Seller'],
                  ['is_new_arrival', 'New Arrival'],
                  ['is_exclusive_deal', 'Exclusive Deal'],
                  ['is_active', 'Active (Published)'],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center gap-1.5 font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(form[key])}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                      className="accent-blue-600"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-500"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
