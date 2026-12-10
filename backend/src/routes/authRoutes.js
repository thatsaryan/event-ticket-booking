import { Router } from 'express';
import { register, login, getMe, adminCheck } from '../controllers/authController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.get('/me', authenticate, getMe);
router.get('/admin-check', authenticate, requireRole('ADMIN'), adminCheck);

export default router;
