import { pool } from '../../config/db';
import { PostVoteDto, PostVoteResponse } from './postVote.types';

export async function handlePostVote(postId: number, userId: number, value: 1 | -1): Promise<PostVoteResponse> {
  // Check for existing vote
  const [rows] = await pool.query(
    'SELECT value FROM post_votes WHERE post_id = ? AND user_id = ? LIMIT 1',
    [postId, userId]
  );
  const existing = (rows as any[])[0];

  if (!existing) {
    // Insert new vote
    await pool.query(
      'INSERT INTO post_votes (post_id, user_id, value) VALUES (?, ?, ?)',
      [postId, userId, value]
    );
  } else if (existing.value === value) {
    // Remove vote (toggle off)
    await pool.query(
      'DELETE FROM post_votes WHERE post_id = ? AND user_id = ?',
      [postId, userId]
    );
    // No asignar value = 0, simplemente eliminar y luego consultar el userVote actualizado
  } else {
    // Update vote
    await pool.query(
      'UPDATE post_votes SET value = ? WHERE post_id = ? AND user_id = ?',
      [value, postId, userId]
    );
  }

  // Get updated score and userVote
  return await getPostVote(postId, userId);
}

export async function getPostVote(postId: number, userId: number): Promise<PostVoteResponse> {
  // Get score
  const [scoreRows] = await pool.query(
    'SELECT COALESCE(SUM(value),0) AS score FROM post_votes WHERE post_id = ?',
    [postId]
  );
  const score = (scoreRows as any[])[0]?.score ?? 0;

  // Get userVote
  const [userRows] = await pool.query(
    'SELECT value FROM post_votes WHERE post_id = ? AND user_id = ? LIMIT 1',
    [postId, userId]
  );
  const userVote = (userRows as any[])[0]?.value ?? 0;

  return { score, userVote };
}
