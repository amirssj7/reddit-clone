export interface CreateCommentDto {
  content: string;
  postId: number;
  parentCommentId?: number | null;
}

export interface CommentItem {
  id: number;
  postId: number;
  content: string;
  created_at: Date;
  updated_at: Date;
  parentCommentId: number | null;
  user: {
    id: number;
    username: string;
  };
  replies?: CommentItem[];
}


