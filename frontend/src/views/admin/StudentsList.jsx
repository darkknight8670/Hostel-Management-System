import React, { useState } from 'react';
import { Users, Search, Trash2, Mail, Phone, Calendar, ShieldCheck, X, Eye } from 'lucide-react';
import { api } from '../../utils/api';

const StudentsList = ({ students, fetchStudents, fetchRooms }) => {
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const handleDeleteStudent = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete student account "${name}"?`)) return;

    try {
      const res = await api.delete(`/auth/students/${id}`);
      if (res.success) {
        fetchStudents();
        fetchRooms();
      }
    } catch (error) {
      console.error('Delete student error:', error);
    }
  };

  // Filter students based on search string
  const filteredStudents = students.filter(student => {
    const term = search.toLowerCase();
    return (
      student.name.toLowerCase().includes(term) ||
      student.email.toLowerCase().includes(term) ||
      (student.regNo && student.regNo.toLowerCase().includes(term))
    );
  });

  return (
    <div className="animate-fade">
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>Student Directory</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Review registered student profiles, verify emergency contact information, and manage directory records.</p>
      </div>

      {/* Search Input Bar */}
      <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '2rem', padding: '0.75rem 1.25rem' }}>
        <Search size={18} style={{ color: 'var(--text-muted)' }} />
        <input
          type="text"
          placeholder="Search by student name, registration number, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-input"
          style={{ flex: 1, border: 'none', background: 'transparent', padding: 0 }}
        />
        {search && (
          <button 
            onClick={() => setSearch('')} 
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Directory Table */}
      {filteredStudents.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Users size={32} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
          <p>No student accounts match the current query.</p>
        </div>
      ) : (
        <div className="table-container animate-fade">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Registration No</th>
                <th>Gender</th>
                <th>Contact</th>
                <th>Room Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map(student => (
                <tr key={student._id}>
                  {/* Student Details Card cell */}
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img
                        src={student.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${student.name}`}
                        alt="stud avatar"
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          background: 'var(--bg-tertiary)',
                          border: '1.5px solid var(--glass-border)'
                        }}
                      />
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{student.name}</div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                          <Mail size={10} /> {student.email}
                        </span>
                      </div>
                    </div>
                  </td>
                  
                  {/* Reg number */}
                  <td>{student.regNo || <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Not Set</span>}</td>
                  
                  {/* Gender Tag */}
                  <td>
                    <span style={{
                      fontSize: '0.8rem',
                      color: student.gender === 'Male' ? 'var(--info)' : student.gender === 'Female' ? 'var(--accent-secondary)' : 'var(--text-secondary)'
                    }}>
                      {student.gender}
                    </span>
                  </td>
                  
                  {/* Phone */}
                  <td>
                    <span style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Phone size={12} style={{ color: 'var(--text-muted)' }} />
                      {student.phone || 'N/A'}
                    </span>
                  </td>
                  
                  {/* Room status */}
                  <td>
                    {student.roomAllocated ? (
                      <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>
                        Room {student.roomAllocated}
                      </span>
                    ) : (
                      <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>
                        Unallocated
                      </span>
                    )}
                  </td>

                  {/* Actions column */}
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => setSelectedStudent(student)}
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.5rem', borderRadius: 'var(--radius-sm)' }}
                        title="View Details"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteStudent(student._id, student.name)}
                        className="btn"
                        style={{
                          background: 'rgba(239, 68, 68, 0.1)',
                          color: 'var(--danger)',
                          padding: '0.35rem 0.5rem',
                          borderRadius: 'var(--radius-sm)',
                          border: 'none',
                          cursor: 'pointer'
                        }}
                        title="Delete Student Account"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Student Details Overlay Popup */}
      {selectedStudent && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem'
        }}>
          <div className="glass-card animate-slide-up" style={{ width: '100%', maxWidth: '480px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)' }}>Student Profile Details</h3>
              <button onClick={() => setSelectedStudent(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={18} /></button>
            </div>

            {/* Profile body */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <img 
                  src={selectedStudent.avatar} 
                  alt="avatar" 
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'var(--bg-tertiary)',
                    border: '2px solid var(--accent-primary)'
                  }}
                />
                <div>
                  <h4 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>{selectedStudent.name}</h4>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{selectedStudent.email}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(0,0,0,0.15)', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Reg Number</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{selectedStudent.regNo || 'Not Set'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Gender</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{selectedStudent.gender}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contact Phone</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{selectedStudent.phone || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Room Status</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                    {selectedStudent.roomAllocated ? `Allocated Room ${selectedStudent.roomAllocated}` : 'Unallocated'}
                  </span>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Emergency Details</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{selectedStudent.emergencyContact || 'None Configured'}</span>
                </div>
              </div>

              <button 
                onClick={() => setSelectedStudent(null)} 
                className="btn btn-secondary"
                style={{ width: '100%', marginTop: '0.5rem' }}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentsList;
