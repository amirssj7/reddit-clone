import { Request, Response } from 'express';

export async function getUploadConfig(req: Request, res: Response) {
  try {
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET || '';
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || '';

    return res.json({ uploadPreset, cloudName });
  } catch (err) {
    console.error('Error in getUploadConfig:', err);
    res.status(500).json({ message: 'Failed to get upload config' });
  }
}
