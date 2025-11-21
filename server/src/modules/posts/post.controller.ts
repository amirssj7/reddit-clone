// server/src/modules/posts/post.controller.ts
import { AuthRequest } from "../../middleware/authGuard";
import { Response } from "express";
import { createPost, getGlobalFeed, getPostById } from "./post.service";
import { CreatePostDto } from "./post.types";

export async function getGlobalFeedHandler(req: AuthRequest, res: Response) {
  try {
    const page = parseInt((req.query.page as string) || "1", 10);
    const limit = parseInt((req.query.limit as string) || "10", 10);
    const userId = req.user?.userId;
    const posts = await getGlobalFeed(page, limit, userId);
    res.json({ posts });
  } catch (error) {
    console.error("Error in getGlobalFeedHandler:", error);
    res.status(500).json({ message: "Failed to fetch posts" });
  }
}

export async function getPostByIdHandler(req: AuthRequest, res: Response) {
  try {
    const id = parseInt(req.params.id, 10);
    const userId = req.user?.userId;
    const post = await getPostById(id, userId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json({ post });
  } catch (error) {
    console.error("Error in getPostByIdHandler:", error);
    res.status(500).json({ message: "Failed to fetch post" });
  }
}

export async function createPostHandler(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { title, content, subredditSlug, imageUrl } = req.body as CreatePostDto;

    if (!title || !content || !subredditSlug) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const post = await createPost(
      { title, content, subredditSlug, imageUrl: imageUrl ?? null },
      req.user.userId
    );

    res.status(201).json({ post });
  } catch (error: any) {
    console.error("Error in createPostHandler:", error);
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    res.status(500).json({ message: "Failed to create post" });
  }
}

