import { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, X, Check, UserPlus, Users, ToggleLeft, ToggleRight, Store, Mail, Calendar } from 'lucide-react';
import { getAuthToken } from '../context/AuthContext';

// ─── Types ────────────────────────────────────────────────────────────────────

interface RestaurantUser {
  id: string;
  name: string;
  email: string;
  restaurantName: string;
  status: 'active' | 'inactive';
  createdAt: string;
  lastLogin?: string;
  password?: string;
}

type ModalMode = 'create' | 'edit' | 'delete' | null;

const API_BASE_URL = 'http://localhost:8080';

export default function UserManagement() {
  const [users, setUsers] = useState<RestaurantUser[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedUser, setSelectedUser] = useState<RestaurantUser | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Form
  const [fName, setFName] = useState('');
  const [fEmail, setFEmail] = useState('');
  const [fPassword, setFPassword] = useState('');
  const [fRestaurant, setFRestaurant] = useState('');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const fetchUsers = async () => {
    try {
      const token = getAuthToken();
      if (!token) return;
      const res = await fetch(`${API_BASE_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      } else {
        showToast('Failed to load users');
      }
    } catch (err) {
      showToast('Error loading standard users');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openCreate = () => {
    setFName(''); setFEmail(''); setFPassword(''); setFRestaurant('');
    setModalMode('create');
  };

  const openEdit = (user: RestaurantUser) => {
    setSelectedUser(user);
    setFName(user.name); setFEmail(user.email); setFRestaurant(user.restaurantName);
    setFPassword('');
    setModalMode('edit');
  };

  const openDelete = (user: RestaurantUser) => { setSelectedUser(user); setModalMode('delete'); };

  const toggleStatus = async (userId: string) => {
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/api/users/${userId}/status`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const updatedUser = await res.json();
        setUsers(users.map(u => u.id === userId ? updatedUser : u));
        showToast('User status updated');
      } else {
        showToast('Failed to update status');
      }
    } catch (err) {
      showToast('Error updating status');
    }
  };

  const handleSave = async () => {
    try {
      const token = getAuthToken();
      
      let payload: Partial<RestaurantUser> = { name: fName, email: fEmail, restaurantName: fRestaurant };
      if (fPassword.trim()) {
        payload.password = fPassword;
      }

      if (modalMode === 'create') {
        const res = await fetch(`${API_BASE_URL}/api/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          showToast('Restaurant user created');
          fetchUsers();
        } else {
          showToast('Failed to create user');
        }
      } else if (modalMode === 'edit' && selectedUser) {
        const res = await fetch(`${API_BASE_URL}/api/users/${selectedUser.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          showToast('User updated');
          fetchUsers();
        } else {
          showToast('Failed to update user');
        }
      }
    } catch (err) {
      showToast('An error occurred');
    }
    setModalMode(null);
  };

  const handleDelete = async () => {
    if (!selectedUser) return;
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/api/users/${selectedUser.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setUsers(users.filter(u => u.id !== selectedUser.id));
        showToast('User removed');
      } else {
        showToast('Failed to delete user');
      }
    } catch (err) {
      showToast('An error occurred while deleting');
    }
    setModalMode(null);
  };

  const visible = users.filter(u => {
    const matchStatus = filterStatus === 'all' || u.status === filterStatus;
    const q = search.toLowerCase();
    const matchSearch = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.restaurantName.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const activeCount = users.filter(u => u.status === 'active').length;

  return (
    <div className="animate-fade-up">
      {/* KPI */}
      <div className="flex gap-3 stagger" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { t: 'Total Users', v: users.length, c: 'var(--text)', icon: Users },
          { t: 'Active', v: activeCount, c: 'var(--success)', icon: Check },
          { t: 'Inactive', v: users.length - activeCount, c: 'var(--error)', icon: X },
          { t: 'Restaurants', v: new Set(users.map(u => u.restaurantName)).size, c: 'var(--accent)', icon: Store },
        ].map((s, i) => (
          <div key={i} className="card card-interactive animate-fade-up" style={{ padding: '14px 20px', flex: 1, minWidth: 140 }}>
            <div className="flex items-center gap-2" style={{ marginBottom: 6 }}>
              <s.icon size={14} style={{ color: 'var(--text-muted)' }} />
              <p className="kpi-title" style={{ marginBottom: 0 }}>{s.t}</p>
            </div>
            <p style={{ fontSize: 26, fontWeight: 900, color: s.c }}>{s.v}</p>
          </div>
        ))}
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {/* Toolbar */}
        <div className="flex justify-between items-center" style={{ marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
          <div className="flex gap-3 items-center">
            <div className="search-field" style={{ width: 260 }}>
              <Search size={15} className="search-icon" />
              <input className="input" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="flex gap-1">
              {(['all', 'active', 'inactive'] as const).map(s => (
                <button key={s} className={`btn btn-sm ${filterStatus === s ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilterStatus(s)}>
                  {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary" onClick={openCreate}><UserPlus size={14} /> Add Restaurant</button>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th><th>Email</th><th>Restaurant</th><th>Status</th><th>Created</th><th>Last Login</th><th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="um-avatar">{u.name?.charAt(0) || '?'}</div>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{u.email}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Store size={13} style={{ color: 'var(--text-muted)' }} />
                      <span style={{ fontWeight: 500 }}>{u.restaurantName}</span>
                    </div>
                  </td>
                  <td>
                    <button className={`um-status-btn ${u.status}`} onClick={() => toggleStatus(u.id)}>
                      {u.status === 'active' ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                      {u.status === 'active' ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute:'2-digit' }) : '—'}
                  </td>
                  <td>
                    <div className="flex gap-1 justify-end">
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(u)} title="Edit"><Edit2 size={13} /></button>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openDelete(u)} title="Delete" style={{ color: 'var(--error)' }}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && <div className="empty-state"><div className="empty-icon"><Users size={40} /></div><h4>No users found</h4><p>Try a different filter or add a new restaurant</p></div>}
        </div>
      </div>

      {/* ─── Create / Edit Modal ─── */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{modalMode === 'create' ? 'Add Restaurant User' : `Edit ${selectedUser?.name}`}</span>
              <button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="input" placeholder="e.g. Raj Patel" value={fName} onChange={e => setFName(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="input" type="email" placeholder="user@dinesync.app" value={fEmail} onChange={e => setFEmail(e.target.value)} />
              </div>
              {modalMode === 'create' && (
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input className="input" type="password" placeholder="Set a password" value={fPassword} onChange={e => setFPassword(e.target.value)} />
                </div>
              )}
              {modalMode === 'edit' && (
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input className="input" type="password" placeholder="Leave blank to keep unchanged" value={fPassword} onChange={e => setFPassword(e.target.value)} />
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Restaurant Name</label>
                <input className="input" placeholder="e.g. The Spice Route" value={fRestaurant} onChange={e => setFRestaurant(e.target.value)} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalMode(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={!fName.trim() || !fEmail.trim() || !fRestaurant.trim() || (modalMode === 'create' && !fPassword.trim())}>
                {modalMode === 'create' ? <><UserPlus size={13} /> Create User</> : <><Check size={13} /> Save</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Modal ─── */}
      {modalMode === 'delete' && selectedUser && (
        <div className="modal-overlay" onClick={() => setModalMode(null)}>
          <div className="modal-panel" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header"><span className="modal-title">Remove User</span><button className="modal-close" onClick={() => setModalMode(null)}><X size={16} /></button></div>
            <div className="modal-body">
              <div className="delete-confirm-body">
                <div className="delete-confirm-icon"><Trash2 size={24} /></div>
                <p className="delete-confirm-text">Remove {selectedUser.name}?</p>
                <p className="delete-confirm-sub">{selectedUser.restaurantName} will lose access to DineSync.</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalMode(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}><Trash2 size={13} /> Remove User</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast-container"><div className="toast toast-success"><Check size={16} className="toast-icon" />{toast}</div></div>}
    </div>
  );
}
