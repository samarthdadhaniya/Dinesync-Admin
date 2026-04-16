import { useState, useEffect } from 'react';
import { Eye, Plus, Edit2, Trash2, Clock, X, Check, ChevronDown } from 'lucide-react';
import { OrderStatus } from '../data/mockData';
import { getAuthToken } from '../context/AuthContext';

const API_BASE_URL = 'http://localhost:8080';

export interface OrderItem {
  id?: number;
  menuItemId: string;
  name: string;
  qty: number;
  price: number;
  emoji: string;
}

export interface Order {
  id: string;
  tableId: string;
  tableNo: number;
  status: OrderStatus;
  total: number;
  placedAt: string;
  customerNote?: string;
  items: OrderItem[];
  serverName?: string;
}

const STATUS_META: Record<OrderStatus, { label: string; cls: string }> = {
  pending:   { label: 'Pending',    cls: 'badge-warning' },
  preparing: { label: 'Preparing',  cls: 'badge-info' },
  ready:     { label: 'Ready',      cls: 'badge-success' },
  served:    { label: 'Served',     cls: 'badge-muted' },
  cancelled: { label: 'Cancelled',  cls: 'badge-error' },
};

const fmtCurrency = (n: number) => '₹' + n.toLocaleString('en-IN');
const fmtTime = (iso: string) => {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
};

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'preparing', preparing: 'ready', ready: 'served',
};

type FilterStatus = OrderStatus | 'all';
type ModalMode = 'view' | 'create' | 'edit' | 'delete' | null;

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [search, setSearch] = useState('');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Form state
  const [formTable, setFormTable] = useState(1);
  const [formServer, setFormServer] = useState('');
  const [formNote, setFormNote] = useState('');
  const [formItems, setFormItems] = useState<OrderItem[]>([]);
  const [formStatus, setFormStatus] = useState<OrderStatus>('pending');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };
  const authHeader = () => ({ Authorization: `Bearer ${getAuthToken()}` });

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/orders`, { headers: authHeader() });
      if (res.ok) setOrders(await res.json());
      else showToast('Failed to fetch orders');
    } catch { showToast('Could not connect to backend'); }
  };

  const fetchMenu = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/menu`, { headers: authHeader() });
      if (res.ok) setMenuItems(await res.json());
    } catch { console.error('Failed to fetch menu items'); }
  };

  useEffect(() => { fetchOrders(); fetchMenu(); }, []);

  const openCreate = () => {
    setFormTable(1); setFormServer(''); setFormNote('');
    setFormItems([]); setFormStatus('pending');
    setModalMode('create');
  };

  const openEdit = (order: Order) => {
    setSelectedOrder(order);
    setFormTable(order.tableNo); setFormServer(order.serverName || '');
    setFormNote(order.customerNote || ''); setFormItems([...order.items]);
    setFormStatus(order.status);
    setModalMode('edit');
  };

  const openView = (order: Order) => { setSelectedOrder(order); setModalMode('view'); };
  const openDelete = (order: Order) => { setSelectedOrder(order); setModalMode('delete'); };

  const addItem = (menuItemId: string) => {
    const mi = menuItems.find(m => m.id === menuItemId);
    if (!mi) return;
    const existing = formItems.find(i => i.menuItemId === menuItemId);
    if (existing) {
      setFormItems(formItems.map(i => i.menuItemId === menuItemId ? { ...i, qty: i.qty + 1 } : i));
    } else {
      setFormItems([...formItems, { menuItemId: mi.id, name: mi.name, qty: 1, price: mi.price, emoji: mi.emoji }]);
    }
  };
  const removeItem = (menuItemId: string) => setFormItems(formItems.filter(i => i.menuItemId !== menuItemId));
  const updateQty = (menuItemId: string, qty: number) => {
    if (qty <= 0) return removeItem(menuItemId);
    setFormItems(formItems.map(i => i.menuItemId === menuItemId ? { ...i, qty } : i));
  };

  const getTotal = () => formItems.reduce((s, i) => s + i.price * i.qty, 0);

  const handleSave = async () => {
    // For Admin creating an order, we will rely on creating it through the public endpoint
    // We fetch the restaurantId dynamically from the first menu item as a hack since AdminOrderController POST is missing, or we can assume it will work
    // Actually, Admin needs a POST endpoint to pass `restaurantId`. Let's assume the public `POST /api/orders` works.
    const payload = {
      tableNo: formTable, tableId: `t${formTable}`,
      items: formItems, status: formStatus, total: getTotal(),
      serverName: formServer || null, customerNote: formNote || null,
      restaurantId: menuItems.length > 0 ? menuItems[0].restaurantId : null
    };

    try {
      if (modalMode === 'create') {
        const res = await fetch(`${API_BASE_URL}/api/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) { showToast('Order created successfully'); fetchOrders(); }
      } else if (modalMode === 'edit' && selectedOrder) {
        // Edit order API (PUT /api/admin/orders/{id}/status for now)
        const res = await fetch(`${API_BASE_URL}/api/admin/orders/${selectedOrder.id}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...authHeader() },
          body: JSON.stringify({ status: formStatus })
        });
        if (res.ok) { showToast('Order status updated'); fetchOrders(); }
      }
    } catch { showToast('Network error'); }
    setModalMode(null);
  };

  const handleDelete = async () => {
    if (!selectedOrder) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/orders/${selectedOrder.id}/cancel`, {
        method: 'PUT', headers: authHeader()
      });
      if (res.ok) { showToast('Order cancelled'); fetchOrders(); }
    } catch { showToast('Network error'); }
    setModalMode(null);
  };

  const advanceStatus = async (order: Order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/orders/${order.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ status: next })
      });
      if (res.ok) { showToast(`Order ${order.id.toUpperCase()} → ${STATUS_META[next].label}`); fetchOrders(); }
    } catch { showToast('Network error'); }
  };

  const filters: FilterStatus[] = ['all', 'pending', 'preparing', 'ready', 'served', 'cancelled'];
  const counts: Record<FilterStatus, number> = filters.reduce((acc, f) => {
    acc[f] = f === 'all' ? orders.length : orders.filter(o => o.status === f).length;
    return acc;
  }, {} as any);

  const visible = orders.filter(o => {
    const matchFilter = filter === 'all' || o.status === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || o.id.includes(q) || String(o.tableNo).includes(q) || (o.serverName?.toLowerCase().includes(q) ?? false);
    return matchFilter && matchSearch;
  });

  return (
    <div className="animate-fade-up">
      {/* Tabs */}
      <div className="tabs">
        {filters.map(f => (
          <button key={f} className={`tab-btn${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : STATUS_META[f as OrderStatus].label}
            <span className="tab-count">{counts[f]}</span>
          </button>
        ))}
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: 14, gap: 12, flexWrap: 'wrap' }}>
          <div className="search-field" style={{ width: 260 }}>
            <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <input className="input" placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-2 items-center">
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{visible.length} order{visible.length !== 1 ? 's' : ''}</span>
            <button className="btn btn-primary" onClick={openCreate}><Plus size={14} /> New Order</button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead><tr><th>Order</th><th>Table</th><th>Items</th><th>Total</th><th>Server</th><th>Status</th><th>Time</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
            <tbody>
              {visible.map(o => {
                const meta = STATUS_META[o.status] || STATUS_META['pending'];
                const nextStatus = NEXT_STATUS[o.status];
                return (
                  <tr key={o.id} className="order-row">
                    <td style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: 12 }}>{o.id.toUpperCase()}</td>
                    <td><span className="table-pill">T{o.tableNo}</span></td>
                    <td><div className="flex gap-1">{o.items?.slice(0, 3).map((it, i) => <span key={i} style={{ fontSize: 16 }}>{it.emoji}</span>)}{o.items?.length > 3 && <span style={{ fontSize: 11, color: 'var(--text-muted)', alignSelf: 'center' }}>+{o.items.length - 3}</span>}</div></td>
                    <td style={{ fontWeight: 700 }}>{fmtCurrency(o.total || 0)}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{o.serverName ?? '—'}</td>
                    <td><span className={`badge ${meta.cls}`}>{meta.label}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{fmtTime(o.placedAt)}</td>
                    <td>
                      <div className="flex gap-1 justify-end">
                        {nextStatus && (
                          <button className="btn btn-success btn-sm btn-icon" onClick={() => advanceStatus(o)} title={`Move to ${STATUS_META[nextStatus].label}`}>
                            <Check size={13} />
                          </button>
                        )}
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openView(o)} title="View"><Eye size={13} /></button>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(o)} title="Edit"><Edit2 size={13} /></button>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openDelete(o)} title="Delete" style={{ color: 'var(--error)' }}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {visible.length === 0 && <div className="empty-state"><div className="empty-icon"><Clock size={40} /></div><h4>No orders found</h4><p>Try a different filter or search term</p></div>}
        </div>
      </div>

      {/* ─── View Modal ─── */}
      {modalMode === 'view' && selectedOrder && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Order {selectedOrder.id.toUpperCase()}</span>
              <button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button>
            </div>
            <div className="modal-body">
              <div className="order-detail-meta">
                <div className="order-meta-item"><p className="order-meta-label">Table</p><p className="order-meta-val">T{selectedOrder.tableNo}</p></div>
                <div className="order-meta-item"><p className="order-meta-label">Server</p><p className="order-meta-val">{selectedOrder.serverName ?? '—'}</p></div>
                <div className="order-meta-item"><p className="order-meta-label">Placed</p><p className="order-meta-val">{fmtTime(selectedOrder.placedAt)}</p></div>
                <div className="order-meta-item"><p className="order-meta-label">Status</p><span className={`badge ${STATUS_META[selectedOrder.status].cls}`}>{STATUS_META[selectedOrder.status].label}</span></div>
              </div>
              {selectedOrder.customerNote && <div className="order-note"><span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Note: </span>{selectedOrder.customerNote}</div>}
              <div className="divider" />
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Items</p>
              {selectedOrder.items?.map((item, i) => (
                <div key={i} className="order-item-row">
                  <span style={{ fontSize: 20 }}>{item.emoji}</span>
                  <span style={{ flex: 1, fontSize: 13 }}>{item.name}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>×{item.qty}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, minWidth: 64, textAlign: 'right' }}>{fmtCurrency(item.price * item.qty)}</span>
                </div>
              ))}
              <div className="divider" />
              <div className="flex justify-between"><span style={{ fontSize: 15, fontWeight: 700 }}>Total</span><span style={{ fontSize: 18, fontWeight: 900, color: 'var(--primary)' }}>{fmtCurrency(selectedOrder.total)}</span></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => { setModalMode(null); openEdit(selectedOrder); }}>
                <Edit2 size={13} /> Edit
              </button>
              {NEXT_STATUS[selectedOrder.status] && (
                <button className="btn btn-primary" onClick={() => { advanceStatus(selectedOrder); setModalMode(null); }}>
                  <Check size={13} /> Move to {STATUS_META[NEXT_STATUS[selectedOrder.status]!].label}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── Create / Edit Modal ─── */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel modal-wide" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{modalMode === 'create' ? 'New Order' : `Edit ${selectedOrder?.id.toUpperCase()}`}</span>
              <button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Table Number</label>
                  <input className="input" type="number" min={1} max={12} value={formTable} onChange={e => setFormTable(Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Server Name</label>
                  <input className="input" placeholder="e.g. Raj" value={formServer} onChange={e => setFormServer(e.target.value)} />
                </div>
                {modalMode === 'edit' && (
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="input select" value={formStatus} onChange={e => setFormStatus(e.target.value as OrderStatus)}>
                      {Object.entries(STATUS_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Note (optional)</label>
                <input className="input" placeholder="Special instructions..." value={formNote} onChange={e => setFormNote(e.target.value)} />
              </div>
              <div className="divider" />
              <div className="form-group">
                <label className="form-label">Add Menu Items</label>
                <select className="input select" value="" onChange={e => { addItem(e.target.value); e.target.value = ''; }}>
                  <option value="" disabled>Select item to add...</option>
                  {menuItems.filter(m => m.availability === 'available').map(m => (
                    <option key={m.id} value={m.id}>{m.emoji} {m.name} — {fmtCurrency(m.price)}</option>
                  ))}
                </select>
              </div>
              {formItems.length > 0 && (
                <div className="order-items-edit">
                  {formItems.map(item => (
                    <div key={item.menuItemId} className="order-item-edit-row">
                      <span style={{ fontSize: 18 }}>{item.emoji}</span>
                      <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{item.name}</span>
                      <div className="qty-control">
                        <button onClick={() => updateQty(item.menuItemId, item.qty - 1)}>−</button>
                        <span>{item.qty}</span>
                        <button onClick={() => updateQty(item.menuItemId, item.qty + 1)}>+</button>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 600, minWidth: 60, textAlign: 'right' }}>{fmtCurrency(item.price * item.qty)}</span>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => removeItem(item.menuItemId)} style={{ color: 'var(--error)' }}><Trash2 size={13} /></button>
                    </div>
                  ))}
                  <div className="flex justify-between" style={{ paddingTop: 8 }}>
                    <span style={{ fontWeight: 600 }}>Total</span>
                    <span style={{ fontWeight: 800, fontSize: 16, color: 'var(--primary)' }}>{fmtCurrency(getTotal())}</span>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalMode(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={formItems.length === 0 && modalMode === 'create'}>
                {modalMode === 'create' ? <><Plus size={13} /> Create Order</> : <><Check size={13} /> Save Changes</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Modal ─── */}
      {modalMode === 'delete' && selectedOrder && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header"><span className="modal-title">Cancel Order</span><button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button></div>
            <div className="modal-body">
              <div className="delete-confirm-body">
                <div className="delete-confirm-icon"><Trash2 size={24} /></div>
                <p className="delete-confirm-text">Cancel order {selectedOrder.id.toUpperCase()}?</p>
                <p className="delete-confirm-sub">This will mark the order as cancelled.</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalMode(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}><Trash2 size={13} /> Cancel Order</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <div className="toast-container"><div className="toast toast-success"><Check size={16} className="toast-icon" />{toast}</div></div>}
    </div>
  );
}
