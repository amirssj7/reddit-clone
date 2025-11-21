// server/src/modules/posts/post.types.ts

export interface CreatePostDto {
  title: string;
  content: string;
  subredditSlug: string;
  imageUrl?: string | null;
}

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



