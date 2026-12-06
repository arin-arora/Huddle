import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

function normalizeOrigin(raw: string): string {
  return raw.trim().replace(/\/+$/, '');
}

const parsedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const clientOrigins = parsedOrigins.length > 0 ? parsedOrigins : ['http://localhost:5173'];

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: clientOrigins[0],
  clientOrigins,
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@127.0.0.1:5432/huddle?schema=public&pgbouncer=true&connection_limit=1',
  inviteSecret:
    process.env.INVITE_SECRET || 'huddle-dev-fallback-secret-change-in-production',
  maxImageUploadMb: Number(process.env.MAX_IMAGE_UPLOAD_MB || 5),
};

if (
  env.nodeEnv === 'production' &&
  env.inviteSecret === 'huddle-dev-fallback-secret-change-in-production'
) {
  console.warn(
    '[Huddle Server] WARNING: Using default INVITE_SECRET in production. Set a strong INVITE_SECRET env var.',
  );
}
