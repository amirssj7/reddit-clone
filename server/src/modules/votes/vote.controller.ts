import { Response } from 'express';
import { AuthRequest } from '../../middleware/authGuard';
import { votePost, voteComment } from './vote.service';
import { VoteValue } from './vote.types';

function parseVoteValue(raw: unknown): VoteValue | null {
  const num = Number(raw);
  if (num === 1 || num === -1) {
    return num;
  }
  return null;
}

export async function votePostHandler(
  req: AuthRequest & { params: { postId: string }; body: { value?: unknown } },
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const postId = Number(req.params.postId);
    if (!Number.isFinite(postId) || postId <= 0) {
      return res.status(400).json({ error: 'Invalid post id' });
    }

    const voteValue = parseVoteValue(req.body.value);
    if (voteValue === null) {
      return res.status(400).json({ error: 'Invalid vote value' });
    }

    const result = await votePost(req.user.userId, postId, voteValue);
    res.json({ message: 'Vote recorded', ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to vote on post';
    const statusCode = message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({ error: message });
  }
}

export async function voteCommentHandler(
  req: AuthRequest & { params: { commentId: string }; body: { value?: unknown } },
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const commentId = Number(req.params.commentId);
    if (!Number.isFinite(commentId) || commentId <= 0) {
      return res.status(400).json({ error: 'Invalid comment id' });
    }

    const voteValue = parseVoteValue(req.body.value);
    if (voteValue === null) {
      return res.status(400).json({ error: 'Invalid vote value' });
    }

    const result = await voteComment(req.user.userId, commentId, voteValue);
    res.json({ message: 'Vote recorded', ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to vote on comment';
    const statusCode = message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({ error: message });
  }
}


