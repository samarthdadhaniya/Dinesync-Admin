import { useState, useEffect } from 'react';
import { Search, ToggleLeft, ToggleRight, Star, Flame, Plus, Edit2, Trash2, X, Check } from 'lucide-react';
import { getAuthToken } from '../context/AuthContext';

const CATEGORIES = ['All', 'Burgers', 'Pizza', 'Pasta', 'Curries', 'Rice', 'Desserts', 'Drinks', 'Sides', 'Salads', 'Starters'];
const fmtCurrency = (n: number) => '₹' + n.toLocaleString('en-IN');

const API_BASE_URL = 'http://localhost:8080';

// ─── Types ─────────────────────────────────────────────────────────────────

interface MenuItem {
  id: string;
  restaurantId?: string;
  name: string;
  description: string;
  price: number;
  category: string;
  emoji: string;
  rating: number;
  prepTime: string;
  calories: number;
  popular: boolean;
  availability: 'available' | 'unavailable';
  tag?: string;
}

type ModalMode = 'create' | 'edit' | 'delete' | null;

export default function Menu() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Form state
  const [fName, setFName] = useState('');
  const [fDesc, setFDesc] = useState('');
  const [fPrice, setFPrice] = useState(0);
  const [fCategory, setFCategory] = useState('Burgers');
  const [fEmoji, setFEmoji] = useState('🍔');
  const [fPrepTime, setFPrepTime] = useState('15 min');
  const [fCalories, setFCalories] = useState(400);
  const [fPopular, setFPopular] = useState(false);
  const [fTag, setFTag] = useState('');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  // ─── API Helpers ──────────────────────────────────────────────────────────

  const authHeader = () => ({ Authorization: `Bearer ${getAuthToken()}` });

  const fetchMenu = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/menu`, { headers: authHeader() });
      if (res.ok) setItems(await res.json());
      else showToast('Failed to load menu');
    } catch {
      showToast('Could not connect to backend');
    }
  };

  useEffect(() => { fetchMenu(); }, []);

  // ─── Modal Openers ────────────────────────────────────────────────────────

  const openCreate = () => {
    setFName(''); setFDesc(''); setFPrice(299); setFCategory('Burgers');
    setFEmoji('🍔'); setFPrepTime('15 min'); setFCalories(400); setFPopular(false); setFTag('');
    setModalMode('create');
  };

  const openEdit = (item: MenuItem) => {
    setSelectedItem(item);
    setFName(item.name); setFDesc(item.description); setFPrice(item.price);
    setFCategory(item.category); setFEmoji(item.emoji); setFPrepTime(item.prepTime);
    setFCalories(item.calories); setFPopular(item.popular); setFTag(item.tag || '');
    setModalMode('edit');
  };

  const openDelete = (item: MenuItem) => { setSelectedItem(item); setModalMode('delete'); };

  // ─── CRUD Actions ─────────────────────────────────────────────────────────

  const toggleAvailability = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/menu/${id}/availability`, {
        method: 'PUT', headers: authHeader()
      });
      if (res.ok) {
        const updated = await res.json();
        setItems(items.map(i => i.id === id ? updated : i));
      } else showToast('Failed to update availability');
    } catch { showToast('Network error'); }
  };

  const handleSave = async () => {
    const payload = {
      name: fName, description: fDesc, price: fPrice, category: fCategory,
      emoji: fEmoji, prepTime: fPrepTime, calories: fCalories,
      popular: fPopular, tag: fTag || null
    };

    try {
      if (modalMode === 'create') {
        const res = await fetch(`${API_BASE_URL}/api/menu`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader() },
          body: JSON.stringify(payload)
        });
        if (res.ok) { showToast('Menu item created'); fetchMenu(); }
        else showToast('Failed to create item');
      } else if (modalMode === 'edit' && selectedItem) {
        const res = await fetch(`${API_BASE_URL}/api/menu/${selectedItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...authHeader() },
          body: JSON.stringify(payload)
        });
        if (res.ok) { showToast('Menu item updated'); fetchMenu(); }
        else showToast('Failed to update item');
      }
    } catch { showToast('Network error'); }
    setModalMode(null);
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/menu/${selectedItem.id}`, {
        method: 'DELETE', headers: authHeader()
      });
      if (res.ok) {
        setItems(items.filter(i => i.id !== selectedItem.id));
        showToast('Menu item deleted');
      } else showToast('Failed to delete item');
    } catch { showToast('Network error'); }
    setModalMode(null);
  };

  // ─── Filtered View ────────────────────────────────────────────────────────

  const visible = items.filter(it => {
    const matchCat = category === 'All' || it.category === category;
    const q = search.toLowerCase();
    const matchSearch = !q || it.name.toLowerCase().includes(q) || it.category.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const availableCount = items.filter(i => i.availability === 'available').length;

  return (
    <div className="animate-fade-up">
      {/* Stats */}
      <div className="flex gap-3 stagger" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        {[
          { t: 'Total Items', v: items.length, c: 'var(--text)' },
          { t: 'Available',   v: availableCount, c: 'var(--success)' },
          { t: 'Unavailable', v: items.length - availableCount, c: 'var(--error)' },
          { t: 'Categories',  v: CATEGORIES.length - 1, c: 'var(--accent)' },
        ].map((s, i) => (
          <div key={i} className="card card-interactive animate-fade-up" style={{ padding: '12px 20px', flex: 1, minWidth: 140 }}>
            <p className="kpi-title">{s.t}</p>
            <p style={{ fontSize: 22, fontWeight: 800, color: s.c }}>{s.v}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex gap-3 items-center" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
        <div className="search-field" style={{ width: 260 }}>
          <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
          <input className="input" placeholder="Search menu items..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="menu-cat-pills">
          {CATEGORIES.map(c => (
            <button key={c} className={`cat-pill${category === c ? ' active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={14} /> Add Item</button>
      </div>

      {/* Grid */}
      <div className="menu-grid stagger">
        {visible.map(item => (
          <div key={item.id} className={`menu-card animate-fade-up${item.availability === 'unavailable' ? ' unavailable' : ''}`}>
            <div className="menu-card-top">
              <div className="menu-emoji">{item.emoji}</div>
              <div className="menu-tags">
                {item.popular && <span className="badge badge-warning" style={{ fontSize: 10 }}><Flame size={9} /> Popular</span>}
                {item.tag && <span className="badge badge-primary" style={{ fontSize: 10 }}>{item.tag}</span>}
              </div>
            </div>
            <div className="menu-card-body">
              <p className="menu-name">{item.name}</p>
              <p className="menu-desc">{item.description}</p>
              <div className="menu-meta">
                <span className="menu-rating"><Star size={11} fill="currentColor" /> {item.rating?.toFixed(1)}</span>
                <span className="menu-prep">{item.prepTime}</span>
                <span className="menu-cal">{item.calories} cal</span>
              </div>
            </div>
            <div className="menu-card-footer">
              <span className="menu-price">{fmtCurrency(item.price)}</span>
              <div className="flex gap-1 items-center">
                <button className={`avail-toggle ${item.availability}`} onClick={() => toggleAvailability(item.id)}>
                  {item.availability === 'available' ? <><ToggleRight size={18} /> On</> : <><ToggleLeft size={18} /> Off</>}
                </button>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(item)} title="Edit"><Edit2 size={13} /></button>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openDelete(item)} title="Delete" style={{ color: 'var(--error)' }}><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {visible.length === 0 && <div className="empty-state card"><div className="empty-icon" style={{ fontSize: 40 }}>🍽️</div><h4>No items found</h4><p>Try a different search or add a new item</p></div>}

      {/* ─── Create / Edit Modal ─── */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel modal-wide" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{modalMode === 'create' ? 'Add Menu Item' : `Edit ${selectedItem?.name}`}</span>
              <button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group" style={{ maxWidth: 80 }}>
                  <label className="form-label">Emoji</label>
                  <input className="input" style={{ textAlign: 'center', fontSize: 20 }} value={fEmoji} onChange={e => setFEmoji(e.target.value)} />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Name</label>
                  <input className="input" placeholder="Item name" value={fName} onChange={e => setFName(e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="input textarea" placeholder="Short description..." value={fDesc} onChange={e => setFDesc(e.target.value)} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <input className="input" type="number" min={0} value={fPrice} onChange={e => setFPrice(Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="input select" value={fCategory} onChange={e => setFCategory(e.target.value)}>
                    {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Prep Time</label>
                  <input className="input" placeholder="e.g. 15 min" value={fPrepTime} onChange={e => setFPrepTime(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Calories</label>
                  <input className="input" type="number" min={0} value={fCalories} onChange={e => setFCalories(Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Tag (optional)</label>
                  <input className="input" placeholder="e.g. Best Seller" value={fTag} onChange={e => setFTag(e.target.value)} />
                </div>
              </div>
              <div className="flex items-center gap-3" style={{ padding: '4px 0' }}>
                <label className="form-label" style={{ margin: 0 }}>Popular</label>
                <label className="toggle-switch">
                  <input type="checkbox" checked={fPopular} onChange={e => setFPopular(e.target.checked)} />
                  <span className="toggle-slider" />
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalMode(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={!fName.trim()}>
                {modalMode === 'create' ? <><Plus size={13} /> Add Item</> : <><Check size={13} /> Save</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Modal ─── */}
      {modalMode === 'delete' && selectedItem && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header"><span className="modal-title">Delete Item</span><button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button></div>
            <div className="modal-body">
              <div className="delete-confirm-body">
                <div className="delete-confirm-icon"><Trash2 size={24} /></div>
                <p className="delete-confirm-text">Delete "{selectedItem.name}"?</p>
                <p className="delete-confirm-sub">This will remove the item from your menu.</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalMode(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}><Trash2 size={13} /> Delete</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast-container"><div className="toast toast-success"><Check size={16} className="toast-icon" />{toast}</div></div>}
    </div>
  );
}
