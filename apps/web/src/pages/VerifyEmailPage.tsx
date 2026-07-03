import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Mail, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '../lib/api';

export default function VerifyEmailPage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const state     = location.state as { accountId: string; devOtp: string | null; email: string } | null;

  const [otp, setOtp]           = useState(['','','','','','']);
  const [loading, setLoading]   = useState(false);
  const [done, setDone]         = useState(false);
  const [showDevHint, setShowDevHint] = useState(false);
  const inputRefs = useRef<(HTMLInputElement|null)[]>([]);

  // If no state, redirect to register
  useEffect(() => {
    if (!state?.accountId) navigate('/register', { replace: true });
  }, []);

  if (!state?.accountId) return null;

  function handleChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const text = e.clipboardData.getData('text').replace(/\D/g,'').slice(0,6);
    if (text.length === 6) {
      setOtp(text.split(''));
      inputRefs.current[5]?.focus();
    }
    e.preventDefault();
  }

  async function handleVerify() {
    const code = otp.join('');
    if (code.length < 6) { toast.error('Enter all 6 digits'); return; }
    setLoading(true);
    try {
      await authApi.verifyEmail({ accountId: state!.accountId, otp: code });
      setDone(true);
      toast.success('Email verified successfully!');
      setTimeout(() => navigate('/login'), 2500);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Invalid code. Try again.');
      setOtp(['','','','','','']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6">
        <motion.div className="text-center" initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}}>
          <motion.div className="w-24 h-24 bg-green-500/20 border-2 border-green-500 rounded-full flex items-center justify-center mx-auto mb-6"
            animate={{scale:[1,1.1,1]}} transition={{repeat:2,duration:0.4}}>
            <CheckCircle size={48} className="text-green-400"/>
          </motion.div>
          <h2 className="text-3xl font-bold text-green-400 mb-2">Verified!</h2>
          <p className="text-gray-400">Redirecting you to sign in...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6">
      <motion.div className="w-full max-w-md" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}>
        <Link to="/register" className="flex items-center gap-2 mb-8 text-gray-400 hover:text-white transition-colors text-sm">
          <ArrowLeft size={16}/> Back to registration
        </Link>

        <div className="glass-strong rounded-3xl p-8 text-center">
          {/* Icon */}
          <div className="w-20 h-20 bg-brand-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Mail size={36} className="text-brand-400"/>
          </div>

          <h1 className="text-2xl font-bold mb-2">Verify Your Email</h1>
          <p className="text-gray-400 mb-2">
            We sent a 6-digit code to
          </p>
          <p className="text-brand-300 font-semibold mb-8">{state!.email}</p>

          {/* 6-box OTP input */}
          <div className="flex gap-3 justify-center mb-6" onPaste={handlePaste}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={el => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                className={`w-12 h-14 text-center text-2xl font-bold rounded-xl border-2 bg-surface
                  transition-all outline-none
                  ${digit ? 'border-brand-500 text-white' : 'border-border text-gray-400'}
                  focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20`}
              />
            ))}
          </div>

          <button onClick={handleVerify} disabled={loading || otp.join('').length < 6}
            className="btn-primary w-full py-4 text-base mb-6">
            {loading ? 'Verifying...' : 'Verify Email'}
          </button>

          {/* Dev mode hint — only shows when devOtp is present (backend offline) */}
          {state!.devOtp && (
            <div className="mt-4">
              <button onClick={() => setShowDevHint(!showDevHint)}
                className="text-xs text-gray-600 hover:text-gray-400 underline transition-colors">
                {showDevHint ? 'Hide' : 'Not receiving code? Click here (dev mode)'}
              </button>
              {showDevHint && (
                <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}}
                  className="mt-3 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl overflow-hidden">
                  <p className="text-yellow-400 text-xs font-bold mb-1">🛠 Development Mode</p>
                  <p className="text-gray-400 text-xs mb-3">Email service not configured. Your code:</p>
                  <button
                    onClick={() => { setOtp(state!.devOtp!.split('')); }}
                    className="text-2xl font-mono font-bold tracking-[0.5rem] text-yellow-300 hover:text-yellow-200 transition-colors cursor-pointer">
                    {state!.devOtp}
                  </button>
                  <p className="text-gray-600 text-xs mt-2">Click the code above to auto-fill it</p>
                </motion.div>
              )}
            </div>
          )}

          <p className="text-gray-500 text-xs mt-4">
            Didn't receive anything? Check your spam folder or{' '}
            <button onClick={() => navigate('/register')} className="text-brand-400 hover:underline">
              re-register
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
