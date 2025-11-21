// server/src/modules/posts/post.routes.ts

import { Router } from "express";
import {
  createPostHandler,
  getGlobalFeedHandler,
  getPostByIdHandler,
} from "./post.controller";
import {authGuard} from "../../middleware/authGuard";

const router = Router();

// GET /api/posts
router.get("/", getGlobalFeedHandler);

// GET /api/posts/:id
router.get("/:id", getPostByIdHandler);

// POST /api/posts
router.post("/", authGuard, createPostHandler);

export default router;



