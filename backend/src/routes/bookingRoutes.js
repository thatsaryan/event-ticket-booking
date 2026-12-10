import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getMyBookings, cancel } from '../controllers/bookingController.js';

const router = Router();

router.use(authenticate);

router.get('/me', getMyBookings);
router.post('/:id/cancel', cancel);

export default router;
