import { useState, useEffect } from 'react';
import {
  DollarSign, ShoppingBag, Users, Bell, TrendingUp, TrendingDown,
  Clock, CheckCircle, AlertCircle, ArrowRight, ChefHat, Coffee
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { TOP_ITEMS, REVENUE_WEEKLY } from '../data/mockData';
import { getAuthToken } from '../context/AuthContext';

const API_BASE_URL = 'http://localhost:8080';

const STATUS_FLOW: Record<string, string> = {
  pending: 'preparing', preparing: 'ready', ready: 'served',
};

const fmt = (n: number) => n >= 1000 ? `₹${(n / 1000).toFixed(1)}k` : `₹${n}`;

export default function Dashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [tables, setTables] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);

  const authHeader = () => ({ Authorization: `Bearer ${getAuthToken()}` });

  const fetchData = async () => {
    try {
      const [oRes, rRes, tRes, mRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/orders`, { headers: authHeader() }),
        fetch(`${API_BASE_URL}/api/admin/service-requests`, { headers: authHeader() }),
        fetch(`${API_BASE_URL}/api/admin/tables`, { headers: authHeader() }),
        fetch(`${API_BASE_URL}/api/menu`, { headers: authHeader() })
      ]);

      if (oRes.ok) setOrders(await oRes.json());
      if (rRes.ok) setRequests((await rRes.json()).filter((r: any) => r.status !== 'resolved')); // keep active
      if (tRes.ok) setTables(await tRes.json());
      if (mRes.ok) setMenuItems(await mRes.json());
    } catch (e) { console.error('Failed to fetch dashboard data', e); }
  };

  useEffect(() => {
    fetchData();
    // Optional: add a polling interval since dashboard data updates frequently
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const activeOrders = orders.filter(o => ['pending', 'preparing', 'ready'].includes(o.status));
  const openReqs = requests; // previously filtered above
  const occupiedCount = tables.filter(t => t.status === 'occupied').length;
  const todayRevenue = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0);

  const advanceOrder = async (id: string, currentStatus: string) => {
    const next = STATUS_FLOW[currentStatus];
    if (!next) return;
    try {
      await fetch(`${API_BASE_URL}/api/admin/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ status: next })
      });
      fetchData();
    } catch {}
  };

  const updateRequestAction = async (id: string, action: 'accept' | 'resolve') => {
    try {
      const url = `${API_BASE_URL}/api/admin/service-requests/${id}/${action}`;
      const payload = action === 'accept' ? { assignedTo: 'Admin' } : {};
      
      await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: action === 'accept' ? JSON.stringify(payload) : undefined
      });
      fetchData();
    } catch {}
  };

  return (
    <div className="animate-fade-up">
      {/* ── KPI Row ── */}
      <div className="grid-kpi stagger" style={{ marginBottom: 20 }}>
        {[
          { title: 'Today Revenue', value: fmt(todayRevenue), sub: 'from orders', icon: DollarSign, trend: '+12%', up: true, color: 'var(--success)', bg: 'var(--success-light)' },
          { title: 'Active Orders', value: String(activeOrders.length), sub: `${orders.filter(o => o.status === 'pending').length} pending`, icon: ShoppingBag, trend: String(activeOrders.length), up: true, color: 'var(--accent)', bg: 'var(--accent-light)' },
          { title: 'Table Occupancy', value: `${occupiedCount}/${tables.length || 0}`, sub: `${tables.length ? Math.round(occupiedCount / tables.length * 100) : 0}% occupied`, icon: Users, trend: `${occupiedCount}`, up: true, color: 'var(--warning)', bg: 'var(--warning-light)' },
          { title: 'Open Requests', value: String(openReqs.length), sub: `${requests.filter(r => r.status === 'open').length} new`, icon: Bell, trend: openReqs.length > 0 ? '!' : '0', up: openReqs.length > 0, color: 'var(--error)', bg: 'var(--error-light)' },
        ].map((k, i) => (
          <div key={i} className="kpi-card animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="kpi-header">
              <div className="kpi-icon" style={{ background: k.bg, color: k.color }}><k.icon size={20} /></div>
              <span className={`kpi-trend ${k.up ? 'up' : 'down'}`}>
                {k.up ? <TrendingUp size={11} /> : <TrendingDown size={11} />} {k.trend}
              </span>
            </div>
            <p className="kpi-value">{k.value}</p>
            <p className="kpi-title">{k.title}</p>
            <p className="kpi-sub">{k.sub}</p>
            <div className="kpi-glow" style={{ background: k.color }} />
          </div>
        ))}
      </div>

      {/* ── Bento Grid: 3 Sections ── */}
      <div className="dash-bento">
        {/* LEFT — Floor Map + Quick Stats */}
        <div className="dash-bento-section">
          <div className="dash-ops-header">
            <span className="dash-ops-title">
              <Users size={15} /> Floor Map
            </span>
            <span className="badge badge-muted">{tables.length} tables</span>
          </div>
          <div className="dash-table-grid">
            {tables.sort((a,b) => a.tableNo - b.tableNo).map(t => (
              <div key={t.id} className={`dash-table-cell ${t.status}`} title={`T${t.tableNo} — ${t.status}`}>
                <span className="dash-table-no">T{t.tableNo}</span>
                <span style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.3px' }}>{t.capacity}p</span>
              </div>
            ))}
            {tables.length === 0 && <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>No tables configured.</p>}
          </div>
          <div className="dash-table-legend">
            {[
              { label: 'Available', cls: 'dot-success' },
              { label: 'Occupied', cls: 'dot-warning' },
              { label: 'Reserved', cls: 'dot-info' },
              { label: 'Dirty', cls: 'dot-muted' },
            ].map(l => (
              <span key={l.label} className="dash-legend-item"><span className={`dot ${l.cls}`} />{l.label}</span>
            ))}
          </div>
          {/* Quick Stats */}
          <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid var(--border-light)' }}>
            <p className="kpi-title" style={{ marginBottom: 10 }}>Quick Stats</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { label: 'Menu Items', value: menuItems.length, icon: ChefHat, color: 'var(--primary)', bg: 'var(--primary-light)' },
                { label: 'Available', value: menuItems.filter(m => m.availability === 'available').length, icon: CheckCircle, color: 'var(--success)', bg: 'var(--success-light)' },
                { label: 'Served Today', value: orders.filter(o => o.status === 'served').length, icon: Coffee, color: 'var(--accent)', bg: 'var(--accent-light)' },
                { label: 'Cancelled', value: orders.filter(o => o.status === 'cancelled').length, icon: AlertCircle, color: 'var(--error)', bg: 'var(--error-light)' },
              ].map((s, i) => (
                <div key={i} className="card card-interactive" style={{ padding: '10px 12px' }}>
                  <div className="kpi-icon" style={{ background: s.bg, color: s.color, width: 28, height: 28, marginBottom: 6 }}><s.icon size={13} /></div>
                  <p style={{ fontSize: 18, fontWeight: 900, color: 'var(--text)' }}>{s.value}</p>
                  <p className="kpi-title">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CENTER — Top Menu Items + Revenue Chart */}
        <div className="dash-bento-section">
          <p className="card-label" style={{ marginBottom: 14 }}>🔥 Top Menu Items</p>
          <div className="flex flex-col gap-3">
            {TOP_ITEMS.slice(0, 5).map((item, i) => {
              const maxOrders = TOP_ITEMS[0].orders;
              const pct = Math.round((item.orders / maxOrders) * 100);
              return (
                <div key={i} className="top-item-row">
                  <span className="top-item-rank">{i + 1}</span>
                  <span className="top-item-emoji">{item.emoji}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex justify-between items-center" style={{ marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{item.name}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.orders} orders</span>
                    </div>
                    <div className="top-item-bar-bg">
                      <div className="top-item-bar" style={{ width: `${pct}%`, animationDelay: `${i * 100}ms` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {/* Weekly Revenue chart */}
          <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid var(--border-light)' }}>
            <p className="kpi-title" style={{ marginBottom: 6 }}>Weekly Revenue</p>
            <ResponsiveContainer width="100%" height={70}>
              <AreaChart data={REVENUE_WEEKLY}>
                <defs><linearGradient id="miniRev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} /><stop offset="95%" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
                <Area type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={2} fill="url(#miniRev)" />
                <Tooltip formatter={(v: number) => [`₹${(v as number / 1000).toFixed(1)}k`, 'Revenue']} contentStyle={{ background: 'var(--sidebar-bg)', border: 'none', borderRadius: 8, fontSize: 11, color: 'white' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RIGHT — Live Orders (top) + Service Requests (bottom) */}
        <div className="dash-bento-right">
          {/* Live Orders Panel */}
          <div className="dash-bento-panel">
            <div className="dash-ops-header">
              <span className="dash-ops-title">
                <ShoppingBag size={15} /> Live Orders
                {activeOrders.length > 0 && (
                  <span className="dash-ops-count" style={{ background: 'var(--error-light)', color: 'var(--error)' }}>
                    {activeOrders.length}
                  </span>
                )}
              </span>
              {orders.filter(o => o.status === 'pending').length > 0 && (
                <span className="flex items-center gap-1">
                  <span className="dot dot-error dot-pulse" />
                  <span style={{ fontSize: 10, color: 'var(--error)', fontWeight: 600 }}>NEW</span>
                </span>
              )}
            </div>
            <div className="dash-ops-body">
              {activeOrders.length === 0 && (
                <div className="empty-state" style={{ padding: '32px 16px' }}>
                  <CheckCircle size={28} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>All orders handled!</p>
                </div>
              )}
              {activeOrders
                .sort((a, b) => {
                  const priority: Record<string, number> = { pending: 0, preparing: 1, ready: 2 };
                  return (priority[a.status] ?? 3) - (priority[b.status] ?? 3);
                })
                .map(order => {
                  const cardClass = order.status === 'pending' ? 'urgent' : order.status === 'preparing' ? 'preparing' : 'ready';
                  const nextLabel = order.status === 'pending' ? 'Accept' : order.status === 'preparing' ? 'Mark Ready' : 'Serve';
                  return (
                    <div key={order.id} className={`dash-order-card ${cardClass}`}>
                      <div className="flex justify-between items-center" style={{ marginBottom: 6 }}>
                        <div className="flex items-center gap-2">
                          <span className="table-pill">T{order.tableNo}</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>#{order.id.toUpperCase()}</span>
                        </div>
                        <span className={`badge badge-${order.status === 'pending' ? 'error' : order.status === 'preparing' ? 'info' : 'success'}`}>
                          {order.status}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>
                        {order.items?.map((i: any) => `${i.emoji} ${i.name} ×${i.qty}`).join(' · ')}
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--primary)' }}>₹{order.total}</span>
                          {order.serverName && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>· {order.serverName}</span>}
                        </div>
                        {STATUS_FLOW[order.status] && (
                          <button className={`btn btn-sm ${order.status === 'pending' ? 'btn-primary' : 'btn-success'}`} onClick={() => advanceOrder(order.id, order.status)}>
                            {nextLabel} <ArrowRight size={11} />
                          </button>
                        )}
                      </div>
                      {order.customerNote && (
                        <div style={{ marginTop: 6, padding: '4px 8px', background: 'var(--warning-light)', borderRadius: 6, fontSize: 11, color: 'var(--warning)' }}>
                          📝 {order.customerNote}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Service Requests Panel */}
          <div className="dash-bento-panel">
            <div className="dash-ops-header">
              <span className="dash-ops-title">
                <Bell size={15} /> Service Requests
                {openReqs.length > 0 && (
                  <span className="dash-ops-count" style={{ background: 'var(--warning-light)', color: 'var(--warning)' }}>
                    {openReqs.length}
                  </span>
                )}
              </span>
              {requests.filter(r => r.status === 'open').length > 0 && (
                <span className="flex items-center gap-1">
                  <span className="dot dot-warning dot-pulse" />
                  <span style={{ fontSize: 10, color: 'var(--warning)', fontWeight: 600 }}>OPEN</span>
                </span>
              )}
            </div>
            <div className="dash-ops-body">
              {openReqs.length === 0 && (
                <div className="empty-state" style={{ padding: '32px 16px' }}>
                  <CheckCircle size={28} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>All clear!</p>
                </div>
              )}
              {openReqs
                .sort((a, b) => (a.status === 'open' ? 0 : 1) - (b.status === 'open' ? 0 : 1))
                .map(req => {
                  const typeIcons: Record<string, string> = { waiter: '🔔', bill: '💳', complaint: '⚠️', refill: '☕', other: '❓' };
                  return (
                    <div key={req.id} className={`dash-req-card ${req.status}`}>
                      <div className="flex justify-between items-center" style={{ marginBottom: 4 }}>
                        <div className="flex items-center gap-2">
                          <span style={{ fontSize: 16 }}>{typeIcons[req.type] || '❓'}</span>
                          <span className="table-pill">T{req.tableNo}</span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', textTransform: 'capitalize' }}>{req.type}</span>
                        </div>
                        <span className={`badge badge-${req.status === 'open' ? 'error' : 'warning'}`}>
                          {req.status === 'open' ? 'Open' : 'In Progress'}
                        </span>
                      </div>
                      {req.message && (
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{req.message}</p>
                      )}
                      <div className="flex justify-between items-center">
                        <span style={{ fontSize: 10, color: 'var(--text-light)' }}>
                          <Clock size={10} style={{ display: 'inline', verticalAlign: 'middle' }} /> {req.createdAt ? new Date(req.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                        <div className="flex gap-1">
                          {req.status === 'open' && (
                            <button className="btn btn-primary btn-sm" onClick={() => updateRequestAction(req.id, 'accept')}>Accept</button>
                          )}
                          {req.status === 'inprogress' && (
                            <button className="btn btn-success btn-sm" onClick={() => updateRequestAction(req.id, 'resolve')}>
                              <CheckCircle size={11} /> Resolve
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
