import React, { useState } from 'react';
import { AlertCircle, CheckCircle, Clock, Hammer, MessageSquare, ArrowRight, Trash2 } from 'lucide-react';
import { api } from '../../utils/api';

const ComplaintsManager = ({ complaints, fetchComplaints }) => {
  const [filter, setFilter] = useState('ALL');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [status, setStatus] = useState('pending');
  const [adminComment, setAdminComment] = useState('');
  const [updating, setUpdating] = useState(false);

  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;

    setUpdating(true);
    try {
      const res = await api.put(`/complaints/${selectedTicket._id}`, {
        status,
        adminComment
      });

      if (res.success) {
        setSelectedTicket(null);
        setAdminComment('');
        fetchComplaints();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteTicket = async (id) => {
    if (!window.confirm('Delete this complaint ticket permanently?')) return;
    try {
      const res = await api.delete(`/complaints/${id}`);
      if (res.success) {
        fetchComplaints();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter complaints based on selection
  const filteredComplaints = complaints.filter(c => {
    return filter === 'ALL' || c.status === filter;
  });

  return (
    <div className="animate-fade">
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>Complaints & Maintenance Tickets</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Review student grievances, schedule maintenance visits, and track service resolution timelines.</p>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {['ALL', 'pending', 'in-progress', 'resolved'].map(item => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className="btn"
            style={{
              padding: '0.45rem 1rem',
              fontSize: '0.85rem',
              background: filter === item ? 'var(--accent-glow)' : 'var(--bg-secondary)',
              color: filter === item ? 'var(--accent-secondary)' : 'var(--text-secondary)',
              border: '1px solid',
              borderColor: filter === item ? 'rgba(139, 92, 246, 0.2)' : 'var(--glass-border)'
            }}
          >
            <span style={{ textTransform: 'capitalize' }}>
              {item === 'ALL' ? 'Show All Tickets' : item.replace('-', ' ')}
            </span>
          </button>
        ))}
      </div>

      {/* Tickets List */}
      {filteredComplaints.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <MessageSquare size={32} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
          <p>No complaint tickets found in this category.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredComplaints.map(ticket => {
            const isPending = ticket.status === 'pending';
            const isProgress = ticket.status === 'in-progress';
            const isResolved = ticket.status === 'resolved';

            return (
              <div 
                key={ticket._id} 
                className="glass-card hover-scale"
                style={{
                  borderLeft: '4px solid',
                  borderLeftColor: isPending ? 'var(--warning)' : isProgress ? 'var(--info)' : 'var(--success)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <span className="badge" style={{
                        background: 'rgba(255,255,255,0.05)',
                        color: 'var(--text-secondary)',
                        fontSize: '0.65rem',
                        border: '1px solid var(--glass-border)'
                      }}>
                        {ticket.category}
                      </span>
                      <span className={`badge ${isPending ? 'badge-warning' : isProgress ? 'badge-success' : 'badge-success'}`} style={{
                        background: isPending ? 'var(--warning-glow)' : isProgress ? 'rgba(6, 182, 212, 0.1)' : 'var(--success-glow)',
                        color: isPending ? 'var(--warning)' : isProgress ? 'var(--info)' : 'var(--success)',
                        borderColor: isPending ? 'rgba(245,158,11,0.3)' : isProgress ? 'rgba(6,182,212,0.3)' : 'rgba(16,185,129,0.3)',
                        fontSize: '0.65rem'
                      }}>
                        {ticket.status}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                      {ticket.title}
                    </h3>
                    
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.4' }}>
                      {ticket.description}
                    </p>

                    <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span>Reported by: <strong style={{ color: 'var(--text-secondary)' }}>{ticket.studentName}</strong></span>
                      <span>Filed: {new Date(ticket.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    {/* Admin remarks display */}
                    {ticket.adminComment && (
                      <div style={{
                        marginTop: '1rem',
                        padding: '0.75rem',
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.8rem'
                      }}>
                        <span style={{ fontWeight: 600, color: 'var(--accent-secondary)', display: 'block', marginBottom: '0.2rem' }}>Warden Response:</span>
                        <p style={{ color: 'var(--text-primary)' }}>{ticket.adminComment}</p>
                      </div>
                    )}
                  </div>

                  {/* Actions Panel */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignSelf: 'stretch', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <button
                      onClick={() => {
                        setSelectedTicket(ticket);
                        setStatus(ticket.status);
                        setAdminComment(ticket.adminComment || '');
                      }}
                      className="btn btn-secondary"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', gap: '0.25rem' }}
                    >
                      <Hammer size={14} />
                      <span>Respond</span>
                    </button>

                    <button
                      onClick={() => handleDeleteTicket(ticket._id)}
                      style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', opacity: 0.6 }}
                      title="Delete Ticket"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Ticket Response Modal Popup */}
      {selectedTicket && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem'
        }}>
          <div className="glass-card animate-slide-up" style={{ width: '100%', maxWidth: '440px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-display)' }}>Update Ticket Resolution</h3>
              <button onClick={() => setSelectedTicket(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><AlertCircle size={18} /></button>
            </div>

            <form onSubmit={handleUpdateTicket}>
              <div className="form-group">
                <label className="form-label">Update Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="form-input"
                  style={{ background: '#121420' }}
                >
                  <option value="pending">Pending (Awaiting review)</option>
                  <option value="in-progress">In-Progress (Technician dispatched)</option>
                  <option value="resolved">Resolved (Issue settled)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Warden Comment / Remarks</label>
                <textarea
                  required
                  placeholder="e.g. Electrician scheduled for visit tomorrow at 10:00 AM."
                  value={adminComment}
                  onChange={(e) => setAdminComment(e.target.value)}
                  className="form-input"
                  style={{ height: '100px', resize: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
                <button 
                  type="button" 
                  onClick={() => setSelectedTicket(null)} 
                  className="btn btn-secondary" 
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 1 }}
                  disabled={updating}
                >
                  {updating ? 'Saving...' : 'Post Resolution'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintsManager;
