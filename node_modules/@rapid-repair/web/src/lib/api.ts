import axios, { AxiosError } from 'axios';
import { useAuthStore } from '../store/authStore';
import { mockAuthApi } from './mockApi';

export const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — clear auth
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().clearAuth();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auto-fallback helper ──────────────────────────────────────────────────────
// If the backend is unreachable (ERR_CONNECTION_REFUSED or timeout), use mock API
function withMockFallback<T extends any[], R>(
  realFn: (...args: T) => Promise<any>,
  mockFn: (...args: T) => Promise<R>
) {
  return async (...args: T): Promise<R> => {
    try {
      const res = await realFn(...args);
      return res as R;
    } catch (err) {
      const axiosErr = err as AxiosError;
      // Network error codes indicate backend is down — switch to mock
      if (!axiosErr.response && (axiosErr.code === 'ERR_NETWORK' || axiosErr.code === 'ECONNABORTED')) {
        console.warn('[Rapid Repair] Backend unavailable, using mock API');
        return await mockFn(...args);
      }
      throw err;
    }
  };
}

// ─── Auth endpoints with fallback ─────────────────────────────────────────────
export const authApi = {
  register: withMockFallback(
    (data: RegisterPayload) => api.post('/auth/register', data),
    (data: RegisterPayload) => mockAuthApi.register(data)
  ),
  login: withMockFallback(
    (data: LoginPayload) => api.post('/auth/login', data),
    (data: LoginPayload) => mockAuthApi.login(data)
  ),
  verifyEmail: withMockFallback(
    (data: { accountId: string; otp: string }) => api.post('/auth/verify-email', data),
    (data: { accountId: string; otp: string }) => mockAuthApi.verifyEmail(data)
  ),
  forgotPassword: withMockFallback(
    (data: { identifier: string; channel: 'EMAIL' | 'SMS' }) => api.post('/auth/forgot-password', data),
    (data: { identifier: string; channel: 'EMAIL' | 'SMS' }) => mockAuthApi.forgotPassword(data)
  ),
  resetPassword: withMockFallback(
    (data: { accountId: string; otp: string; newPassword: string }) => api.post('/auth/reset-password', data),
    (data: { accountId: string; otp: string; newPassword: string }) => mockAuthApi.resetPassword(data)
  ),
  unlockAccount: withMockFallback(
    (data: { accountId: string; otp: string }) => api.post('/auth/unlock', data),
    (data: { accountId: string; otp: string }) => mockAuthApi.unlockAccount(data)
  ),
  requestUnlockOtp: withMockFallback(
    (data: { identifier: string; channel: 'EMAIL' | 'SMS' }) => api.post('/auth/request-unlock-otp', data),
    (data: { identifier: string; channel: 'EMAIL' | 'SMS' }) => mockAuthApi.requestUnlockOtp(data)
  ),
};

// ─── Job endpoints ────────────────────────────────────────────────────────────
export const jobsApi = {
  create: (data: CreateJobPayload) => api.post('/jobs', data),
  getMyJobs: () => api.get('/jobs/my'),
  getById: (id: string) => api.get(`/jobs/${id}`),
  cancel: (id: string) => api.patch(`/jobs/${id}/cancel`),
};

// ─── Worker endpoints ─────────────────────────────────────────────────────────
export const workersApi = {
  updateLocation: (data: { lat: number; lng: number }) =>
    api.patch('/workers/location', data),
  updateStatus: (data: { status: 'ONLINE' | 'OFFLINE' }) =>
    api.patch('/workers/status', data),
  respondToOffer: (data: { jobId: string; response: 'ACCEPTED' | 'DECLINED' }) =>
    api.post('/workers/respond', data),
  getEarnings: () => api.get('/workers/earnings'),
  getNearby: (lat: number, lng: number, category: string) =>
    api.get(`/workers/nearby?lat=${lat}&lng=${lng}&category=${category}`),
};

// ─── Guides endpoints ─────────────────────────────────────────────────────────
export const guidesApi = {
  list: (category?: string) => api.get('/guides', { params: { category } }),
  getBySlug: (slug: string) => api.get(`/guides/${slug}`),
};

// ─── Types ────────────────────────────────────────────────────────────────────
export interface RegisterPayload {
  email: string;
  phone?: string;
  password: string;
  role: 'USER' | 'WORKER';
  fullName: string;
  state?: string;
  city: string;
  address: string;
  termsAccepted: boolean;
  // Worker-only
  serviceCategory?: string;
  customCategory?: string;
  hasPhysicalShop?: boolean;
  shopAddress?: string;
  shopLat?: number;
  shopLng?: number;
}

export interface LoginPayload {
  email: string;
  password: string;
  role: 'USER' | 'WORKER';
}

export interface CreateJobPayload {
  category: string;
  customCategory?: string;
  title: string;
  description?: string;
  userLat: number;
  userLng: number;
  address: string;
}
