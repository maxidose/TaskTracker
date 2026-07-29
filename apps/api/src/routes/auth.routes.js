import { Router } from 'express';
import { loginUser, me, registerUser } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.post('/signup', registerUser);
router.post('/signin', loginUser);
router.get('/me', authMiddleware, me);

export default router;
