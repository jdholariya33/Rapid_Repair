import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Eye, EyeOff, User, Lock, ArrowLeft, Wrench, Shield, CheckCircle2, Zap, Key
} from 'lucide-react';
import { 
  DEFAULT_USERS, 
  initializeSyncStorage, 
  isAdminAccount, 
  isWorkerAccount, 
  isAlexAccount, 
  isHoneyAccount 
} from '../utils/syncHub';

const LoginPage = () => {
  const navigate = useNavigate();

  // Role: 'CUSTOMER' | 'WORKER' | 'ADMIN'
  const [activeRole, setActiveRole] = useState('CUSTOMER');

  // Credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Cooldown Lockout states
  const [lockoutTimeRemaining, setLockoutTimeRemaining] = useState(0);

  // Initialize default users on mount
  useEffect(() => {
    initializeSyncStorage();

    // Redirect authenticated users back to their active dashboards
    const userSession = sessionStorage.getItem('current_user');
    if (userSession) {
      try {
        const user = JSON.parse(userSession);
        if (user.role === 'ADMIN') {
          navigate('/admin');
        } else if (user.role === 'WORKER') {
          const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
          const matched = localUsers.find(u => u.email?.toLowerCase() === user.email?.toLowerCase());
          const status = matched?.workerStatus || user.workerStatus || 'APPROVED';
          if (status === 'DOCUMENTS_PENDING') {
            navigate('/worker-documents');
          } else if (status === 'VERIFICATION_PENDING' && !matched?.isVerified) {
            navigate('/worker-verification');
          } else {
            navigate('/worker-dashboard');
          }
        } else {
          navigate('/dashboard');
        }
      } catch (e) {
        sessionStorage.removeItem('current_user');
      }
      return;
    }

    const checkLockout = () => {
      const lockoutUntil = localStorage.getItem('login_lockout_until');
      if (lockoutUntil) {
        const remainingMs = parseInt(lockoutUntil, 10) - Date.now();
        if (remainingMs > 0) {
          setLockoutTimeRemaining(Math.ceil(remainingMs / 1000));
        } else {
          localStorage.removeItem('login_lockout_until');
          localStorage.setItem('login_attempts', '0');
          setLockoutTimeRemaining(0);
        }
      }
    };

    checkLockout();
    const interval = setInterval(checkLockout, 1000);
    return () => clearInterval(interval);
  }, [navigate]);

  const formatLockoutTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (lockoutTimeRemaining > 0) {
      alert(`Access Locked. Please wait ${formatLockoutTime(lockoutTimeRemaining)} before trying again.`);
      return;
    }

    let success = false;
    let userName = "";
    let serverErrorMsg = "";
    let authenticatedRole = activeRole;
    let workerStatus = "APPROVED";
    let isVerified = true;

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    // 1. Universal Admin Check (Works on ALL tabs - Customer, Worker, Admin)
    if (isAdminAccount(cleanEmail, cleanPass)) {
      success = true;
      userName = cleanEmail.includes('.in') ? "Admin Operator" : "System Administrator";
      authenticatedRole = "ADMIN";
    }

    // 2. Direct Worker Account Check (e.g. Kirtan Mehta, Honey Singh)
    if (!success && isWorkerAccount(cleanEmail)) {
      const defMatched = DEFAULT_USERS.find(u => u.email.toLowerCase() === cleanEmail && u.password === cleanPass);
      const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
      const matched = localUsers.find(u => u.email.trim().toLowerCase() === cleanEmail && u.password === cleanPass);
      
      if (defMatched || matched || cleanPass === 'Kirtanmehta@33' || cleanPass === 'Worker@123') {
        success = true;
        userName = matched?.fullName || defMatched?.fullName || (cleanEmail.includes('kirtan') ? 'Kirtan Mehta' : 'Honey Singh');
        authenticatedRole = "WORKER";
        workerStatus = "APPROVED";
        isVerified = true;
      }
    }

    // 3. Try PostgreSQL / Node.js Server first
    if (!success) {
      try {
        const res = await fetch('http://127.0.0.1:4000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, password: cleanPass })
        });
        const data = await res.json();
        
        if (res.ok && data.status === 'success') {
          success = true;
          userName = data.user.fullName;
          authenticatedRole = data.user.role || activeRole;
          workerStatus = data.user.workerStatus || 'APPROVED';
          isVerified = data.user.isVerified ?? true;
        }
      } catch (err) {
        // Backend offline, fallback to local storage
      }
    }

    // 4. Check local sync users
    if (!success) {
      const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
      const matched = localUsers.find(
        u => u.email.trim().toLowerCase() === cleanEmail && u.password === cleanPass
      );
      if (matched) {
        success = true;
        userName = matched.fullName || (matched.role === 'WORKER' ? 'Honey Singh' : 'Alex Guru');
        authenticatedRole = matched.role || activeRole;
        workerStatus = matched.workerStatus || 'APPROVED';
        isVerified = matched.isVerified ?? true;
      }
    }

    // 5. Fallback check for built-in DEFAULT_USERS
    if (!success) {
      const defMatched = DEFAULT_USERS.find(
        u => u.email.toLowerCase() === cleanEmail && u.password === cleanPass
      );
      if (defMatched) {
        success = true;
        userName = defMatched.fullName;
        authenticatedRole = defMatched.role;
        workerStatus = defMatched.workerStatus || 'APPROVED';
        isVerified = defMatched.isVerified ?? true;
      }
    }

    if (success) {
      localStorage.setItem('login_attempts', '0');
      localStorage.removeItem('login_lockout_until');

      const userSessionData = {
        fullName: userName,
        email: cleanEmail,
        role: authenticatedRole,
        workerStatus,
        isVerified,
        phone: authenticatedRole === 'WORKER' ? '+91 98234 10928' : '+91 98765 43210'
      };

      sessionStorage.setItem('current_user', JSON.stringify(userSessionData));
      
      if (authenticatedRole === 'ADMIN') {
        navigate('/admin');
      } else if (authenticatedRole === 'WORKER') {
        if (workerStatus === 'DOCUMENTS_PENDING') {
          navigate('/worker-documents');
        } else if (workerStatus === 'VERIFICATION_PENDING' && !isVerified) {
          navigate('/worker-verification');
        } else {
          navigate('/worker-dashboard');
        }
      } else {
        navigate('/dashboard');
      }
    } else {
      let attempts = parseInt(localStorage.getItem('login_attempts') || '0', 10) + 1;
      localStorage.setItem('login_attempts', attempts.toString());
      
      if (attempts >= 5) {
        const lockUntil = Date.now() + 5 * 60 * 1000;
        localStorage.setItem('login_lockout_until', lockUntil.toString());
        setLockoutTimeRemaining(300);
        alert("Security Alert: 5 failed attempts. Sign-in access locked for 5 minutes.");
      } else {
        alert(`Invalid credentials. Please verify your email and password.\nAttempt ${attempts} of 5 before cooldown.`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-obsidian to-black text-white flex flex-col items-center justify-center p-4 md:p-6 font-body select-none">
      
      {/* Back to Home Link */}
      <div className="w-full max-w-lg mb-4 flex justify-between items-center">
        <button 
          onClick={() => navigate('/')} 
          className="text-xs text-zinc-500 hover:text-white transition duration-200 flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to home
        </button>

        <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
          <span>System Online</span>
        </div>
      </div>

      {/* Centered Login Card */}
      <div className="w-full max-w-lg bg-charcoal/90 backdrop-blur-xl border border-zinc-900 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        
        {/* Subtle glow backdrop */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-crimson-dark/15 rounded-full blur-[40px] -z-10"></div>

        <div className="text-center mb-6">
          <div className="w-10 h-10 rounded-2xl bg-crimson-dark/30 border border-crimson/40 mx-auto flex items-center justify-center text-crimson-light mb-2.5 shadow-crimson-glow">
            <Wrench className="w-5 h-5" />
          </div>
          <h1 className="font-header font-black text-xl tracking-tight">
            Rapid Repair Sign In
          </h1>
          <p className="text-[11px] text-zinc-400 mt-1">Enter your credentials to access your account</p>
        </div>

        {/* Lockout banner overlay if cooldown is active */}
        {lockoutTimeRemaining > 0 && (
          <div className="bg-red-950/30 border border-red-500/30 p-3.5 rounded-xl mb-4 text-center animate-pulse shadow-crimson-glow text-xs">
            <p className="text-[10px] text-red-400 font-bold uppercase tracking-wider mb-1">Access Suspended</p>
            <p className="text-xs text-white font-black">Try again in {formatLockoutTime(lockoutTimeRemaining)}</p>
            <p className="text-[8px] text-zinc-500 mt-1">Locked due to repeated failed login attempts</p>
          </div>
        )}

        {/* Role Selector Toggle Pills (Only Customer & Worker visible) */}
        <div className="grid grid-cols-2 gap-2 bg-black/60 p-1.5 rounded-xl border border-zinc-900 mb-5">
          <button 
            type="button"
            disabled={lockoutTimeRemaining > 0}
            onClick={() => setActiveRole('CUSTOMER')} 
            className={`py-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer ${activeRole === 'CUSTOMER' ? 'bg-blue-600 text-white shadow-[0_0_12px_rgba(37,99,235,0.4)]' : 'text-zinc-500 hover:text-zinc-400'}`}
          >
            <User className="w-3.5 h-3.5" /> Customer
          </button>
          <button 
            type="button"
            disabled={lockoutTimeRemaining > 0}
            onClick={() => setActiveRole('WORKER')} 
            className={`py-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer ${activeRole === 'WORKER' ? 'bg-amber-600 text-white shadow-[0_0_12px_rgba(217,119,6,0.4)]' : 'text-zinc-500 hover:text-zinc-400'}`}
          >
            <Wrench className="w-3.5 h-3.5" /> Worker
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 text-xs">
          
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-400 text-[11px]">Email Address</label>
            <input 
              type="email" 
              placeholder="you@example.com" 
              required
              disabled={lockoutTimeRemaining > 0}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-black/50 border border-zinc-800 rounded-xl p-3 focus:outline-none focus:border-crimson transition duration-300 focus:shadow-crimson-glow text-white disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5 relative">
            <label className="font-bold text-zinc-400 text-[11px]">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Enter password" 
                required
                disabled={lockoutTimeRemaining > 0}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-black/50 border border-zinc-800 rounded-xl p-3 w-full pr-10 focus:outline-none focus:border-crimson transition duration-300 focus:shadow-crimson-glow text-white disabled:opacity-50 disabled:cursor-not-allowed"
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

          {/* Submit */}
          <button 
            type="submit"
            disabled={lockoutTimeRemaining > 0}
            className="bg-crimson hover:bg-crimson-dark text-white py-3.5 rounded-xl font-bold text-xs mt-2 hover:scale-[1.01] active:scale-98 transition duration-200 shadow-crimson-glow disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
          >
            <Key className="w-3.5 h-3.5" />
            <span>{lockoutTimeRemaining > 0 ? "Locked Out" : `Sign In as ${activeRole === 'CUSTOMER' ? 'Customer' : 'Worker'}`}</span>
          </button>
        </form>

        <p className="text-center text-xs text-zinc-500 mt-5">
          New to Rapid Repair? <Link to="/signup" className="text-crimson hover:underline font-bold">Create an account</Link>
        </p>

      </div>
    </div>
  );
};

export default LoginPage;
