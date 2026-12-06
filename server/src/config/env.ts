import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@127.0.0.1:5432/huddle?schema=public&pgbouncer=true&connection_limit=1',
  inviteSecret:
    process.env.INVITE_SECRET || 'huddle-dev-fallback-secret-change-in-production',
  maxImageUploadMb: Number(process.env.MAX_IMAGE_UPLOAD_MB || 5),
};
