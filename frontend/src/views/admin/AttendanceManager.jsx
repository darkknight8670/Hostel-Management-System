import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle, XCircle, AlertCircle, Save, Loader } from 'lucide-react';
import { api } from '../../utils/api';

const AttendanceManager = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); // YYYY-MM-DD
  const [sheet, setSheet] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const fetchAttendanceSheet = async (targetDate) => {
    setLoading(true);
    setMessage('');
    try {
      const res = await api.get(`/attendance/sheet/${targetDate}`);
      if (res.success) {
        setSheet(res.data || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceSheet(date);
  }, [date]);

  const handleStatusChange = (studentId, status) => {
    setSheet(prev => prev.map(record => {
      if (record.studentId === studentId) {
        return { ...record, status };
      }
      return record;
    }));
  };

  const handleSaveAttendance = async () => {
    setSaving(true);
    setMessage('');
    try {
      const records = sheet.map(r => ({
        studentId: r.studentId,
        status: r.status
      }));

      const res = await api.post('/attendance', {
        records,
        date
      });

      if (res.success) {
        setMessage('Attendance sheet saved successfully!');
        // Clear message after 3 seconds
        setTimeout(() => setMessage(''), 3000);
        fetchAttendanceSheet(date);
      }
    } catch (e) {
      console.error(e);
      setMessage('Failed to save attendance sheet.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>Daily Attendance Registrar</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Log daily student presence and monitor historical roll sheets.</p>
        </div>

        {/* Date Selector */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
          <Calendar size={16} style={{ color: 'var(--accent-primary)' }} />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="form-input"
            style={{ border: 'none', background: 'transparent', padding: 0, color: 'var(--text-primary)', cursor: 'pointer' }}
          />
        </div>
      </div>

      {message && (
        <div style={{
          background: message.includes('failed') ? 'var(--danger-glow)' : 'var(--success-glow)',
          border: '1px solid',
          borderColor: message.includes('failed') ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)',
          color: message.includes('failed') ? 'var(--danger)' : 'var(--success)',
          padding: '0.75rem 1rem',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.88rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          animation: 'fadeIn 0.3s ease'
        }}>
          <CheckCircle size={16} />
          <span>{message}</span>
        </div>
      )}

      {/* Sheet list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)' }}>
          <Loader size={32} className="animate-spin" style={{ margin: '0 auto 1rem', animation: 'spin 1.5s linear infinite' }} />
          <p>Loading attendance sheet register...</p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      ) : sheet.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <AlertCircle size={32} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
          <p>No active students registered to log attendance.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Reg No</th>
                  <th>Room No</th>
                  <th style={{ textAlign: 'center' }}>Mark Status</th>
                </tr>
              </thead>
              <tbody>
                {sheet.map(record => (
                  <tr key={record.studentId}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{record.name}</td>
                    <td>{record.regNo || 'N/A'}</td>
                    <td>
                      {record.roomAllocated ? (
                        <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>Room {record.roomAllocated}</span>
                      ) : (
                        <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>Unallocated</span>
                      )}
                    </td>
                    <td style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem', height: '100%' }}>
                      {/* Color coded radios */}
                      {/* Present */}
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                        <input
                          type="radio"
                          name={`status-${record.studentId}`}
                          checked={record.status === 'present'}
                          onChange={() => handleStatusChange(record.studentId, 'present')}
                          style={{ accentColor: 'var(--success)' }}
                        />
                        <span style={{ color: record.status === 'present' ? 'var(--success)' : 'var(--text-secondary)', fontWeight: record.status === 'present' ? 600 : 400 }}>Present</span>
                      </label>

                      {/* Absent */}
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                        <input
                          type="radio"
                          name={`status-${record.studentId}`}
                          checked={record.status === 'absent'}
                          onChange={() => handleStatusChange(record.studentId, 'absent')}
                          style={{ accentColor: 'var(--danger)' }}
                        />
                        <span style={{ color: record.status === 'absent' ? 'var(--danger)' : 'var(--text-secondary)', fontWeight: record.status === 'absent' ? 600 : 400 }}>Absent</span>
                      </label>

                      {/* Late */}
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                        <input
                          type="radio"
                          name={`status-${record.studentId}`}
                          checked={record.status === 'late'}
                          onChange={() => handleStatusChange(record.studentId, 'late')}
                          style={{ accentColor: 'var(--warning)' }}
                        />
                        <span style={{ color: record.status === 'late' ? 'var(--warning)' : 'var(--text-secondary)', fontWeight: record.status === 'late' ? 600 : 400 }}>Late</span>
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Save panel */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button
              onClick={handleSaveAttendance}
              className="btn btn-primary"
              disabled={saving}
              style={{ padding: '0.85rem 1.75rem', gap: '0.5rem' }}
            >
              <Save size={18} />
              <span>{saving ? 'Saving Sheet...' : 'Save Daily Register'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceManager;
