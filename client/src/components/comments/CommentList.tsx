import { useState } from "react";
import type { CommentItem } from "@/types/comment";
import { CommentForm } from "./CommentForm";

interface Props {
  comments: CommentItem[];
  onCommentAdded?: () => void;
}

function CommentNode({
  comment,
  depth = 0,
  onCommentAdded,
}: {
  comment: CommentItem;
  depth?: number;
  onCommentAdded?: () => void;
}) {
  const [replying, setReplying] = useState(false);
  // Local collapsed state for this node's replies
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div style={{ marginLeft: depth * 16 }} className="mb-3">
      <div className="border rounded-lg p-3">
        <p className="text-sm font-semibold">u/{comment.user.username}</p>
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
          {comment.content}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {new Date(comment.created_at).toLocaleString()}
        </p>
        <div className="flex items-center gap-3 mt-2">
          <button
            className="text-xs text-blue-500 hover:underline"
            onClick={() => setReplying((r) => !r)}
            aria-expanded={!collapsed}
          >
            Reply
          </button>

          {/* Collapse / Expand control shown only if there are replies */}
          {comment.replies && comment.replies.length > 0 && (
            <button
              className="text-xs text-muted-foreground hover:underline"
              onClick={() => setCollapsed((c) => !c)}
              aria-pressed={collapsed}
            >
              {collapsed ? "▶ Show replies" : "▼ Hide replies"}
            </button>
          )}
        </div>
        {/* When collapsed, show subtle indicator about hidden replies */}
        {collapsed && comment.replies && comment.replies.length > 0 && (
          <p className="text-xs text-muted-foreground mt-1">
            ({comment.replies.length} repl{comment.replies.length === 1 ? "y" : "ies"} hidden)
          </p>
        )}
        {replying && (
          <CommentForm
            postId={comment.postId}
            parentCommentId={comment.id}
            onCommentAdded={() => {
              setReplying(false);
              onCommentAdded?.();
            }}
          />
        )}
      </div>

      {/* Render replies recursively */}
      {/* Only render replies if not collapsed */}
      {!collapsed && comment.replies && comment.replies.length > 0 && (
        <div className="mt-2">
          {comment.replies.map((r) => (
            <CommentNode
              key={r.id}
              comment={r}
              depth={depth + 1}
              onCommentAdded={onCommentAdded}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function CommentList({ comments, onCommentAdded }: Props) {
  if (!comments || comments.length === 0) {
    return <p className="text-muted-foreground text-sm mt-4">No comments yet.</p>;
  }

  return (
    <div className="space-y-4 mt-4">
      {comments.map((c) => (
        <CommentNode key={c.id} comment={c} onCommentAdded={onCommentAdded} />
      ))}
    </div>
  );
}
