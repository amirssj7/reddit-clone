import { Router } from 'express';
import { postVoteHandler, getPostVoteHandler } from './postVote.controller';
import { authGuard } from '../../middleware/authGuard';

const router = Router();

router.post('/post', authGuard, postVoteHandler);
router.get('/post/:postId', authGuard, getPostVoteHandler);

export default router;
