import { Queue, Worker } from 'bullmq';
import { redis } from '../lib/redis';
import { startMatching } from '../services/matching.service';
import { logger } from '../lib/logger';

export const matchingQueue = new Queue('job-matching', {
  connection: redis,
  defaultJobOptions: {
    removeOnComplete: true,
    removeOnFail: 100,
  },
});

export function initQueues() {
  const worker = new Worker(
    'job-matching',
    async (job) => {
      const { jobId } = job.data;
      logger.info(`[Queue] Processing match for job ${jobId}`);
      await startMatching(jobId);
    },
    {
      connection: redis,
      concurrency: 10,
    }
  );

  worker.on('completed', (job) => {
    logger.info(`[Queue] Match completed for job ${job.data.jobId}`);
  });

  worker.on('failed', (job, err) => {
    logger.error(`[Queue] Match failed for job ${job?.data.jobId}`, { error: err.message });
  });

  logger.info('✅ BullMQ matching queue initialized');
}
