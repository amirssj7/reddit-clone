import { Router } from 'express';
import {
  getAllSubreddits,
  getSubredditBySlug,
  createSubreddit,
} from './subreddit.controller';
import { authGuard } from '../../middleware/authGuard';

const router = Router();

router.get('/', getAllSubreddits);
router.get('/:slug', getSubredditBySlug);
router.post('/', authGuard, createSubreddit);

export default router;


