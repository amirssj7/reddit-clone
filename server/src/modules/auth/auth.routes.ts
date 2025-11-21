import { Router } from 'express';
import { registerHandler, loginHandler, meHandler } from './auth.controller';
import { authGuard } from '../../middleware/authGuard';

const router = Router();

router.post('/register', registerHandler);
router.post('/login', loginHandler);
router.get('/me', authGuard, meHandler);

export default router;


