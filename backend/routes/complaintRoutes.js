import express from 'express';
import { getComplaints, createComplaint, updateComplaintStatus, getStudentComplaints, deleteComplaint } from '../controllers/complaintController.js';
import { protect, adminOnly, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, adminOnly, getComplaints);
router.post('/', protect, studentOnly, createComplaint);
router.put('/:id', protect, adminOnly, updateComplaintStatus);
router.get('/my', protect, studentOnly, getStudentComplaints);
router.delete('/:id', protect, deleteComplaint);

export default router;
