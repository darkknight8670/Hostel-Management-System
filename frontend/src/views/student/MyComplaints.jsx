import React, { useState } from 'react';
import { AlertCircle, Plus, X, MessageSquare, CheckCircle, Clock, Trash2 } from 'lucide-react';
import { api } from '../../utils/api';

const MyComplaints = ({ complaints, fetchComplaints }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Internet');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!title || !description) return;

    setLoading(true);
    try {
      const res = await api.post('/complaints', { title, category, description });
      if (res.success) {
        setTitle('');
        setDescription('');
        setShowAddForm(false);
        fetchComplaints();
      } else {
        setFormError(res.message || 'Failed to submit complaint ticket.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Network communication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTicket = async (id) => {
    if (!window.confirm('Delete this complaint ticket permanently?')) return;
    try {
      const res = await api.delete(`/complaints/${id}`);
      if (res.success) {
        fetchComplaints();
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>Grievances & Service Tickets</h2>
          <p style={{ color: 'var(--text-secondary)' }}>File room maintenance repair tickets, monitor complaint resolutions, and track technicians.</p>
        </div>

        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn btn-primary"
        >
          <Plus size={18} />
          <span>New Ticket</span>
        </button>
      </div>

      {/* Ticket form */}
      {showAddForm && (
        <div className="glass-card animate-slide-up" style={{ marginBottom: '2rem', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Submit Repair Ticket</span>
            </h3>
            <button onClick={() => setShowAddForm(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={18} /></button>
          </div>

          {formError && (
            <div style={{ background: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--danger)', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmitComplaint} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Brief Title / Topic</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. WiFi router signal absent"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Issue Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="form-input"
                  style={{ background: '#121420' }}
                >
                  <option value="Internet">Internet / WiFi</option>
                  <option value="Electrical">Electrical / Lighting</option>
                  <option value="Plumbing">Plumbing / Water</option>
                  <option value="Food">Mess Food quality</option>
                  <option value="Housekeeping">Housekeeping / Cleaning</option>
                  <option value="Other">Other / Structural</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Describe the problem in detail</label>
              <textarea
                required
                placeholder="Please describe details to help the maintenance team (e.g. Room 102 bathroom tap leaking water continuously)."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="form-input"
                style={{ height: '90px', resize: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button type="button" onClick={() => setShowAddForm(false)} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Submitting...' : 'File Ticket'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tickets List */}
      {complaints.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <MessageSquare size={32} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
          <p>You have not submitted any complaint tickets yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {complaints.map(ticket => {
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

                    <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                      {ticket.title}
                    </h3>
                    
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.4' }}>
                      {ticket.description}
                    </p>

                    <div style={{ marginTop: '0.75rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      Filed: {new Date(ticket.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>

                    {/* Warden Remarks */}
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

                  {/* Actions (Delete only if pending) */}
                  {isPending && (
                    <button
                      onClick={() => handleDeleteTicket(ticket._id)}
                      style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', opacity: 0.6 }}
                      title="Retract Ticket"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyComplaints;
