import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { env } from '../config/env';
import { requireRoomAuth } from '../middleware/auth';
import { uploadLimiter } from '../middleware/rateLimit';

export const uploadsRouter = Router();

export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxImageUploadMb * 1024 * 1024,
  },
});

function detectImageType(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: 'png', mime: 'image/png' };
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // GIF: GIF87a / GIF89a
  if (buf.subarray(0, 4).toString('ascii') === 'GIF8') {
    return { ext: 'gif', mime: 'image/gif' };
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

uploadsRouter.post(
  '/',
  uploadLimiter,
  requireRoomAuth,
  upload.single('image'),
  (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'NO_FILE', message: 'Please attach an image file.' });
      return;
    }

    const detected = detectImageType(req.file.buffer);
    if (!detected) {
      res.status(400).json({
        error: 'INVALID_IMAGE',
        message: 'Only valid PNG, JPEG, GIF, and WebP images are allowed.',
      });
      return;
    }

    const filename = `${crypto.randomUUID()}.${detected.ext}`;
    const destPath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(destPath, req.file.buffer);

    res.status(201).json({
      url: `/uploads/${filename}`,
      mime: detected.mime,
      size: req.file.size,
    });
  },
);
