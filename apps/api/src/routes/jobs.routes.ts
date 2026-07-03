import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { encrypt } from '../lib/encryption';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { AppError } from '../middleware/error.middleware';
import { matchingQueue } from '../queues/matching.queue';

export const jobsRouter = Router();
jobsRouter.use(authenticate);

// POST /api/jobs — Create new job request
jobsRouter.post('/', async (req: AuthRequest, res, next) => {
  try {
    const body = z.object({
      category: z.string(),
      customCategory: z.string().optional(),
      title: z.string().min(5),
      description: z.string().optional(),
      userLat: z.number(),
      userLng: z.number(),
      address: z.string(),
    }).parse(req.body);

    const user = await prisma.user.findUnique({ where: { accountId: req.user!.accountId } });
    if (!user) throw new AppError(404, 'User profile not found');

    const job = await prisma.jobRequest.create({
      data: {
        userId: user.id,
        category: body.category as any,
        customCategory: body.customCategory,
        title: body.title,
        description: body.description,
        userLat: body.userLat,
        userLng: body.userLng,
        userAddressSnapshotEncrypted: encrypt(body.address),
        status: 'SEARCHING',
      },
    });

    // Enqueue matching job
    await matchingQueue.add('match', { jobId: job.id }, {
      attempts: 1,
      removeOnComplete: true,
    });

    res.status(201).json({ jobId: job.id, status: job.status });
  } catch (err) { next(err); }
});

// GET /api/jobs/my
jobsRouter.get('/my', async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { accountId: req.user!.accountId } });
    if (!user) throw new AppError(404, 'User not found');

    const jobs = await prisma.jobRequest.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true, title: true, category: true, status: true,
        createdAt: true, acceptedAt: true, completedAt: true,
      },
    });
    res.json({ jobs });
  } catch (err) { next(err); }
});

// GET /api/jobs/:id
jobsRouter.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const job = await prisma.jobRequest.findUnique({
      where: { id: req.params.id },
      include: { assignedWorker: { select: { fullName: true, ratingAvg: true, avatarUrl: true } } },
    });
    if (!job) throw new AppError(404, 'Job not found');
    res.json({ job });
  } catch (err) { next(err); }
});

// PATCH /api/jobs/:id/cancel
jobsRouter.patch('/:id/cancel', async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { accountId: req.user!.accountId } });
    const job = await prisma.jobRequest.findUnique({ where: { id: req.params.id } });

    if (!job || job.userId !== user?.id) throw new AppError(403, 'Forbidden');
    if (!['SEARCHING', 'ACCEPTED'].includes(job.status)) {
      throw new AppError(400, 'Cannot cancel a job that is already in progress or completed');
    }

    await prisma.jobRequest.update({ where: { id: job.id }, data: { status: 'CANCELLED' } });
    res.json({ message: 'Job cancelled' });
  } catch (err) { next(err); }
});
