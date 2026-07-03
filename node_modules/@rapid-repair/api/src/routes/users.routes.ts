import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { AppError } from '../middleware/error.middleware';

export const usersRouter = Router();
usersRouter.use(authenticate);

// GET /api/users/me
usersRouter.get('/me', async (req: AuthRequest, res, next) => {
  try {
    const account = await prisma.account.findUnique({
      where: { id: req.user!.accountId },
      include: { user: true, worker: true },
    });
    if (!account) throw new AppError(404, 'Account not found');

    const profile = account.role === 'USER' ? account.user : account.worker;
    res.json({
      accountId: account.id,
      email: account.email,
      role: account.role,
      profile,
    });
  } catch (err) { next(err); }
});
