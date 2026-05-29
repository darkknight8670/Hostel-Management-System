import express from 'express';
import { registerUser, loginUser, getUserProfile, updateUserProfile } from '../controllers/authController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import User from '../models/User.js';
import Room from '../models/Room.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);

// Admin Student Management
router.get('/students', protect, adminOnly, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' });
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching students' });
  }
});

router.delete('/students/:id', protect, adminOnly, async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Release allocated room if any
    if (student.roomAllocated) {
      const room = await Room.findOne({ roomNumber: student.roomAllocated });
      if (room) {
        const updatedStudents = room.students.filter(id => id !== req.params.id);
        const newOccupancy = Math.max(0, room.occupancy - 1);
        await Room.findByIdAndUpdate(room._id, {
          students: updatedStudents,
          occupancy: newOccupancy,
          status: 'available'
        });
      }
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Student account deleted and room capacity updated' });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting student' });
  }
});

export default router;
