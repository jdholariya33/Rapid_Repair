import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { encrypt } from '../lib/encryption';
import { signAccessToken, signRefreshToken } from '../lib/jwt';
import { generateOtp, hashOtp, verifyOtp } from '../lib/otp';
import { sendVerificationEmail, sendPasswordResetEmail, sendUnlockEmail } from '../lib/mailer';
import { sendOtpSms } from '../lib/sms';
import { AppError } from '../middleware/error.middleware';

const MAX_LOGIN_ATTEMPTS = 3;
const OTP_EXPIRY_MINUTES = 15;

export async function registerUser(data: {
  email: string; phone?: string; password: string;
  role: 'USER' | 'WORKER'; fullName: string; city: string; address: string;
  termsAccepted: boolean; serviceCategory?: string; customCategory?: string;
  hasPhysicalShop?: boolean; shopAddress?: string;
}) {
  const existing = await prisma.account.findFirst({
    where: { OR: [{ email: data.email }, ...(data.phone ? [{ phone: data.phone }] : [])] },
  });
  if (existing) throw new AppError(409, 'Email or phone already registered');

  const passwordHash = await bcrypt.hash(data.password, 12);
  const addressEncrypted = encrypt(data.address);

  const account = await prisma.account.create({
    data: {
      email: data.email,
      phone: data.phone,
      passwordHash,
      role: data.role as any,
      termsAccepted: data.termsAccepted,
    },
  });

  if (data.role === 'USER') {
    await prisma.user.create({
      data: {
        accountId: account.id,
        fullName: data.fullName,
        city: data.city,
        addressEncrypted,
      },
    });
  } else {
    await prisma.worker.create({
      data: {
        accountId: account.id,
        fullName: data.fullName,
        city: data.city,
        addressEncrypted,
        serviceCategory: (data.serviceCategory || 'OTHER') as any,
        customCategory: data.customCategory,
        hasPhysicalShop: data.hasPhysicalShop ?? false,
        shopAddressEncrypted: data.shopAddress ? encrypt(data.shopAddress) : null,
      },
    });
  }

  // Send email verification OTP — log to console in dev, send via email in production
  const otp = generateOtp();
  await prisma.otpToken.create({
    data: {
      accountId: account.id,
      tokenHash: await hashOtp(otp),
      purpose: 'EMAIL_VERIFY',
      channel: 'EMAIL',
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
    },
  });

  if (process.env.NODE_ENV === 'production') {
    await sendVerificationEmail(data.email, otp);
  } else {
    // Dev mode — print OTP to terminal so you can test without email credentials
    console.log('\n======================================');
    console.log('  📧  EMAIL VERIFICATION OTP (DEV)');
    console.log(`  Account : ${data.email}`);
    console.log(`  OTP Code: \x1b[33m${otp}\x1b[0m  ← enter this`);
    console.log('======================================\n');
  }

  return { accountId: account.id, devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined };
}

export async function verifyEmail(accountId: string, otp: string) {
  const token = await prisma.otpToken.findFirst({
    where: { accountId, purpose: 'EMAIL_VERIFY', usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });
  if (!token) throw new AppError(400, 'OTP expired or not found. Request a new one.');

  const valid = await verifyOtp(otp, token.tokenHash);
  if (!valid) throw new AppError(400, 'Invalid OTP');

  await prisma.$transaction([
    prisma.otpToken.update({ where: { id: token.id }, data: { usedAt: new Date() } }),
    prisma.account.update({ where: { id: accountId }, data: { emailVerified: true } }),
  ]);
}

export async function login(email: string, password: string, role: string) {
  const account = await prisma.account.findUnique({ where: { email } });
  if (!account || account.role !== role) throw new AppError(401, 'Invalid credentials');

  // Check lockout
  if (account.isLocked) {
    if (account.lockedUntil && account.lockedUntil > new Date()) {
      throw new AppError(403, 'Account locked. Use OTP to unlock.', 'ACCOUNT_LOCKED');
    }
    // Auto-unlock if time passed
    await prisma.account.update({
      where: { id: account.id },
      data: { isLocked: false, loginAttempts: 0, lockedUntil: null },
    });
  }

  const valid = await bcrypt.compare(password, account.passwordHash);
  if (!valid) {
    const attempts = account.loginAttempts + 1;
    const locked = attempts >= MAX_LOGIN_ATTEMPTS;
    await prisma.account.update({
      where: { id: account.id },
      data: {
        loginAttempts: attempts,
        isLocked: locked,
        lockedUntil: locked ? new Date(Date.now() + 15 * 60 * 1000) : null,
      },
    });
    if (locked) throw new AppError(403, 'Account locked after 3 attempts. Use OTP to unlock.', 'ACCOUNT_LOCKED');
    throw new AppError(401, `Invalid credentials. ${MAX_LOGIN_ATTEMPTS - attempts} attempts remaining.`);
  }

  if (!account.emailVerified) throw new AppError(403, 'Please verify your email first.');

  // Reset attempts on success
  await prisma.account.update({
    where: { id: account.id },
    data: { loginAttempts: 0, isLocked: false },
  });

  const profile = role === 'USER'
    ? await prisma.user.findUnique({ where: { accountId: account.id } })
    : await prisma.worker.findUnique({ where: { accountId: account.id } });

  const payload = { accountId: account.id, role: account.role as any };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
    user: {
      accountId: account.id,
      role: account.role,
      email: account.email,
      fullName: (profile as any)?.fullName || '',
    },
  };
}

export async function requestUnlockOtp(identifier: string, channel: 'EMAIL' | 'SMS') {
  const account = await prisma.account.findFirst({
    where: { OR: [{ email: identifier }, { phone: identifier }, { id: identifier }] },
  });
  if (!account) throw new AppError(404, 'Account not found');

  const otp = generateOtp();
  await prisma.otpToken.create({
    data: {
      accountId: account.id,
      tokenHash: await hashOtp(otp),
      purpose: 'UNLOCK_ACCOUNT',
      channel,
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
    },
  });

  if (channel === 'EMAIL') {
    if (process.env.NODE_ENV === 'production') {
      await sendUnlockEmail(account.email, otp);
    } else {
      console.log(`\n[DEV] Unlock OTP for ${account.email}: \x1b[33m${otp}\x1b[0m\n`);
    }
  } else {
    if (!account.phone) throw new AppError(400, 'No phone number on record');
    if (process.env.NODE_ENV === 'production') {
      await sendOtpSms(account.phone, otp, 'UNLOCK_ACCOUNT');
    } else {
      console.log(`\n[DEV] Unlock OTP SMS for ${account.phone}: \x1b[33m${otp}\x1b[0m\n`);
    }
  }
}

export async function unlockAccount(accountId: string, otp: string) {
  const token = await prisma.otpToken.findFirst({
    where: { accountId, purpose: 'UNLOCK_ACCOUNT', usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });
  if (!token) throw new AppError(400, 'OTP expired or not found');

  const valid = await verifyOtp(otp, token.tokenHash);
  if (!valid) throw new AppError(400, 'Invalid OTP');

  await prisma.$transaction([
    prisma.otpToken.update({ where: { id: token.id }, data: { usedAt: new Date() } }),
    prisma.account.update({
      where: { id: accountId },
      data: { isLocked: false, loginAttempts: 0, lockedUntil: null },
    }),
  ]);
}

export async function forgotPassword(identifier: string, channel: 'EMAIL' | 'SMS') {
  const account = await prisma.account.findFirst({
    where: { OR: [{ email: identifier }, { phone: identifier }] },
  });
  if (!account) return; // Silent — don't reveal existence

  const otp = generateOtp();
  await prisma.otpToken.create({
    data: {
      accountId: account.id,
      tokenHash: await hashOtp(otp),
      purpose: 'PASSWORD_RESET',
      channel,
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
    },
  });

  if (channel === 'EMAIL') {
    if (process.env.NODE_ENV === 'production') {
      await sendPasswordResetEmail(account.email, otp);
    } else {
      console.log(`\n[DEV] Password Reset OTP for ${account.email}: \x1b[33m${otp}\x1b[0m\n`);
    }
  } else if (account.phone) {
    if (process.env.NODE_ENV === 'production') {
      await sendOtpSms(account.phone, otp, 'PASSWORD_RESET');
    } else {
      console.log(`\n[DEV] Password Reset OTP SMS for ${account.phone}: \x1b[33m${otp}\x1b[0m\n`);
    }
  }
}

export async function resetPassword(accountId: string, otp: string, newPassword: string) {
  const token = await prisma.otpToken.findFirst({
    where: { accountId, purpose: 'PASSWORD_RESET', usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });
  if (!token) throw new AppError(400, 'OTP expired or not found');

  const valid = await verifyOtp(otp, token.tokenHash);
  if (!valid) throw new AppError(400, 'Invalid OTP');

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.$transaction([
    prisma.otpToken.update({ where: { id: token.id }, data: { usedAt: new Date() } }),
    prisma.account.update({ where: { id: accountId }, data: { passwordHash } }),
  ]);
}
