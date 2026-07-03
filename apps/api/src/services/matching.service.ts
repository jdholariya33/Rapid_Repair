import { prisma } from '../lib/prisma';
import { redis, redisKeys } from '../lib/redis';
import { decrypt } from '../lib/encryption';
import { logger } from '../lib/logger';
import { getSocketServer } from '../socket';

const RADIUS_STAGES = [2, 5, 10, 20];
const STAGE_TIMEOUT_SEC = parseInt(process.env.STAGE_TIMEOUT_SECONDS || '90');
const OFFER_WINDOW_SEC = parseInt(process.env.OFFER_RESPONSE_WINDOW_SECONDS || '30');
const MAX_OFFERS = parseInt(process.env.MAX_CONCURRENT_OFFERS || '5');

export async function startMatching(jobId: string): Promise<void> {
  logger.info(`[Matching] Starting for job ${jobId}`);

  for (const radiusKm of RADIUS_STAGES) {
    const job = await prisma.jobRequest.findUnique({ where: { id: jobId } });
    if (!job || job.status !== 'SEARCHING') {
      logger.info(`[Matching] Job ${jobId} no longer searching, stopping.`);
      return;
    }

    await prisma.jobRequest.update({
      where: { id: jobId },
      data: { currentRadiusKm: radiusKm },
    });

    const io = getSocketServer();
    io.to(`user:${job.userId}`).emit('search:radius_updated', { radiusKm });

    // Find online workers within radius not already offered this job
    // Using raw SQL for PostGIS ST_DWithin
    const candidates = await prisma.$queryRaw<Array<{
      id: string; fullName: string; ratingAvg: number; currentLat: number; currentLng: number;
    }>>`
      SELECT w.id, w."fullName", w."ratingAvg", w."currentLat", w."currentLng",
             SQRT(
               POW(69.1 * (w."currentLat" - ${job.userLat}), 2) +
               POW(69.1 * (${job.userLng} - w."currentLng") * COS(w."currentLat" / 57.3), 2)
             ) * 1.60934 AS distance_km
      FROM workers w
      WHERE w.status = 'ONLINE'
        AND w."serviceCategory" = ${job.category}::"ServiceCategory"
        AND w."currentLat" IS NOT NULL
        AND NOT EXISTS (
          SELECT 1 FROM job_offers jo
          WHERE jo."jobId" = ${jobId} AND jo."workerId" = w.id
        )
        AND SQRT(
          POW(69.1 * (w."currentLat" - ${job.userLat}), 2) +
          POW(69.1 * (${job.userLng} - w."currentLng") * COS(w."currentLat" / 57.3), 2)
        ) * 1.60934 <= ${radiusKm}
      ORDER BY distance_km ASC
      LIMIT ${MAX_OFFERS}
    `;

    if (candidates.length === 0) {
      logger.info(`[Matching] No candidates at ${radiusKm}km for job ${jobId}, expanding...`);
      continue;
    }

    // Create offers and notify workers
    for (const worker of candidates) {
      await prisma.jobOffer.create({
        data: { jobId, workerId: worker.id, radiusKm, offeredAt: new Date() },
      }).catch(() => {}); // ignore duplicate

      const distKm = (worker as any).distance_km as number;
      const area = `~${distKm.toFixed(1)} km away`;

      io.to(`worker:${worker.id}`).emit('job:new_offer', {
        jobId,
        category: job.category,
        description: job.description,
        approximateArea: job.category.replace(/_/g, ' '),
        estimatedDistance: area,
        expiresIn: OFFER_WINDOW_SEC,
      });

      logger.info(`[Matching] Notified worker ${worker.id} for job ${jobId} at ${distKm.toFixed(2)}km`);
    }

    // Poll for acceptance
    const accepted = await pollForAcceptance(jobId, STAGE_TIMEOUT_SEC * 1000);
    if (accepted) {
      const address = decrypt(job.userAddressSnapshotEncrypted);
      io.to(`worker:${accepted.workerId}`).emit('job:address_revealed', {
        jobId,
        address,
      });

      await prisma.jobRequest.update({
        where: { id: jobId },
        data: {
          status: 'ACCEPTED',
          assignedWorkerId: accepted.workerId,
          acceptedAt: new Date(),
        },
      });

      await prisma.worker.update({
        where: { id: accepted.workerId },
        data: { status: 'BUSY' },
      });

      io.to(`user:${job.userId}`).emit('job:worker_assigned', {
        workerName: accepted.workerName,
        workerRating: accepted.workerRating,
        estimatedArrival: '~15 mins',
      });

      // Expire other pending offers
      await prisma.jobOffer.updateMany({
        where: { jobId, workerId: { not: accepted.workerId }, response: null },
        data: { response: 'EXPIRED', respondedAt: new Date() },
      });

      logger.info(`[Matching] Job ${jobId} accepted by worker ${accepted.workerId}`);
      return;
    }

    logger.info(`[Matching] Timeout at ${radiusKm}km for job ${jobId}, expanding...`);
  }

  // All stages exhausted
  await prisma.jobRequest.update({ where: { id: jobId }, data: { status: 'FAILED' } });
  const job = await prisma.jobRequest.findUnique({ where: { id: jobId } });
  if (job) {
    getSocketServer()
      .to(`user:${job.userId}`)
      .emit('job:no_workers_found', { message: 'No workers found in your area.' });
  }
  logger.info(`[Matching] Job ${jobId} FAILED — no workers in any radius`);
}

async function pollForAcceptance(jobId: string, timeoutMs: number) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const data = await redis.get(redisKeys.jobAccepted(jobId));
    if (data) {
      await redis.del(redisKeys.jobAccepted(jobId));
      return JSON.parse(data) as { workerId: string; workerName: string; workerRating: number };
    }
    await sleep(1000);
  }
  return null;
}

export async function workerAcceptsJob(workerId: string, jobId: string): Promise<void> {
  const offer = await prisma.jobOffer.findUnique({
    where: { jobId_workerId: { jobId, workerId } },
  });
  if (!offer || offer.response !== null) throw new Error('Offer not valid');

  const job = await prisma.jobRequest.findUnique({ where: { id: jobId } });
  if (!job || job.status !== 'SEARCHING') throw new Error('Job no longer available');

  await prisma.jobOffer.update({
    where: { id: offer.id },
    data: { response: 'ACCEPTED', respondedAt: new Date() },
  });

  const worker = await prisma.worker.findUnique({ where: { id: workerId } });
  await redis.set(
    redisKeys.jobAccepted(jobId),
    JSON.stringify({ workerId, workerName: worker?.fullName, workerRating: worker?.ratingAvg }),
    'EX', 300
  );
}

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}
