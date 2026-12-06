import path from 'path';
import fs from 'fs';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

async function main() {
  const dataDir = path.resolve(__dirname, '../../prisma/local-pg-data');
  fs.mkdirSync(dataDir, { recursive: true });

  const db = new PGlite(dataDir);
  await db.waitReady;

  // Ensure default database 'huddle' exists if connecting with /huddle
  try {
    const check = await db.query<{ datname: string }>(
      "SELECT datname FROM pg_database WHERE datname = 'huddle'",
    );
    if (check.rows.length === 0) {
      await db.exec('CREATE DATABASE huddle;');
    }
  } catch {
    // PGlite single-db mode ignores CREATE DATABASE; postgres connects fine regardless
  }

  const server = new PGLiteSocketServer({
    db,
    port: 5432,
    host: '127.0.0.1',
    maxConnections: 25,
  });

  await server.start();
  console.log('[Huddle Local PG] PostgreSQL wire server listening on 127.0.0.1:5432');
  console.log(`[Huddle Local PG] Persistent data directory: ${dataDir}`);

  const shutdown = async () => {
    console.log('\n[Huddle Local PG] Shutting down...');
    await server.stop();
    await db.close();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('[Huddle Local PG] Failed to start:', err);
  process.exit(1);
});
