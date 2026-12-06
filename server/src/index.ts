import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Server as SocketIOServer } from 'socket.io';
import { env } from './config/env';
import { generalApiLimiter } from './middleware/rateLimit';
import { roomsRouter } from './routes/rooms';
import { uploadsRouter, UPLOADS_DIR } from './routes/uploads';
import { registerBoardSocketHandlers } from './socket/boardSync';
import { startPeriodicPersistenceFlush } from './services/roomState';

const app = express();
const server = http.createServer(app);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);

app.use(express.json({ limit: '1mb' }));
app.use('/api', generalApiLimiter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'huddle-server', timestamp: new Date().toISOString() });
});

app.use('/api/rooms', roomsRouter);
app.use('/api/uploads', uploadsRouter);

// Serve uploaded images safely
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
  cors: {
    origin: env.clientUrl,
    credentials: true,
  },
  pingInterval: 20000,
  pingTimeout: 15000,
});

app.set('io', io);
registerBoardSocketHandlers(io);
startPeriodicPersistenceFlush();

server.listen(env.port, () => {
  console.log(`[Huddle Server] Listening on http://localhost:${env.port}`);
});
