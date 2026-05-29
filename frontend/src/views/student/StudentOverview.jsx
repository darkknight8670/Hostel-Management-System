import React from 'react';
import { Bed, CreditCard, CalendarCheck, AlertTriangle, Users, Volume2 } from 'lucide-react';

const StudentOverview = ({ user, room, roommates, fees, attendanceStats, notices, onViewChange }) => {
  // Compute pending bills
  const pendingInvoices = fees.filter(f => f.status === 'pending');
  const outstandingSum = pendingInvoices.reduce((acc, f) => acc + f.amount, 0);
  const nextDueDate = pendingInvoices.length > 0 ? pendingInvoices[0].dueDate : null;

  return (
    <div className="animate-fade">
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>Student Portal</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome back, {user?.name}! Access room features, file repair tickets, and check payments.</p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        {/* Allocated Room Card */}
        <div className="glass-card hover-scale" style={{ borderLeft: '4px solid var(--success)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Allocated Room</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '0.25rem', fontFamily: 'var(--font-display)' }}>
                {room ? `Room ${room.roomNumber}` : 'Pending Warden'}
              </h3>
            </div>
            <div style={{ background: 'var(--success-glow)', color: 'var(--success)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <Bed size={24} />
            </div>
          </div>
          <span style={{ color: room ? 'var(--success)' : 'var(--warning)', fontSize: '0.75rem', display: 'block', marginTop: '0.75rem' }}>
            {room ? `Block ${room.block} • Floor ${room.floor}` : 'Awaiting room assignment'}
          </span>
        </div>

        {/* Pending Bills Card */}
        <div className="glass-card hover-scale" style={{ borderLeft: '4px solid var(--warning)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Outstanding Balance</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '0.25rem', fontFamily: 'var(--font-display)' }}>
                {outstandingSum > 0 ? `₹${outstandingSum.toLocaleString()}` : 'Fully Settled 🎉'}
              </h3>
            </div>
            <div style={{ background: 'var(--warning-glow)', color: 'var(--warning)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <CreditCard size={24} />
            </div>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block', marginTop: '0.75rem' }}>
            {outstandingSum > 0 ? `Due by: ${new Date(nextDueDate).toLocaleDateString()}` : 'No outstanding monthly invoices'}
          </span>
        </div>

        {/* Attendance Percentage Card */}
        <div className="glass-card hover-scale" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Attendance Rate</span>
              <h3 style={{ fontSize: '1.6rem', marginTop: '0.25rem', fontFamily: 'var(--font-display)' }}>
                {attendanceStats?.rate ?? 100}%
              </h3>
            </div>
            <div style={{ background: 'var(--accent-glow)', color: 'var(--accent-primary)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <CalendarCheck size={24} />
            </div>
          </div>
          <span style={{ color: 'var(--accent-secondary)', fontSize: '0.75rem', display: 'block', marginTop: '0.75rem' }}>
            Logged present for {attendanceStats?.present ?? 0} rolls
          </span>
        </div>
      </div>

      {/* Layout grids */}
      <div className="main-grid">
        {/* Left Side: Roommates & Notice board */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Roommates Card */}
          {room && (
            <div className="glass-card">
              <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
                <Users size={18} style={{ color: 'var(--accent-primary)' }} />
                <span>My Roommates</span>
              </h3>
              
              {roommates.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '0.5rem 0' }}>No roommates currently allocated to this room.</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  {roommates.map(mate => (
                    <div 
                      key={mate._id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        background: 'rgba(255,255,255,0.02)',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--glass-border)'
                      }}
                    >
                      <img src={mate.avatar} alt="mate" style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-tertiary)' }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{mate.name}</div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Roll: {mate.regNo || 'N/A'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Warden Alerts Broadcast Board */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
              <Volume2 size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Announcements from Warden</span>
            </h3>

            {notices.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem 0' }}>No notice board announcements posted.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {notices.slice(0, 3).map(notif => (
                  <div 
                    key={notif._id}
                    style={{
                      background: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--glass-border)',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-sm)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                      <strong style={{ fontSize: '0.88rem', color: 'var(--accent-secondary)' }}>{notif.title}</strong>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{new Date(notif.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{notif.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: shortcuts */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>Student Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <button 
              onClick={() => onViewChange('room')}
              className="btn btn-secondary" 
              style={{ width: '100%', justifyContent: 'flex-start', padding: '0.7rem 1rem', fontSize: '0.85rem' }}
            >
              <Bed size={16} /> View Room Guidelines
            </button>
            <button 
              onClick={() => onViewChange('fees')}
              className="btn btn-secondary" 
              style={{ width: '100%', justifyContent: 'flex-start', padding: '0.7rem 1rem', fontSize: '0.85rem' }}
            >
              <CreditCard size={16} /> Settle Payment Invoices
            </button>
            <button 
              onClick={() => onViewChange('complaints')}
              className="btn btn-secondary" 
              style={{ width: '100%', justifyContent: 'flex-start', padding: '0.7rem 1rem', fontSize: '0.85rem' }}
            >
              <AlertTriangle size={16} style={{ color: 'var(--warning)' }} /> File Room Repair Ticket
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentOverview;
