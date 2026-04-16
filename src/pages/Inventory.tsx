import { useState, useEffect } from 'react';
import {
  Package, AlertTriangle, CheckCircle, XCircle, Plus, Edit2, Trash2,
  X, Check, RefreshCw, Search, TrendingDown
} from 'lucide-react';
import { InventoryCategory, InventoryStatus, getInventoryStatus } from '../data/mockData';
import { getAuthToken } from '../context/AuthContext';

export interface InventoryItem {
  id: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  unit: string;
  minThreshold: number;
  lastRestocked: string;
}

const API_BASE_URL = 'http://localhost:8080';

const CATEGORIES: InventoryCategory[] = ['Proteins', 'Vegetables', 'Dairy', 'Spices', 'Grains', 'Beverages'];
const STATUS_META: Record<InventoryStatus, { label: string; cls: string; color: string }> = {
  ok:  { label: 'In Stock',  cls: 'badge-success', color: 'var(--success)' },
  low: { label: 'Low Stock', cls: 'badge-warning', color: 'var(--warning)' },
  out: { label: 'Out',       cls: 'badge-error',   color: 'var(--error)' },
};

type ModalMode = 'create' | 'edit' | 'delete' | null;

export default function Inventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [category, setCategory] = useState<InventoryCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Form state
  const [fName, setFName] = useState('');
  const [fCat, setFCat] = useState<InventoryCategory>('Proteins');
  const [fQty, setFQty] = useState(0);
  const [fUnit, setFUnit] = useState('kg');
  const [fMin, setFMin] = useState(0);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };
  const authHeader = () => ({ Authorization: `Bearer ${getAuthToken()}` });

  const fetchInventory = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/inventory`, { headers: authHeader() });
      if (res.ok) setItems(await res.json());
      else showToast('Failed to load inventory');
    } catch { showToast('Could not connect to backend'); }
  };

  useEffect(() => { fetchInventory(); }, []);

  const openCreate = () => {
    setFName(''); setFCat('Proteins'); setFQty(0); setFUnit('kg'); setFMin(0);
    setModalMode('create');
  };
  const openEdit = (item: InventoryItem) => {
    setSelectedItem(item); setFName(item.name); setFCat(item.category);
    setFQty(item.quantity); setFUnit(item.unit); setFMin(item.minThreshold);
    setModalMode('edit');
  };
  const openDelete = (item: InventoryItem) => { setSelectedItem(item); setModalMode('delete'); };

  const handleSave = async () => {
    const payload = {
      name: fName, category: fCat, quantity: fQty, unit: fUnit, minThreshold: fMin
    };
    try {
      if (modalMode === 'create') {
        const res = await fetch(`${API_BASE_URL}/api/admin/inventory`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader() },
          body: JSON.stringify(payload)
        });
        if (res.ok) { showToast(`${fName} added`); fetchInventory(); }
      } else if (modalMode === 'edit' && selectedItem) {
        const res = await fetch(`${API_BASE_URL}/api/admin/inventory/${selectedItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...authHeader() },
          body: JSON.stringify(payload)
        });
        if (res.ok) { showToast(`${fName} updated`); fetchInventory(); }
      }
    } catch { showToast('Network error'); }
    setModalMode(null);
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/inventory/${selectedItem.id}`, {
        method: 'DELETE', headers: authHeader()
      });
      if (res.ok) { showToast(`${selectedItem.name} removed`); fetchInventory(); }
    } catch { showToast('Network error'); }
    setModalMode(null);
  };

  const quickRestock = async (id: string, currentItem: InventoryItem) => {
    const qtyToAdd = (currentItem.minThreshold * 3) - currentItem.quantity;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/inventory/${id}/restock`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ quantity: qtyToAdd > 0 ? qtyToAdd : 10 })
      });
      if (res.ok) { showToast('Restocked!'); fetchInventory(); }
    } catch { showToast('Network error'); }
  };

  const visible = items.filter(i => {
    const matchCat = category === 'all' || i.category === category;
    const q = search.toLowerCase();
    const matchSearch = !q || i.name.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const lowCount = items.filter(i => getInventoryStatus(i as any) === 'low').length;
  const outCount = items.filter(i => getInventoryStatus(i as any) === 'out').length;
  const okCount = items.filter(i => getInventoryStatus(i as any) === 'ok').length;

  return (
    <div className="animate-fade-up">
      {/* Stats */}
      <div className="inv-grid stagger" style={{ marginBottom: 20 }}>
        {[
          { t: 'Total Items', v: items.length, icon: Package, c: 'var(--text)', bg: 'var(--bg-alt)' },
          { t: 'In Stock', v: okCount, icon: CheckCircle, c: 'var(--success)', bg: 'var(--success-light)' },
          { t: 'Low Stock', v: lowCount, icon: TrendingDown, c: 'var(--warning)', bg: 'var(--warning-light)' },
          { t: 'Out of Stock', v: outCount, icon: XCircle, c: 'var(--error)', bg: 'var(--error-light)' },
        ].map((s, i) => (
          <div key={i} className="card card-interactive animate-fade-up inv-stat">
            <div className="inv-stat-icon" style={{ background: s.bg, color: s.c }}><s.icon size={18} /></div>
            <p style={{ fontSize: 26, fontWeight: 900, color: s.c }}>{s.v}</p>
            <p className="kpi-title">{s.t}</p>
          </div>
        ))}
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {/* Toolbar */}
        <div className="flex justify-between items-center" style={{ marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
          <div className="flex gap-3 items-center" style={{ flexWrap: 'wrap' }}>
            <div className="search-field" style={{ width: 240 }}>
              <Search size={15} className="search-icon" />
              <input className="input" placeholder="Search inventory..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="flex gap-1" style={{ flexWrap: 'wrap' }}>
              <button className={`btn btn-sm ${category === 'all' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setCategory('all')}>All</button>
              {CATEGORIES.map(c => (
                <button key={c} className={`btn btn-sm ${category === c ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setCategory(c)}>{c}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary" onClick={openCreate}><Plus size={14} /> Add Item</button>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead><tr>
              <th>Item</th><th>Category</th><th>Quantity</th><th>Stock Level</th><th>Status</th><th>Last Restocked</th><th style={{ textAlign: 'right' }}>Actions</th>
            </tr></thead>
            <tbody>
              {visible.map(item => {
                const status = getInventoryStatus(item as any);
                const meta = STATUS_META[status];
                const levelPct = item.minThreshold > 0 ? Math.min(100, Math.round((item.quantity / (item.minThreshold * 3)) * 100)) : 100;
                const barColor = status === 'ok' ? 'var(--success)' : status === 'low' ? 'var(--warning)' : 'var(--error)';
                // format date "2026-03-25T11:22:33" to "2026-03-25"
                const dateStr = item.lastRestocked ? item.lastRestocked.split('T')[0] : '-';
                return (
                  <tr key={item.id}>
                    <td><span style={{ fontWeight: 600 }}>{item.name}</span></td>
                    <td><span className="badge badge-muted">{item.category}</span></td>
                    <td>
                      <span style={{ fontWeight: 700, color: meta.color }}>{item.quantity}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 3 }}>{item.unit}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-light)', marginLeft: 6 }}>min: {item.minThreshold}</span>
                    </td>
                    <td style={{ minWidth: 100 }}>
                      <div className="inv-level-bar">
                        <div className="inv-level-fill" style={{ width: `${levelPct}%`, background: barColor }} />
                      </div>
                    </td>
                    <td><span className={`badge ${meta.cls}`}>{meta.label}</span></td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{dateStr}</td>
                    <td>
                      <div className="flex gap-1 justify-end">
                        {status !== 'ok' && (
                          <button className="btn btn-success btn-sm" onClick={() => quickRestock(item.id, item)} title="Quick Restock">
                            <RefreshCw size={12} /> Restock
                          </button>
                        )}
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(item)} title="Edit"><Edit2 size={13} /></button>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openDelete(item)} title="Delete" style={{ color: 'var(--error)' }}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {visible.length === 0 && <div className="empty-state"><div className="empty-icon"><Package size={40} /></div><h4>No items found</h4><p>Try a different filter or add inventory</p></div>}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{modalMode === 'create' ? 'Add Inventory Item' : `Edit ${selectedItem?.name}`}</span>
              <button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Item Name</label>
                <input className="input" placeholder="e.g. Chicken Breast" value={fName} onChange={e => setFName(e.target.value)} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="input select" value={fCat} onChange={e => setFCat(e.target.value as InventoryCategory)}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Unit</label>
                  <select className="input select" value={fUnit} onChange={e => setFUnit(e.target.value)}>
                    {['kg', 'L', 'cans', 'pcs', 'packs'].map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Quantity</label>
                  <input className="input" type="number" min={0} step={0.5} value={fQty} onChange={e => setFQty(Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Min Threshold</label>
                  <input className="input" type="number" min={0} step={0.5} value={fMin} onChange={e => setFMin(Number(e.target.value))} />
                </div>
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

      {/* Delete Modal */}
      {modalMode === 'delete' && selectedItem && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header"><span className="modal-title">Remove Item</span><button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button></div>
            <div className="modal-body">
              <div className="delete-confirm-body">
                <div className="delete-confirm-icon"><Trash2 size={24} /></div>
                <p className="delete-confirm-text">Remove {selectedItem.name}?</p>
                <p className="delete-confirm-sub">This will remove it from your inventory.</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalMode(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}><Trash2 size={13} /> Remove</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast-container"><div className="toast toast-success"><Check size={16} className="toast-icon" />{toast}</div></div>}
    </div>
  );
}
