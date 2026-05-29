import React, { useState } from 'react';
import { Bed, Plus, Trash2, UserPlus, Filter, X, DoorOpen, Users } from 'lucide-react';
import { api } from '../../utils/api';

const RoomsList = ({ rooms, students, fetchRooms, fetchStudents }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  
  // Add room states
  const [roomNumber, setRoomNumber] = useState('');
  const [block, setBlock] = useState('A');
  const [floor, setFloor] = useState('1');
  const [capacity, setCapacity] = useState('2');
  const [price, setPrice] = useState('4500');
  const [formError, setFormError] = useState('');

  // Assign student states
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [assignError, setAssignError] = useState('');

  // Filters
  const [blockFilter, setBlockFilter] = useState('ALL');
  const [floorFilter, setFloorFilter] = useState('ALL');

  const handleAddRoom = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!roomNumber) return;

    try {
      const res = await api.post('/rooms', { roomNumber, block, floor, capacity, price });
      if (res.success) {
        setRoomNumber('');
        setShowAddForm(false);
        fetchRooms();
      } else {
        setFormError(res.message || 'Failed to create room.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Server connection error.');
    }
  };

  const handleAssignStudent = async (e) => {
    e.preventDefault();
    setAssignError('');
    if (!selectedStudentId || !selectedRoom) return;

    try {
      const res = await api.post('/rooms/assign', {
        roomId: selectedRoom._id,
        studentId: selectedStudentId
      });
      
      if (res.success) {
        setSelectedStudentId('');
        setShowAssignModal(false);
        fetchRooms();
        fetchStudents();
      } else {
        setAssignError(res.message || 'Assignment failed.');
      }
    } catch (err) {
      console.error(err);
      setAssignError('Network connection issue.');
    }
  };

  const handleRemoveStudent = async (studentId) => {
    if (!window.confirm('Are you sure you want to unallocate this student?')) return;
    try {
      const res = await api.post('/rooms/remove', { studentId });
      if (res.success) {
        fetchRooms();
        fetchStudents();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRoom = async (id, number) => {
    if (!window.confirm(`Delete Room ${number}? All active occupants will be unallocated.`)) return;
    try {
      const res = await api.delete(`/rooms/${id}`);
      if (res.success) {
        fetchRooms();
        fetchStudents();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter logic
  const filteredRooms = rooms.filter(room => {
    const matchBlock = blockFilter === 'ALL' || room.block === blockFilter;
    const matchFloor = floorFilter === 'ALL' || Number(room.floor) === Number(floorFilter);
    return matchBlock && matchFloor;
  });

  // Extract unique blocks/floors for filter tabs
  const uniqueBlocks = ['ALL', ...new Set(rooms.map(r => r.block))];
  const uniqueFloors = ['ALL', ...new Set(rooms.map(r => r.floor))].sort();

  // Find unallocated students
  const unallocatedStudents = students.filter(s => !s.roomAllocated);

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>Housing & Room Allocation</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Manage room capacities, allocate roommate assignments, and setup floor layouts.</p>
        </div>
        
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn btn-primary"
        >
          <Plus size={18} />
          <span>Add New Room</span>
        </button>
      </div>

      {/* Add Room Inline Card Form */}
      {showAddForm && (
        <div className="glass-card animate-slide-up" style={{ marginBottom: '2rem', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <DoorOpen size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Configure New Room</span>
            </h3>
            <button onClick={() => setShowAddForm(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={18} /></button>
          </div>

          {formError && (
            <div style={{ background: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--danger)', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              {formError}
            </div>
          )}

          <form onSubmit={handleAddRoom} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Room Number</label>
              <input
                type="text"
                required
                placeholder="e.g. 104"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="form-input"
              />
            </div>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Block ID</label>
              <input
                type="text"
                required
                placeholder="e.g. A"
                value={block}
                onChange={(e) => setBlock(e.target.value.toUpperCase())}
                className="form-input"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Floor</label>
              <input
                type="number"
                required
                min="0"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Bed Capacity</label>
              <select
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="form-input"
                style={{ background: '#121420' }}
              >
                <option value="1">Single Bed (1)</option>
                <option value="2">Double Bed (2)</option>
                <option value="3">Triple Sharing (3)</option>
                <option value="4">Quad Bed (4)</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Monthly Price (₹)</label>
              <input
                type="number"
                required
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="form-input"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ height: '42px' }}>
              Create Room
            </button>
          </form>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="glass-card" style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '2rem', padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          <Filter size={16} />
          <span>Filters:</span>
        </div>

        {/* Block Filter */}
        <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Block:</span>
          {uniqueBlocks.map(blk => (
            <button
              key={blk}
              onClick={() => setBlockFilter(blk)}
              style={{
                padding: '0.25rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                background: blockFilter === blk ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                color: blockFilter === blk ? '#fff' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
            >
              {blk}
            </button>
          ))}
        </div>

        {/* Floor Filter */}
        <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Floor:</span>
          {uniqueFloors.map(fl => (
            <button
              key={fl}
              onClick={() => setFloorFilter(fl)}
              style={{
                padding: '0.25rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                background: floorFilter === fl ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                color: floorFilter === fl ? '#fff' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
            >
              {fl === 'ALL' ? 'ALL' : `${fl}F`}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Room Grid */}
      {filteredRooms.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Bed size={32} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
          <p>No rooms match the current search filters.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {filteredRooms.map(room => {
            const isFull = room.occupancy >= room.capacity;
            
            // Map room occupant user objects
            const occupants = students.filter(s => s.roomAllocated === room.roomNumber);

            return (
              <div 
                key={room._id} 
                className="glass-card hover-scale"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  borderColor: isFull ? 'rgba(239, 68, 68, 0.15)' : 'var(--glass-border)'
                }}
              >
                {/* Card Title Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <DoorOpen size={18} style={{ color: isFull ? 'var(--danger)' : 'var(--success)' }} />
                      <span>Room {room.roomNumber}</span>
                    </h3>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Block {room.block} • Floor {room.floor}
                    </span>
                  </div>
                  <span className={`badge ${isFull ? 'badge-danger' : 'badge-success'}`}>
                    {isFull ? 'Full' : 'Available'}
                  </span>
                </div>

                {/* Pricing & Bed Meter */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Rent / Month</span>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>₹{room.price}</span>
                </div>

                {/* Visual Bed Capacity indicators */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    <span>Beds Filled</span>
                    <span style={{ fontWeight: 600 }}>{room.occupancy} / {room.capacity}</span>
                  </div>
                  {/* Visual dot grid representing occupied beds */}
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {Array.from({ length: room.capacity }).map((_, idx) => {
                      const isOccupied = idx < room.occupancy;
                      return (
                        <div 
                          key={idx}
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            background: isOccupied ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                            border: '1.5px solid',
                            borderColor: isOccupied ? 'var(--accent-secondary)' : 'var(--glass-border)',
                            boxShadow: isOccupied ? '0 0 8px var(--accent-glow)' : 'none',
                            transition: 'all var(--transition-fast)'
                          }}
                          title={isOccupied ? 'Occupied' : 'Vacant Bed'}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* List roommates */}
                {occupants.length > 0 && (
                  <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem', flex: 1 }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Occupants</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      {occupants.map(student => (
                        <div 
                          key={student._id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: 'rgba(255,255,255,0.02)',
                            padding: '0.35rem 0.5rem',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.8rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', overflow: 'hidden' }}>
                            <img src={student.avatar} alt="stud avatar" style={{ width: '20px', height: '20px', borderRadius: '50%' }} />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{student.name}</span>
                          </div>
                          
                          <button
                            onClick={() => handleRemoveStudent(student._id)}
                            style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', opacity: 0.7 }}
                            title="Unallocate Student"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Card Actions */}
                <div style={{
                  display: 'flex',
                  gap: '0.5rem',
                  marginTop: 'auto',
                  borderTop: '1px solid var(--glass-border)',
                  paddingTop: '0.75rem'
                }}>
                  {!isFull && (
                    <button
                      onClick={() => {
                        setSelectedRoom(room);
                        setShowAssignModal(true);
                      }}
                      className="btn btn-secondary"
                      style={{ flex: 1, padding: '0.45rem', fontSize: '0.8rem', gap: '0.35rem' }}
                    >
                      <UserPlus size={14} />
                      <span>Allocate</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleDeleteRoom(room._id, room.roomNumber)}
                    className="btn"
                    style={{
                      background: 'rgba(239, 68, 68, 0.1)',
                      color: 'var(--danger)',
                      padding: '0.45rem',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      border: 'none'
                    }}
                    title="Delete Room"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Allocation Overlay Modal */}
      {showAssignModal && selectedRoom && (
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
          <div className="glass-card animate-slide-up" style={{ width: '100%', maxWidth: '420px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-display)' }}>Allocate Room {selectedRoom.roomNumber}</h3>
              <button onClick={() => setShowAssignModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={18} /></button>
            </div>

            {assignError && (
              <div style={{ background: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--danger)', padding: '0.6rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                {assignError}
              </div>
            )}

            <form onSubmit={handleAssignStudent}>
              <div className="form-group">
                <label className="form-label">Select Unallocated Student</label>
                {unallocatedStudents.length === 0 ? (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', padding: '0.75rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-sm)' }}>
                    All active students are already housed.
                  </div>
                ) : (
                  <select
                    required
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="form-input"
                    style={{ background: '#121420' }}
                  >
                    <option value="">-- Choose Student --</option>
                    {unallocatedStudents.map(s => (
                      <option key={s._id} value={s._id}>
                        {s.name} ({s.regNo || 'No Reg No'}) - {s.gender}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
                <button 
                  type="button" 
                  onClick={() => setShowAssignModal(false)} 
                  className="btn btn-secondary" 
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 1 }}
                  disabled={unallocatedStudents.length === 0}
                >
                  Confirm Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomsList;
