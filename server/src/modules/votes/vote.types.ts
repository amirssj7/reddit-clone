export type VoteValue = 1 | -1;

export interface VotePostDto {
  postId: number;
  value: VoteValue;
}

export interface VoteCommentDto {
  commentId: number;
  value: VoteValue;
}

export interface VoteResult {
  score: number;
}


