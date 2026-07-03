import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { authRouter } from './routes/auth.routes';
import { jobsRouter } from './routes/jobs.routes';
import { workersRouter } from './routes/workers.routes';
import { guidesRouter } from './routes/guides.routes';
import { usersRouter } from './routes/users.routes';
import { errorHandler } from './middleware/error.middleware';
import { requestLogger } from './middleware/requestLogger.middleware';

export const app = express();

// ─── Security & Parsing ───────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: (process.env.CORS_ORIGINS || '').split(','),
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/workers', workersRouter);
app.use('/api/guides', guidesRouter);
app.use('/api/users', usersRouter);

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler);
