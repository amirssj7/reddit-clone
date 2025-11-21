import { pool } from '../../config/db';
import { CreateSubredditDto, Subreddit } from './subreddit.types';
import { ResultSetHeader, RowDataPacket } from 'mysql2/promise';

export async function getAll(): Promise<Subreddit[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, name, slug, description, created_at FROM subreddits ORDER BY created_at DESC'
  );

  return rows as Subreddit[];
}

export async function getBySlug(slug: string): Promise<Subreddit | null> {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, name, slug, description, created_at FROM subreddits WHERE slug = ?',
    [slug]
  );

  const subreddit = Array.isArray(rows) && rows.length > 0 ? (rows[0] as Subreddit) : null;
  return subreddit;
}

export async function create(
  data: CreateSubredditDto,
  userId: number
): Promise<Subreddit> {
  // Check if slug already exists
  const [slugCheck] = await pool.query<RowDataPacket[]>(
    'SELECT id FROM subreddits WHERE slug = ?',
    [data.slug]
  );

  if (Array.isArray(slugCheck) && slugCheck.length > 0) {
    throw new Error('Subreddit slug already exists');
  }

  // Insert subreddit
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO subreddits (name, slug, description) VALUES (?, ?, ?)',
    [data.name, data.slug, data.description || null]
  );

  const subredditId = result.insertId;

  // Get created subreddit
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, name, slug, description, created_at FROM subreddits WHERE id = ?',
    [subredditId]
  );

  const subreddit = Array.isArray(rows) && rows.length > 0 ? (rows[0] as Subreddit) : null;

  if (!subreddit) {
    throw new Error('Failed to create subreddit');
  }

  return subreddit;
}


