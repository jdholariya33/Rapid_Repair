import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import * as authService from '../services/auth.service';
import { AppError } from '../middleware/error.middleware';

export const authRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
});

const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: { error: 'Too many OTP requests. Wait 10 minutes.' },
});

// POST /api/auth/register
authRouter.post('/register', async (req, res, next) => {
  try {
    const body = z.object({
      email: z.string().email(),
      phone: z.string().optional(),
      password: z.string().min(8),
      role: z.enum(['USER', 'WORKER']),
      fullName: z.string().min(2),
      city: z.string().min(2),
      address: z.string().min(5),
      termsAccepted: z.literal(true),
      serviceCategory: z.string().optional(),
      customCategory: z.string().optional(),
      hasPhysicalShop: z.boolean().optional(),
      shopAddress: z.string().optional(),
    }).parse(req.body);

    const result = await authService.registerUser(body);
    res.status(201).json(result);
  } catch (err) { next(err); }
});
// POST /api/auth/verify-email
authRouter.post('/verify-email', async (req, res, next) => {
  try {
    const { accountId, otp } = z.object({
      accountId: z.string().uuid(),
      otp: z.string().length(6),
    }).parse(req.body);
    await authService.verifyEmail(accountId, otp);
    res.json({ message: 'Email verified successfully' });
  } catch (err) { next(err); }
});

// POST /api/auth/login
authRouter.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { email, password, role } = z.object({
      email: z.string().email(),
      password: z.string().min(1),
      role: z.enum(['USER', 'WORKER']),
    }).parse(req.body);
    const result = await authService.login(email, password, role);
    res.json(result);
  } catch (err: any) {
    if (err instanceof AppError && err.code === 'ACCOUNT_LOCKED') {
      // Pass accountId hint to client so it can request unlock OTP
      next(err);
    } else {
      next(err);
    }
  }
});

// POST /api/auth/request-unlock-otp
authRouter.post('/request-unlock-otp', otpLimiter, async (req, res, next) => {
  try {
    const { identifier, channel } = z.object({
      identifier: z.string(),
      channel: z.enum(['EMAIL', 'SMS']),
    }).parse(req.body);
    await authService.requestUnlockOtp(identifier, channel);
    res.json({ message: 'OTP sent' });
  } catch (err) { next(err); }
});

// POST /api/auth/unlock
authRouter.post('/unlock', async (req, res, next) => {
  try {
    const { accountId, otp } = z.object({
      accountId: z.string().uuid(),
      otp: z.string().length(6),
    }).parse(req.body);
    await authService.unlockAccount(accountId, otp);
    res.json({ message: 'Account unlocked' });
  } catch (err) { next(err); }
});

// POST /api/auth/forgot-password
authRouter.post('/forgot-password', otpLimiter, async (req, res, next) => {
  try {
    const { identifier, channel } = z.object({
      identifier: z.string(),
      channel: z.enum(['EMAIL', 'SMS']),
    }).parse(req.body);
    await authService.forgotPassword(identifier, channel);
    res.json({ message: 'If that account exists, an OTP was sent.' });
  } catch (err) { next(err); }
});

// POST /api/auth/reset-password
authRouter.post('/reset-password', async (req, res, next) => {
  try {
    const { accountId, otp, newPassword } = z.object({
      accountId: z.string().uuid(),
      otp: z.string().length(6),
      newPassword: z.string().min(8),
    }).parse(req.body);
    await authService.resetPassword(accountId, otp, newPassword);
    res.json({ message: 'Password reset successfully' });
  } catch (err) { next(err); }
});
