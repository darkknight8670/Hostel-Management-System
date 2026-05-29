import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import NotificationPanel from '../../components/NotificationPanel';
import StudentOverview from './StudentOverview';
import MyRoom from './MyRoom';
import MyFees from './MyFees';
import MyComplaints from './MyComplaints';
import MyAttendance from './MyAttendance';
import ProfileView from '../ProfileView';
import { api } from '../../utils/api';

const StudentDashboard = ({ user, onLogout }) => {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Student portal resources state
  const [room, setRoom] = useState(null);
  const [roommates, setRoommates] = useState([]);
  const [fees, setFees] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [attendanceStats, setAttendanceStats] = useState(null);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStudentData = async () => {
    setLoading(true);
    try {
      // 1. Fetch fees, complaints, notifications, and attendance in parallel
      const [feesRes, complaintsRes, attendanceRes, noticesRes, roomsRes] = await Promise.all([
        api.get('/fees/my'),
        api.get('/complaints/my'),
        api.get('/attendance/my'),
        api.get('/notifications'),
        api.get('/rooms')
      ]);

      if (feesRes.success) setFees(feesRes.data || []);
      if (complaintsRes.success) setComplaints(complaintsRes.data || []);
      if (noticesRes.success) setNotices(noticesRes.data || []);
      if (attendanceRes.success) {
        setAttendanceLogs(attendanceRes.data || []);
        setAttendanceStats(attendanceRes.stats || null);
      }

      // 2. Identify their allocated room and roommate lists from the active room catalog
      if (roomsRes.success && roomsRes.data) {
        // Find room where user is assigned
        const matchedRoom = roomsRes.data.find(r => r.students && r.students.includes(user._id));
        if (matchedRoom) {
          setRoom(matchedRoom);
          
          // Fetch roommates detailed profile info (query admin students)
          const studentsRes = await api.get('/auth/students');
          if (studentsRes.success && studentsRes.data) {
            const mates = studentsRes.data.filter(s => s.roomAllocated === matchedRoom.roomNumber && s._id !== user._id);
            setRoommates(mates);
          }
        } else {
          setRoom(null);
          setRoommates([]);
        }
      }
    } catch (error) {
      console.error('Error compiling student portal resources:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentData();
  }, []);

  const renderActiveView = () => {
    if (loading) {
      return (
        <div style={{ display: 'flex', minHeight: '60vh', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
          Compiling student portal resources...
        </div>
      );
    }

    switch (activeView) {
      case 'dashboard':
        return (
          <StudentOverview
            user={user}
            room={room}
            roommates={roommates}
            fees={fees}
            attendanceStats={attendanceStats}
            notices={notices}
            onViewChange={setActiveView}
          />
        );
      case 'room':
        return <MyRoom room={room} roommates={roommates} />;
      case 'fees':
        return <MyFees fees={fees} fetchFees={fetchStudentData} />;
      case 'complaints':
        return <MyComplaints complaints={complaints} fetchComplaints={fetchStudentData} />;
      case 'attendance':
        return <MyAttendance logs={attendanceLogs} stats={attendanceStats} />;
      case 'profile':
        return <ProfileView user={user} />;
      default:
        return <div>View not implemented.</div>;
    }
  };

  return (
    <div className="dashboard-container">
      {/* Mobile Drawer Sidebar */}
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
            <h1 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-display)', fontWeight: 700 }}>HostelEase Student</h1>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {room ? `Residing: Room ${room.roomNumber} (Block ${room.block})` : 'Awaiting warden housing assignment'}
            </span>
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
              <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{user?.name.split(' ')[0]}</span>
            </div>
          </div>
        </header>

        {/* Dynamic sub-view layout */}
        {renderActiveView()}
      </div>
    </div>
  );
};

export default StudentDashboard;
