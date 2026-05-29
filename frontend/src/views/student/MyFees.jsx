import React, { useState } from 'react';
import { CreditCard, CheckCircle, Clock, X, DollarSign, Printer, Smartphone, ShieldCheck } from 'lucide-react';
import { api } from '../../utils/api';

const MyFees = ({ fees, fetchFees }) => {
  const [selectedFee, setSelectedFee] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showReceipt, setShowReceipt] = useState(null);

  // Payment mock form state
  const [payMethod, setPayMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardHolder, setCardHolder] = useState('John Doe');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('123');
  const [upiId, setUpiId] = useState('student@okaxis');
  
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');

  const handleProcessPayment = async (e) => {
    e.preventDefault();
    if (!selectedFee) return;

    setPaying(true);
    setPayError('');

    try {
      const res = await api.post('/fees/pay', {
        feeId: selectedFee._id,
        paymentMethod: payMethod === 'card' ? 'Credit Card' : 'UPI Gateway'
      });

      if (res.success) {
        setShowCheckout(false);
        setSelectedFee(null);
        fetchFees();
        // Show success receipt
        setShowReceipt(res.data);
      } else {
        setPayError(res.message || 'Payment simulation failed.');
      }
    } catch (err) {
      console.error(err);
      setPayError('Gateway timeout. Please check backend connection.');
    } finally {
      setPaying(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="animate-fade">
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>My Billing Ledger</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Review pending hostel bills, settle balances using mock gateways, and print payment receipts.</p>
      </div>

      {/* Invoice list */}
      {fees.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <CreditCard size={32} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
          <p>No billing statement invoices generated for your account.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Billing Month</th>
                <th>Rent Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Transaction Details</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {fees.map(fee => (
                <tr key={fee._id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{fee.billingMonth}</td>
                  <td style={{ fontWeight: 700 }}>₹{fee.amount.toLocaleString()}</td>
                  <td>{new Date(fee.dueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                  <td>
                    <span className={`badge ${fee.status === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                      {fee.status === 'paid' ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><CheckCircle size={10} /> Paid</span>
                      ) : (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Clock size={10} /> Pending</span>
                      )}
                    </span>
                  </td>
                  <td>
                    {fee.status === 'paid' ? (
                      <div style={{ fontSize: '0.8rem' }}>
                        <div style={{ fontFamily: 'monospace', color: 'var(--accent-secondary)' }}>{fee.transactionId}</div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          via {fee.paymentMethod} • {new Date(fee.paymentDate).toLocaleDateString()}
                        </span>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>--</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    {fee.status === 'pending' ? (
                      <button
                        onClick={() => {
                          setSelectedFee(fee);
                          setShowCheckout(true);
                        }}
                        className="btn btn-primary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                      >
                        Settle Bill
                      </button>
                    ) : (
                      <button
                        onClick={() => setShowReceipt(fee)}
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', gap: '0.25rem' }}
                      >
                        <Printer size={12} />
                        <span>Receipt</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Payment Gateway Modal (Realistic Credit Card checkouts) */}
      {showCheckout && selectedFee && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem'
        }}>
          <div className="glass-card animate-slide-up" style={{ width: '100%', maxWidth: '440px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-display)' }}>Settle Invoice - {selectedFee.billingMonth}</h3>
              <button onClick={() => setShowCheckout(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={18} /></button>
            </div>

            <div style={{ background: 'var(--accent-glow)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Outstanding Rent Fee:</span>
              <strong style={{ color: 'var(--accent-secondary)' }}>₹{selectedFee.amount.toLocaleString()}</strong>
            </div>

            {payError && (
              <div style={{ background: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--danger)', padding: '0.6rem', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', marginBottom: '1rem' }}>
                {payError}
              </div>
            )}

            {/* Method tabs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <button 
                type="button"
                onClick={() => setPayMethod('card')}
                className="btn"
                style={{
                  fontSize: '0.85rem',
                  padding: '0.45rem',
                  background: payMethod === 'card' ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                  color: payMethod === 'card' ? 'var(--accent-secondary)' : 'var(--text-secondary)',
                  border: '1px solid var(--glass-border)'
                }}
              >
                <CreditCard size={14} /> Credit Card
              </button>
              <button 
                type="button"
                onClick={() => setPayMethod('upi')}
                className="btn"
                style={{
                  fontSize: '0.85rem',
                  padding: '0.45rem',
                  background: payMethod === 'upi' ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                  color: payMethod === 'upi' ? 'var(--accent-secondary)' : 'var(--text-secondary)',
                  border: '1px solid var(--glass-border)'
                }}
              >
                <Smartphone size={14} /> UPI App
              </button>
            </div>

            <form onSubmit={handleProcessPayment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {payMethod === 'card' ? (
                /* Virtual Credit Card View details */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {/* Visual card representation */}
                  <div style={{
                    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.25rem',
                    color: '#fff',
                    boxShadow: '0 8px 20px rgba(124, 58, 237, 0.3)',
                    fontFamily: 'monospace',
                    marginBottom: '0.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    height: '160px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '0.8rem', fontStyle: 'italic' }}>DormPay Card</span>
                      <strong style={{ fontSize: '1rem' }}>VISA</strong>
                    </div>
                    
                    <div style={{ fontSize: '1.2rem', letterSpacing: '2px', margin: '0.75rem 0' }}>
                      {cardNumber || '•••• •••• •••• ••••'}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                      <div>
                        <span style={{ color: 'rgba(255,255,255,0.6)', display: 'block', fontSize: '0.6rem' }}>CARDHOLDER</span>
                        <span>{cardHolder.toUpperCase() || 'HOLDER NAME'}</span>
                      </div>
                      <div>
                        <span style={{ color: 'rgba(255,255,255,0.6)', display: 'block', fontSize: '0.6rem' }}>EXPIRES</span>
                        <span>{expiry || 'MM/YY'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Card Number</label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="form-input"
                      style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.5rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.75rem' }}>Cardholder Name</label>
                      <input
                        type="text"
                        required
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="form-input"
                        style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.75rem' }}>Expiry / CVV</label>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <input
                          type="text"
                          required
                          placeholder="MM/YY"
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                          className="form-input"
                          style={{ padding: '0.5rem 0.25rem', fontSize: '0.8rem', textAlign: 'center' }}
                        />
                        <input
                          type="password"
                          required
                          maxLength="3"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value)}
                          className="form-input"
                          style={{ padding: '0.5rem 0.25rem', fontSize: '0.8rem', textAlign: 'center' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* UPI ID layout details */
                <div className="form-group">
                  <label className="form-label">UPI ID Address</label>
                  <input
                    type="text"
                    required
                    placeholder="student@okaxis"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="form-input"
                  />
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.35rem' }}>
                    Simulating a secure UPI address check request.
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button 
                  type="button" 
                  onClick={() => setShowCheckout(false)} 
                  className="btn btn-secondary" 
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 1 }}
                  disabled={paying}
                >
                  {paying ? 'Authorizing...' : 'Settle Rent Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal (Hidden in standard screen layouts, styled for print triggers) */}
      {showReceipt && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1001,
          padding: '1.5rem'
        }}>
          <div className="glass-card animate-slide-up print-container" style={{ width: '100%', maxWidth: '460px', padding: '2.5rem', background: '#fff', color: '#111827', border: 'none' }}>
            
            {/* Styles to isolate printable area */}
            <style>{`
              @media print {
                body * {
                  visibility: hidden;
                }
                .print-container, .print-container * {
                  visibility: visible;
                }
                .print-container {
                  position: absolute;
                  left: 0;
                  top: 0;
                  width: 100%;
                  box-shadow: none !important;
                  background: white !important;
                  color: black !important;
                }
                .no-print {
                  display: none !important;
                }
              }
            `}</style>

            {/* Receipt Brand header */}
            <div style={{ textAlign: 'center', borderBottom: '2px dashed #e5e7eb', paddingBottom: '1.25rem', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-primary)' }}>HOSTEL EASE ACCOMMODATION</h2>
              <span style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>OFFICIAL PAYMENT RECEIPT</span>
            </div>

            {/* Receipt particulars grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>Receipt Recipient:</span>
                <strong style={{ color: '#111827' }}>{showReceipt.studentName}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>Statement Period:</span>
                <strong style={{ color: '#111827' }}>{showReceipt.billingMonth}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>Rent Paid:</span>
                <strong style={{ color: '#111827', fontSize: '1.1rem' }}>₹{showReceipt.amount.toLocaleString()}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e5e7eb', paddingTop: '0.75rem' }}>
                <span style={{ color: '#6b7280' }}>Transaction Reference:</span>
                <strong style={{ color: '#111827', fontFamily: 'monospace' }}>{showReceipt.transactionId}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>Settlement Date:</span>
                <strong style={{ color: '#111827' }}>{new Date(showReceipt.paymentDate).toLocaleDateString(undefined, { dateStyle: 'long' })}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>Settled Via:</span>
                <strong style={{ color: '#111827' }}>{showReceipt.paymentMethod}</strong>
              </div>
            </div>

            <div style={{ marginTop: '2rem', padding: '0.75rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#15803d', fontSize: '0.85rem' }}>
              <ShieldCheck size={16} />
              <span>Verified Ledger Entry: Paid Successfully.</span>
            </div>

            {/* Receipt Actions */}
            <div className="no-print" style={{ display: 'flex', gap: '0.5rem', marginTop: '2rem' }}>
              <button 
                onClick={handlePrint}
                className="btn btn-primary" 
                style={{ flex: 1, padding: '0.6rem', fontSize: '0.85rem', gap: '0.35rem' }}
              >
                <Printer size={14} />
                <span>Print Invoice</span>
              </button>
              <button 
                onClick={() => setShowReceipt(null)}
                className="btn btn-secondary" 
                style={{ flex: 1, padding: '0.6rem', fontSize: '0.85rem' }}
              >
                Close Receipt
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default MyFees;
