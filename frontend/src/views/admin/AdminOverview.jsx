import React from 'react';
import { Users, Bed, CreditCard, AlertCircle, TrendingUp, Activity } from 'lucide-react';

const AdminOverview = ({ stats, rooms, students, complaints, fees, onViewChange }) => {
  // Compute reactive stats
  const totalStudents = students.length;
  const totalRooms = rooms.length;
  
  const totalBeds = rooms.reduce((acc, r) => acc + r.capacity, 0);
  const occupiedBeds = rooms.reduce((acc, r) => acc + r.occupancy, 0);
  
  const pendingFeesSum = fees
    .filter(f => f.status === 'pending')
    .reduce((acc, f) => acc + f.amount, 0);
    
  const pendingComplaintsCount = complaints.filter(c => c.status !== 'resolved').length;

  // Block breakdowns
  const blockStats = rooms.reduce((acc, r) => {
    if (!acc[r.block]) acc[r.block] = { occupied: 0, capacity: 0 };
    acc[r.block].occupied += r.occupancy;
    acc[r.block].capacity += r.capacity;
    return acc;
  }, {});

  return (
    <div className="animate-fade">
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>Administration Console</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Live operational overview of student registers, housing facilities, and logistics.</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="kpi-grid">
        {/* Total Students Card */}
        <div className="glass-card hover-scale" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Active Students</span>
              <h3 style={{ fontSize: '2rem', marginTop: '0.25rem', fontFamily: 'var(--font-display)' }}>{totalStudents}</h3>
            </div>
            <div style={{ background: 'var(--accent-glow)', color: 'var(--accent-primary)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <Users size={24} />
            </div>
          </div>
          <span style={{ color: 'var(--accent-secondary)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.75rem' }}>
            <TrendingUp size={12} />
            <span>Fully registered and verified</span>
          </span>
        </div>

        {/* Room Occupancy Card */}
        <div className="glass-card hover-scale" style={{ borderLeft: '4px solid var(--info)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Room Occupancy</span>
              <h3 style={{ fontSize: '2rem', marginTop: '0.25rem', fontFamily: 'var(--font-display)' }}>{occupiedBeds}/{totalBeds}</h3>
            </div>
            <div style={{ background: 'rgba(6, 182, 212, 0.1)', color: 'var(--info)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <Bed size={24} />
            </div>
          </div>
          <span style={{ color: 'var(--info)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.75rem' }}>
            <span>Beds allocated across {totalRooms} rooms</span>
          </span>
        </div>

        {/* Pending Invoices Card */}
        <div className="glass-card hover-scale" style={{ borderLeft: '4px solid var(--warning)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Outstanding Fees</span>
              <h3 style={{ fontSize: '2rem', marginTop: '0.25rem', fontFamily: 'var(--font-display)' }}>₹{pendingFeesSum.toLocaleString()}</h3>
            </div>
            <div style={{ background: 'var(--warning-glow)', color: 'var(--warning)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <CreditCard size={24} />
            </div>
          </div>
          <span style={{ color: 'var(--warning)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.75rem' }}>
            <span>Awaiting student settlements</span>
          </span>
        </div>

        {/* Complaints Ticket Card */}
        <div className="glass-card hover-scale" style={{ borderLeft: '4px solid var(--danger)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pending Tickets</span>
              <h3 style={{ fontSize: '2rem', marginTop: '0.25rem', fontFamily: 'var(--font-display)' }}>{pendingComplaintsCount}</h3>
            </div>
            <div style={{ background: 'var(--danger-glow)', color: 'var(--danger)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <AlertCircle size={24} />
            </div>
          </div>
          <span style={{ color: 'var(--danger)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.75rem' }}>
            <span>Unresolved maintenance issues</span>
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="main-grid">
        {/* Block Breakdown */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} style={{ color: 'var(--accent-primary)' }} />
            <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)' }}>Housing Capacity Breakdown</h3>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1, justifyContent: 'center' }}>
            {Object.keys(blockStats).length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No room blocks configured yet.</p>
            ) : (
              Object.keys(blockStats).map(block => {
                const { occupied, capacity } = blockStats[block];
                const pct = capacity > 0 ? Math.round((occupied / capacity) * 100) : 0;
                return (
                  <div key={block} style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.35rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Block {block} Allocation</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{occupied} / {capacity} beds ({pct}%)</span>
                    </div>
                    {/* Visual Progress Bar */}
                    <div style={{ width: '100%', height: '10px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: 'linear-gradient(to right, var(--accent-primary), var(--info))',
                        borderRadius: 'var(--radius-full)',
                        transition: 'width 1s ease'
                      }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Task board */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>Administrative Shortcuts</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', flex: 1 }}>
            <button 
              onClick={() => onViewChange('rooms')}
              className="btn btn-secondary" 
              style={{ width: '100%', justifyContent: 'flex-start', padding: '0.7rem 1rem', fontSize: '0.85rem' }}
            >
              <Bed size={16} /> Allocate Student Rooms
            </button>
            <button 
              onClick={() => onViewChange('fees')}
              className="btn btn-secondary" 
              style={{ width: '100%', justifyContent: 'flex-start', padding: '0.7rem 1rem', fontSize: '0.85rem' }}
            >
              <CreditCard size={16} /> Batch Bill Invoices
            </button>
            <button 
              onClick={() => onViewChange('attendance')}
              className="btn btn-secondary" 
              style={{ width: '100%', justifyContent: 'flex-start', padding: '0.7rem 1rem', fontSize: '0.85rem' }}
            >
              <Users size={16} /> Log Today's Attendance
            </button>
            <button 
              onClick={() => onViewChange('complaints')}
              className="btn btn-secondary" 
              style={{ width: '100%', justifyContent: 'flex-start', padding: '0.7rem 1rem', fontSize: '0.85rem' }}
            >
              <AlertCircle size={16} style={{ color: 'var(--danger)' }} /> Review Filed Complaints
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
