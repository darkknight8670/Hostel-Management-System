import React from 'react';
import { 
  LayoutGrid, Bed, Users, CreditCard, 
  CalendarCheck, AlertCircle, LogOut, User, Menu, X, Landmark
} from 'lucide-react';

const Sidebar = ({ user, activeView, onViewChange, onLogout, isOpen, setIsOpen }) => {
  const isAdmin = user?.role === 'admin';

  const menuItems = isAdmin ? [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'rooms', label: 'Rooms Allocation', icon: Bed },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'fees', label: 'Fee Management', icon: CreditCard },
    { id: 'attendance', label: 'Attendance Roll', icon: CalendarCheck },
    { id: 'complaints', label: 'Complaints', icon: AlertCircle },
  ] : [
    { id: 'dashboard', label: 'My Dashboard', icon: LayoutGrid },
    { id: 'room', label: 'My Room', icon: Bed },
    { id: 'fees', label: 'My Fees', icon: CreditCard },
    { id: 'attendance', label: 'My Attendance', icon: CalendarCheck },
    { id: 'complaints', label: 'My Complaints', icon: AlertCircle },
  ];

  return (
    <>
      {/* Mobile Menu Toggle Button */}
      <button 
        className="mobile-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          top: '1.25rem',
          left: '1.25rem',
          zIndex: 100,
          background: 'var(--bg-tertiary)',
          border: '1px solid var(--glass-border)',
          color: 'var(--text-primary)',
          padding: '0.6rem',
          borderRadius: 'var(--radius-sm)',
          cursor: 'pointer',
          display: 'none'
        }}
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Styles for responsive sidebar */}
      <style>{`
        .sidebar {
          width: 260px;
          height: 100vh;
          position: fixed;
          top: 0;
          left: 0;
          z-index: 90;
          background: var(--bg-secondary);
          border-right: 1px solid var(--glass-border);
          display: flex;
          flex-direction: column;
          transition: transform var(--transition-normal);
        }

        .mobile-toggle-btn {
          display: none;
        }

        @media (max-width: 768px) {
          .mobile-toggle-btn {
            display: block !important;
          }
          .sidebar {
            transform: translateX(${isOpen ? '0' : '-100%'});
          }
        }
      `}</style>

      <aside className="sidebar">
        {/* Sidebar Brand header */}
        <div style={{
          padding: '1.75rem 1.5rem',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <div style={{
            background: 'var(--accent-glow)',
            color: 'var(--accent-primary)',
            padding: '0.5rem',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Landmark size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)', fontWeight: 700, background: 'linear-gradient(to right, #fff, var(--accent-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>HostelEase</h2>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Management</span>
          </div>
        </div>

        {/* User Card inside Sidebar */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.85rem',
          background: 'var(--glass-highlight)'
        }}>
          <img 
            src={user?.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=user`} 
            alt="User avatar"
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              background: 'var(--bg-tertiary)',
              border: '2px solid var(--accent-primary)'
            }}
          />
          <div style={{ overflow: 'hidden' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</h4>
            <span className={`badge ${isAdmin ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem', marginTop: '0.2rem' }}>
              {user?.role}
            </span>
          </div>
        </div>

        {/* Sidebar Nav menu links */}
        <nav style={{ padding: '1.25rem 0.75rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onViewChange(item.id);
                  setIsOpen(false); // Close mobile drawer
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  width: '100%',
                  padding: '0.8rem 1rem',
                  background: isActive ? 'var(--accent-glow)' : 'transparent',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  color: isActive ? 'var(--accent-secondary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-display)',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.95rem',
                  textAlign: 'left',
                  transition: 'all var(--transition-fast)'
                }}
              >
                <Icon size={18} style={{ color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer section for profile & logout */}
        <div style={{
          padding: '1rem 0.75rem border',
          borderTop: '1px solid var(--glass-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem',
          paddingBottom: '1.5rem'
        }}>
          {/* Profile tab link */}
          <button
            onClick={() => {
              onViewChange('profile');
              setIsOpen(false);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              width: '100%',
              padding: '0.8rem 1rem',
              background: activeView === 'profile' ? 'var(--accent-glow)' : 'transparent',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              color: activeView === 'profile' ? 'var(--accent-secondary)' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontFamily: 'var(--font-display)',
              fontWeight: activeView === 'profile' ? 600 : 500,
              fontSize: '0.95rem',
              textAlign: 'left',
              transition: 'all var(--transition-fast)'
            }}
          >
            <User size={18} />
            <span>My Profile</span>
          </button>

          {/* Logout button */}
          <button
            onClick={onLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              width: '100%',
              padding: '0.8rem 1rem',
              background: 'transparent',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--danger)',
              cursor: 'pointer',
              fontFamily: 'var(--font-display)',
              fontWeight: 500,
              fontSize: '0.95rem',
              textAlign: 'left',
              transition: 'all var(--transition-fast)'
            }}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
