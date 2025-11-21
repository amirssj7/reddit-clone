import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowBigDown, ArrowBigUp, MessageSquare } from "lucide-react";
import type { PostFeedItem } from "@/types/post";
import { useNavigate } from "react-router-dom";
import { usePostVote } from "@/hooks/usePostVote";

interface PostCardProps {
  post: PostFeedItem & { userVote?: 1 | -1 | 0 };
}

export function PostCard({ post }: PostCardProps) {
  const navigate = useNavigate();
  const openPost = () => navigate(`/post/${post.id}`);

  const { score, userVote, vote, loading } = usePostVote({
    postId: post.id,
    initialScore: post.score,
    initialUserVote: post.userVote ?? 0,
  });

  return (
    <Card className="flex gap-4">
      <div className="flex flex-col items-center justify-start pt-4 px-2 w-16">
        <ArrowBigUp
          className={`cursor-pointer hover:text-foreground ${userVote === 1 ? "text-orange-500" : ""}`}
          onClick={() => vote(1)}
        />
        <span className="text-sm font-semibold">{score}</span>
        <ArrowBigDown
          className={`cursor-pointer hover:text-foreground ${userVote === -1 ? "text-blue-500" : ""}`}
          onClick={() => vote(-1)}
        />
      </div>

      <div className="flex-1">
        <CardHeader className="pb-2">
          <p className="text-xs text-muted-foreground">
            r/{post.subreddit.slug} • Posted by u/{post.author.username}
          </p>
          <CardTitle className="cursor-pointer hover:underline" onClick={openPost}>
            {post.title}
          </CardTitle>
        </CardHeader>

        <CardContent>
            {post.imageUrl && (
              <img
                src={post.imageUrl}
                alt={post.title}
                className="rounded-lg w-full max-h-96 object-cover mb-3"
              />
            )}

            <p className="text-sm text-muted-foreground line-clamp-3">
              {post.content}
            </p>

          <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
            <button
              className="flex items-center gap-1 hover:text-foreground"
              onClick={openPost}
            >
              <MessageSquare className="h-4 w-4" />
              View comments
            </button>
          </div>
        </CardContent>
      </div>
    </Card>
  );
}
