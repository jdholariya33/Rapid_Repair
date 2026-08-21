import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Eye, EyeOff, User, Lock, ArrowLeft, Wrench
} from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();

  // Role: 'CUSTOMER' | 'WORKER'
  const [activeRole, setActiveRole] = useState('CUSTOMER');

  // Credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Cooldown Lockout states
  const [lockoutTimeRemaining, setLockoutTimeRemaining] = useState(0);

  // Live lockout check interval running on load
  React.useEffect(() => {
    // Redirect authenticated users back to their active dashboards
    const userSession = sessionStorage.getItem('current_user');
    if (userSession) {
      const user = JSON.parse(userSession);
      navigate(user.role === 'WORKER' ? '/worker-dashboard' : '/dashboard');
      return;
    }

    const checkLockout = () => {
      const lockoutUntil = localStorage.getItem('login_lockout_until');
      if (lockoutUntil) {
        const remainingMs = parseInt(lockoutUntil, 10) - Date.now();
        if (remainingMs > 0) {
          setLockoutTimeRemaining(Math.ceil(remainingMs / 1000));
        } else {
          // Lockout cooldown expired, reset attempts counter
          localStorage.removeItem('login_lockout_until');
          localStorage.setItem('login_attempts', '0');
          setLockoutTimeRemaining(0);
        }
      }
    };

    checkLockout();
    const interval = setInterval(checkLockout, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatLockoutTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check active lockout state
    if (lockoutTimeRemaining > 0) {
      alert(`Access Locked. Please wait ${formatLockoutTime(lockoutTimeRemaining)} before trying again.`);
      return;
    }

    let success = false;
    let userName = "";
    let serverErrorMsg = "";

    // 1. Try PostgreSQL Database On server first
    try {
      const res = await fetch('http://127.0.0.1:4000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      
      if (res.ok && data.status === 'success') {
        success = true;
        userName = data.user.fullName;
      } else {
        serverErrorMsg = data.error || 'Invalid credentials.';
      }
    } catch (err) {
      // Remote DB connection issue or offline server, proceed to local matching check
    }

    // 2. Try localStorage registered users fallback (persists offline registrations)
    if (!success) {
      const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
      const matched = localUsers.find(
        u => u.email.toLowerCase() === email.toLowerCase() && 
             u.password === password && 
             u.role === activeRole
      );
      if (matched) {
        success = true;
        userName = matched.fullName;
      }
    }

    if (success) {
      // Reset attempts upon successful validation
      localStorage.setItem('login_attempts', '0');
      localStorage.removeItem('login_lockout_until');
      sessionStorage.setItem('current_user', JSON.stringify({ fullName: userName, email: email, role: activeRole }));
      alert(`Welcome back, ${userName}! Session validated.`);
      navigate(activeRole === 'WORKER' ? '/worker-dashboard' : '/dashboard');
    } else {
      // Increment and check attempts counter
      let attempts = parseInt(localStorage.getItem('login_attempts') || '0', 10) + 1;
      localStorage.setItem('login_attempts', attempts.toString());
      
      if (attempts >= 3) {
        const lockUntil = Date.now() + 5 * 60 * 1000; // Lock for 5 minutes (300 seconds)
        localStorage.setItem('login_lockout_until', lockUntil.toString());
        setLockoutTimeRemaining(300);
        alert("Security Alert: 3 failed attempts. Access to sign in is locked for 5 minutes.");
      } else {
        const alertMsg = serverErrorMsg || "You do not have an account. Please create your account first.";
        alert(alertMsg + `\nAttempt ${attempts} of 3 before lockout.`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-obsidian to-black text-white flex flex-col items-center justify-center p-6 font-body select-none">
      
      {/* Back to Home Link */}
      <div className="w-full max-w-sm mb-6 flex justify-start">
        <button 
          onClick={() => navigate('/')} 
          className="text-xs text-zinc-500 hover:text-white transition duration-200 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to home
        </button>
      </div>

      {/* Centered Login Card */}
      <div className="w-full max-w-sm bg-charcoal border border-zinc-900 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        
        {/* Subtle glow backdrop */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-crimson-dark/10 rounded-full blur-[40px] -z-10"></div>

        <div className="text-center mb-6">
          <h1 className="font-header font-black text-2xl tracking-tight">Sign In</h1>
          <p className="text-xs text-zinc-500 mt-1">Access your Rapid Repair account</p>
        </div>

        {/* Lockout banner overlay if cooldown is active */}
        {lockoutTimeRemaining > 0 && (
          <div className="bg-red-950/30 border border-red-500/30 p-3.5 rounded-xl mb-4 text-center animate-pulse shadow-crimson-glow text-xs">
            <p className="text-[10px] text-red-400 font-bold uppercase tracking-wider mb-1">Access Suspended</p>
            <p className="text-xs text-white font-black">Try again in {formatLockoutTime(lockoutTimeRemaining)}</p>
            <p className="text-[8px] text-zinc-550 mt-1">Locked due to 3 failed login attempts</p>
          </div>
        )}

        {/* Role Selector Toggle Pills */}
        <div className="grid grid-cols-2 gap-2 bg-black/60 p-1.5 rounded-xl border border-zinc-900 mb-6">
          <button 
            type="button"
            disabled={lockoutTimeRemaining > 0}
            onClick={() => setActiveRole('CUSTOMER')} 
            className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-50 ${activeRole === 'CUSTOMER' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-500 hover:text-zinc-400'}`}
          >
            <User className="w-3.5 h-3.5" /> Customer
          </button>
          <button 
            type="button"
            disabled={lockoutTimeRemaining > 0}
            onClick={() => setActiveRole('WORKER')} 
            className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-50 ${activeRole === 'WORKER' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-500 hover:text-zinc-400'}`}
          >
            <Wrench className="w-3.5 h-3.5" /> Worker
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs">
          
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-400">Email Address</label>
            <input 
              type="email" 
              placeholder="you@example.com" 
              required
              disabled={lockoutTimeRemaining > 0}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-black/40 border border-zinc-800 rounded-xl p-3 focus:outline-none focus:border-crimson transition duration-300 focus:shadow-crimson-glow text-white disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5 relative">
            <label className="font-bold text-zinc-400">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Enter your password" 
                required
                disabled={lockoutTimeRemaining > 0}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-black/40 border border-zinc-800 rounded-xl p-3 w-full pr-10 focus:outline-none focus:border-crimson transition duration-300 focus:shadow-crimson-glow text-white disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button 
                type="button" 
                disabled={lockoutTimeRemaining > 0}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white disabled:opacity-50"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="text-right">
            <Link to="/forgot-password" className="text-crimson hover:underline text-[10px]">Forgot password?</Link>
          </div>

          {/* Submit */}
          <button 
            type="submit"
            disabled={lockoutTimeRemaining > 0}
            className="bg-crimson text-white py-3.5 rounded-xl font-bold text-xs mt-2 hover:scale-[1.02] active:scale-95 transition duration-300 shadow-crimson-glow disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {lockoutTimeRemaining > 0 ? "Locked Out" : "Sign In"}
          </button>
        </form>

        <p className="text-center text-xs text-zinc-500 mt-6">
          No account? <Link to="/signup" className="text-crimson hover:underline font-bold">Sign up free</Link>
        </p>

      </div>
    </div>
  );
};

export default LoginPage;
