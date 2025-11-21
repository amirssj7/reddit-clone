import { Router } from 'express';
import {
  createCommentHandler,
  getCommentsByPostIdHandler,
  createReplyHandler,
} from './comment.controller';
import { authGuard } from '../../middleware/authGuard';

const router = Router();


router.get('/post/:postId', getCommentsByPostIdHandler);
router.post('/', authGuard, createCommentHandler);
router.post('/reply', authGuard, createReplyHandler);

export default router;


