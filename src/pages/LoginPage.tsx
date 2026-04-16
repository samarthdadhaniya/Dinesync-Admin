import { useState, useEffect } from 'react';
import { Eye, EyeOff, LogIn, Shield, Store, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  // Detect role hint from email
  const roleHint = email.toLowerCase().includes('admin') ? 'admin' : email.includes('@') ? 'restaurant' : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password');
      triggerShake();
      return;
    }
    setError('');
    setLoading(true);

    const result = await login(email, password);
    if (!result.success) {
      setError(result.error || 'Login failed');
      setLoading(false);
      triggerShake();
    }
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  return (
    <div className="login-page">
      {/* ─── Left: Brand Hero ─── */}
      <div className="login-hero">
        <div className="login-hero-bg" />
        <div className="login-hero-content">
          <div className="login-hero-logo">
            <div className="login-hero-logo-icon">
              <Store size={28} />
            </div>
            <span className="login-hero-brand">DineSync</span>
          </div>
          <h1 className="login-hero-title">
            Restaurant Management,<br />
            <span className="login-hero-gradient">Reimagined.</span>
          </h1>
          <p className="login-hero-subtitle">
            Manage orders, tables, menus, and customer requests — all in one
            beautiful dashboard. Built for modern restaurants.
          </p>
          <div className="login-hero-features">
            {[
              { icon: '📱', text: 'Digital Menu & Ordering' },
              { icon: '🍽️', text: 'Table Management' },
              { icon: '📊', text: 'Real-time Analytics' },
              { icon: '🔔', text: 'Service Requests' },
            ].map((f, i) => (
              <div key={i} className="login-hero-feature" style={{ animationDelay: `${600 + i * 120}ms` }}>
                <span className="login-hero-feature-icon">{f.icon}</span>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
        </div>
        {/* Decorative elements */}
        <div className="login-hero-orb login-hero-orb-1" />
        <div className="login-hero-orb login-hero-orb-2" />
        <div className="login-hero-orb login-hero-orb-3" />
      </div>

      {/* ─── Right: Login Form ─── */}
      <div className="login-form-side">
        <div className={`login-card ${shake ? 'shake' : ''}`}>
          <div className="login-card-header">
            <h2 className="login-card-title">Welcome back</h2>
            <p className="login-card-subtitle">Sign in to your DineSync account</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="login-field">
              <label className="login-label">Email address</label>
              <div className="login-input-wrap">
                <input
                  type="email"
                  className="login-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(''); }}
                  autoComplete="email"
                  autoFocus
                />
                {roleHint && (
                  <div className={`login-role-hint ${roleHint}`}>
                    {roleHint === 'admin' ? <Shield size={11} /> : <Store size={11} />}
                    <span>{roleHint === 'admin' ? 'Admin' : 'Restaurant'}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="login-field">
              <div className="flex justify-between items-center" style={{ marginBottom: 4 }}>
                <label className="login-label" style={{ marginBottom: 0 }}>Password</label>
                <button type="button" className="login-forgot-btn" tabIndex={-1}>Forgot password?</button>
              </div>
              <div className="login-input-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="login-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="login-eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                {error}
              </div>
            )}

            <div className="login-remember">
              <label className="login-checkbox-wrap">
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />
                <span className="login-checkbox" />
                <span>Remember me for 30 days</span>
              </label>
            </div>

            <button type="submit" className="login-submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="login-spinner" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="login-card-footer">
            <div className="login-divider-line"><span>Demo Credentials</span></div>
            <div className="login-demo-creds">
              <div className="login-demo-cred" onClick={() => { setEmail('admin@gmail.com'); setPassword('admin@123'); setError(''); }}>
                <Shield size={13} />
                <div>
                  <p className="login-demo-role">Admin</p>
                  <p className="login-demo-email">admin@gmail.com</p>
                </div>
                <ArrowRight size={12} className="login-demo-arrow" />
              </div>
              <div className="login-demo-cred" onClick={() => { setEmail('restaurant@dinesync.app'); setPassword('rest@123'); setError(''); }}>
                <Store size={13} />
                <div>
                  <p className="login-demo-role">Restaurant</p>
                  <p className="login-demo-email">restaurant@dinesync.app</p>
                </div>
                <ArrowRight size={12} className="login-demo-arrow" />
              </div>
            </div>
          </div>
        </div>

        <p className="login-footer-text">
          © 2026 DineSync · <a href="#">Privacy</a> · <a href="#">Terms</a>
        </p>
      </div>
    </div>
  );
}
