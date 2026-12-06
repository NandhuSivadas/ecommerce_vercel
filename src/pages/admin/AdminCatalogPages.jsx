import { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  deleteAdminBrand,
  deleteAdminCategory,
  fetchAdminDashboardData,
  saveAdminBrand,
  saveAdminCategory,
  uploadMediaFile,
} from '../../services/adminService.js';

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    image_url: '',
    subcategories: '',
    sort_order: 0,
    is_active: true,
  });

  async function load() {
    setLoading(true);
    try {
      const res = await fetchAdminDashboardData();
      setCategories(res.categories);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openNew() {
    setEditingId(null);
    setForm({
      name: '',
      slug: '',
      description: '',
      image_url: '',
      subcategories: '',
      sort_order: categories.length + 1,
      is_active: true,
    });
    setModalOpen(true);
  }

  function openEdit(cat) {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      image_url: cat.image_url || '',
      subcategories: (cat.subcategories || []).join(', '),
      sort_order: cat.sort_order || 0,
      is_active: cat.is_active !== false,
    });
    setModalOpen(true);
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, 'categories');
      setForm((prev) => ({ ...prev, image_url: url }));
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      await saveAdminCategory(form, editingId);
      setModalOpen(false);
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete(cat) {
    if (!confirm(`Delete category "${cat.name}"? Existing products & orders will be preserved safely.`)) return;
    try {
      await deleteAdminCategory(cat.id, cat.name);
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-950">Categories ({categories.length})</h2>
          <p className="text-xs text-slate-500">Organize catalog departments, imagery, and subcategories.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <div key={cat.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white flex flex-col">
              <div className="h-36 bg-slate-100">
                {cat.image_url && <img src={cat.image_url} alt={cat.name} className="h-full w-full object-cover" />}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-slate-950">{cat.name}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      cat.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {cat.is_active ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">{cat.description}</p>
                <div className="mt-auto flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form onSubmit={handleSave} className="w-full max-w-lg rounded-3xl bg-white p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{editingId ? 'Edit Category' : 'Add Category'}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <input
              required
              placeholder="Category Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              placeholder="Subcategories (comma-separated)"
              value={form.subcategories}
              onChange={(e) => setForm({ ...form, subcategories: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold">Category Image</span>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-950 px-3 py-1.5 text-white">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? 'Uploading...' : 'Upload Image'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                </label>
              </div>
              <input
                type="url"
                placeholder="https://..."
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <label className="flex items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              Active &amp; Visible on Storefront
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-bold">Cancel</button>
              <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2 font-bold text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminBrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ name: '', country: 'India', description: '', logo_url: '', is_active: true });

  async function load() {
    setLoading(true);
    try {
      const res = await fetchAdminDashboardData();
      setBrands(res.brands);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleLogoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, 'brands');
      setForm((prev) => ({ ...prev, logo_url: url }));
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      await saveAdminBrand(form, editingId);
      setModalOpen(false);
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete(b) {
    if (!confirm(`Delete brand "${b.name}"?`)) return;
    try {
      await deleteAdminBrand(b.id, b.name);
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-950">Brands ({brands.length})</h2>
          <p className="text-xs text-slate-500">Manage partner brands and brand logos.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm({ name: '', country: 'India', description: '', logo_url: '', is_active: true });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          Add Brand
        </button>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((b) => (
            <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 font-display text-sm font-extrabold text-slate-700">
                  {b.logo_url ? <img src={b.logo_url} alt={b.name} className="h-full w-full object-contain" /> : b.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-950">{b.name}</h3>
                  <p className="text-[11px] font-semibold text-blue-600">{b.country}</p>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">{b.description}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(b.id);
                    setForm({ name: b.name, country: b.country || 'India', description: b.description || '', logo_url: b.logo_url || '', is_active: b.is_active !== false });
                    setModalOpen(true);
                  }}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b)}
                  className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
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
              <h3 className="font-display text-lg font-bold">{editingId ? 'Edit Brand' : 'Add Brand'}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <input
              required
              placeholder="Brand Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              placeholder="Country (e.g. India, Japan)"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold">Brand Logo (Optional)</span>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-950 px-3 py-1.5 text-white">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? 'Uploading...' : 'Upload Logo'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                </label>
              </div>
              <input
                type="url"
                placeholder="https://..."
                value={form.logo_url}
                onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-bold">Cancel</button>
              <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2 font-bold text-white">Save Brand</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
