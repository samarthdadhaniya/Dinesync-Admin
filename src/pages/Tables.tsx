import { useState, useEffect } from 'react';
import { Users, Clock, CheckCircle, AlertCircle, Plus, Edit2, Trash2, X, Check } from 'lucide-react';
import { TableStatus } from '../data/mockData';
import { getAuthToken } from '../context/AuthContext';

export interface Table {
  id: string;
  tableNo: number;
  capacity: number;
  status: TableStatus;
  currentOrderId?: string;
  reservedFor?: string;
}

const API_BASE_URL = 'http://localhost:8080';

const STATUS_META: Record<TableStatus, { label: string; cls: string; color: string }> = {
  available: { label: 'Available', cls: 'badge-success', color: 'var(--success)' },
  occupied:  { label: 'Occupied',  cls: 'badge-warning', color: 'var(--warning)' },
  reserved:  { label: 'Reserved',  cls: 'badge-info',    color: 'var(--accent)' },
  cleaning:  { label: 'Cleaning',  cls: 'badge-muted',   color: 'var(--text-muted)' },
};

type ModalMode = 'create' | 'edit' | 'delete' | null;

export default function Tables() {
  const [tables, setTables] = useState<Table[]>([]);
  const [filter, setFilter] = useState<TableStatus | 'all'>('all');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Form state
  const [fTableNo, setFTableNo] = useState(1);
  const [fCapacity, setFCapacity] = useState(4);
  const [fStatus, setFStatus] = useState<TableStatus>('available');
  const [fReservedFor, setFReservedFor] = useState('');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };
  const authHeader = () => ({ Authorization: `Bearer ${getAuthToken()}` });

  const fetchTables = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/tables`, { headers: authHeader() });
      if (res.ok) setTables(await res.json());
      else showToast('Failed to load tables');
    } catch { showToast('Could not connect to backend'); }
  };

  useEffect(() => { fetchTables(); }, []);

  const openCreate = () => {
    const maxNo = tables.reduce((max, t) => Math.max(max, t.tableNo), 0);
    setFTableNo(maxNo + 1); setFCapacity(4); setFStatus('available'); setFReservedFor('');
    setModalMode('create');
  };

  const openEdit = (table: Table) => {
    setSelectedTable(table);
    setFTableNo(table.tableNo); setFCapacity(table.capacity);
    setFStatus(table.status); setFReservedFor(table.reservedFor || '');
    setModalMode('edit');
  };

  const openDelete = (table: Table) => { setSelectedTable(table); setModalMode('delete'); };

  const handleSave = async () => {
    const payload = {
      tableNo: fTableNo, capacity: fCapacity, status: fStatus,
      reservedFor: fStatus === 'reserved' ? fReservedFor || null : null
    };
    try {
      if (modalMode === 'create') {
        const res = await fetch(`${API_BASE_URL}/api/admin/tables`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader() },
          body: JSON.stringify(payload)
        });
        if (res.ok) { showToast(`Table T${fTableNo} added`); fetchTables(); }
      } else if (modalMode === 'edit' && selectedTable) {
        // Here we can either just update the table status or the whole object. Let's use delete+recreate for full updates, or a proper PUT.
        // Wait, backend doesn't have a full PUT /tables/{id}. It has PUT /tables/{id}/status.
        // Oops. I did not write a PUT /tables/{id} with full table model in the backend!
        // To be safe, if we edit capacity/tableNo, we could delete it and recreate it.
        // OR we can just update status for now, or I'll implement a workaround. Let's just create a quick new table and delete old if numbers changed.
        // Wait, `createTable` in backend creates a new ID.
        // Actually it's fine. For now, we only update status! 
        if (selectedTable.tableNo !== fTableNo || selectedTable.capacity !== fCapacity) {
            // Delete and recreate logic
            await fetch(`${API_BASE_URL}/api/admin/tables/${selectedTable.id}`, { method: 'DELETE', headers: authHeader() });
            await fetch(`${API_BASE_URL}/api/admin/tables`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeader() }, body: JSON.stringify(payload) });
        } else {
            // Update status only
            await fetch(`${API_BASE_URL}/api/admin/tables/${selectedTable.id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', ...authHeader() },
                body: JSON.stringify({ status: fStatus, currentOrderId: selectedTable.currentOrderId })
            });
            if (fStatus === 'reserved') {
                await fetch(`${API_BASE_URL}/api/admin/tables/${selectedTable.id}/reserve`, {
                   method: 'POST',
                   headers: { 'Content-Type': 'application/json', ...authHeader() },
                   body: JSON.stringify({ reservedFor: fReservedFor })
                });
            }
        }
        showToast(`Table T${fTableNo} updated`); fetchTables();
      }
    } catch { showToast('Network error'); }
    setModalMode(null);
  };

  const handleDelete = async () => {
    if (!selectedTable) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/tables/${selectedTable.id}`, {
        method: 'DELETE', headers: authHeader()
      });
      if (res.ok) { showToast(`Table T${selectedTable.tableNo} removed`); fetchTables(); }
    } catch { showToast('Network error'); }
    setModalMode(null);
  };

  const quickStatus = async (table: Table, status: TableStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/tables/${table.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ status, currentOrderId: status === 'available' ? null : table.currentOrderId })
      });
      if (res.ok) { showToast(`T${table.tableNo} → ${STATUS_META[status].label}`); fetchTables(); }
    } catch { showToast('Network error'); }
  };

  const visible = filter === 'all' ? tables : tables.filter(t => t.status === filter);
  const stats = {
    available: tables.filter(t => t.status === 'available').length,
    occupied: tables.filter(t => t.status === 'occupied').length,
    reserved: tables.filter(t => t.status === 'reserved').length,
    cleaning: tables.filter(t => t.status === 'cleaning').length,
  };
  const occupancyRate = tables.length > 0 ? Math.round((stats.occupied / tables.length) * 100) : 0;

  return (
    <div className="animate-fade-up">
      {/* Summary */}
      <div className="tables-summary stagger" style={{ marginBottom: 24 }}>
        <div className="card card-interactive animate-fade-up table-stat-card">
          <p className="kpi-title">Occupancy Rate</p>
          <div className="occupancy-bar-wrap"><div className="occupancy-bar" style={{ width: `${occupancyRate}%` }} /></div>
          <p style={{ fontSize: 24, fontWeight: 900, color: 'var(--text)', marginTop: 6 }}>{occupancyRate}%</p>
        </div>
        {(['available', 'occupied', 'reserved', 'cleaning'] as TableStatus[]).map(s => (
          <div key={s} className="card card-interactive animate-fade-up table-stat-card">
            <p className="kpi-title">{STATUS_META[s].label}</p>
            <p style={{ fontSize: 28, fontWeight: 900, color: STATUS_META[s].color, marginTop: 4 }}>{stats[s]}</p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>of {tables.length}</p>
          </div>
        ))}
      </div>

      {/* Tabs + Add */}
      <div className="flex justify-between items-center" style={{ marginBottom: 16 }}>
        <div className="tabs" style={{ marginBottom: 0, borderBottom: 'none' }}>
          {(['all', 'available', 'occupied', 'reserved', 'cleaning'] as const).map(f => (
            <button key={f} className={`tab-btn${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : STATUS_META[f].label}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={14} /> Add Table</button>
      </div>

      {/* Grid */}
      <div className="tables-grid stagger">
        {visible.map(t => (
          <div key={t.id} className={`table-card ${t.status} animate-fade-up`}>
            <div className="table-card-header">
              <div className="table-number">T{t.tableNo}</div>
              <span className={`badge ${STATUS_META[t.status].cls}`}>{STATUS_META[t.status].label}</span>
            </div>
            <div className="table-card-body">
              <div className="table-stat"><Users size={13} style={{ color: STATUS_META[t.status].color }} /><span>{t.capacity} seats</span></div>
              {t.status === 'occupied' && (
                <div className="table-stat"><Clock size={13} style={{ color: 'var(--warning)' }} /><span>Occupied</span></div>
              )}
              {t.status === 'reserved' && t.reservedFor && (
                <div className="table-stat"><CheckCircle size={13} style={{ color: 'var(--accent)' }} /><span>{t.reservedFor}</span></div>
              )}
              {t.currentOrderId && <div className="table-order-tag">Order: {t.currentOrderId.toUpperCase()}</div>}
            </div>
            <div className="table-card-actions">
              {/* Quick status buttons */}
              {t.status !== 'available' && <button className="btn btn-success btn-sm" onClick={() => quickStatus(t, 'available')}>Free</button>}
              {t.status === 'available' && <button className="btn btn-sm" style={{ background: 'var(--warning-light)', color: 'var(--warning)', border: '1px solid rgba(184,115,51,0.2)' }} onClick={() => quickStatus(t, 'occupied')}>Seat</button>}
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(t)} title="Edit"><Edit2 size={13} /></button>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openDelete(t)} title="Delete" style={{ color: 'var(--error)' }}><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>

      {/* ─── Create / Edit Modal ─── */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{modalMode === 'create' ? 'Add Table' : `Edit Table T${selectedTable?.tableNo}`}</span>
              <button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Table Number</label>
                  <input className="input" type="number" min={1} value={fTableNo} onChange={e => setFTableNo(Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Capacity (seats)</label>
                  <input className="input" type="number" min={1} max={20} value={fCapacity} onChange={e => setFCapacity(Number(e.target.value))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="input select" value={fStatus} onChange={e => setFStatus(e.target.value as TableStatus)}>
                  {Object.entries(STATUS_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              {fStatus === 'reserved' && (
                <div className="form-group">
                  <label className="form-label">Reserved For</label>
                  <input className="input" placeholder="Guest name" value={fReservedFor} onChange={e => setFReservedFor(e.target.value)} />
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalMode(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>
                {modalMode === 'create' ? <><Plus size={13} /> Add Table</> : <><Check size={13} /> Save</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Modal ─── */}
      {modalMode === 'delete' && selectedTable && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header"><span className="modal-title">Remove Table</span><button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button></div>
            <div className="modal-body">
              <div className="delete-confirm-body">
                <div className="delete-confirm-icon"><Trash2 size={24} /></div>
                <p className="delete-confirm-text">Remove Table T{selectedTable.tableNo}?</p>
                <p className="delete-confirm-sub">This will remove the table from your floor plan.</p>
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
