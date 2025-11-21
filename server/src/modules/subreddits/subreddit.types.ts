export interface CreateSubredditDto {
  name: string;
  slug: string;
  description?: string;
}

export interface Subreddit {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  created_at: Date;
}


