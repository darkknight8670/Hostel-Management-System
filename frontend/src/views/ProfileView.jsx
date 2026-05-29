import React, { useState } from 'react';
import { User, Phone, Key, ShieldCheck, Mail, Hash, UserCheck } from 'lucide-react';
import { api } from '../utils/api';

const ProfileView = ({ user }) => {
  const [phone, setPhone] = useState(user?.phone || '');
  const [emergencyContact, setEmergencyContact] = useState(user?.emergencyContact || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password && password !== confirmPassword) {
      return setError('New passwords do not match');
    }

    setLoading(true);
    try {
      const payload = { phone };
      if (user.role === 'student') {
        payload.emergencyContact = emergencyContact;
      }
      if (password) {
        payload.password = password;
      }

      const res = await api.put('/auth/profile', payload);
      if (res.success) {
        setSuccess('Profile details updated successfully!');
        setPassword('');
        setConfirmPassword('');
        // Update local session
        const session = JSON.parse(localStorage.getItem('hostel_user') || '{}');
        const updatedSession = { ...session, ...res.data };
        localStorage.setItem('hostel_user', JSON.stringify(updatedSession));
      } else {
        setError(res.message || 'Failed to save updates.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection failure.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade" style={{ maxWidth: '640px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>Personal Profile Settings</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Review registered academic parameters and update directory contact numbers.</p>
      </div>

      {error && (
        <div style={{ background: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--danger)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{ background: 'var(--success-glow)', border: '1px solid rgba(16, 185, 129, 0.3)', color: 'var(--success)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          {success}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Profile Card Header */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <img
            src={user?.avatar}
            alt="user avatar"
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'var(--bg-tertiary)',
              border: '3px solid var(--accent-primary)',
              boxShadow: 'var(--shadow-glow)'
            }}
          />
          <div>
            <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{user?.name}</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.1rem' }}>
              <Mail size={12} /> {user?.email}
            </span>
            <span className={`badge ${user?.role === 'admin' ? 'badge-success' : 'badge-warning'}`} style={{ marginTop: '0.5rem', fontSize: '0.65rem' }}>
              {user?.role}
            </span>
          </div>
        </div>

        {/* Update Form */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
            <UserCheck size={18} style={{ color: 'var(--accent-primary)' }} />
            <span>Profile Details & Security</span>
          </h3>

          <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="tel"
                    required
                    placeholder="10 digit phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '2.5rem' }}
                  />
                </div>
              </div>

              {user.role === 'student' && (
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Emergency Contact Info</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Parent Name (9988776655)"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    className="form-input"
                  />
                </div>
              )}
            </div>

            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1.25rem', marginTop: '0.5rem' }}>
              <h4 style={{ fontSize: '0.95rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                <Key size={14} />
                <span>Change Password (leave blank if unchanged)</span>
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    placeholder="Choose new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '0.85rem', marginTop: '1rem' }}
            >
              {loading ? 'Saving adjustments...' : 'Save Profile Adjustments'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
