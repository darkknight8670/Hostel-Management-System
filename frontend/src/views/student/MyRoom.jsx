import React from 'react';
import { Bed, Users, ShieldAlert, Key, Info } from 'lucide-react';

const MyRoom = ({ room, roommates }) => {
  return (
    <div className="animate-fade">
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>My Residential Dorm</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Review roommate details, check housing parameters, and inspect code of conduct guidelines.</p>
      </div>

      {!room ? (
        <div className="glass-card" style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Bed size={32} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Awaiting Room Allocation</h3>
          <p style={{ maxWidth: '440px', margin: '0 auto', fontSize: '0.9rem' }}>
            The Hostel Warden has not allocated you a room yet. Once a bed is assigned, your roommate list, block codes, and billing guidelines will appear here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
          {/* Left panel: Room details & Roommates */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Housing stats card */}
            <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', textAlign: 'center' }}>
              <div style={{ padding: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Room Code</span>
                <h3 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-display)', marginTop: '0.25rem', color: 'var(--accent-secondary)' }}>Room {room.roomNumber}</h3>
              </div>
              <div style={{ padding: '0.5rem', borderLeft: '1px solid var(--glass-border)', borderRight: '1px solid var(--glass-border)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Block & Floor</span>
                <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)', marginTop: '0.25rem' }}>Block {room.block} (Fl. {room.floor})</h3>
              </div>
              <div style={{ padding: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Bed Share Cap</span>
                <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)', marginTop: '0.25rem' }}>{room.capacity} Sharing</h3>
              </div>
            </div>

            {/* Roommates Directory */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
                <Users size={18} style={{ color: 'var(--accent-primary)' }} />
                <span>Roommate Contact Roster</span>
              </h3>

              {roommates.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No roommates allocated to your room yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {roommates.map(mate => (
                    <div 
                      key={mate._id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'rgba(255,255,255,0.01)',
                        border: '1px solid var(--glass-border)',
                        padding: '0.85rem 1.25rem',
                        borderRadius: 'var(--radius-sm)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <img src={mate.avatar} alt="mate" style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-tertiary)' }} />
                        <div>
                          <strong style={{ display: 'block', fontSize: '0.92rem', color: 'var(--text-primary)' }}>{mate.name}</strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Roll No: {mate.regNo || 'N/A'}</span>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right', fontSize: '0.82rem' }}>
                        <span style={{ display: 'block', color: 'var(--text-secondary)' }}>{mate.phone || 'No Phone Registered'}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{mate.email}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right panel: Residential conduct rules */}
          <div className="glass-card" style={{ height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
              <ShieldAlert size={18} style={{ color: 'var(--warning)' }} />
              <span>Residential Guidelines</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {/* Curfew */}
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <div style={{ background: 'var(--warning-glow)', color: 'var(--warning)', padding: '0.35rem', borderRadius: '50%' }}>
                  <Key size={14} />
                </div>
                <div>
                  <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.1rem' }}>Night Curfew (10:00 PM)</strong>
                  <span>Students must check-in before 10:00 PM. Access gates lock automatically. Attendance records compile nightly.</span>
                </div>
              </div>

              {/* Maintenance */}
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <div style={{ background: 'rgba(6,182,212,0.1)', color: 'var(--info)', padding: '0.35rem', borderRadius: '50%' }}>
                  <Info size={14} />
                </div>
                <div>
                  <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.1rem' }}>Cleanliness & Repair requests</strong>
                  <span>Residents must keep study tables and closets neat. Any leaking pipes or electrical spark failures must be reported via the ticket tracker instantly.</span>
                </div>
              </div>

              {/* Guests */}
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <div style={{ background: 'var(--accent-glow)', color: 'var(--accent-primary)', padding: '0.35rem', borderRadius: '50%' }}>
                  <Users size={14} />
                </div>
                <div>
                  <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.1rem' }}>Visitor Rules</strong>
                  <span>Non-resident guests are allowed in the lounge area from 9:00 AM to 6:00 PM only. Overnights inside roommate quarters are strictly banned.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyRoom;
