import { useState, useEffect } from 'react';
import { Bell, MessageSquare, CreditCard, Coffee, AlertTriangle, HelpCircle, CheckCircle, Clock, User, Plus, Trash2, X, Check } from 'lucide-react';
import { RequestType, RequestStatus } from '../data/mockData';
import { getAuthToken } from '../context/AuthContext';

const API_BASE_URL = 'http://localhost:8080';

export interface ServiceRequest {
  id: string;
  tableId: string;
  tableNo: number;
  type: RequestType;
  message?: string;
  status: RequestStatus;
  createdAt: string;
  resolvedAt?: string;
  assignedTo?: string;
}

const TYPE_META: Record<RequestType, { label: string; icon: React.ElementType; color: string }> = {
  waiter:    { label: 'Call Waiter',  icon: Bell,          color: 'var(--primary)' },
  bill:      { label: 'Bill Request', icon: CreditCard,    color: 'var(--accent)' },
  complaint: { label: 'Complaint',    icon: AlertTriangle, color: 'var(--error)' },
  refill:    { label: 'Refill',       icon: Coffee,        color: 'var(--warning)' },
  other:     { label: 'Other',        icon: HelpCircle,    color: 'var(--text-muted)' },
};

const STATUS_META: Record<RequestStatus, { label: string; cls: string }> = {
  open:       { label: 'Open',        cls: 'badge-error' },
  inprogress: { label: 'In Progress', cls: 'badge-warning' },
  resolved:   { label: 'Resolved',    cls: 'badge-success' },
};

const fmtTime = (iso: string) => {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
};
const fmtDuration = (iso: string) => {
  if (!iso) return '';
  const diff = Math.max(0, new Date().getTime() - new Date(iso).getTime());
  const m = Math.floor(diff / 60000);
  return m < 60 ? `${m}m ago` : `${Math.floor(m / 60)}h ${m % 60}m ago`;
};

type ModalMode = 'create' | 'delete' | null;

export default function Requests() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [filter, setFilter] = useState<RequestStatus | 'all'>('all');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedReq, setSelectedReq] = useState<ServiceRequest | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Form
  const [fTable, setFTable] = useState(1);
  const [fType, setFType] = useState<RequestType>('waiter');
  const [fMessage, setFMessage] = useState('');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };
  const authHeader = () => ({ Authorization: `Bearer ${getAuthToken()}` });

  const fetchRequests = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/service-requests`, { headers: authHeader() });
      if (res.ok) setRequests(await res.json());
      else showToast('Failed to load requests');
    } catch { showToast('Could not connect to backend'); }
  };

  useEffect(() => { fetchRequests(); }, []);

  const openCreate = () => {
    setFTable(1); setFType('waiter'); setFMessage('');
    setModalMode('create');
  };
  const openDelete = (req: ServiceRequest) => { setSelectedReq(req); setModalMode('delete'); };

  const handleCreate = async () => {
    const payload = {
      tableNo: fTable, tableId: `t${fTable}`, type: fType, message: fMessage || null
    };
    try {
      const res = await fetch(`${API_BASE_URL}/api/service-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) { showToast('Request created'); fetchRequests(); }
    } catch { showToast('Network error'); }
    setModalMode(null);
  };

  const handleDelete = () => {
    // Backend doesn't support deleting requests, so we simulate resolve/hide or ignore
    showToast('Delete not supported by backend yet');
    setModalMode(null);
  };

  const updateStatus = async (id: string, status: RequestStatus) => {
    try {
      let url = `${API_BASE_URL}/api/admin/service-requests/${id}`;
      let method = 'PUT';
      let bodyStr = undefined;
      let headersBlock: any = authHeader();

      if (status === 'inprogress') {
        url += '/accept';
        headersBlock['Content-Type'] = 'application/json';
        bodyStr = JSON.stringify({ assignedTo: 'Admin' });
      } else if (status === 'resolved') {
        url += '/resolve';
      }

      const res = await fetch(url, {
        method, headers: headersBlock, body: bodyStr
      });
      if (res.ok) { showToast(`Request → ${STATUS_META[status].label}`); fetchRequests(); }
    } catch { showToast('Network error'); }
  };

  const visible = filter === 'all' ? requests : requests.filter(r => r.status === filter);
  const openCount = requests.filter(r => r.status === 'open').length;
  const inProgressCount = requests.filter(r => r.status === 'inprogress').length;
  const resolvedCount = requests.filter(r => r.status === 'resolved').length;

  return (
    <div className="animate-fade-up">
      {/* Stats */}
      <div className="flex gap-3 stagger" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { t: 'Total', v: requests.length, c: 'var(--text)' },
          { t: 'Open', v: openCount, c: 'var(--error)' },
          { t: 'In Progress', v: inProgressCount, c: 'var(--warning)' },
          { t: 'Resolved', v: resolvedCount, c: 'var(--success)' },
        ].map((s, i) => (
          <div key={i} className="card card-interactive animate-fade-up" style={{ padding: '12px 20px', flex: 1, minWidth: 140 }}>
            <p className="kpi-title">{s.t}</p>
            <p style={{ fontSize: 22, fontWeight: 800, color: s.c }}>{s.v}</p>
          </div>
        ))}
      </div>

      {/* Tabs + New */}
      <div className="flex justify-between items-center" style={{ marginBottom: 16 }}>
        <div className="tabs" style={{ marginBottom: 0, borderBottom: 'none' }}>
          {(['all', 'open', 'inprogress', 'resolved'] as const).map(f => (
            <button key={f} className={`tab-btn${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : STATUS_META[f].label}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={14} /> New Request</button>
      </div>

      {/* Cards grid */}
      <div className="requests-grid stagger">
        {visible.map(req => {
          const typeMeta = TYPE_META[req.type] || TYPE_META['other'];
          const statusMeta = STATUS_META[req.status];
          const Icon = typeMeta.icon;
          return (
            <div key={req.id} className={`request-card ${req.status} animate-fade-up`}>
              <div className="request-card-top">
                <div className="request-type-icon" style={{ background: `${typeMeta.color}15`, color: typeMeta.color }}>
                  <Icon size={18} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="flex items-center justify-between" style={{ gap: 8 }}>
                    <span className="request-type-label">{typeMeta.label}</span>
                    <span className={`badge ${statusMeta.cls}`}>{statusMeta.label}</span>
                  </div>
                  <p className="request-table">Table {req.tableNo} · {fmtDuration(req.createdAt)}</p>
                </div>
              </div>
              {req.message && (
                <div className="request-message">
                  <MessageSquare size={12} style={{ flexShrink: 0, color: 'var(--text-muted)', marginTop: 2 }} />
                  <span>{req.message}</span>
                </div>
              )}
              <div className="request-card-footer">
                <div className="flex items-center gap-2">
                  {req.assignedTo && <span className="request-assigned"><User size={11} /> {req.assignedTo}</span>}
                  <span className="request-time"><Clock size={11} /> {fmtTime(req.createdAt)}</span>
                </div>
                <div className="flex gap-1">
                  {req.status === 'open' && (
                    <button className="btn btn-primary btn-sm" onClick={() => updateStatus(req.id, 'inprogress')}>Accept</button>
                  )}
                  {req.status === 'inprogress' && (
                    <button className="btn btn-success btn-sm" onClick={() => updateStatus(req.id, 'resolved')}>
                      <CheckCircle size={12} /> Resolve
                    </button>
                  )}
                  {req.status === 'resolved' && (
                    <span style={{ fontSize: 11, color: 'var(--success)', fontWeight: 600 }}>✓ Done</span>
                  )}
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openDelete(req)} title="Delete" style={{ color: 'var(--error)' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {visible.length === 0 && <div className="empty-state card"><div className="empty-icon"><Bell size={40} /></div><h4>No requests</h4><p>All handled!</p></div>}

      {/* ─── Create Modal ─── */}
      {modalMode === 'create' && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><span className="modal-title">New Service Request</span><button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button></div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Table Number</label>
                  <input className="input" type="number" min={1} value={fTable} onChange={e => setFTable(Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Request Type</label>
                  <select className="input select" value={fType} onChange={e => setFType(e.target.value as RequestType)}>
                    {Object.entries(TYPE_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Message (optional)</label>
                <textarea className="input textarea" placeholder="Details..." value={fMessage} onChange={e => setFMessage(e.target.value)} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalMode(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreate}><Plus size={13} /> Create</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Modal ─── */}
      {modalMode === 'delete' && selectedReq && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header"><span className="modal-title">Delete Request</span><button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button></div>
            <div className="modal-body">
              <div className="delete-confirm-body">
                <div className="delete-confirm-icon"><Trash2 size={24} /></div>
                <p className="delete-confirm-text">Delete this request?</p>
                <p className="delete-confirm-sub">From Table {selectedReq.tableNo} — {TYPE_META[selectedReq.type].label}</p>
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
