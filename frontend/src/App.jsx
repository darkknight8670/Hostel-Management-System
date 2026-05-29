import React, { useState, useEffect } from 'react';
import Login from './views/Login';
import AdminDashboard from './views/admin/AdminDashboard';
import StudentDashboard from './views/student/StudentDashboard';
import { api } from './utils/api';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Initialize user from localStorage if token is present
    const initializeSession = async () => {
      const storedUser = localStorage.getItem('hostel_user');
      const token = localStorage.getItem('hostel_token');

      if (storedUser && token) {
        try {
          // Attempt profile refresh to verify token is valid
          const res = await api.get('/auth/profile');
          if (res.success) {
            setUser(res.data);
            // Sync with local storage
            localStorage.setItem('hostel_user', JSON.stringify(res.data));
          } else {
            // Token expired or invalid
            handleLogout();
          }
        } catch (e) {
          console.warn('Backend is down or offline. Retaining local session for demo purposes.', e);
          // Fallback to local session data in offline/failover states
          setUser(JSON.parse(storedUser));
        }
      }
      setLoading(false);
    };

    initializeSession();
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('hostel_token');
    localStorage.removeItem('hostel_user');
    setUser(null);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-primary)',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-sans)'
      }}>
        Initialising HostelEase secure gates...
      </div>
    );
  }

  // Branch layouts by login and roles
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  if (user.role === 'admin') {
    return <AdminDashboard user={user} onLogout={handleLogout} />;
  }

  return <StudentDashboard user={user} onLogout={handleLogout} />;
}

export default App;
