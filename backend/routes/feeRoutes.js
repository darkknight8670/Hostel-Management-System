import express from 'express';
import { getFees, createFee, payFee, getStudentFees, deleteFee } from '../controllers/feeController.js';
import { protect, adminOnly, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, adminOnly, getFees);
router.post('/', protect, adminOnly, createFee);
router.post('/pay', protect, studentOnly, payFee);
router.get('/my', protect, studentOnly, getStudentFees);
router.delete('/:id', protect, adminOnly, deleteFee);

export default router;
