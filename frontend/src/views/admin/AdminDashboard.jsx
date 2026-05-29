import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import NotificationPanel from '../../components/NotificationPanel';
import AdminOverview from './AdminOverview';
import RoomsList from './RoomsList';
import StudentsList from './StudentsList';
import FeeManagement from './FeeManagement';
import ComplaintsManager from './ComplaintsManager';
import AttendanceManager from './AttendanceManager';
import ProfileView from '../ProfileView';
import { api } from '../../utils/api';
import { LogOut } from 'lucide-react';

const AdminDashboard = ({ user, onLogout }) => {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Shared state for all admin views
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [roomsRes, studentsRes, complaintsRes, feesRes] = await Promise.all([
        api.get('/rooms'),
        api.get('/auth/students'),
        api.get('/complaints'),
        api.get('/fees')
      ]);

      if (roomsRes.success) setRooms(roomsRes.data || []);
      if (studentsRes.success) setStudents(studentsRes.data || []);
      if (complaintsRes.success) setComplaints(complaintsRes.data || []);
      if (feesRes.success) setFees(feesRes.data || []);
    } catch (error) {
      console.error('Error fetching admin details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const renderActiveView = () => {
    if (loading) {
      return (
        <div style={{ display: 'flex', minHeight: '60vh', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
          Loading admin database resources...
        </div>
      );
    }

    switch (activeView) {
      case 'dashboard':
        return (
          <AdminOverview
            rooms={rooms}
            students={students}
            complaints={complaints}
            fees={fees}
            onViewChange={setActiveView}
          />
        );
      case 'rooms':
        return (
          <RoomsList
            rooms={rooms}
            students={students}
            fetchRooms={fetchAllData}
            fetchStudents={fetchAllData}
          />
        );
      case 'students':
        return (
          <StudentsList
            students={students}
            fetchStudents={fetchAllData}
            fetchRooms={fetchAllData}
          />
        );
      case 'fees':
        return (
          <FeeManagement
            fees={fees}
            students={students}
            fetchFees={fetchAllData}
          />
        );
      case 'complaints':
        return (
          <ComplaintsManager
            complaints={complaints}
            fetchComplaints={fetchAllData}
          />
        );
      case 'attendance':
        return <AttendanceManager />;
      case 'profile':
        return <ProfileView user={user} />;
      default:
        return <div>View not implemented.</div>;
    }
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar navigation */}
      <Sidebar
        user={user}
        activeView={activeView}
        onViewChange={setActiveView}
        onLogout={onLogout}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      <div className="main-content">
        {/* Top Control Bar Header */}
        <header style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          paddingBottom: '1rem',
          borderBottom: '1px solid var(--glass-border)'
        }}>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-display)', fontWeight: 700 }}>HostelEase Console</h1>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Role: Administrator Warden</span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <NotificationPanel user={user} />
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              background: 'var(--bg-tertiary)',
              padding: '0.4rem 0.85rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--glass-border)'
            }}>
              <img src={user?.avatar} alt="avatar" style={{ width: '24px', height: '24px', borderRadius: '50%' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Warden</span>
            </div>
          </div>
        </header>

        {/* Dynamic sub-view layout */}
        {renderActiveView()}
      </div>
    </div>
  );
};

export default AdminDashboard;
