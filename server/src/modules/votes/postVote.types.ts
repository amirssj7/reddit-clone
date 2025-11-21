export interface PostVoteDto {
  postId: number;
  value: 1 | -1;
}

export interface PostVoteResponse {
  score: number;
  userVote: 1 | -1 | 0;
}
