import { Response } from 'express';
import { CreateSubredditDto } from './subreddit.types';
import { getAll, getBySlug, create } from './subreddit.service';
import { AuthRequest } from '../../middleware/authGuard';

export async function getAllSubreddits(req: {}, res: Response) {
  try {
    const subreddits = await getAll();
    res.json({ subreddits });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch subreddits';
    res.status(500).json({ error: message });
  }
}

export async function getSubredditBySlug(
  req: { params: { slug: string } },
  res: Response
) {
  try {
    const { slug } = req.params;

    if (!slug) {
      return res.status(400).json({ error: 'Slug is required' });
    }

    const subreddit = await getBySlug(slug);

    if (!subreddit) {
      return res.status(404).json({ error: 'Subreddit not found' });
    }

    res.json({ subreddit });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch subreddit';
    res.status(500).json({ error: message });
  }
}

export async function createSubreddit(
  req: AuthRequest & { body: CreateSubredditDto },
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { name, slug, description } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ error: 'Name and slug are required' });
    }

    if (name.length < 1 || name.length > 100) {
      return res.status(400).json({ error: 'Name must be between 1 and 100 characters' });
    }

    if (slug.length < 1 || slug.length > 100) {
      return res.status(400).json({ error: 'Slug must be between 1 and 100 characters' });
    }

    // Validate slug format (alphanumeric, hyphens, underscores only)
    if (!/^[a-zA-Z0-9_-]+$/.test(slug)) {
      return res.status(400).json({
        error: 'Slug can only contain letters, numbers, hyphens, and underscores',
      });
    }

    const subreddit = await create(
      { name, slug, description },
      req.user.userId
    );

    res.status(201).json({ subreddit });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create subreddit';
    const statusCode = message.includes('already exists') ? 409 : 500;
    res.status(statusCode).json({ error: message });
  }
}


