import { useState } from "react";
import api from "@/lib/axios";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface Props {
  postId: number;
  onCommentAdded: () => void;
  parentCommentId?: number;
}

export function CommentForm({ postId, onCommentAdded, parentCommentId }: Props) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);

    try {
      if (parentCommentId) {
        await api.post("/comments/reply", {
          postId,
          parentCommentId,
          content,
        });
      } else {
        await api.post("/comments", {
          postId,
          content,
        });
      }
      setContent("");
      onCommentAdded();
    } catch (e) {
      console.error(e);
      alert("Failed to add comment");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-3">
      <Textarea
        placeholder="Write a comment..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <Button type="submit" disabled={loading}>
        {loading ? "Posting..." : "Add Comment"}
      </Button>
    </form>
  );
}
