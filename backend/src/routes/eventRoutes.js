import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';
import {
  create,
  listUpcoming,
  search,
  listAdmin,
  update,
  addSeats,
  remove,
} from '../controllers/eventController.js';
import { book } from '../controllers/bookingController.js';

const router = Router();

router.use(authenticate);

router.get('/', listUpcoming);
router.get('/search', search);
router.get('/admin/all', requireRole('ADMIN'), listAdmin);

router.post('/:id/book', book);

router.post('/', requireRole('ADMIN'), create);
router.put('/:id', requireRole('ADMIN'), update);
router.delete('/:id', requireRole('ADMIN'), remove);
router.post('/:id/add-seats', requireRole('ADMIN'), addSeats);

export default router;
