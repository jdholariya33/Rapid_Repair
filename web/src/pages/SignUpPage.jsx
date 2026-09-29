import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  Wrench, Eye, EyeOff, User, Mail, Phone, Lock, 
  MapPin, Home, Store, Briefcase, ChevronRight, ArrowLeft, CheckSquare, X
} from 'lucide-react';

const SignUpPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Role State: 'CUSTOMER' | 'WORKER' (Pre-selected from Landing Page CTA button clicks)
  const initialRole = location.state?.role || 'CUSTOMER';
  const [activeRole, setActiveRole] = useState(initialRole);

  useEffect(() => {
    const userSession = sessionStorage.getItem('current_user');
    if (userSession) {
      const user = JSON.parse(userSession);
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else if (user.role === 'WORKER') {
        const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
        const matched = localUsers.find(u => u.email?.toLowerCase() === user.email?.toLowerCase());
        const status = matched?.workerStatus || user.workerStatus || 'DOCUMENTS_PENDING';
        if (status === 'DOCUMENTS_PENDING') {
          navigate('/worker-documents');
        } else if (status === 'VERIFICATION_PENDING') {
          navigate('/worker-verification');
        } else {
          navigate('/worker-dashboard');
        }
      } else {
        navigate('/dashboard');
      }
    }
  }, [navigate]);

  // Input states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [cityVal, setCityVal] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  
  // Worker inputs
  const [serviceCategory, setServiceCategory] = useState('');
  const [hasShop, setHasShop] = useState(false); // false = visit customers, true = has shop
  const [shopAddress, setShopAddress] = useState('');

  // Password visibility stubs
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Terms and OTP overlay modal states
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showOtpOverlay, setShowOtpOverlay] = useState(false);
  const [otpVerifyInput, setOtpVerifyInput] = useState('');
  const [mockVerificationCode] = useState('202688');

  // Password strength meter analyzer
  const getPasswordStrength = (pass) => {
    if (!pass) return { label: '', color: 'bg-zinc-800', width: 'w-0' };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(pass)) score += 1;

    if (score <= 1) return { label: 'Weak', color: 'bg-red-500', width: 'w-1/4' };
    if (score === 2) return { score, label: 'Medium', color: 'bg-orange-500', width: 'w-2/4' };
    if (score === 3) return { score, label: 'Strong', color: 'bg-yellow-500', width: 'w-3/4' };
    return { score, label: 'Very Strong', color: 'bg-green-500', width: 'w-full' };
  };

  const strength = getPasswordStrength(password);
  const isEmailValid = email === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // Lists for dropdown selectors
  const indianStates = ["Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Gujarat", "Uttar Pradesh"];
  const citiesMap = {
    "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Thane"],
    "Delhi": ["New Delhi", "Dwarka", "Rohini"],
    "Karnataka": ["Bengaluru", "Mysore", "Hubli"],
    "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai"],
    "Gujarat": ["Ahmedabad", "Surat", "Vadodara"],
    "Uttar Pradesh": ["Lucknow", "Noida", "Kanpur"]
  };

  const handleStateChange = (e) => {
    setStateVal(e.target.value);
    setCityVal(''); // Reset city selection
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Check password rules: min 8 length, uppercase, lowercase, number, special char
    const hasMinLength = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!hasMinLength || !hasUpper || !hasLower || !hasNumber || !hasSpecial) {
      alert("Password does not meet security requirements:\n- Must be at least 8 characters long\n- Must contain capital and small letters\n- Must contain numbers\n- Must contain a special character (e.g. @, #, $, *, etc.)");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    if (!agreeTerms) {
      alert("You must agree to the Terms of Service and Privacy Policy.");
      return;
    }
    if (!isEmailValid) {
      alert("Please enter a valid email address first.");
      return;
    }
    // Launch the OTP Verification Modal Overlay
    setShowOtpOverlay(true);
  };

  const handleOtpVerifySubmit = async (e) => {
    e.preventDefault();
    if (otpVerifyInput === mockVerificationCode) {
      setShowOtpOverlay(false);

      const initialWorkerStatus = activeRole === 'WORKER' ? 'DOCUMENTS_PENDING' : null;

      // Persist user details locally inside browser localStorage
      const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
      const userIndex = localUsers.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
      
      const newUserData = {
        fullName,
        email,
        phone,
        password,
        role: activeRole,
        workerStatus: initialWorkerStatus,
        homeAddress: fullAddress,
        shopAddress: hasShop ? shopAddress : '',
        serviceCategory: serviceCategory || 'Electrical Specialist'
      };

      if (userIndex >= 0) {
        localUsers[userIndex] = { ...localUsers[userIndex], ...newUserData };
      } else {
        localUsers.push(newUserData);
      }
      localStorage.setItem('rapid_repair_users', JSON.stringify(localUsers));

      const sessionObj = { 
        fullName, 
        email, 
        role: activeRole,
        workerStatus: initialWorkerStatus,
        homeAddress: fullAddress
      };
      sessionStorage.setItem('current_user', JSON.stringify(sessionObj));

      try {
        // POST to backend API database
        await fetch('http://127.0.0.1:4000/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName,
            email,
            phone,
            password,
            role: activeRole,
            homeAddress: fullAddress,
            shopAddress: hasShop ? shopAddress : ''
          })
        });
      } catch (err) {
        // Fallback silently
      }

      if (activeRole === 'WORKER') {
        navigate('/worker-documents');
      } else {
        navigate('/dashboard');
      }
    } else {
      alert("Invalid verification code. Please enter the correct OTP code sent to your email.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-obsidian to-black text-white flex flex-col items-center justify-center p-6 font-body">
      
      {/* Back to Home Link */}
      <div className="w-full max-w-lg mb-6 flex justify-start">
        <button 
          onClick={() => navigate('/')} 
          className="text-xs text-zinc-500 hover:text-white transition duration-200 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to home
        </button>
      </div>

      {/* Main card */}
      <div className="w-full max-w-lg bg-charcoal border border-zinc-900 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        
        {/* Glow backdrop */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-crimson-dark/10 rounded-full blur-[40px] -z-10"></div>

        <div className="text-center mb-6">
          <h1 className="font-header font-black text-2xl tracking-tight">Create Account</h1>
          <p className="text-xs text-zinc-500 mt-1">Join Rapid Repair today</p>
        </div>

        {/* Role Selector switch */}
        <div className="grid grid-cols-2 gap-2 bg-black/60 p-1.5 rounded-xl border border-zinc-900 mb-6">
          <button 
            type="button"
            onClick={() => setActiveRole('CUSTOMER')} 
            className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${activeRole === 'CUSTOMER' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-500 hover:text-zinc-400'}`}
          >
            <User className="w-3.5 h-3.5" /> Customer
          </button>
          <button 
            type="button"
            onClick={() => setActiveRole('WORKER')} 
            className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${activeRole === 'WORKER' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-500 hover:text-zinc-400'}`}
          >
            <Wrench className="w-3.5 h-3.5" /> Worker
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs">
          
          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-400">Full Name <span className="text-crimson-light font-bold">*</span></label>
            <input 
              type="text" 
              placeholder="Enter your full name" 
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="bg-black/40 border border-zinc-800 rounded-xl p-3 focus:outline-none focus:border-crimson transition duration-300 focus:shadow-crimson-glow"
            />
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-400">Email Address <span className="text-crimson-light font-bold">*</span></label>
            <input 
              type="email" 
              placeholder="you@example.com" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`bg-black/40 border rounded-xl p-3 focus:outline-none focus:border-crimson transition duration-300 focus:shadow-crimson-glow ${!isEmailValid && email !== '' ? 'border-red-500 focus:border-red-500' : 'border-zinc-800'}`}
            />
            {!isEmailValid && email !== '' && (
              <p className="text-red-500 text-[10px] mt-1 font-bold">Invalid email address format.</p>
            )}
          </div>

          {/* Phone */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-400">Phone (optional)</label>
            <input 
              type="text" 
              placeholder="+91 98765 43210" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="bg-black/40 border border-zinc-800 rounded-xl p-3 focus:outline-none focus:border-crimson transition duration-300 focus:shadow-crimson-glow"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5 relative">
            <label className="font-bold text-zinc-400">Password <span className="text-crimson-light font-bold">*</span></label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Create a strong password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-black/40 border border-zinc-800 rounded-xl p-3 w-full pr-10 focus:outline-none focus:border-crimson transition duration-300 focus:shadow-crimson-glow"
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {password !== '' && (
              <div className="flex flex-col gap-1.5 mt-2.5">
                <div className="flex justify-between text-[10px] font-bold">
                  <span className="text-zinc-500">Password Strength:</span>
                  <span className={strength.label === 'Weak' ? 'text-red-500' : strength.label === 'Medium' ? 'text-orange-500' : strength.label === 'Strong' ? 'text-yellow-500' : 'text-green-500'}>
                    {strength.label}
                  </span>
                </div>
                <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden mb-2">
                  <div className={`h-full ${strength.width} ${strength.color} transition-all duration-305`}></div>
                </div>
                
                {/* Requirements Checklist */}
                <div className="flex flex-col gap-1 text-[9px] text-zinc-500 border-t border-zinc-900 pt-2 text-left">
                  <div className="flex items-center gap-1.5">
                    <span className={password.length >= 8 ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                      {password.length >= 8 ? "✓" : "✗"}
                    </span>
                    <span>Minimum 8 characters</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={( /[A-Z]/.test(password) && /[a-z]/.test(password) ) ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                      {( /[A-Z]/.test(password) && /[a-z]/.test(password) ) ? "✓" : "✗"}
                    </span>
                    <span>Both uppercase & lowercase letters</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={/[0-9]/.test(password) ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                      {/[0-9]/.test(password) ? "✓" : "✗"}
                    </span>
                    <span>At least one number</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={/[!@#$%^&*(),.?":{}|<>]/.test(password) ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                      {/[!@#$%^&*(),.?":{}|<>]/.test(password) ? "✓" : "✗"}
                    </span>
                    <span>At least one special character</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-1.5 relative">
            <label className="font-bold text-zinc-400">Confirm Password <span className="text-crimson-light font-bold">*</span></label>
            <div className="relative">
              <input 
                type={showConfirmPassword ? "text" : "password"} 
                placeholder="Re-enter your password" 
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`bg-black/40 border rounded-xl p-3 w-full pr-10 focus:outline-none focus:border-crimson transition duration-300 focus:shadow-crimson-glow ${confirmPassword !== '' && password !== confirmPassword ? 'border-red-500 focus:border-red-500' : 'border-zinc-800'}`}
              />
              <button 
                type="button" 
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword !== '' && password !== confirmPassword && (
              <p className="text-red-500 text-[10px] mt-1 font-bold">Passwords do not match.</p>
            )}
          </div>

          {/* State & City selectors */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-zinc-400">State</label>
              <select 
                value={stateVal}
                onChange={handleStateChange}
                required
                className="bg-black/40 border border-zinc-800 rounded-xl p-3 focus:outline-none focus:border-crimson text-zinc-300"
              >
                <option value="">Search and select state...</option>
                {indianStates.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-zinc-400">City</label>
              <select 
                value={cityVal}
                onChange={(e) => setCityVal(e.target.value)}
                required
                disabled={!stateVal}
                className="bg-black/40 border border-zinc-800 rounded-xl p-3 focus:outline-none focus:border-crimson text-zinc-300 disabled:opacity-50"
              >
                <option value="">Select state first</option>
                {stateVal && citiesMap[stateVal]?.map((ct) => (
                  <option key={ct} value={ct}>{ct}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Full Address */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-400">Full Address</label>
            <textarea 
              placeholder="House No., Street, Area..." 
              required
              rows={2}
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              className="bg-black/40 border border-zinc-800 rounded-xl p-3 focus:outline-none focus:border-crimson resize-none transition duration-300 focus:shadow-crimson-glow"
            />
          </div>

          {/* WORKER DETAILS SECTION */}
          {activeRole === 'WORKER' && (
            <div className="border-t border-zinc-900 pt-4 flex flex-col gap-4 animate-fade-in">
              <h3 className="font-bold text-sm text-crimson-light uppercase tracking-wider">Worker Details</h3>
              
              {/* Service Category */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-zinc-400">Service Category</label>
                <select 
                  value={serviceCategory}
                  onChange={(e) => setServiceCategory(e.target.value)}
                  required
                  className="bg-black/40 border border-zinc-800 rounded-xl p-3 focus:outline-none focus:border-crimson text-zinc-300"
                >
                  <option value="">Select a category...</option>
                  <option value="plumbing">Plumbing Specialist</option>
                  <option value="electrical">Electrical Specialist</option>
                  <option value="cleaning">Deep Cleaning Unit</option>
                  <option value="ac_repair">AC Repair Unit</option>
                  <option value="sofa_clean">Sofa Clean unit</option>
                  <option value="gardening">Gardening & Landscaping</option>
                </select>
              </div>

              {/* Physical Shop Options Toggle Cards */}
              <div className="flex flex-col gap-2">
                <label className="font-bold text-zinc-400">Do you have a physical shop?</label>
                <div className="grid grid-cols-2 gap-3">
                  <div 
                    onClick={() => setHasShop(true)}
                    className={`border p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer transition ${hasShop ? 'border-crimson bg-crimson/5 text-white' : 'border-zinc-800 text-zinc-500 bg-black/20 hover:border-zinc-700'}`}
                  >
                    <span className="text-xl">🏪</span>
                    <span className="font-bold text-[10px] uppercase">Yes, I have a shop</span>
                    <span className="text-[8px] text-zinc-550">Fixed location</span>
                  </div>
                  
                  <div 
                    onClick={() => setHasShop(false)}
                    className={`border p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer transition ${!hasShop ? 'border-crimson bg-crimson/5 text-white' : 'border-zinc-800 text-zinc-500 bg-black/20 hover:border-zinc-700'}`}
                  >
                    <span className="text-xl">🚗</span>
                    <span className="font-bold text-[10px] uppercase">No, I visit customers</span>
                    <span className="text-[8px] text-zinc-550">I travel to jobs</span>
                  </div>
                </div>
              </div>

              {/* Conditional Shop Address */}
              {hasShop && (
                <div className="flex flex-col gap-1.5 animate-fade-in">
                  <label className="font-bold text-zinc-400">Shop Address</label>
                  <textarea 
                    placeholder="Enter your registered physical shop address..." 
                    required
                    rows={2}
                    value={shopAddress}
                    onChange={(e) => setShopAddress(e.target.value)}
                    className="bg-black/40 border border-zinc-800 rounded-xl p-3 focus:outline-none focus:border-crimson resize-none"
                  />
                </div>
              )}

            </div>
          )}

          {/* Terms checkbox */}
          <div className="flex items-start gap-2.5 p-1 mt-2">
            <input 
              type="checkbox" 
              id="terms" 
              required
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="accent-crimson w-4 h-4 rounded cursor-pointer mt-0.5" 
            />
            <label htmlFor="terms" className="text-[10px] text-zinc-500 cursor-pointer leading-relaxed">
              I have read and agree to the <span onClick={() => setShowTermsModal(true)} className="text-crimson hover:underline cursor-pointer">Terms of Service</span> and <span onClick={() => setShowTermsModal(true)} className="text-crimson hover:underline cursor-pointer">Privacy Policy</span>.
            </label>
          </div>

          {/* Submit button */}
          <button 
            type="submit"
            className="bg-crimson text-white py-3.5 rounded-xl font-bold text-xs hover:scale-[1.02] active:scale-95 transition duration-300 shadow-crimson-glow"
          >
            Create Account
          </button>
        </form>

        <p className="text-center text-xs text-zinc-500 mt-6">
          Already have an account? <Link to="/login" className="text-crimson hover:underline font-bold">Sign In</Link>
        </p>

      </div>

      {/* ---------------------------------------------------- */}
      {/* TERMS & CONDITIONS MODAL OVERLAY */}
      {/* ---------------------------------------------------- */}
      {showTermsModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-charcoal border border-zinc-900 w-full max-w-md rounded-3xl p-6 flex flex-col gap-4 shadow-crimson-glow max-h-[85vh] overflow-y-auto relative">
            <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
              <h3 className="font-header font-bold text-sm text-crimson-light uppercase tracking-wider">Terms of Service & Privacy</h3>
              <button onClick={() => setShowTermsModal(false)} className="text-zinc-500 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3.5 text-xs text-zinc-400 text-left leading-relaxed">
              <p>Welcome to Rapid Repair. By creating an profile, you agree to comply with our platform policies:</p>
              <div>
                <h4 className="font-bold text-white mb-1">1. Professional Code of Conduct</h4>
                <p>Technicians must provide genuine government identification and trade certifications. Submitting invalid or falsified licenses will result in immediate profile suspension and reporting to authorities.</p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">2. Client Data Safety & Masking</h4>
                <p>We maintain strict compliance over coordinates cache records. Communication between technicians and clients is routed through secure relay numbers to protect private contacts.</p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">3. Payment & OTP Authentication</h4>
                <p>Technicians are only paid upon verification of completed work. OTP verification codes must be processed on-site before initiating work logs.</p>
              </div>
            </div>
            <button 
              onClick={() => setShowTermsModal(false)}
              className="bg-crimson text-white py-2.5 rounded-xl font-bold text-xs mt-2 hover:bg-red-700 transition"
            >
              I Accept & Return
            </button>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* EMAIL OTP VERIFICATION OVERLAY */}
      {/* ---------------------------------------------------- */}
      {showOtpOverlay && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <form onSubmit={handleOtpVerifySubmit} className="bg-charcoal border border-zinc-900 w-full max-w-xs rounded-3xl p-6 flex flex-col gap-4 text-center shadow-crimson-glow relative">
            <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
              <h3 className="font-header font-bold text-xs text-crimson-light uppercase tracking-wider">Verify Email</h3>
              <button type="button" onClick={() => setShowOtpOverlay(false)} className="text-zinc-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-500 leading-normal">
              A 6-digit verification code was sent to <span className="text-white font-bold">{email}</span>. Please input it below to complete signup:
            </p>
            <div className="flex flex-col gap-1 items-center">
              <span className="text-[9px] text-zinc-650 uppercase font-bold tracking-widest">Demo Email OTP Code</span>
              <span className="text-xs font-bold text-crimson-light select-all">{mockVerificationCode}</span>
            </div>
            <input 
              type="text" 
              placeholder="0 0 0 0 0 0" 
              maxLength={6}
              required
              value={otpVerifyInput}
              onChange={(e) => setOtpVerifyInput(e.target.value)}
              className="bg-black/40 border border-zinc-800 rounded-xl p-3 text-center tracking-widest text-lg font-bold focus:outline-none focus:border-crimson text-white w-full"
            />
            <div className="flex gap-2.5 mt-2">
              <button 
                type="submit" 
                className="flex-1 bg-crimson text-white py-2.5 rounded-xl font-bold text-xs hover:bg-red-700 transition"
              >
                Verify & Register
              </button>
              <button 
                type="button" 
                onClick={() => setShowOtpOverlay(false)}
                className="flex-1 border border-zinc-800 bg-zinc-950 text-zinc-500 py-2.5 rounded-xl font-bold text-xs hover:text-white transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default SignUpPage;
