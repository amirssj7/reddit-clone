import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import subredditRoutes from '../modules/subreddits/subreddit.routes';
import postRoutes from '../modules/posts/post.routes';
import commentRoutes from '../modules/comments/comment.routes';
import postVoteRoutes from '../modules/votes/postVote.routes';
import uploadRoutes from '../modules/uploads/upload.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/subreddits', subredditRoutes);
router.use('/posts', postRoutes);
router.use('/comments', commentRoutes);
router.use('/votes', postVoteRoutes);
router.use('/uploads', uploadRoutes);

export default router;

