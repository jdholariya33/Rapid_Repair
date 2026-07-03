/**
 * Mock API layer — mirrors the real backend API contract exactly.
 * Used automatically when backend is unavailable.
 * All data is stored in browser localStorage.
 */

import { mockDb } from './mockDb';

// Simulate network delay for realistic UX
function delay(ms = 400) {
  return new Promise(r => setTimeout(r, ms));
}

function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function generateToken(payload: object): string {
  // Simple base64 token for demo (not a real JWT)
  return btoa(JSON.stringify({ ...payload, exp: Date.now() + 15 * 60 * 1000 }));
}

export const mockAuthApi = {

  async register(data: {
    email: string; phone?: string; password: string; role: 'USER' | 'WORKER';
    fullName: string; city: string; state?: string; address: string; termsAccepted: boolean;
    serviceCategory?: string; customCategory?: string; hasPhysicalShop?: boolean; shopAddress?: string;
  }) {
    await delay(600);

    const account = mockDb.createAccount({
      email: data.email,
      phone: data.phone,
      passwordHash: data.password, // plain in demo
      role: data.role,
      fullName: data.fullName,
      city: data.city,
      state: data.state || '',
      address: data.address,
      serviceCategory: data.serviceCategory,
      customCategory: data.customCategory,
      hasPhysicalShop: data.hasPhysicalShop,
      shopAddress: data.shopAddress,
    });

    // Generate and "send" OTP — stored locally, shown in console for dev
    const otp = generateOtp();
    mockDb.storeOtp(account.accountId, otp);
    console.info(`[Rapid Repair Dev] Email OTP for ${data.email}: ${otp}`);

    return { data: { accountId: account.accountId, devOtp: otp } };
  },

  async verifyEmail(data: { accountId: string; otp: string }) {
    await delay(400);
    const account = mockDb.findById(data.accountId);
    if (!account) throw { response: { data: { error: 'Account not found' } } };

    const valid = mockDb.verifyOtp(data.accountId, data.otp);
    if (!valid) throw { response: { data: { error: 'Invalid or expired OTP' } } };

    mockDb.verifyEmail(data.accountId);
    return { data: { message: 'Email verified' } };
  },

  async login(data: { email: string; password: string; role: string }) {
    await delay(500);

    const account = mockDb.findByEmail(data.email);
    if (!account || account.role !== data.role) {
      throw { response: { data: { error: 'Invalid email or password' } } };
    }

    if (account.isLocked) {
      throw { response: { data: { error: 'Account locked', code: 'ACCOUNT_LOCKED', accountId: account.accountId } } };
    }

    if (!account.emailVerified) {
      throw { response: { data: { error: 'Please verify your email first. Check the browser console for your OTP.' } } };
    }

    if (account.passwordHash !== data.password) {
      const attempts = mockDb.incrementLoginAttempts(account.accountId);
      const remaining = 3 - attempts;
      if (remaining <= 0) {
        throw { response: { data: { error: 'Account locked', code: 'ACCOUNT_LOCKED', accountId: account.accountId } } };
      }
      throw { response: { data: { error: `Wrong password. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.` } } };
    }

    mockDb.resetLoginAttempts(account.accountId);
    const token = generateToken({ accountId: account.accountId, role: account.role });

    return {
      data: {
        accessToken: token,
        user: {
          accountId: account.accountId,
          role: account.role,
          email: account.email,
          fullName: account.fullName,
        },
      },
    };
  },

  async requestUnlockOtp(data: { identifier: string; channel: 'EMAIL' | 'SMS' }) {
    await delay(400);
    const account = mockDb.findByEmail(data.identifier) || mockDb.findById(data.identifier);
    if (!account) throw { response: { data: { error: 'Account not found' } } };

    const otp = generateOtp();
    mockDb.storeOtp(account.accountId, otp);
    console.info(`[Rapid Repair Dev] Unlock OTP for ${account.email}: ${otp}`);

    return { data: { message: 'OTP sent (check browser console in dev mode)' } };
  },

  async unlockAccount(data: { accountId: string; otp: string }) {
    await delay(400);
    const valid = mockDb.verifyOtp(data.accountId, data.otp);
    if (!valid) throw { response: { data: { error: 'Invalid OTP' } } };
    mockDb.unlockAccount(data.accountId);
    return { data: { message: 'Account unlocked' } };
  },

  async forgotPassword(data: { identifier: string; channel: 'EMAIL' | 'SMS' }) {
    await delay(400);
    const account = mockDb.findByEmail(data.identifier);
    if (account) {
      const otp = generateOtp();
      mockDb.storeOtp(account.accountId, otp);
      console.info(`[Rapid Repair Dev] Password reset OTP for ${account.email}: ${otp}`);
    }
    return { data: { message: 'If account exists, OTP sent (check browser console)' } };
  },

  async resetPassword(data: { accountId: string; otp: string; newPassword: string }) {
    await delay(400);
    const valid = mockDb.verifyOtp(data.accountId, data.otp);
    if (!valid) throw { response: { data: { error: 'Invalid OTP' } } };
    mockDb.updatePassword(data.accountId, data.newPassword);
    return { data: { message: 'Password updated' } };
  },
};
