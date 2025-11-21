import { Router } from 'express';
import { authGuard } from '../../middleware/authGuard';
import { votePostHandler, voteCommentHandler } from './vote.controller';

const router = Router();

router.post('/posts/:postId', authGuard, votePostHandler);
router.post('/comments/:commentId', authGuard, voteCommentHandler);

export default router;


