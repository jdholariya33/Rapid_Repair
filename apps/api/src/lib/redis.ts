import Redis from 'ioredis';
import { logger } from './logger';

const REDIS_URL = process.env.REDIS_URL;
const isDisabled = !REDIS_URL || REDIS_URL === 'disabled';

// Create a minimal stub when Redis is not configured
function createStub(): any {
  const noop = async () => null;
  const stub: any = new Proxy({}, {
    get: (_, prop) => {
      if (prop === 'on') return () => stub;
      if (prop === 'get') return noop;
      if (prop === 'set') return noop;
      if (prop === 'setex') return noop;
      if (prop === 'del') return noop;
      return noop;
    },
  });
  return stub;
}

export const redis: any = isDisabled
  ? createStub()
  : new Redis(REDIS_URL!, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      lazyConnect: true,
    });

if (!isDisabled) {
  redis.on?.('connect', () => logger.info('✅ Redis connected'));
  redis.on?.('error', (err: Error) => logger.error('Redis error', { error: err.message }));
}

export const redisKeys = {
  workerLocation: (workerId: string) => `worker:location:${workerId}`,
  jobAccepted:    (jobId: string)    => `job:accepted:${jobId}`,
  loginAttempts:  (accountId: string) => `login:attempts:${accountId}`,
  otpRateLimit:   (identifier: string) => `otp:rate:${identifier}`,
};
