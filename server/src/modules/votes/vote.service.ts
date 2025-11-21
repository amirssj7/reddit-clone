import { pool } from '../../config/db';
import { VoteValue, VoteResult } from './vote.types';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

function assertVoteValue(value: number): asserts value is VoteValue {
  if (value !== 1 && value !== -1) {
    throw new Error('Invalid vote value');
  }
}

async function ensurePostExists(postId: number): Promise<void> {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id FROM posts WHERE id = ?',
    [postId]
  );
  if (!rows.length) {
    throw new Error('Post not found');
  }
}

async function ensureCommentExists(commentId: number): Promise<void> {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id FROM comments WHERE id = ?',
    [commentId]
  );
  if (!rows.length) {
    throw new Error('Comment not found');
  }
}

async function getPostScore(postId: number): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT COALESCE(SUM(value), 0) AS score FROM post_votes WHERE post_id = ?',
    [postId]
  );
  return rows.length ? Number(rows[0].score ?? 0) : 0;
}

async function getCommentScore(commentId: number): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT COALESCE(SUM(value), 0) AS score FROM comment_votes WHERE comment_id = ?',
    [commentId]
  );
  return rows.length ? Number(rows[0].score ?? 0) : 0;
}

export async function votePost(
  userId: number,
  postId: number,
  value: VoteValue
): Promise<VoteResult> {
  assertVoteValue(value);
  await ensurePostExists(postId);

  const [existingRows] = await pool.query<RowDataPacket[]>(
    'SELECT value FROM post_votes WHERE user_id = ? AND post_id = ?',
    [userId, postId]
  );

  if (!existingRows.length) {
    await pool.query<ResultSetHeader>(
      'INSERT INTO post_votes (user_id, post_id, value) VALUES (?, ?, ?)',
      [userId, postId, value]
    );
  } else {
    const currentValue = existingRows[0].value as number;
    if (currentValue === value) {
      await pool.query<ResultSetHeader>(
        'DELETE FROM post_votes WHERE user_id = ? AND post_id = ?',
        [userId, postId]
      );
    } else {
      await pool.query<ResultSetHeader>(
        'UPDATE post_votes SET value = ? WHERE user_id = ? AND post_id = ?',
        [value, userId, postId]
      );
    }
  }

  const score = await getPostScore(postId);
  return { score };
}

export async function voteComment(
  userId: number,
  commentId: number,
  value: VoteValue
): Promise<VoteResult> {
  assertVoteValue(value);
  await ensureCommentExists(commentId);

  const [existingRows] = await pool.query<RowDataPacket[]>(
    'SELECT value FROM comment_votes WHERE user_id = ? AND comment_id = ?',
    [userId, commentId]
  );

  if (!existingRows.length) {
    await pool.query<ResultSetHeader>(
      'INSERT INTO comment_votes (user_id, comment_id, value) VALUES (?, ?, ?)',
      [userId, commentId, value]
    );
  } else {
    const currentValue = existingRows[0].value as number;
    if (currentValue === value) {
      await pool.query<ResultSetHeader>(
        'DELETE FROM comment_votes WHERE user_id = ? AND comment_id = ?',
        [userId, commentId]
      );
    } else {
      await pool.query<ResultSetHeader>(
        'UPDATE comment_votes SET value = ? WHERE user_id = ? AND comment_id = ?',
        [value, userId, commentId]
      );
    }
  }

  const score = await getCommentScore(commentId);
  return { score };
}


