export interface PostFeedItem {
    id: number;
    title: string;
    content: string;
    created_at: string;
  imageUrl?: string | null;
    score: number;
    subreddit: {
      id: number;
      name: string;
      slug: string;
    };
    author: {
      id: number;
      username: string;
    };
  }
  
  import type { CommentItem } from "./comment";

export interface FullPost {
  id: number;
  title: string;
  content: string;
  created_at: string;
  imageUrl?: string | null;
  score: number;
  userVote?: 1 | -1 | 0;
  author: {
    id: number;
    username: string;
  };
  subreddit: {
    id: number;
    name: string;
    slug: string;
  };
  comments: CommentItem[];
}
