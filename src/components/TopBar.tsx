import { useState } from 'react';
import { Search, Bell, X, LogOut, Shield, Store } from 'lucide-react';
import { SERVICE_REQUESTS } from '../data/mockData';
import { useAuth, UserRole } from '../context/AuthContext';

interface TopBarProps {
  page: string;
  userRole: UserRole;
}

const RESTAURANT_TITLES: Record<string, { title: string; subtitle: string }> = {
  dashboard:  { title: 'Dashboard',          subtitle: 'Real-time overview of your restaurant' },
  orders:     { title: 'Orders',             subtitle: 'Track and manage all dine-in orders' },
  tables:     { title: 'Tables',             subtitle: 'Floor plan and occupancy status' },
  menu:       { title: 'Menu',               subtitle: 'Manage your food items and categories' },
  inventory:  { title: 'Kitchen Inventory',  subtitle: 'Stock levels, restock alerts and tracking' },
  requests:   { title: 'Service Requests',   subtitle: 'Customer requests and notifications' },
  analytics:  { title: 'Analytics',          subtitle: 'Revenue insights and performance data' },
  settings:   { title: 'Settings',           subtitle: 'Restaurant profile and configuration' },
};

const ADMIN_TITLES: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: 'Admin Dashboard',    subtitle: 'Overview of all restaurants and users' },
  users:     { title: 'User Management',    subtitle: 'Create and manage restaurant accounts' },
  settings:  { title: 'Settings',           subtitle: 'System configuration and preferences' },
};

export default function TopBar({ page, userRole }: TopBarProps) {
  const { user, logout } = useAuth();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const PAGE_TITLES = userRole === 'admin' ? ADMIN_TITLES : RESTAURANT_TITLES;
  const info = PAGE_TITLES[page] ?? PAGE_TITLES['dashboard'];
  const openRequests = SERVICE_REQUESTS.filter(r => r.status !== 'resolved');
  const unread = openRequests.length;
  const now = new Date();
  const timeStr = now.toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div>
          <h1 className="topbar-title">{info.title}</h1>
          <p className="topbar-subtitle">{info.subtitle}</p>
        </div>
      </div>
      <div className="topbar-right">
        <span className="topbar-time">{timeStr}</span>

        {/* Role badge */}
        <span className={`topbar-role-badge ${userRole}`}>
          {userRole === 'admin' ? <Shield size={11} /> : <Store size={11} />}
          {userRole === 'admin' ? 'Admin' : 'Restaurant'}
        </span>

        {/* Notif */}
        {userRole === 'restaurant' && (
          <div className="topbar-notif-wrap">
            <button className="topbar-icon-btn" onClick={() => setShowNotifs(s => !s)}>
              <Bell size={18} />
              {unread > 0 && <span className="topbar-badge">{unread}</span>}
            </button>
            {showNotifs && (
              <div className="topbar-notif-panel animate-fade">
                <div className="topbar-notif-header">
                  <span>Requests</span>
                  <button onClick={() => setShowNotifs(false)}><X size={14} /></button>
                </div>
                {openRequests.slice(0, 5).map(r => (
                  <div key={r.id} className="topbar-notif-item">
                    <div className={`dot dot-${r.status === 'inprogress' ? 'warning' : 'error'}`} />
                    <div>
                      <p className="topbar-notif-table">Table {r.tableNo} — {r.type}</p>
                      <p className="topbar-notif-msg">{r.message ?? 'Service requested'}</p>
                    </div>
                  </div>
                ))}
                {openRequests.length === 0 && (
                  <p style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>All clear!</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* User avatar */}
        <div className="topbar-user-wrap">
          <button className="topbar-avatar-btn" onClick={() => setShowUserMenu(s => !s)}>
            <div className="topbar-avatar">{user?.avatar || user?.name.charAt(0) || 'U'}</div>
          </button>
          {showUserMenu && (
            <div className="topbar-user-menu animate-fade">
              <div className="topbar-user-info">
                <p className="topbar-user-name">{user?.name}</p>
                <p className="topbar-user-email">{user?.email}</p>
              </div>
              <div className="topbar-user-divider" />
              <button className="topbar-user-menu-item" onClick={logout}>
                <LogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
