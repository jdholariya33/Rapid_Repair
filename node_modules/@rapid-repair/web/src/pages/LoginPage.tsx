import { Suspense, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Wrench, Home, AlertCircle, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '../lib/api';
import { useAuthStore } from '../store/authStore';
import LoginScene from '../components/3d/LoginScene';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
  role: z.enum(['USER', 'WORKER']),
});
type FormData = z.infer<typeof schema>;

const OTP_SCHEMA = z.object({ otp: z.string().length(6, 'Enter 6-digit code') });
type OtpData = z.infer<typeof OTP_SCHEMA>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [showPw, setShowPw] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);
  const [lockedAccountId, setLockedAccountId] = useState('');
  const [otpChannel, setOtpChannel] = useState<'EMAIL' | 'SMS'>('EMAIL');
  const [otpSent, setOtpSent] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'USER' },
  });

  const { register: regOtp, handleSubmit: handleOtp, formState: { errors: otpErrors, isSubmitting: otpSubmitting } } = useForm<OtpData>({
    resolver: zodResolver(OTP_SCHEMA),
  });

  const selectedRole = watch('role');

  async function onSubmit(data: FormData) {
    try {
      const res = await authApi.login(data);
      setAuth(res.data.user, res.data.accessToken);
      toast.success(`Welcome back, ${res.data.user.fullName}!`);
      navigate(data.role === 'WORKER' ? '/worker' : '/dashboard');
    } catch (err: any) {
      const body = err.response?.data;
      if (body?.code === 'ACCOUNT_LOCKED') {
        setLocked(true);
        setLockedAccountId(body.accountId);
        toast.error('Account locked after 3 failed attempts');
      } else {
        setAttempts(a => a + 1);
        toast.error(body?.error || 'Invalid credentials');
      }
    }
  }

  async function sendUnlockOtp() {
    try {
      await authApi.requestUnlockOtp({ identifier: lockedAccountId, channel: otpChannel });
      setOtpSent(true);
      toast.success(`Unlock code sent via ${otpChannel}`);
    } catch {
      toast.error('Failed to send OTP. Try again.');
    }
  }

  async function submitUnlockOtp(data: OtpData) {
    try {
      await authApi.unlockAccount({ accountId: lockedAccountId, otp: data.otp });
      toast.success('Account unlocked! Please login again.');
      setLocked(false);
      setOtpSent(false);
      setAttempts(0);
    } catch {
      toast.error('Invalid or expired OTP');
    }
  }

  return (
    <div className="min-h-screen bg-surface flex">

      {/* ── Left panel — 3D scene (desktop only) ─────────────────────── */}
      <div className="hidden lg:flex flex-1 flex-col items-center justify-center relative overflow-hidden bg-[#080814]">
        {/* Deep radial glow behind scene */}
        <div className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(99,102,241,0.18) 0%, rgba(8,8,20,1) 70%)' }} />

        {/* 3D Canvas */}
        <div className="absolute inset-0 z-0">
          <Suspense fallback={null}>
            <LoginScene />
          </Suspense>
        </div>

        {/* Text overlay */}
        <div className="relative z-10 text-center px-12 pointer-events-none">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="mt-72"
          >
            <h2 className="text-3xl font-bold mb-3 text-white">Welcome Back</h2>
            <p className="text-gray-400 text-base">Your trusted home services platform</p>
          </motion.div>

          {/* Animated dots */}
          <div className="flex justify-center gap-3 mt-6">
            {[0, 1, 2].map(i => (
              <motion.div key={i}
                className="w-2 h-2 rounded-full bg-brand-400"
                animate={{ scale: [1, 1.6, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, delay: i * 0.4, duration: 1.5 }}
              />
            ))}
          </div>
        </div>

        {/* Bottom glow line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent" />
      </div>

      {/* ── Right panel — form ────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link to="/" className="flex items-center gap-2 mb-8 text-gray-400 hover:text-white transition-colors text-sm">
            ← Back to home
          </Link>

          <div className="glass-strong rounded-3xl p-8">
            <h1 className="text-3xl font-bold mb-2">Sign In</h1>
            <p className="text-gray-400 mb-8">Access your Rapid Repair account</p>

            {/* Role selector */}
            <div className="flex gap-3 mb-8 p-1 glass rounded-xl">
              {(['USER', 'WORKER'] as const).map(r => (
                <label key={r} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg cursor-pointer
                  transition-all font-semibold text-sm ${selectedRole === r
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                    : 'text-gray-400 hover:text-white'}`}>
                  <input type="radio" value={r} {...register('role')} className="sr-only" />
                  {r === 'USER' ? <Home size={16} /> : <Wrench size={16} />}
                  {r === 'USER' ? 'Customer' : 'Worker'}
                </label>
              ))}
            </div>

            {/* Attempt indicator */}
            {attempts > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl"
              >
                <AlertCircle size={16} className="text-red-400 shrink-0" />
                <span className="text-red-400 text-sm flex-1">{attempts}/3 attempts used</span>
                <div className="flex gap-1">
                  {[1,2,3].map(i => (
                    <div key={i} className={`w-2.5 h-2.5 rounded-full transition-colors
                      ${i <= attempts ? 'bg-red-400' : 'bg-red-900/50'}`} />
                  ))}
                </div>
              </motion.div>
            )}

            {/* Locked state */}
            <AnimatePresence>
              {locked && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 overflow-hidden"
                >
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Lock size={16} className="text-orange-400" />
                      <span className="text-orange-400 font-semibold">Account Locked</span>
                    </div>
                    <p className="text-gray-400 text-sm">Enter the unlock code sent to your phone or email.</p>
                  </div>

                  {!otpSent ? (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        {(['EMAIL', 'SMS'] as const).map(c => (
                          <button key={c} type="button"
                            onClick={() => setOtpChannel(c)}
                            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all
                              ${otpChannel === c ? 'bg-brand-600 text-white' : 'glass text-gray-400'}`}>
                            {c === 'EMAIL' ? '📧 Email' : '📱 SMS'}
                          </button>
                        ))}
                      </div>
                      <button onClick={sendUnlockOtp} className="btn-primary w-full">Send Unlock Code</button>
                    </div>
                  ) : (
                    <form onSubmit={handleOtp(submitUnlockOtp)} className="space-y-3">
                      <input {...regOtp('otp')} placeholder="Enter 6-digit OTP" maxLength={6}
                        className="input-field text-center text-2xl tracking-[1rem] font-mono" />
                      {otpErrors.otp && <p className="text-red-400 text-sm">{otpErrors.otp.message}</p>}
                      <button type="submit" disabled={otpSubmitting} className="btn-primary w-full">
                        {otpSubmitting ? 'Verifying...' : 'Unlock Account'}
                      </button>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Login form */}
            {!locked && (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                  <input {...register('email')} type="email" placeholder="you@example.com" className="input-field" />
                  {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                  <div className="relative">
                    <input {...register('password')} type={showPw ? 'text' : 'password'}
                      placeholder="••••••••" className="input-field pr-12" />
                    <button type="button" onClick={() => setShowPw(!showPw)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                      {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.password && <p className="text-red-400 text-sm mt-1">{errors.password.message}</p>}
                </div>

                <div className="flex justify-end">
                  <Link to="/forgot-password" className="text-brand-400 text-sm hover:underline">
                    Forgot password?
                  </Link>
                </div>

                <button type="submit" disabled={isSubmitting} className="btn-primary w-full text-base py-4">
                  {isSubmitting ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            )}

            <p className="text-center text-gray-400 mt-6 text-sm">
              No account?{' '}
              <Link to="/register" className="text-brand-400 hover:underline font-medium">Sign up free</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
