import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import Tables from './pages/Tables';
import Menu from './pages/Menu';
import Requests from './pages/Requests';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import UserManagement from './pages/UserManagement';
import Inventory from './pages/Inventory';

function AppContent() {
  const { user, isLoading, logout } = useAuth();
  const [page, setPage] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <div className="flex flex-col items-center gap-3">
          <div style={{
            width: 40, height: 40, borderRadius: '50%',
            border: '3px solid var(--border)', borderTopColor: 'var(--primary)',
            animation: 'spin 0.8s linear infinite'
          }} />
          <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>Loading...</span>
        </div>
      </div>
    );
  }

  // Not authenticated → Login
  if (!user) {
    return <LoginPage />;
  }

  const renderPage = () => {
    if (user.role === 'admin') {
      switch (page) {
        case 'dashboard':  return <Dashboard />;
        case 'users':      return <UserManagement />;
        case 'settings':   return <Settings />;
        default:           return <Dashboard />;
      }
    }
    // Restaurant user
    switch (page) {
      case 'dashboard':  return <Dashboard />;
      case 'orders':     return <Orders />;
      case 'tables':     return <Tables />;
      case 'menu':       return <Menu />;
      case 'inventory':  return <Inventory />;
      case 'requests':   return <Requests />;
      case 'analytics':  return <Analytics />;
      case 'settings':   return <Settings />;
      default:           return <Dashboard />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        active={page}
        onNav={setPage}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(c => !c)}
        userRole={user.role}
        userName={user.name}
        userAvatar={user.avatar}
        onLogout={logout}
      />
      <div className={`main-content${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
        <TopBar page={page} userRole={user.role} />
        <main className="page-body">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
