import { Request, Response } from 'express';
import { handlePostVote, getPostVote } from './postVote.service';
import { PostVoteDto } from './postVote.types';
import { AuthRequest } from '../../middleware/authGuard';

export async function postVoteHandler(req: AuthRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const { postId, value } = req.body as PostVoteDto;
    if (![1, -1].includes(value)) return res.status(400).json({ message: 'Invalid vote value' });
    const result = await handlePostVote(postId, req.user.userId, value);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Failed to process vote' });
  }
}

export async function getPostVoteHandler(req: AuthRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const postId = parseInt(req.params.postId, 10);
    const result = await getPostVote(postId, req.user.userId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch vote info' });
  }
}
