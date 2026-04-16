import { useState, useEffect } from 'react';
import { Store, Clock, MapPin, Globe, Save, Bell, Shield, Palette } from 'lucide-react';
import { getAuthToken } from '../context/AuthContext';

const API_BASE_URL = 'http://localhost:8080';

export default function Settings() {
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [location, setLocation] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [tableCount, setTableCount] = useState('10');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/admin/settings/profile`, {
      headers: { Authorization: `Bearer ${getAuthToken()}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.name) setName(data.name);
        if (data.tagline) setTagline(data.tagline);
        if (data.location) setLocation(data.location);
        if (data.cuisine) setCuisine(data.cuisine);
        if (data.tableCount) setTableCount(String(data.tableCount));
      })
      .catch(err => console.error('Failed to load profile settings:', err));
  }, []);

  const handleSave = async () => {
    try {
      const payload = {
        name,
        tagline,
        location,
        cuisine,
        tableCount: parseInt(tableCount) || 10
      };

      const res = await fetch(`${API_BASE_URL}/api/admin/settings/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getAuthToken()}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } else {
        alert('Failed to save settings');
      }
    } catch {
      alert('Network error while saving');
    }
  };

  return (
    <div className="animate-fade-up settings-page">
      <div className="settings-grid">
        {/* Restaurant Profile */}
        <div className="card settings-section">
          <div className="settings-section-header">
            <div className="settings-section-icon" style={{ background: 'rgba(77,127,106,0.12)', color: 'var(--primary)' }}>
              <Store size={18} />
            </div>
            <div>
              <h3 className="settings-section-title">Restaurant Profile</h3>
              <p className="settings-section-sub">General information about your restaurant</p>
            </div>
          </div>
          <div className="settings-fields">
            <div className="settings-field">
              <label className="settings-label">Restaurant Name</label>
              <input className="input" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="settings-field">
              <label className="settings-label">Tagline</label>
              <input className="input" value={tagline} onChange={e => setTagline(e.target.value)} />
            </div>
            <div className="settings-field-row">
              <div className="settings-field" style={{ flex: 1 }}>
                <label className="settings-label">Location</label>
                <input className="input" value={location} onChange={e => setLocation(e.target.value)} />
              </div>
              <div className="settings-field" style={{ flex: 1 }}>
                <label className="settings-label">Cuisine Type</label>
                <input className="input" value={cuisine} onChange={e => setCuisine(e.target.value)} />
              </div>
            </div>
            <div className="settings-field" style={{ maxWidth: 200 }}>
              <label className="settings-label">Total Tables</label>
              <input className="input" type="number" value={tableCount} onChange={e => setTableCount(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Operating Hours */}
        <div className="card settings-section">
          <div className="settings-section-header">
            <div className="settings-section-icon" style={{ background: 'rgba(91,127,166,0.12)', color: 'var(--accent)' }}>
              <Clock size={18} />
            </div>
            <div>
              <h3 className="settings-section-title">Operating Hours</h3>
              <p className="settings-section-sub">Set your daily open and close times</p>
            </div>
          </div>
          <div className="settings-hours-grid">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
              <div key={day} className="settings-hour-row">
                <span className="settings-hour-day">{day}</span>
                <input className="input settings-hour-input" defaultValue="11:00" type="time" />
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>to</span>
                <input className="input settings-hour-input" defaultValue="23:00" type="time" />
              </div>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <div className="card settings-section">
          <div className="settings-section-header">
            <div className="settings-section-icon" style={{ background: 'rgba(184,115,51,0.12)', color: 'var(--warning)' }}>
              <Bell size={18} />
            </div>
            <div>
              <h3 className="settings-section-title">Notifications</h3>
              <p className="settings-section-sub">Configure alert preferences</p>
            </div>
          </div>
          <div className="settings-fields">
            {[
              { label: 'New order alerts', desc: 'Get notified for every new order', default: true },
              { label: 'Service request alerts', desc: 'Notify when customers make requests', default: true },
              { label: 'Low stock warnings', desc: 'Alert when menu items run low', default: false },
              { label: 'Daily summary email', desc: 'Receive end-of-day report', default: true },
            ].map((item, i) => (
              <div key={i} className="settings-toggle-row">
                <div>
                  <p className="settings-toggle-label">{item.label}</p>
                  <p className="settings-toggle-desc">{item.desc}</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" defaultChecked={item.default} />
                  <span className="toggle-slider" />
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Security */}
        <div className="card settings-section">
          <div className="settings-section-header">
            <div className="settings-section-icon" style={{ background: 'rgba(184,92,92,0.12)', color: 'var(--error)' }}>
              <Shield size={18} />
            </div>
            <div>
              <h3 className="settings-section-title">Security</h3>
              <p className="settings-section-sub">Access and authentication settings</p>
            </div>
          </div>
          <div className="settings-fields">
            <div className="settings-field">
              <label className="settings-label">Admin Email</label>
              <input className="input" defaultValue="admin@dinesync.app" type="email" />
            </div>
            <div className="settings-field">
              <label className="settings-label">Password</label>
              <input className="input" defaultValue="••••••••" type="password" />
            </div>
          </div>
        </div>
      </div>

      {/* Save bar */}
      <div className="settings-save-bar">
        <button className="btn btn-primary" onClick={handleSave} style={{ minWidth: 120 }}>
          <Save size={14} />
          {saved ? 'Saved ✓' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
