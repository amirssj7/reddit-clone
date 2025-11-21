export async function createReplyHandler(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { postId, parentCommentId, content } = req.body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ error: 'Content is required' });
    }
    const parsedPostId = Number(postId);
    if (!Number.isFinite(parsedPostId) || parsedPostId <= 0) {
      return res.status(400).json({ error: 'Valid postId is required' });
    }
    const parsedParentId = Number(parentCommentId);
    if (!Number.isFinite(parsedParentId) || parsedParentId <= 0) {
      return res.status(400).json({ error: 'Valid parentCommentId is required' });
    }

    const reply = await require('./comment.service').createReply(
      parsedPostId,
      parsedParentId,
      req.user.userId,
      content.trim()
    );
    res.status(201).json({ reply });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create reply';
    res.status(500).json({ error: message });
  }
}
import { Response } from 'express';
import { AuthRequest } from '../../middleware/authGuard';
import { getCommentsByPostId, createComment } from './comment.service';
import { CreateCommentDto } from './comment.types';

export async function getCommentsByPostIdHandler(
  req: { params: { postId: string } },
  res: Response
) {
  try {
    const postId = Number(req.params.postId);

    if (!Number.isFinite(postId) || postId <= 0) {
      return res.status(400).json({ error: 'Invalid post id' });
    }

    const comments = await getCommentsByPostId(postId);
    res.json({ comments });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch comments';
    res.status(500).json({ error: message });
  }
}

export async function createCommentHandler(
  req: AuthRequest & { body: CreateCommentDto },
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { content, postId, parentCommentId } = req.body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const parsedPostId = Number(postId);
    if (!Number.isFinite(parsedPostId) || parsedPostId <= 0) {
      return res.status(400).json({ error: 'Valid postId is required' });
    }

    let parentIdValue: number | null = null;
    if (parentCommentId !== undefined && parentCommentId !== null) {
      const parsedParent = Number(parentCommentId);
      if (!Number.isFinite(parsedParent) || parsedParent <= 0) {
        return res.status(400).json({ error: 'Invalid parentCommentId' });
      }
      parentIdValue = parsedParent;
    }

    const comment = await createComment(
      { content: content.trim(), postId: parsedPostId, parentCommentId: parentIdValue },
      req.user.userId
    );

    res.status(201).json({ comment });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create comment';
    const statusCode = message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({ error: message });
  }
}

