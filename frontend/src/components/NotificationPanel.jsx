import React, { useState, useEffect } from 'react';
import { Bell, Check, Send, AlertCircle } from 'lucide-react';
import { api } from '../utils/api';

const NotificationPanel = ({ user }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [showPanel, setShowPanel] = useState(false);

  const isAdmin = user?.role === 'admin';

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.success) {
        setNotifications(res.data || []);
      }
    } catch (error) {
      console.error('Error loading notices:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll notifications every 30 seconds for live updates
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkRead = async (id) => {
    try {
      const res = await api.put(`/notifications/${id}/read`);
      if (res.success) {
        setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!title || !message) return;

    setSending(true);
    try {
      const res = await api.post('/notifications/broadcast', { title, message });
      if (res.success) {
        setTitle('');
        setMessage('');
        fetchNotifications();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div style={{ position: 'relative' }}>
      {/* Trigger Bell Icon */}
      <button
        onClick={() => setShowPanel(!showPanel)}
        className={unreadCount > 0 ? "pulse-glow" : ""}
        style={{
          background: 'var(--bg-tertiary)',
          border: '1px solid var(--glass-border)',
          color: 'var(--text-primary)',
          padding: '0.65rem',
          borderRadius: 'var(--radius-sm)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          transition: 'all var(--transition-fast)'
        }}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span style={{
            background: 'var(--danger)',
            color: '#fff',
            fontSize: '0.7rem',
            fontWeight: 'bold',
            padding: '0.05rem 0.35rem',
            borderRadius: 'var(--radius-full)'
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {/* Slide-out Panel Overlay */}
      {showPanel && (
        <>
          <div 
            onClick={() => setShowPanel(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 998
            }}
          />
          
          <div 
            className="glass-card animate-slide-up"
            style={{
              position: 'absolute',
              top: '3.5rem',
              right: 0,
              width: '360px',
              maxHeight: '520px',
              overflowY: 'auto',
              zIndex: 999,
              padding: '1.25rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)' }}>System Notifications</h3>
              <button 
                onClick={() => setNotifications(prev => prev.map(n => { handleMarkRead(n._id); return { ...n, read: true }; }))}
                style={{ background: 'transparent', border: 'none', color: 'var(--accent-secondary)', fontSize: '0.8rem', cursor: 'pointer' }}
              >
                Mark all read
              </button>
            </div>

            {/* Admin Notice Dispatch form */}
            {isAdmin && (
              <form onSubmit={handleBroadcast} style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>Send Announcement Notice</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder="Notice Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="form-input"
                    style={{ padding: '0.4rem 0.6rem', fontSize: '0.85rem' }}
                    required
                  />
                  <textarea
                    placeholder="Notice details..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="form-input"
                    style={{ padding: '0.4rem 0.6rem', fontSize: '0.85rem', resize: 'none', height: '50px' }}
                    required
                  />
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={sending}
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', alignSelf: 'flex-end' }}
                  >
                    <Send size={12} />
                    <span>{sending ? 'Broadcasting...' : 'Broadcast'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Notice logs list */}
            {loading ? (
              <div style={{ padding: '1rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>Loading notifications...</div>
            ) : notifications.length === 0 ? (
              <div style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Bell size={24} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                <p style={{ fontSize: '0.85rem' }}>No notifications found</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {notifications.map((notif) => (
                  <div
                    key={notif._id}
                    style={{
                      padding: '0.75rem',
                      background: notif.read ? 'rgba(255,255,255,0.01)' : 'var(--accent-glow)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid',
                      borderColor: notif.read ? 'var(--glass-border)' : 'rgba(139, 92, 246, 0.2)',
                      display: 'flex',
                      gap: '0.65rem',
                      alignItems: 'flex-start',
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    <div style={{
                      background: 'rgba(255,255,255,0.05)',
                      padding: '0.35rem',
                      borderRadius: '50%',
                      color: notif.read ? 'var(--text-muted)' : 'var(--accent-primary)',
                      marginTop: '2px'
                    }}>
                      <AlertCircle size={14} />
                    </div>
                    
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{notif.title}</h4>
                        {!notif.read && (
                          <button
                            onClick={() => handleMarkRead(notif._id)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: 'var(--success)',
                              cursor: 'pointer',
                              display: 'flex',
                              padding: '2px'
                            }}
                            title="Mark as read"
                          >
                            <Check size={14} />
                          </button>
                        )}
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{notif.message}</p>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.4rem' }}>
                        {new Date(notif.createdAt).toLocaleDateString(undefined, { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationPanel;
