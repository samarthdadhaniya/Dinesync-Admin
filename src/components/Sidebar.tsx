import {
  LayoutDashboard, ShoppingBag, TableProperties,
  UtensilsCrossed, Bell, BarChart2, Settings,
  ChevronLeft, ChevronRight, Store, Users, LogOut, Shield, Package,
} from 'lucide-react';
import { UserRole } from '../context/AuthContext';

const RESTAURANT_NAV = [
  { id: 'dashboard',  label: 'Dashboard',   icon: LayoutDashboard },
  { id: 'orders',     label: 'Orders',       icon: ShoppingBag },
  { id: 'tables',     label: 'Tables',       icon: TableProperties },
  { id: 'menu',       label: 'Menu',         icon: UtensilsCrossed },
  { id: 'inventory',  label: 'Inventory',    icon: Package },
  { id: 'requests',   label: 'Requests',     icon: Bell },
  { id: 'analytics',  label: 'Analytics',    icon: BarChart2 },
];

const ADMIN_NAV = [
  { id: 'dashboard',  label: 'Dashboard',       icon: LayoutDashboard },
  { id: 'users',      label: 'User Management', icon: Users },
];

interface SidebarProps {
  active: string;
  onNav: (id: string) => void;
  collapsed: boolean;
  onToggle: () => void;
  userRole: UserRole;
  userName: string;
  userAvatar?: string;
  onLogout: () => void;
}

export default function Sidebar({ active, onNav, collapsed, onToggle, userRole, userName, userAvatar, onLogout }: SidebarProps) {
  const NAV = userRole === 'admin' ? ADMIN_NAV : RESTAURANT_NAV;
  const roleBadge = userRole === 'admin' ? 'Super Admin' : 'Restaurant';

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Store size={18} />
        </div>
        {!collapsed && (
          <div className="sidebar-logo-text">
            <span className="sidebar-brand">DineSync</span>
            <span className="sidebar-brand-sub">{userRole === 'admin' ? 'Admin Panel' : 'Restaurant'}</span>
          </div>
        )}
      </div>

      {/* Toggle */}
      <button className="sidebar-toggle" onClick={onToggle} title={collapsed ? 'Expand' : 'Collapse'}>
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Nav */}
      <nav className="sidebar-nav">
        {!collapsed && <p className="sidebar-section-label">Main Menu</p>}
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`sidebar-nav-item${active === id ? ' active' : ''}`}
            onClick={() => onNav(id)}
            title={collapsed ? label : undefined}
          >
            <Icon size={18} />
            {!collapsed && <span>{label}</span>}
            {active === id && !collapsed && <div className="sidebar-active-pill" />}
          </button>
        ))}
      </nav>

      {/* Bottom */}
      <div className="sidebar-bottom">
        <div className="sidebar-divider" />
        <button
          className={`sidebar-nav-item${active === 'settings' ? ' active' : ''}`}
          onClick={() => onNav('settings')}
          title={collapsed ? 'Settings' : undefined}
        >
          <Settings size={18} />
          {!collapsed && <span>Settings</span>}
        </button>
        <button className="sidebar-nav-item sidebar-logout-btn" onClick={onLogout} title={collapsed ? 'Logout' : undefined}>
          <LogOut size={18} />
          {!collapsed && <span>Logout</span>}
        </button>
        {!collapsed && (
          <div className="sidebar-user">
            <div className="sidebar-avatar">{userAvatar || userName.charAt(0)}</div>
            <div>
              <p className="sidebar-user-name">{userName}</p>
              <p className="sidebar-user-role">
                {userRole === 'admin' && <Shield size={10} style={{ marginRight: 3 }} />}
                {roleBadge}
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}