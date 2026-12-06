import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Server as SocketIOServer } from 'socket.io';
import { env } from './config/env';
import { prisma } from './db/prisma';
import { generalApiLimiter } from './middleware/rateLimit';
import { roomsRouter } from './routes/rooms';
import { serveUploadedImage, uploadsRouter, UPLOADS_DIR } from './routes/uploads';
import { registerBoardSocketHandlers } from './socket/boardSync';
import { startPeriodicPersistenceFlush } from './services/roomState';

const app = express();
const server = http.createServer(app);

// Trust first reverse proxy hop (Railway/Render/Cloudflare) for rate limiting & IPs
app.set('trust proxy', 1);

function isOriginAllowed(origin: string | undefined): boolean {
  if (!origin) return true;
  const normalized = origin.trim().replace(/\/+$/, '');
  return env.clientOrigins.includes(normalized);
}

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  credentials: true,
};

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

app.use(cors(corsOptions));

app.use(express.json({ limit: '1mb' }));
app.use('/api', generalApiLimiter);

// Health check (verifies PostgreSQL connectivity too)
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      ok: true,
      service: 'huddle-server',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[Health Check DB Error]:', err);
    res.status(503).json({
      ok: false,
      service: 'huddle-server',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});

app.use('/api/rooms', roomsRouter);
app.use('/api/uploads', uploadsRouter);

// Serve uploaded images from PostgreSQL first, falling back to local disk for dev files
app.get('/uploads/:filename', serveUploadedImage);
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    },
  }),
);

const io = new SocketIOServer(server, {
  cors: corsOptions,
  pingInterval: 20000,
  pingTimeout: 15000,
});

app.set('io', io);
registerBoardSocketHandlers(io);
startPeriodicPersistenceFlush();

server.listen(env.port, '0.0.0.0', () => {
  console.log(`[Huddle Server] Listening on http://0.0.0.0:${env.port}`);
});

const shutdown = async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};

process.on('SIGTERM', () => void shutdown());
process.on('SIGINT', () => void shutdown());
