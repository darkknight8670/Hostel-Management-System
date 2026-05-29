import express from 'express';
import { getRooms, createRoom, assignStudent, removeStudent, deleteRoom } from '../controllers/roomController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getRooms);
router.post('/', protect, adminOnly, createRoom);
router.post('/assign', protect, adminOnly, assignStudent);
router.post('/remove', protect, adminOnly, removeStudent);
router.delete('/:id', protect, adminOnly, deleteRoom);

export default router;
