import React, { useState } from 'react';
import { CreditCard, Plus, Trash2, Calendar, FileText, CheckCircle, Clock } from 'lucide-react';
import { api } from '../../utils/api';

const FeeManagement = ({ fees, students, fetchFees }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [amount, setAmount] = useState('4500');
  const [billingMonth, setBillingMonth] = useState('May 2026');
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]); // Default 7 days from now
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const handleGenerateInvoice = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    if (!studentId) return;

    setFormLoading(true);
    try {
      const res = await api.post('/fees', {
        studentId,
        amount,
        billingMonth,
        dueDate
      });

      if (res.success) {
        setFormSuccess(res.message || 'Invoice generated successfully!');
        setStudentId('');
        fetchFees();
        // Close form after a short delay
        setTimeout(() => {
          setShowAddForm(false);
          setFormSuccess('');
        }, 2000);
      } else {
        setFormError(res.message || 'Failed to create invoice.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Server connection failed.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteInvoice = async (id, studentName, month) => {
    if (!window.confirm(`Delete the ${month} invoice for ${studentName}?`)) return;
    try {
      const res = await api.delete(`/fees/${id}`);
      if (res.success) {
        fetchFees();
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Filter fees based on status tab
  const filteredFees = fees.filter(fee => {
    return statusFilter === 'ALL' || fee.status === statusFilter;
  });

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>Financial & Fee Registry</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Generate monthly billing statements, monitor fee receipts, and process student transaction audits.</p>
        </div>

        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn btn-primary"
        >
          <Plus size={18} />
          <span>New Invoice</span>
        </button>
      </div>

      {/* Invoice Setup Form */}
      {showAddForm && (
        <div className="glass-card animate-slide-up" style={{ marginBottom: '2rem', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
          <h3 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <FileText size={18} style={{ color: 'var(--accent-primary)' }} />
            <span>Generate Student Fee Invoices</span>
          </h3>

          {formError && (
            <div style={{ background: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--danger)', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              {formError}
            </div>
          )}

          {formSuccess && (
            <div style={{ background: 'var(--success-glow)', border: '1px solid rgba(16, 185, 129, 0.3)', color: 'var(--success)', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              {formSuccess}
            </div>
          )}

          <form onSubmit={handleGenerateInvoice} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Billing Recipient</label>
              <select
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="form-input"
                style={{ background: '#121420' }}
              >
                <option value="">-- Choose Recipient --</option>
                <option value="ALL" style={{ color: 'var(--success)', fontWeight: 'bold' }}>⚡ BULK BILL ALL ACTIVE STUDENTS</option>
                {students.filter(s => s.status === 'active').map(s => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.regNo || 'No Reg No'})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Billing Month</label>
              <input
                type="text"
                required
                placeholder="e.g. May 2026"
                value={billingMonth}
                onChange={(e) => setBillingMonth(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Statement Amount (₹)</label>
              <input
                type="number"
                required
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Due Date</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="form-input"
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ height: '42px' }}
              disabled={formLoading}
            >
              {formLoading ? 'Generating...' : 'Dispatch Invoice'}
            </button>
          </form>
        </div>
      )}

      {/* Invoice Filter tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {['ALL', 'pending', 'paid'].map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className="btn"
            style={{
              padding: '0.45rem 1rem',
              fontSize: '0.85rem',
              background: statusFilter === status ? 'var(--accent-glow)' : 'var(--bg-secondary)',
              color: statusFilter === status ? 'var(--accent-secondary)' : 'var(--text-secondary)',
              border: '1px solid',
              borderColor: statusFilter === status ? 'rgba(139, 92, 246, 0.2)' : 'var(--glass-border)'
            }}
          >
            <span style={{ textTransform: 'capitalize' }}>
              {status === 'ALL' ? 'Show All Invoices' : status}
            </span>
          </button>
        ))}
      </div>

      {/* Invoices List table */}
      {filteredFees.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <CreditCard size={32} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
          <p>No billing statements found in this filter category.</p>
        </div>
      ) : (
        <div className="table-container animate-fade">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Billing Month</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Transaction Details</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFees.map(fee => (
                <tr key={fee._id}>
                  {/* Student */}
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{fee.studentName}</td>
                  
                  {/* Month */}
                  <td>{fee.billingMonth}</td>
                  
                  {/* Amount */}
                  <td style={{ fontWeight: 700 }}>₹{fee.amount.toLocaleString()}</td>
                  
                  {/* Due Date */}
                  <td>{new Date(fee.dueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                  
                  {/* Status */}
                  <td>
                    <span className={`badge ${fee.status === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                      {fee.status === 'paid' ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><CheckCircle size={10} /> Paid</span>
                      ) : (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Clock size={10} /> Pending</span>
                      )}
                    </span>
                  </td>

                  {/* Transaction info */}
                  <td>
                    {fee.status === 'paid' ? (
                      <div style={{ fontSize: '0.8rem' }}>
                        <div style={{ fontFamily: 'monospace', color: 'var(--accent-secondary)' }}>{fee.transactionId}</div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          via {fee.paymentMethod} • {new Date(fee.paymentDate).toLocaleDateString()}
                        </span>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>--</span>
                    )}
                  </td>

                  {/* Action */}
                  <td style={{ textAlign: 'right' }}>
                    <button
                      onClick={() => handleDeleteInvoice(fee._id, fee.studentName, fee.billingMonth)}
                      className="btn"
                      style={{
                        background: 'rgba(239, 68, 68, 0.1)',
                        color: 'var(--danger)',
                        padding: '0.35rem 0.5rem',
                        borderRadius: 'var(--radius-sm)',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                      title="Void Invoice Statement"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default FeeManagement;
