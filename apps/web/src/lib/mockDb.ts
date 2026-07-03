/**
 * Mock in-browser database using localStorage.
 * Used when the backend API is not running (demo/development mode).
 */

export interface MockAccount {
  accountId: string;
  email: string;
  phone?: string;
  passwordHash: string; // stored as plain for demo (no real bcrypt in browser)
  role: 'USER' | 'WORKER';
  fullName: string;
  city: string;
  state: string;
  address: string;
  emailVerified: boolean;
  loginAttempts: number;
  isLocked: boolean;
  createdAt: string;
  // Worker fields
  serviceCategory?: string;
  customCategory?: string;
  hasPhysicalShop?: boolean;
  shopAddress?: string;
}

const STORAGE_KEY = 'rr_mock_accounts';
const OTP_KEY = 'rr_mock_otps';

function loadAccounts(): MockAccount[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveAccounts(accounts: MockAccount[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

function loadOtps(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(OTP_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveOtps(otps: Record<string, string>) {
  localStorage.setItem(OTP_KEY, JSON.stringify(otps));
}

export const mockDb = {
  // ── Accounts ──────────────────────────────────────────────────────────────

  createAccount(data: Omit<MockAccount, 'accountId' | 'emailVerified' | 'loginAttempts' | 'isLocked' | 'createdAt'>): MockAccount {
    const accounts = loadAccounts();
    if (accounts.find(a => a.email.toLowerCase() === data.email.toLowerCase())) {
      throw new Error('Email already registered');
    }
    const account: MockAccount = {
      ...data,
      accountId: crypto.randomUUID(),
      emailVerified: false,
      loginAttempts: 0,
      isLocked: false,
      createdAt: new Date().toISOString(),
    };
    accounts.push(account);
    saveAccounts(accounts);
    return account;
  },

  findByEmail(email: string): MockAccount | undefined {
    return loadAccounts().find(a => a.email.toLowerCase() === email.toLowerCase());
  },

  findById(accountId: string): MockAccount | undefined {
    return loadAccounts().find(a => a.accountId === accountId);
  },

  verifyEmail(accountId: string): void {
    const accounts = loadAccounts();
    const idx = accounts.findIndex(a => a.accountId === accountId);
    if (idx !== -1) {
      accounts[idx].emailVerified = true;
      saveAccounts(accounts);
    }
  },

  incrementLoginAttempts(accountId: string): number {
    const accounts = loadAccounts();
    const idx = accounts.findIndex(a => a.accountId === accountId);
    if (idx !== -1) {
      accounts[idx].loginAttempts += 1;
      if (accounts[idx].loginAttempts >= 3) accounts[idx].isLocked = true;
      saveAccounts(accounts);
      return accounts[idx].loginAttempts;
    }
    return 0;
  },

  resetLoginAttempts(accountId: string): void {
    const accounts = loadAccounts();
    const idx = accounts.findIndex(a => a.accountId === accountId);
    if (idx !== -1) {
      accounts[idx].loginAttempts = 0;
      accounts[idx].isLocked = false;
      saveAccounts(accounts);
    }
  },

  unlockAccount(accountId: string): void {
    const accounts = loadAccounts();
    const idx = accounts.findIndex(a => a.accountId === accountId);
    if (idx !== -1) {
      accounts[idx].isLocked = false;
      accounts[idx].loginAttempts = 0;
      saveAccounts(accounts);
    }
  },

  updatePassword(accountId: string, newPassword: string): void {
    const accounts = loadAccounts();
    const idx = accounts.findIndex(a => a.accountId === accountId);
    if (idx !== -1) {
      accounts[idx].passwordHash = newPassword;
      saveAccounts(accounts);
    }
  },

  // ── OTP ───────────────────────────────────────────────────────────────────

  storeOtp(accountId: string, otp: string): void {
    const otps = loadOtps();
    otps[accountId] = otp;
    saveOtps(otps);
  },

  verifyOtp(accountId: string, otp: string): boolean {
    const otps = loadOtps();
    const stored = otps[accountId];
    if (stored === otp) {
      delete otps[accountId];
      saveOtps(otps);
      return true;
    }
    return false;
  },

  getOtp(accountId: string): string | undefined {
    return loadOtps()[accountId];
  },
};
