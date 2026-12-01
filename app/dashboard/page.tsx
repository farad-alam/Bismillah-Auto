'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getYouTubeId, type Category, type Product, type Video } from '../lib/types';

type Tab = 'products' | 'categories' | 'videos';

const input =
  'w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E7E]/40';
const primaryBtn =
  'bg-[#0A7E7E] text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-[#0A7E7E]/90 disabled:opacity-60 transition-colors text-sm';
const ghostBtn =
  'border border-gray-200 text-gray-700 font-medium px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm';
const card = 'bg-white rounded-2xl shadow-sm border border-gray-100 p-6';

async function api(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

export default function DashboardPage() {
  const [checking, setChecking] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [tab, setTab] = useState<Tab>('products');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);

  const load = useCallback(async () => {
    const [p, c, v] = await Promise.all([
      api('/api/products', 'GET'),
      api('/api/categories', 'GET'),
      api('/api/videos', 'GET'),
    ]);
    setProducts(p);
    setCategories(c);
    setVideos(v);
  }, []);

  useEffect(() => {
    fetch('/api/admin/session')
      .then((r) => r.json())
      .then((d) => setLoggedIn(!!d.loggedIn))
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (loggedIn) load().catch(() => {});
  }, [loggedIn, load]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api('/api/admin/login', 'POST', { password });
      setLoginError('');
      setPassword('');
      setLoggedIn(true);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    }
  }

  async function handleLogout() {
    await api('/api/admin/logout', 'POST');
    setLoggedIn(false);
  }

  if (checking) return <div className="min-h-screen bg-slate-50" />;

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Admin Login</h1>
            <p className="text-gray-500 text-sm mt-1">Bismillah Auto Dashboard</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={input}
                placeholder="••••••••"
                required
              />
            </div>
            {loginError && <p className="text-red-500 text-sm">{loginError}</p>}
            <button type="submit" className={`w-full ${primaryBtn}`}>Sign In</button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'products', label: 'Products', count: products.length },
    { id: 'categories', label: 'Categories', count: categories.length },
    { id: 'videos', label: 'YouTube Videos', count: videos.length },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Bismillah Auto</h1>
          <p className="text-xs text-gray-500">Admin Dashboard</p>
        </div>
        <div className="flex gap-2">
          <a href="/product" target="_blank" className={ghostBtn}>View site</a>
          <button onClick={handleLogout} className={ghostBtn}>Logout</button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                tab === t.id ? 'bg-[#0A7E7E] text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {t.label} <span className="opacity-70">({t.count})</span>
            </button>
          ))}
        </div>

        {tab === 'products' && <ProductsTab products={products} categories={categories} reload={load} />}
        {tab === 'categories' && <CategoriesTab categories={categories} products={products} reload={load} />}
        {tab === 'videos' && <VideosTab videos={videos} reload={load} />}
      </main>
    </div>
  );
}

/* ---------------- Products ---------------- */

const emptyProduct = {
  name: '', brand: '', categoryId: '', price: '', originalPrice: '', warranty: '',
  description: '', images: [] as string[], visible: true,
};

function ProductsTab({ products, categories, reload }: { products: Product[]; categories: Category[]; reload: () => Promise<void> }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyProduct });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  function startEdit(p: Product) {
    setEditingId(p.id);
    setForm({
      name: p.name, brand: p.brand, categoryId: p.categoryId, price: String(p.price),
      originalPrice: String(p.originalPrice), warranty: p.warranty, description: p.description,
      images: p.images, visible: p.visible,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function reset() {
    setEditingId(null);
    setForm({ ...emptyProduct });
    setError('');
  }

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setBusy(true);
    setError('');
    try {
      const urls: string[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('image', file);
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Image upload failed');
        urls.push(data.url);
      }
      setForm((f) => ({ ...f, images: [...f.images, ...urls] }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload = { ...form, price: Number(form.price) || 0, originalPrice: Number(form.originalPrice) || 0 };
      if (editingId) await api('/api/products', 'PUT', { ...payload, id: editingId });
      else await api('/api/products', 'POST', payload);
      reset();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setBusy(false);
    }
  }

  async function remove(p: Product) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    await api('/api/products', 'DELETE', { id: p.id });
    await reload();
  }

  const set = (k: keyof typeof emptyProduct) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <section className={card}>
        <h2 className="text-lg font-bold text-gray-900 mb-6">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input className={input} value={form.name} onChange={set('name')} required placeholder="e.g. Nozor GPS Tracker" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand / Company</label>
              <input className={input} value={form.brand} onChange={set('brand')} placeholder="e.g. Nozor" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select className={input} value={form.categoryId} onChange={set('categoryId')}>
                <option value="">— No category —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Warranty</label>
              <input className={input} value={form.warranty} onChange={set('warranty')} placeholder="e.g. 1 Year Replacement Warranty" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (৳)</label>
              <input type="number" min="0" className={input} value={form.price} onChange={set('price')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Old price (৳) <span className="text-gray-400 font-normal">crossed out</span></label>
              <input type="number" min="0" className={input} value={form.originalPrice} onChange={set('originalPrice')} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea rows={3} className={input} value={form.description} onChange={set('description')} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Images <span className="text-gray-400 font-normal">(first one is the cover)</span></label>
            <div className="flex flex-wrap gap-3">
              {form.images.map((url, i) => (
                <div key={url + i} className="relative">
                  <img src={url} alt="" className="h-24 w-24 object-cover rounded-lg border border-gray-200" />
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs"
                    aria-label="Remove image"
                  >×</button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={busy}
                className="h-24 w-24 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 text-xs hover:border-[#0A7E7E]/50 transition-colors"
              >
                {busy ? 'Uploading…' : '+ Add images'}
              </button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={form.visible} onChange={(e) => setForm((f) => ({ ...f, visible: e.target.checked }))} />
            Show this product on the website
          </label>

          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex gap-3">
            <button type="submit" disabled={busy} className={primaryBtn}>{editingId ? 'Save Changes' : 'Add Product'}</button>
            {editingId && <button type="button" onClick={reset} className={ghostBtn}>Cancel</button>}
          </div>
        </form>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-4">All Products</h2>
        {products.length === 0 ? (
          <div className={`${card} text-center text-gray-400 text-sm`}>No products yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((p) => (
              <div key={p.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm flex flex-col">
                {p.images[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-40 object-cover" /> : <div className="h-40 bg-slate-100" />}
                <div className="p-4 flex-1 flex flex-col">
                  <p className="font-semibold text-gray-900 text-sm">{p.name}</p>
                  <p className="text-xs text-gray-500 mb-1">
                    {categories.find((c) => c.id === p.categoryId)?.name || 'No category'}
                    {!p.visible && <span className="ml-2 text-orange-600">• Hidden</span>}
                  </p>
                  <p className="text-[#0A7E7E] font-bold mb-3">৳{p.price.toLocaleString()}</p>
                  <div className="mt-auto flex gap-2">
                    <button onClick={() => startEdit(p)} className={`${ghostBtn} flex-1`}>Edit</button>
                    <button onClick={() => remove(p)} className="px-4 py-2 rounded-lg text-sm text-red-600 border border-red-100 hover:bg-red-50">Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

/* ---------------- Categories ---------------- */

function CategoriesTab({ categories, products, reload }: { categories: Category[]; products: Product[]; reload: () => Promise<void> }) {
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      if (editingId) await api('/api/categories', 'PUT', { id: editingId, name });
      else await api('/api/categories', 'POST', { name });
      setName('');
      setEditingId(null);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    }
  }

  async function remove(c: Category) {
    setError('');
    if (!confirm(`Delete category "${c.name}"?`)) return;
    try {
      await api('/api/categories', 'DELETE', { id: c.id });
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    }
  }

  return (
    <section className={card}>
      <h2 className="text-lg font-bold text-gray-900 mb-2">Categories</h2>
      <p className="text-sm text-gray-500 mb-5">Use categories for brands or types, e.g. Motolock, Nozor. Visitors can filter products by category.</p>
      <form onSubmit={submit} className="flex gap-3 mb-4">
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Category name" required />
        <button className={primaryBtn}>{editingId ? 'Save' : 'Add'}</button>
        {editingId && <button type="button" onClick={() => { setEditingId(null); setName(''); }} className={ghostBtn}>Cancel</button>}
      </form>
      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
      <ul className="divide-y divide-gray-100">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between py-3 text-sm">
            <span className="text-gray-900 font-medium">
              {c.name} <span className="text-gray-400 font-normal">({products.filter((p) => p.categoryId === c.id).length} products)</span>
            </span>
            <span className="flex gap-2">
              <button onClick={() => { setEditingId(c.id); setName(c.name); }} className={ghostBtn}>Edit</button>
              <button onClick={() => remove(c)} className="px-4 py-2 rounded-lg text-sm text-red-600 border border-red-100 hover:bg-red-50">Delete</button>
            </span>
          </li>
        ))}
        {categories.length === 0 && <li className="py-6 text-center text-gray-400 text-sm">No categories yet.</li>}
      </ul>
    </section>
  );
}

/* ---------------- Videos ---------------- */

function VideosTab({ videos, reload }: { videos: Video[]; reload: () => Promise<void> }) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      if (editingId) await api('/api/videos', 'PUT', { id: editingId, title, youtubeUrl: url });
      else await api('/api/videos', 'POST', { title, youtubeUrl: url });
      setTitle('');
      setUrl('');
      setEditingId(null);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    }
  }

  async function remove(v: Video) {
    if (!confirm('Delete this video?')) return;
    await api('/api/videos', 'DELETE', { id: v.id });
    await reload();
  }

  return (
    <>
      <section className={card}>
        <h2 className="text-lg font-bold text-gray-900 mb-6">{editingId ? 'Edit Video' : 'Add YouTube Video'}</h2>
        <form onSubmit={submit} className="space-y-4">
          <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (optional)" />
          <input className={input} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" required />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex gap-3">
            <button className={primaryBtn}>{editingId ? 'Save Changes' : 'Add Video'}</button>
            {editingId && <button type="button" onClick={() => { setEditingId(null); setTitle(''); setUrl(''); }} className={ghostBtn}>Cancel</button>}
          </div>
        </form>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {videos.map((v) => {
          const id = getYouTubeId(v.youtubeUrl);
          return (
            <div key={v.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
              {id && <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="w-full h-40 object-cover" />}
              <div className="p-4">
                <p className="font-semibold text-gray-900 text-sm truncate mb-3">{v.title || 'Untitled video'}</p>
                <div className="flex gap-2">
                  <button onClick={() => { setEditingId(v.id); setTitle(v.title); setUrl(v.youtubeUrl); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={`${ghostBtn} flex-1`}>Edit</button>
                  <button onClick={() => remove(v)} className="px-4 py-2 rounded-lg text-sm text-red-600 border border-red-100 hover:bg-red-50">Delete</button>
                </div>
              </div>
            </div>
          );
        })}
        {videos.length === 0 && <div className={`${card} text-center text-gray-400 text-sm col-span-full`}>No videos yet.</div>}
      </section>
    </>
  );
}
