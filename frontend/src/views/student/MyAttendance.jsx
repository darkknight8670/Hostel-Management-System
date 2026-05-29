import React from 'react';
import { CalendarCheck, CheckCircle, XCircle, Clock, Percent } from 'lucide-react';

const MyAttendance = ({ logs, stats }) => {
  // Sort logs descending by date
  const sortedLogs = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="animate-fade">
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>My Attendance Register</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Track daily warden roll checks, monitor overall attendance rates, and examine registry logs.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem', alignItems: 'flex-start' }}>
        {/* Left Side: Visual Dial and Summary card */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center', textAlign: 'center' }}>
          <h3 style={{ fontSize: '1.05rem', fontFamily: 'var(--font-display)', alignSelf: 'flex-start', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem', width: '100%' }}>
            Overall Standing
          </h3>

          {/* Visual Dial representation */}
          <div style={{
            position: 'relative',
            width: '140px',
            height: '140px',
            borderRadius: '50%',
            background: 'conic-gradient(var(--accent-primary) 0% 50%, var(--bg-tertiary) 50% 100%)', // dynamically styled inline
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-glow)'
          }}>
            {/* Dynamic visual override */}
            <style>{`
              .dial-circle {
                background: conic-gradient(
                  var(--accent-primary) 0% ${stats?.rate ?? 100}%, 
                  var(--bg-tertiary) ${stats?.rate ?? 100}% 100%
                ) !important;
              }
            `}</style>
            
            <div 
              className="dial-circle"
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <div style={{
                width: '110px',
                height: '110px',
                borderRadius: '50%',
                background: 'var(--bg-secondary)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center' }}>
                  {stats?.rate ?? 100}
                  <span style={{ fontSize: '1rem', color: 'var(--accent-secondary)' }}>%</span>
                </span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Presence Rate</span>
              </div>
            </div>
          </div>

          {/* Numeric breakdowns */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', width: '100%', background: 'rgba(0,0,0,0.15)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
            <div>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block' }}>PRESENT</span>
              <strong style={{ color: 'var(--success)', fontSize: '1.1rem' }}>{stats?.present ?? 0}</strong>
            </div>
            <div style={{ borderLeft: '1px solid var(--glass-border)', borderRight: '1px solid var(--glass-border)' }}>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block' }}>ABSENT</span>
              <strong style={{ color: 'var(--danger)', fontSize: '1.1rem' }}>{stats?.absent ?? 0}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block' }}>LATE</span>
              <strong style={{ color: 'var(--warning)', fontSize: '1.1rem' }}>{stats?.late ?? 0}</strong>
            </div>
          </div>

          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            * Presence rate counts 'Late' check-ins as half presence credits. Keep this score above 75% to retain room allotment eligibility.
          </div>
        </div>

        {/* Right Side: Log register table */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
            <CalendarCheck size={18} style={{ color: 'var(--accent-primary)' }} />
            <span>Check-in Roll History</span>
          </h3>

          {sortedLogs.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '2rem 0' }}>No attendance rolls logged for your residency yet.</p>
          ) : (
            <div style={{ maxHeight: '380px', overflowY: 'auto' }}>
              <table className="custom-table" style={{ border: 'none', background: 'transparent' }}>
                <thead>
                  <tr>
                    <th style={{ background: 'transparent', padding: '0.5rem 1rem' }}>Date</th>
                    <th style={{ background: 'transparent', padding: '0.5rem 1rem', textAlign: 'right' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedLogs.map(log => {
                    const isPresent = log.status === 'present';
                    const isAbsent = log.status === 'absent';
                    const isLate = log.status === 'late';

                    return (
                      <tr key={log._id}>
                        <td style={{ padding: '0.65rem 1rem', fontSize: '0.9rem' }}>
                          {new Date(log.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
                        </td>
                        <td style={{ padding: '0.65rem 1rem', textAlign: 'right' }}>
                          <span className={`badge ${isPresent ? 'badge-success' : isAbsent ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: '0.65rem' }}>
                            {isPresent ? (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}><CheckCircle size={10} /> Present</span>
                            ) : isAbsent ? (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}><XCircle size={10} /> Absent</span>
                            ) : (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}><Clock size={10} /> Late</span>
                            )}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyAttendance;
