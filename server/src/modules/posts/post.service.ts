// server/src/modules/posts/post.service.ts

import { pool } from '../../config/db';
import { CreatePostDto, PostFeedItem } from "./post.types";

export async function getGlobalFeed(
  page: number,
  limit: number,
  userId?: number
): Promise<PostFeedItem[]> {
  const offset = (page - 1) * limit;

  const [rows] = await pool.query(
    `
    SELECT 
      p.id,
      p.title,
      p.content,
      p.created_at,
      p.image_url AS imageUrl,
      COALESCE(SUM(pv.value), 0) AS score,
      s.id AS subreddit_id,
      s.name AS subreddit_name,
      s.slug AS subreddit_slug,
      u.id AS user_id,
      u.username AS username
    FROM posts p
    JOIN subreddits s ON p.subreddit_id = s.id
    JOIN users u ON p.user_id = u.id
    LEFT JOIN post_votes pv ON pv.post_id = p.id
    GROUP BY p.id
    ORDER BY p.created_at DESC
    LIMIT ? OFFSET ?;
    `,
    [limit, offset]
  );

  // userId debe ser pasado como argumento a getGlobalFeed
  // Para cada post, obtener score y userVote
  // Si userId no está disponible, userVote será 0
  const result = await Promise.all((rows as any[]).map(async (row) => {
    let userVote = 0;
    if (typeof arguments[2] !== 'undefined') {
      const [userRows] = await pool.query(
        'SELECT value FROM post_votes WHERE post_id = ? AND user_id = ? LIMIT 1',
        [row.id, arguments[2]]
      );
      userVote = (userRows as any[])[0]?.value ?? 0;
    }
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      imageUrl: row.imageUrl ?? null,

      created_at: row.created_at,
      score: row.score,
      userVote,
      subreddit: {
        id: row.subreddit_id,
        name: row.subreddit_name,
        slug: row.subreddit_slug,
      },
      author: {
        id: row.user_id,
        username: row.username,
      },
    };
  }));

  return result;
}

export async function getPostById(id: number, userId?: number) {

  const [rows] = await pool.query(
    `
    SELECT 
      p.id,
      p.title,
        p.content,
        p.image_url AS image_url,
      p.created_at,
      p.updated_at,
      s.id AS subreddit_id,
      s.name AS subreddit_name,
      s.slug AS subreddit_slug,
      u.id AS user_id,
      u.username AS username
    FROM posts p
    JOIN subreddits s ON p.subreddit_id = s.id
    JOIN users u ON p.user_id = u.id
    WHERE p.id = ?
    LIMIT 1;
    `,
    [id]
  );

  const [post] = rows as any[];
  if (!post) return null;

  // Obtener score
  const [scoreRows] = await pool.query(
    'SELECT COALESCE(SUM(value),0) AS score FROM post_votes WHERE post_id = ?',
    [post.id]
  );
  const score = (scoreRows as any[])[0]?.score ?? 0;

  // Obtener userVote
  let userVote = 0;
  if (typeof arguments[1] !== 'undefined') {
    const [userRows] = await pool.query(
      'SELECT value FROM post_votes WHERE post_id = ? AND user_id = ? LIMIT 1',
      [post.id, arguments[1]]
    );
    userVote = (userRows as any[])[0]?.value ?? 0;
  }

  // Obtener comentarios del post
  const { getCommentsByPostId } = require("../comments/comment.service");
  const comments = await getCommentsByPostId(post.id);

  return {
    id: post.id,
    title: post.title,
      content: post.content,
      imageUrl: post.image_url ?? null,
    created_at: post.created_at,
    updated_at: post.updated_at,
    score,
    userVote,
    subreddit: {
      id: post.subreddit_id,
      name: post.subreddit_name,
      slug: post.subreddit_slug,
    },
    author: {
      id: post.user_id,
      username: post.username,
    },
    comments,
  };
}

export async function createPost(data: CreatePostDto, userId: number) {
  const { title, content, subredditSlug, imageUrl } = data;

  // 1) Verificar que el subreddit exista
  const [subRows] = await pool.query(
    `SELECT id, name, slug FROM subreddits WHERE slug = ? LIMIT 1`,
    [subredditSlug]
  );
  const [subreddit] = subRows as any[];

  if (!subreddit) {
    const error: any = new Error("Subreddit not found");
    error.statusCode = 404;
    throw error;
  }

  // 2) Insertar el post
  const [result] = await pool.query(
    `
    INSERT INTO posts (title, content, image_url, subreddit_id, user_id)
    VALUES (?, ?, ?, ?, ?);
    `,
    [title, content, imageUrl ?? null, subreddit.id, userId]
  );

  const insertResult = result as any;

  return {
    id: insertResult.insertId,
    title,
    content,
    imageUrl: imageUrl ?? null,
    created_at: new Date().toISOString(),
    score: 0,
    subreddit: {
      id: subreddit.id,
      name: subreddit.name,
      slug: subreddit.slug,
    },
    author: {
      id: userId,
      username: undefined, // lo podemos rellenar en el controller si queremos
    },
  };
}

