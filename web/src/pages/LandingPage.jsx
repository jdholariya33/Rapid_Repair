import React, { useState, useEffect, useRef } from 'react';
import { 
  Wrench, ArrowRight, Zap, Shield, Clock, Droplet, 
  Sparkles, Fan, Sofa, TreePine, ChevronDown, CheckCircle2, ChevronRight, HelpCircle, X, ExternalLink
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [workerStatus, setWorkerStatus] = useState(null); // 'DOCUMENTS_PENDING' | 'VERIFICATION_PENDING' | 'APPROVED'
  
  // Check user session without aggressive auto-redirect
  useEffect(() => {
    const userSession = sessionStorage.getItem('current_user');
    if (userSession) {
      const user = JSON.parse(userSession);
      setCurrentUser(user);

      if (user.role === 'WORKER') {
        const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
        const matched = localUsers.find(u => u.email?.toLowerCase() === user.email?.toLowerCase());
        const status = matched?.workerStatus || user.workerStatus || 'DOCUMENTS_PENDING';
        setWorkerStatus(status);
      }
    }
  }, []);
  
  // Dynamic rotating texts state
  const rotatingPhrases = [
    "No waiting, no scheduling — get help now.",
    "Tap once. A skilled professional is on their way.",
    "Instant verified experts at your doorstep.",
    "Fast, reliable emergency service in your neighborhood."
  ];
  const [currentPhraseIndex, setCurrentPhraseIndex] = useState(0);
  const [fadeState, setFadeState] = useState('opacity-100');

  // Rotate text every 3 seconds with a smooth fade
  useEffect(() => {
    const interval = setInterval(() => {
      setFadeState('opacity-0');
      setTimeout(() => {
        setCurrentPhraseIndex((prevIndex) => (prevIndex + 1) % rotatingPhrases.length);
        setFadeState('opacity-100');
      }, 300); // Wait for fade-out before switching text
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  // Refs and intersection states for scroll animations
  const categoriesRef = useRef(null);
  const [categoriesVisible, setCategoriesVisible] = useState(false);

  const howItWorksRef = useRef(null);
  const [howItWorksVisible, setHowItWorksVisible] = useState(false);

  useEffect(() => {
    const observerOptions = {
      root: null,
      threshold: 0.15, // Trigger when 15% of the element is visible
    };

    const categoriesObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setCategoriesVisible(true);
        }
      });
    }, observerOptions);

    const howItWorksObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setHowItWorksVisible(true);
        }
      });
    }, observerOptions);

    if (categoriesRef.current) {
      categoriesObserver.observe(categoriesRef.current);
    }
    if (howItWorksRef.current) {
      howItWorksObserver.observe(howItWorksRef.current);
    }

    return () => {
      if (categoriesRef.current) {
        categoriesObserver.unobserve(categoriesRef.current);
      }
      if (howItWorksRef.current) {
        howItWorksObserver.unobserve(howItWorksRef.current);
      }
    };
  }, []);

  // Branding info modal toggle state
  const [showBrandingModal, setShowBrandingModal] = useState(false);

  // Category selection expand state
  const [selectedCategory, setSelectedCategory] = useState(null);

  const categories = [
    {
      id: 'plumbing',
      name: 'Plumbing',
      icon: <Droplet className="w-6 h-6 text-crimson-light" />,
      desc: "Water leakage creates severe structural damage if left untreated. Get instant help from certified local plumbers to secure your valves, fix pipe ruptures, and resolve blockages before they escalate."
    },
    {
      id: 'electrical',
      name: 'Electrical',
      icon: <Zap className="w-6 h-6 text-crimson-light" />,
      desc: "Short circuits or sparking wiring? High-voltage risks demand qualified specialists. Get verified emergency electricians dispatched immediately to secure your mains power box."
    },
    {
      id: 'cleaning',
      name: 'Cleaning',
      icon: <Sparkles className="w-6 h-6 text-crimson-light" />,
      desc: "Keep your living environments sanitised and safe. Request professional background-vetted home cleaners equipped with industrial disinfectants for deep house cleaning."
    },
    {
      id: 'ac_repair',
      name: 'AC Repair',
      icon: <Fan className="w-6 h-6 text-crimson-light" />,
      desc: "AC blowing warm air or leaking condensate? Get rapid diagnostic service to inspect coolant pressures, clean air filters, and restore optimal room cooling."
    },
    {
      id: 'sofa_clean',
      name: 'Sofa Clean',
      icon: <Sofa className="w-6 h-6 text-crimson-light" />,
      desc: "Upholstery accumulation of allergens, dust, and stubborn stains? Professional cleaners use advanced steam machines to revive and sanitise your couches."
    },
    {
      id: 'gardening',
      name: 'Gardening',
      icon: <TreePine className="w-6 h-6 text-crimson-light" />,
      desc: "Pruning, weed eradication, or seasonal soil care needed? Connect with experienced local gardeners to trim hedges, fertilise flower beds, and preserve outdoor aesthetics."
    }
  ];

  return (
    <div className="min-h-screen bg-obsidian text-white flex flex-col font-body select-none">
      
      {/* ---------------------------------------------------- */}
      {/* CONDITIONAL TOP BANNER FOR LOGGED-IN WORKERS */}
      {/* ---------------------------------------------------- */}
      {currentUser?.role === 'WORKER' && workerStatus === 'VERIFICATION_PENDING' && (
        <div className="bg-gradient-to-r from-orange-950 via-charcoal to-orange-950 border-b border-orange-500/40 px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs shadow-lg animate-fade-in z-50">
          <div className="flex items-center gap-2 text-orange-400">
            <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping"></span>
            <span className="font-bold">⏳ Verification Status:</span>
            <span className="text-zinc-300">Your documents are under review by our compliance desk.</span>
          </div>
          <button
            onClick={() => navigate('/worker-verification')}
            className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-1 rounded-lg font-bold text-xs transition flex items-center gap-1 shadow-md shrink-0"
          >
            Go to Verification Hub <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {currentUser?.role === 'WORKER' && workerStatus === 'DOCUMENTS_PENDING' && (
        <div className="bg-gradient-to-r from-red-950 via-charcoal to-red-950 border-b border-red-500/40 px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs shadow-lg animate-fade-in z-50">
          <div className="flex items-center gap-2 text-red-400">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-ping"></span>
            <span className="font-bold">⚠️ Action Required:</span>
            <span className="text-zinc-300">Complete your KYC document submission to activate job dispatches.</span>
          </div>
          <button
            onClick={() => navigate('/worker-documents')}
            className="bg-crimson hover:bg-crimson-light text-white px-4 py-1 rounded-lg font-bold text-xs transition flex items-center gap-1 shadow-crimson-glow shrink-0"
          >
            Upload Documents Now <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* HEADER SECTION */}
      {/* ---------------------------------------------------- */}
      <header className="border-b border-zinc-900 bg-charcoal/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setShowBrandingModal(true)}>
          {/* Custom logo layout */}
          <div className="bg-crimson/10 border border-crimson/30 w-8 h-8 rounded-lg flex items-center justify-center shadow-crimson-glow">
            <Wrench className="w-4 h-4 text-crimson-light animate-pulse" />
          </div>
          <span className="font-header font-extrabold text-lg tracking-wider text-white">RAPID REPAIR</span>
        </div>

        <div className="flex items-center gap-3">
          {currentUser ? (
            currentUser.role === 'ADMIN' ? (
              <button 
                onClick={() => navigate('/admin')} 
                className="bg-crimson border border-crimson-light text-white text-xs font-bold py-2 px-5 rounded-lg hover:scale-105 active:scale-95 transition-all duration-300 shadow-crimson-glow hover:shadow-crimson-light/40"
              >
                Admin Panel
              </button>
            ) : currentUser.role === 'WORKER' ? (
              workerStatus === 'VERIFICATION_PENDING' ? (
                <button 
                  onClick={() => navigate('/worker-verification')} 
                  className="bg-orange-600/20 border border-orange-500/60 text-orange-400 hover:bg-orange-600 hover:text-white text-xs font-bold py-2 px-4 rounded-xl transition flex items-center gap-1.5 shadow-[0_0_15px_rgba(255,140,0,0.25)]"
                >
                  <Clock className="w-3.5 h-3.5 animate-spin" /> Verification Hub
                </button>
              ) : workerStatus === 'DOCUMENTS_PENDING' ? (
                <button 
                  onClick={() => navigate('/worker-documents')} 
                  className="bg-crimson border border-crimson-light text-white text-xs font-bold py-2 px-4 rounded-xl hover:scale-105 active:scale-95 transition shadow-crimson-glow"
                >
                  Complete Documents
                </button>
              ) : (
                <button 
                  onClick={() => navigate('/worker-dashboard')} 
                  className="bg-crimson border border-crimson-light text-white text-xs font-bold py-2 px-5 rounded-lg hover:scale-105 active:scale-95 transition-all duration-300 shadow-crimson-glow hover:shadow-crimson-light/40"
                >
                  Worker Dashboard
                </button>
              )
            ) : (
              <button 
                onClick={() => navigate('/dashboard')} 
                className="bg-crimson border border-crimson-light text-white text-xs font-bold py-2 px-5 rounded-lg hover:scale-105 active:scale-95 transition-all duration-300 shadow-crimson-glow hover:shadow-crimson-light/40"
              >
                Customer Dashboard
              </button>
            )
          ) : (
            <>
              <button 
                onClick={() => navigate('/login')} 
                className="text-xs font-bold text-zinc-400 hover:text-white transition duration-200 hover:scale-95 px-3 py-2"
              >
                Sign In
              </button>
              <button 
                onClick={() => navigate('/signup')} 
                className="bg-crimson border border-crimson-light text-white text-xs font-bold py-2 px-5 rounded-lg hover:scale-105 active:scale-95 transition-all duration-300 shadow-crimson-glow hover:shadow-crimson-light/40"
              >
                Register
              </button>
            </>
          )}
        </div>
      </header>

      {/* ---------------------------------------------------- */}
      {/* HERO SECTION */}
      {/* ---------------------------------------------------- */}
      <section className="relative min-h-[90vh] flex flex-col justify-center items-center px-6 py-20 bg-gradient-to-b from-black via-obsidian to-black overflow-hidden">
        {/* Subtle, premium backdrop glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-crimson-dark/10 rounded-full blur-[100px] -z-10"></div>
        
        <div className="text-center max-w-3xl flex flex-col items-center gap-6">
          <div className="flex items-center gap-2 bg-crimson-dark/20 border border-crimson/30 px-3.5 py-1.5 rounded-full text-[11px] font-bold text-crimson-light uppercase tracking-widest shadow-crimson-glow animate-slide-up-fade opacity-0">
            <Zap className="w-3.5 h-3.5 animate-bounce" /> Real-Time Home Services
          </div>

          <h1 className="font-header font-black text-5xl md:text-6xl leading-[1.1] text-white tracking-tight animate-slide-up-fade opacity-0 [animation-delay:200ms]">
            Fix It <span className="text-crimson-light">Fast.</span><br />
            Find a Pro <span className="text-crimson-light">Instantly.</span>
          </h1>

          {/* Dynamic rotating phrases */}
          <div className="h-10 flex items-center justify-center animate-slide-up-fade opacity-0 [animation-delay:400ms]">
            <p className={`text-sm md:text-base text-zinc-400 font-medium transition-all duration-300 ${fadeState}`}>
              {rotatingPhrases[currentPhraseIndex]}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-4 w-full justify-center animate-slide-up-fade opacity-0 [animation-delay:600ms]">
            <button 
              onClick={() => navigate('/signup', { state: { role: 'CUSTOMER' } })}
              className="bg-crimson border border-crimson-light text-white py-3.5 px-8 rounded-xl font-bold text-sm hover:scale-105 active:scale-95 transition-all duration-300 shadow-crimson-glow flex items-center justify-center gap-2"
            >
              Get Help Now <ArrowRight className="w-4 h-4" />
            </button>
            <button 
              onClick={() => navigate('/signup', { state: { role: 'WORKER' } })}
              className="border border-zinc-800 bg-black/60 text-zinc-400 hover:text-white py-3.5 px-8 rounded-xl font-bold text-sm hover:scale-105 active:scale-95 hover:border-crimson/40 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <Wrench className="w-4 h-4 text-crimson-light" /> Join as a Worker
            </button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 flex flex-col items-center gap-1.5 animate-bounce">
          <span className="text-[10px] text-zinc-650 uppercase font-bold tracking-widest">Scroll to explore</span>
          <ChevronDown className="w-4 h-4 text-zinc-500" />
        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* CATEGORIES SECTION */}
      {/* ---------------------------------------------------- */}
      <section ref={categoriesRef} className="px-6 py-24 bg-black border-y border-zinc-950 flex flex-col items-center gap-12">
        <div className="text-center max-w-xl">
          <h2 className="font-header font-extrabold text-3xl text-white">All Your Home Needs</h2>
          <p className="text-xs text-zinc-500 mt-2">From a leaky tap to a full electrical rewire — we've got you covered.</p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl w-full">
          {categories.map((cat, idx) => (
            <div 
              key={cat.id}
              onClick={() => setSelectedCategory(selectedCategory?.id === cat.id ? null : cat)}
              className={`crimson-glass-card p-6 rounded-2xl flex flex-col items-center justify-center gap-4 text-center cursor-pointer transition-all duration-700 hover:-translate-y-1 ${categoriesVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95'} ${selectedCategory?.id === cat.id ? 'border-crimson shadow-crimson-glow scale-105' : 'hover:border-crimson/40'}`}
              style={{ 
                transitionDelay: categoriesVisible ? `${idx * 120}ms` : '0ms'
              }}
            >
              <div className="w-12 h-12 bg-black/50 rounded-xl flex items-center justify-center border border-zinc-900 shadow-inner">
                {cat.icon}
              </div>
              <span className="text-sm font-bold tracking-wide">{cat.name}</span>
            </div>
          ))}
        </div>

        {/* Expanded Info Drawer */}
        {selectedCategory && (
          <div className="w-full max-w-4xl bg-charcoal border border-crimson-dark p-6 rounded-2xl shadow-crimson-glow animate-fade-in flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="w-12 h-12 bg-crimson/10 border border-crimson/30 rounded-xl flex items-center justify-center text-crimson-light shrink-0">
              {selectedCategory.icon}
            </div>
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-1 flex items-center gap-2">
                {selectedCategory.name} Overview <ChevronRight className="w-4 h-4 text-crimson-light" />
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed">{selectedCategory.desc}</p>
            </div>
          </div>
        )}
      </section>

      {/* ---------------------------------------------------- */}
      {/* HOW IT WORKS SECTION */}
      {/* ---------------------------------------------------- */}
      <section ref={howItWorksRef} className="px-6 py-24 bg-obsidian flex flex-col items-center gap-12">
        <div className="text-center max-w-xl">
          <h2 className="font-header font-extrabold text-3xl text-white">How It Works</h2>
          <p className="text-xs text-zinc-500 mt-2">Get emergency repairs completed in 3 simple steps.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl w-full">
          {/* Step 1 */}
          <div 
            className={`crimson-glass-card p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden group hover:border-crimson/40 transition-all duration-700 ${howItWorksVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95'}`}
            style={{ transitionDelay: howItWorksVisible ? '0ms' : '0ms' }}
          >
            <span className="absolute top-2 right-4 text-6xl font-black font-header text-zinc-900/40 group-hover:text-crimson-dark/20 transition-colors">01</span>
            <div className="w-10 h-10 rounded-lg bg-black/60 border border-zinc-800 flex items-center justify-center text-crimson-light">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Describe Your Problem</h3>
              <p className="text-[11px] text-zinc-550 leading-relaxed mt-1.5">Select a service category and describe the issue. Add photos if needed.</p>
            </div>
          </div>

          {/* Step 2 */}
          <div 
            className={`crimson-glass-card p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden group hover:border-crimson/40 transition-all duration-700 ${howItWorksVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95'}`}
            style={{ transitionDelay: howItWorksVisible ? '150ms' : '0ms' }}
          >
            <span className="absolute top-2 right-4 text-6xl font-black font-header text-zinc-900/40 group-hover:text-crimson-dark/20 transition-colors">02</span>
            <div className="w-10 h-10 rounded-lg bg-black/60 border border-zinc-800 flex items-center justify-center text-crimson-light">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Workers Notified Instantly</h3>
              <p className="text-[11px] text-zinc-550 leading-relaxed mt-1.5">Nearby professionals receive your request in real-time and compete to assist you.</p>
            </div>
          </div>

          {/* Step 3 */}
          <div 
            className={`crimson-glass-card p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden group hover:border-crimson/40 transition-all duration-700 ${howItWorksVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95'}`}
            style={{ transitionDelay: howItWorksVisible ? '300ms' : '0ms' }}
          >
            <span className="absolute top-2 right-4 text-6xl font-black font-header text-zinc-900/40 group-hover:text-crimson-dark/20 transition-colors">03</span>
            <div className="w-10 h-10 rounded-lg bg-black/60 border border-zinc-800 flex items-center justify-center text-crimson-light">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Pro Arrives & Fixes It</h3>
              <p className="text-[11px] text-zinc-550 leading-relaxed mt-1.5">Your matched worker gets directions to you. Pay only on completion.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* GET STARTED CTA SECTION */}
      {/* ---------------------------------------------------- */}
      <section className="px-6 py-24 bg-black flex flex-col items-center text-center gap-6">
        <h2 className="font-header font-black text-3xl md:text-4xl text-white">Ready to get started?</h2>
        <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
          Join thousands of homeowners and skilled workers on Rapid Repair.
        </p>

        <div className="flex gap-4 mt-2">
          <button 
            onClick={() => navigate('/signup')} 
            className="bg-crimson border border-crimson-light text-white text-xs font-bold py-3.5 px-8 rounded-xl hover:scale-105 active:scale-95 transition-all duration-300 shadow-crimson-glow"
          >
            Sign Up Free
          </button>
          <button 
            onClick={() => navigate('/login')} 
            className="border border-zinc-850 bg-zinc-950 text-zinc-400 py-3.5 px-8 rounded-xl text-xs font-bold hover:scale-105 active:scale-95 hover:text-white transition-all duration-300"
          >
            I have an account
          </button>
        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* FOOTER SECTION */}
      {/* ---------------------------------------------------- */}
      <footer className="bg-charcoal border-t border-zinc-950 py-8 px-6 text-center text-xs text-zinc-500">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-3">
          <div className="w-full h-px bg-zinc-950 mb-3"></div>
          <p>© 2026 Rapid Repair. Built for speed, built for trust.</p>
        </div>
      </footer>

      {/* ---------------------------------------------------- */}
      {/* BRANDING INFORMATION MODAL */}
      {/* ---------------------------------------------------- */}
      {showBrandingModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-charcoal border border-crimson-dark w-full max-w-lg rounded-3xl p-6 flex flex-col gap-5 shadow-crimson-glow relative max-h-[90vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
              <div className="flex items-center gap-2 text-crimson-light">
                <Wrench className="w-5 h-5" />
                <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider">About Rapid Repair</h3>
              </div>
              <button 
                onClick={() => setShowBrandingModal(false)}
                className="text-zinc-500 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Details */}
            <div className="flex flex-col gap-4 text-xs leading-relaxed text-zinc-400 text-left">
              
              {/* How it works */}
              <div className="flex flex-col gap-1.5">
                <h4 className="font-bold text-white uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-crimson"></span> How it works
                </h4>
                <p>
                  Rapid Repair links customers with active, background-verified technicians inside their immediate vicinity. When a service query is raised, our backend uses a real-time Redis geospatial index (`GEORADIUS` algorithm) to instantly query the closest registered specialists. Geolocation updates stream continuously via Socket.io channels, matching requests and dispatching workers in under 60 seconds.
                </p>
              </div>

              {/* How to use */}
              <div className="flex flex-col gap-1.5">
                <h4 className="font-bold text-white uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-crimson"></span> How to use
                </h4>
                <p>
                  To get started, simply register an account. Homeowners select from a categories catalog (AC Repair, Plumbing, Electrical, Upholstery Cleaning) and input details. Technicians toggle their state switch to "Online" on their portal dashboard to receive matches. Once arrived on-site, the technician enters the secure client OTP to begin diagnostics. Upon completion, a dynamic UPI payment receipt is generated.
                </p>
              </div>

              {/* Benefits */}
              <div className="flex flex-col gap-1.5">
                <h4 className="font-bold text-white uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-crimson"></span> Why choose us
                </h4>
                <p>
                  We eliminate scheduling delays, phone number leaks, and billing fraud. Communication is routed securely through masked authority relay channels. Double-verification ensures technicians only receive payments after OTP authentication and proof upload validation, while all operations map directly to your local date/revenue ledger metrics.
                </p>
              </div>

            </div>

            <button 
              onClick={() => setShowBrandingModal(false)}
              className="bg-crimson text-white w-full py-2.5 rounded-xl font-bold text-xs mt-2 hover:bg-red-700 transition"
            >
              Back to Portal
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
