import Room from '../models/Room.js';
import User from '../models/User.js';

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Private
export const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find({});
    res.json({ success: true, data: rooms });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching rooms' });
  }
};

// @desc    Create a room
// @route   POST /api/rooms
// @access  Private/Admin
export const createRoom = async (req, res) => {
  const { roomNumber, block, floor, capacity, price } = req.body;

  try {
    const roomExists = await Room.findOne({ roomNumber });
    if (roomExists) {
      return res.status(400).json({ success: false, message: 'Room number already exists' });
    }

    const room = await Room.create({
      roomNumber,
      block,
      floor: Number(floor),
      capacity: Number(capacity),
      price: Number(price),
      occupancy: 0,
      students: [],
      status: 'available'
    });

    res.status(201).json({ success: true, data: room });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ success: false, message: 'Server error creating room', error: error.message });
  }
};

// @desc    Assign student to room
// @route   POST /api/rooms/assign
// @access  Private/Admin
export const assignStudent = async (req, res) => {
  const { roomId, studentId } = req.body;

  try {
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    if (room.occupancy >= room.capacity) {
      return res.status(400).json({ success: false, message: 'Room is already at full capacity' });
    }

    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    if (student.role !== 'student') {
      return res.status(400).json({ success: false, message: 'Only students can be assigned to rooms' });
    }

    // Check if student is already in a room
    if (student.roomAllocated) {
      // Find that room and remove them first to avoid double allocation
      const oldRoom = await Room.findOne({ roomNumber: student.roomAllocated });
      if (oldRoom) {
        const updatedStudents = oldRoom.students.filter(id => id !== studentId);
        const newOccupancy = Math.max(0, oldRoom.occupancy - 1);
        await Room.findByIdAndUpdate(oldRoom._id, {
          students: updatedStudents,
          occupancy: newOccupancy,
          status: 'available'
        });
      }
    }

    // Add student to the new room
    if (!room.students.includes(studentId)) {
      const updatedStudents = [...room.students, studentId];
      const newOccupancy = room.occupancy + 1;
      const status = newOccupancy >= room.capacity ? 'full' : 'available';

      await Room.findByIdAndUpdate(roomId, {
        students: updatedStudents,
        occupancy: newOccupancy,
        status: status
      });

      // Update student profile with room number
      await User.findByIdAndUpdate(studentId, { roomAllocated: room.roomNumber });
    }

    res.json({ success: true, message: `Successfully allocated Student to Room ${room.roomNumber}` });
  } catch (error) {
    console.error('Assign student error:', error);
    res.status(500).json({ success: false, message: 'Server error during assignment', error: error.message });
  }
};

// @desc    Remove student from room
// @route   POST /api/rooms/remove
// @access  Private/Admin
export const removeStudent = async (req, res) => {
  const { studentId } = req.body;

  try {
    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    if (!student.roomAllocated) {
      return res.status(400).json({ success: false, message: 'Student has no room allocated' });
    }

    // Find the room and remove student
    const room = await Room.findOne({ roomNumber: student.roomAllocated });
    if (room) {
      const updatedStudents = room.students.filter(id => id !== studentId);
      const newOccupancy = Math.max(0, room.occupancy - 1);
      
      await Room.findByIdAndUpdate(room._id, {
        students: updatedStudents,
        occupancy: newOccupancy,
        status: 'available'
      });
    }

    // Clear student's room assignment
    await User.findByIdAndUpdate(studentId, { roomAllocated: null });

    res.json({ success: true, message: 'Successfully unallocated Student from room' });
  } catch (error) {
    console.error('Remove student error:', error);
    res.status(500).json({ success: false, message: 'Server error during unallocation' });
  }
};

// @desc    Delete a room
// @route   DELETE /api/rooms/:id
// @access  Private/Admin
export const deleteRoom = async (req, res) => {
  const { id } = req.params;

  try {
    const room = await Room.findById(id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    // Unallocate all students in this room
    if (room.students && room.students.length > 0) {
      for (const studentId of room.students) {
        await User.findByIdAndUpdate(studentId, { roomAllocated: null });
      }
    }

    await Room.findByIdAndDelete(id);
    res.json({ success: true, message: 'Room deleted and occupants unallocated' });
  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting room' });
  }
};
