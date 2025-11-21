import { pool } from '../../config/db';
import { CreateCommentDto, CommentItem } from './comment.types';
import { ResultSetHeader, RowDataPacket } from 'mysql2/promise';

export async function createReply(
  postId: number,
  parentCommentId: number,
  userId: number,
  content: string
): Promise<CommentItem> {
  // Validar que el post existe
  const [postRows] = await pool.query<RowDataPacket[]>(
    'SELECT id FROM posts WHERE id = ?',
    [postId]
  );
  if (!postRows.length) {
    throw new Error('Post not found');
  }

  // Validar que el comentario padre existe
  const [parentRows] = await pool.query<RowDataPacket[]>(
    'SELECT id FROM comments WHERE id = ?',
    [parentCommentId]
  );
  if (!parentRows.length) {
    throw new Error('Parent comment not found');
  }

  // Insertar reply
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO comments (post_id, user_id, content, parent_comment_id)
     VALUES (?, ?, ?, ?)`,
    [postId, userId, content, parentCommentId]
  );
  const insertId = result.insertId;

  // Obtener el reply insertado con info de usuario
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT
      c.id,
      c.post_id AS post_id,
      c.content,
      c.created_at,
      c.updated_at,
      c.parent_comment_id,
      u.id AS author_id,
      u.username AS author_username
    FROM comments c
    INNER JOIN users u ON u.id = c.user_id
    WHERE c.id = ?
    LIMIT 1`,
    [insertId]
  );
  return mapRowToComment(rows[0]);
}

function mapRowToComment(row: RowDataPacket): CommentItem {
  return {
    id: row.id,
    postId: row.post_id,
    content: row.content,
    created_at: row.created_at,
    updated_at: row.updated_at,
    parentCommentId: row.parent_comment_id ?? null,
    user: {
      id: row.author_id,
      username: row.author_username,
    },
    replies: [],
  };
}

export async function getCommentsByPostId(postId: number): Promise<CommentItem[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `
    SELECT
      c.id,
      c.post_id AS post_id,
      c.content,
      c.created_at,
      c.updated_at,
      c.parent_comment_id,
      u.id AS author_id,
      u.username AS author_username
    FROM comments c
    INNER JOIN users u ON u.id = c.user_id
    WHERE c.post_id = ?
    ORDER BY c.created_at ASC
    `,
    [postId]
  );

  const nodes: CommentItem[] = (rows as RowDataPacket[]).map(mapRowToComment);

  const mapById = new Map<number, CommentItem>();
  nodes.forEach((n) => mapById.set(n.id, n));

  const roots: CommentItem[] = [];

  nodes.forEach((n) => {
    if (n.parentCommentId === null) {
      roots.push(n);
    } else {
      const parent = mapById.get(n.parentCommentId);
      if (parent) {
        parent.replies = parent.replies ?? [];
        parent.replies.push(n);
      } else {
        // Defensive: if parent not found, treat as root
        roots.push(n);
      }
    }
  });

  return roots;
}

export async function createComment(
  data: CreateCommentDto,
  userId: number
): Promise<CommentItem> {
  // Validate post exists
  const [postRows] = await pool.query<RowDataPacket[]>(
    'SELECT id FROM posts WHERE id = ?',
    [data.postId]
  );

  if (!postRows.length) {
    throw new Error('Post not found');
  }

  let parentCommentId: number | null = null;

  if (data.parentCommentId !== undefined && data.parentCommentId !== null) {
    const [parentRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, post_id FROM comments WHERE id = ?',
      [data.parentCommentId]
    );

    if (!parentRows.length) {
      throw new Error('Parent comment not found');
    }

    const parent = parentRows[0];

    if (parent.post_id !== data.postId) {
      throw new Error('Parent comment does not belong to the same post');
    }

    parentCommentId = parent.id as number;
  }

  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO comments (content, user_id, post_id, parent_comment_id) VALUES (?, ?, ?, ?)',
    [data.content, userId, data.postId, parentCommentId]
  );

  const commentId = result.insertId;

  const [rows] = await pool.query<RowDataPacket[]>(
    `
    SELECT
      c.id,
      c.post_id AS post_id,
      c.content,
      c.created_at,
      c.updated_at,
      c.parent_comment_id,
      u.id AS author_id,
      u.username AS author_username
    FROM comments c
    INNER JOIN users u ON u.id = c.user_id
    WHERE c.id = ?
    `,
    [commentId]
  );

  if (!rows.length) {
    throw new Error('Failed to create comment');
  }

  return mapRowToComment(rows[0]);
}

