import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { AppError } from '../middleware/error.middleware';
import { workerAcceptsJob } from '../services/matching.service';
import { redis, redisKeys } from '../lib/redis';

export const workersRouter = Router();
workersRouter.use(authenticate);

// PATCH /api/workers/location
workersRouter.patch('/location', async (req: AuthRequest, res, next) => {
  try {
    const { lat, lng } = z.object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    }).parse(req.body);

    const worker = await prisma.worker.findUnique({ where: { accountId: req.user!.accountId } });
    if (!worker) throw new AppError(404, 'Worker not found');

    await prisma.worker.update({
      where: { id: worker.id },
      data: { currentLat: lat, currentLng: lng, locationUpdatedAt: new Date() },
    });

    // Cache in Redis for fast lookups
    await redis.setex(
      redisKeys.workerLocation(worker.id),
      120, // 2 min TTL
      JSON.stringify({ lat, lng, updatedAt: Date.now() })
    );

    res.json({ ok: true });
  } catch (err) { next(err); }
});

// PATCH /api/workers/status
workersRouter.patch('/status', async (req: AuthRequest, res, next) => {
  try {
    const { status } = z.object({
      status: z.enum(['ONLINE', 'OFFLINE']),
    }).parse(req.body);

    const worker = await prisma.worker.findUnique({ where: { accountId: req.user!.accountId } });
    if (!worker) throw new AppError(404, 'Worker not found');

    await prisma.worker.update({ where: { id: worker.id }, data: { status: status as any } });
    res.json({ status });
  } catch (err) { next(err); }
});

// POST /api/workers/respond
workersRouter.post('/respond', async (req: AuthRequest, res, next) => {
  try {
    const { jobId, response } = z.object({
      jobId: z.string().uuid(),
      response: z.enum(['ACCEPTED', 'DECLINED']),
    }).parse(req.body);

    const worker = await prisma.worker.findUnique({ where: { accountId: req.user!.accountId } });
    if (!worker) throw new AppError(404, 'Worker not found');

    if (response === 'ACCEPTED') {
      await workerAcceptsJob(worker.id, jobId);
    } else {
      await prisma.jobOffer.updateMany({
        where: { jobId, workerId: worker.id },
        data: { response: 'DECLINED', respondedAt: new Date() },
      });
    }

    res.json({ ok: true });
  } catch (err: any) {
    next(new AppError(400, err.message));
  }
});

// GET /api/workers/earnings
workersRouter.get('/earnings', async (req: AuthRequest, res, next) => {
  try {
    const worker = await prisma.worker.findUnique({ where: { accountId: req.user!.accountId } });
    if (!worker) throw new AppError(404, 'Worker not found');

    const completed = await prisma.jobRequest.findMany({
      where: { assignedWorkerId: worker.id, status: 'COMPLETED' },
      select: { finalPrice: true, completedAt: true, title: true, category: true },
      orderBy: { completedAt: 'desc' },
    });

    const total = completed.reduce((sum, j) => sum + Number(j.finalPrice || 0), 0);
    res.json({ totalEarnings: total, jobs: completed, ratingAvg: worker.ratingAvg, ratingCount: worker.ratingCount });
  } catch (err) { next(err); }
});

// GET /api/workers/nearby
workersRouter.get('/nearby', async (req: AuthRequest, res, next) => {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);
    if (isNaN(lat) || isNaN(lng)) throw new AppError(400, 'Invalid coordinates');

    const workers = await prisma.worker.findMany({
      where: {
        status: 'ONLINE',
        currentLat: { not: null },
        currentLng: { not: null },
      },
      select: { id: true, fullName: true, serviceCategory: true, ratingAvg: true, currentLat: true, currentLng: true },
      take: 20,
    });

    // Simple distance filter (not PostGIS — good enough for the map display)
    const nearby = workers.filter(w => {
      const d = Math.sqrt(
        Math.pow(69.1 * (w.currentLat! - lat), 2) +
        Math.pow(69.1 * (lng - w.currentLng!) * Math.cos(lat / 57.3), 2)
      ) * 1.60934;
      return d <= 15;
    }).map(w => ({
      ...w,
      // Slightly fuzz coords for privacy on public map
      lat: w.currentLat! + (Math.random() - 0.5) * 0.002,
      lng: w.currentLng! + (Math.random() - 0.5) * 0.002,
    }));

    res.json({ workers: nearby });
  } catch (err) { next(err); }
});
