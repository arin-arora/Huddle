import { Router, type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { env } from '../config/env';
import { prisma } from '../db/prisma';
import { requireRoomAuth } from '../middleware/auth';
import { uploadLimiter } from '../middleware/rateLimit';

export const uploadsRouter = Router();

export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');
if (env.nodeEnv !== 'production') {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxImageUploadMb * 1024 * 1024,
  },
});

const SAFE_UPLOAD_FILENAME = /^[a-f0-9-]+\.(png|jpg|gif|webp)$/i;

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
  async (req, res) => {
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

    try {
      await prisma.uploadedImage.create({
        data: {
          filename,
          mimeType: detected.mime,
          size: req.file.size,
          data: new Uint8Array(req.file.buffer),
        },
      });

      res.status(201).json({
        url: `/uploads/${filename}`,
        mime: detected.mime,
        size: req.file.size,
      });
    } catch (err) {
      console.error('[Image Upload Error]:', err);
      res.status(500).json({
        error: 'UPLOAD_FAILED',
        message: 'Could not store uploaded image.',
      });
    }
  },
);

export async function serveUploadedImage(req: Request, res: Response, next: NextFunction) {
  const filename = String(req.params.filename || '').trim();
  if (!SAFE_UPLOAD_FILENAME.test(filename)) {
    res.status(400).json({ error: 'INVALID_FILENAME', message: 'Invalid image path.' });
    return;
  }

  try {
    const stored = await prisma.uploadedImage.findUnique({
      where: { filename },
      select: { mimeType: true, data: true },
    });

    if (stored) {
      res.setHeader('Content-Type', stored.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(Buffer.from(stored.data));
      return;
    }
  } catch (err) {
    console.error('[Image Read Error]:', err);
  }

  // Fallback to disk directory for any pre-migration local dev uploads
  next();
}
