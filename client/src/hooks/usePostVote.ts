import { useState } from "react";
import api from "@/lib/axios";

interface UsePostVoteOptions {
  postId: number;
  initialScore: number;
  initialUserVote: 1 | -1 | 0;
}

export function usePostVote({ postId, initialScore, initialUserVote }: UsePostVoteOptions) {
  const [score, setScore] = useState(initialScore);
  const [userVote, setUserVote] = useState<1 | -1 | 0>(initialUserVote);
  const [loading, setLoading] = useState(false);

  async function vote(value: 1 | -1) {
    if (loading) return;
    setLoading(true);

    // Optimistic update
    let newScore = score;
    let newUserVote: 1 | -1 | 0 = userVote;

    if (userVote === value) {
      // Toggle off
      newScore -= value;
      newUserVote = 0;
    } else if (userVote === 0) {
      newScore += value;
      newUserVote = value;
    } else {
      // Change direction
      newScore += value * 2;
      newUserVote = value;
    }

    setScore(newScore);
    setUserVote(newUserVote);

    try {
      const res = await api.post("/votes/post", { postId, value });
      setScore(res.data.score);
      setUserVote(res.data.userVote);
    } catch {
      // Revert on error
      setScore(score);
      setUserVote(userVote);
      alert("Error al votar");
    } finally {
      setLoading(false);
    }
  }

  return { score, userVote, vote, loading };
}
