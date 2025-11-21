import { useState } from "react";
import api from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";

export default function CreatePostPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [subredditSlug, setSubredditSlug] = useState("general");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let imageUrl: string | null = null;

      if (imageFile) {
        setImageUploading(true);
        // Get unsigned preset and cloud name from backend
        const cfg = await api.post('/uploads/image');
        const { uploadPreset, cloudName } = cfg.data;

        const formData = new FormData();
        formData.append('file', imageFile);
        formData.append('upload_preset', uploadPreset);
        formData.append('folder', 'reddit-clone');

        const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
          method: 'POST',
          body: formData,
        });

        if (!cloudRes.ok) {
          throw new Error('Image upload failed');
        }

        const cloudData = await cloudRes.json();
        imageUrl = cloudData.secure_url;
        setImageUploading(false);
      }

      const res = await api.post("/posts", {
        title,
        content,
        subredditSlug: "general",
        imageUrl,
      });

      navigate(`/post/${res.data.post.id}`);
    } catch (err: unknown) {
      console.error(err);
      setError("Failed to create post");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-6">
      <h1 className="text-2xl font-bold mb-4">Create new post</h1>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm mb-1">Subreddit slug</label>
          <Input
            value={subredditSlug}
            onChange={(e) => setSubredditSlug(e.target.value)}
            placeholder="Ej: general, news, science"
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Title</label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Post title"
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Content</label>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your post here..."
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Image (optional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setImageFile(f);
              if (f) setPreviewUrl(URL.createObjectURL(f));
              else setPreviewUrl(null);
            }}
          />

          {previewUrl && (
            <img
              src={previewUrl}
              alt="preview"
              className="rounded-lg w-full max-h-96 object-cover mt-2"
            />
          )}
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <Button disabled={loading} type="submit">
          {loading ? "Posting..." : "Create post"}
        </Button>
      </form>
    </div>
  );
}


