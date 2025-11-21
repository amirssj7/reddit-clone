import { Router } from 'express';
import { getUploadConfig } from './upload.controller';

const router = Router();

// POST /api/uploads/image -> return unsigned upload config (preset + cloud name)
router.post('/image', getUploadConfig);

export default router;
