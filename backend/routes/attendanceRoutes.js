import express from 'express';
import { logAttendance, getAttendanceByDate, getStudentAttendance, getAttendanceSheet } from '../controllers/attendanceController.js';
import { protect, adminOnly, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, adminOnly, logAttendance);
router.get('/date/:date', protect, adminOnly, getAttendanceByDate);
router.get('/sheet/:date', protect, adminOnly, getAttendanceSheet);
router.get('/my', protect, studentOnly, getStudentAttendance);

export default router;
