export interface CommentItem {
    id: number;
    postId: number;
    content: string;
    created_at: string;
    updated_at?: string;
    parentCommentId?: number | null;
    replies?: CommentItem[];
    user: {
      id: number;
      username: string;
    };
  }
  