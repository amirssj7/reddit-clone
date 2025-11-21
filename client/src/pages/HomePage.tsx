import { useEffect, useState } from "react";
import api from "@/lib/axios";
import type { PostFeedItem } from "@/types/post";
import { PostCard } from "@/components/PostCard";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const [posts, setPosts] = useState<PostFeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/posts", {
          params: { page: 1, limit: 10 },
        });

        setPosts(res.data.posts || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load posts");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const handleCreate = () => {
    if (!user) return navigate("/login");
    navigate("/create");
  };

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-6">
      <section className="bg-card border rounded-lg p-6">
        <h1 className="text-2xl font-bold">Welcome to MiniReddit</h1>
        <p className="text-sm text-muted-foreground mb-4">
          A lightweight Reddit-inspired experience built with React, Vite, and ShadCN UI.
        </p>

        <Button onClick={handleCreate}>Create post</Button>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Latest posts</h2>

        {loading && <p>Loading...</p>}
        {error && <p className="text-red-500">{error}</p>}

        {!loading && posts.length === 0 && (
          <p className="text-muted-foreground text-sm">No posts yet.</p>
        )}

        {posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </section>
    </div>
  );
}



