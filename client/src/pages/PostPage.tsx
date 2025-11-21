import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "@/lib/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowBigUp, ArrowBigDown } from "lucide-react";
import { usePostVote } from "@/hooks/usePostVote";
import { CommentList } from "@/components/comments/CommentList";
import { CommentForm } from "@/components/comments/CommentForm";
import type { FullPost } from "@/types/post";





export function PostPage() {
  const { id } = useParams();
  const [post, setPost] = useState<FullPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  async function loadPost() {
    try {
      const res = await api.get(`/posts/${id}`);
      setPost(res.data.post);
    } catch (err) {
      console.error(err);
      setError("Failed to load post");
    }
  }
  



  useEffect(() => {
    async function loadPost() {
      try {
        const res = await api.get(`/posts/${id}`);
        setPost(res.data.post);
      } catch (err) {
        console.error(err);
        setError("Failed to load post");
      } finally {
        setLoading(false);
      }
    }
    loadPost();
  }, [id]);

  const { score, userVote, vote } = usePostVote({
    postId: post?.id ?? 0,
    initialScore: post?.score ?? 0,
    initialUserVote: post?.userVote ?? 0,
  });

  if (loading) {
    return <p className="text-center mt-10">Loading post...</p>;
  }

  if (error || !post) {
    return <p className="text-center text-red-500 mt-10">{error || "Post not found"}</p>;
  }



  return (
    <div className="max-w-3xl mx-auto py-6">
      <Card>
        <CardHeader>
          <p className="text-sm text-muted-foreground">
            r/{post.subreddit.slug} • Posted by u/{post.author.username}
          </p>
          <CardTitle className="text-2xl">{post.title}</CardTitle>
        </CardHeader>

        <CardContent>
          {post.imageUrl && (
            <img
              src={post.imageUrl}
              alt={post.title}
              className="rounded-lg w-full max-h-96 object-cover mb-3"
            />
          )}

          <p className="text-muted-foreground whitespace-pre-wrap">
            {post.content}
          </p>

          <div className="flex items-center gap-2 mt-4">
            <ArrowBigUp
              className={`cursor-pointer hover:text-foreground ${userVote === 1 ? "text-orange-500" : ""}`}
              onClick={() => vote(1)}
            />
            <span className="font-semibold text-sm">{score}</span>
            <ArrowBigDown
              className={`cursor-pointer hover:text-foreground ${userVote === -1 ? "text-blue-500" : ""}`}
              onClick={() => vote(-1)}
            />
          </div>

          {/* 🟦 Comment Form */}
          <CommentForm postId={post.id} onCommentAdded={loadPost} />

          {/* 🟧 Comment List */}
          <CommentList comments={post.comments || []} onCommentAdded={loadPost} />
        </CardContent>
      </Card>
    </div>
  );
  
}


export default PostPage;



