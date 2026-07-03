import path from 'path';
// Load .env from workspace root FIRST — before any other imports
import { config } from 'dotenv';
config({ path: path.resolve(__dirname, '../../../.env') });

import http from 'http';
import { app } from './app';
import { initSocketServer } from './socket';
import { initQueues } from './queues/matching.queue';
import { logger } from './lib/logger';
import { prisma } from './lib/prisma';

const PORT = process.env.PORT || 4000;

async function startServer() {
  // ── Verify DB connection ────────────────────────────────────────────────
  try {
    logger.info('Checking database connection...');
    await prisma.$connect();
    logger.info('✅ Database connected');
  } catch (err: any) {
    logger.error('❌ Database connection failed: ' + err.message);
    logger.error('');
    logger.error('Run this to fix it:');
    logger.error('  cd apps\\api');
    logger.error('  set DATABASE_URL=file:./dev.db && npx prisma db push --schema=..\\..\\prisma\\schema.prisma');
    process.exit(1);
  }

  const httpServer = http.createServer(app);

  // ── Socket.io ───────────────────────────────────────────────────────────
  initSocketServer(httpServer);

  // ── BullMQ (only if Redis is configured) ───────────────────────────────
  if (process.env.REDIS_URL && process.env.REDIS_URL !== 'disabled') {
    initQueues();
  } else {
    logger.warn('⚠️  Redis disabled — real-time job matching queue not running (dev mode)');
  }

  // ── Start listening ─────────────────────────────────────────────────────
  httpServer.listen(PORT, () => {
    logger.info(`🚀 Rapid Repair API running → http://localhost:${PORT}`);
    logger.info(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.info(`🗄️  Database: ${process.env.DATABASE_URL?.startsWith('file:') ? 'SQLite (local)' : 'PostgreSQL'}`);
  });

  process.on('SIGTERM', () => {
    logger.info('Shutting down...');
    httpServer.close(() => process.exit(0));
  });
}

startServer();
