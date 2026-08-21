import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Wrench, User, Mail, Phone, MapPin, Search, Grid, FileText, 
  AlertTriangle, Gift, Settings, Menu, X, ArrowRight, Star, 
  Send, HelpCircle, ShieldAlert, CheckCircle2, Clock, LogOut, MessageSquare, Camera
} from 'lucide-react';

const CustomerDashboard = () => {
  const navigate = useNavigate();

  // 1. Session Authentication Gate
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const userSession = sessionStorage.getItem('current_user');
    if (!userSession) {
      alert("Unauthorized Access: Please sign in first to access the dashboard.");
      navigate('/login');
    } else {
      setCurrentUser(JSON.parse(userSession));
    }
  }, [navigate]);

  // View state: 'home' | 'services' | 'receipts' | 'reports' | 'rewards' | 'settings' | 'history' | 'ailogs' | 'safety' | 'profile'
  const [activeView, setActiveView] = useState('home');

  // Sidebar expanded toggle state
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  // Profile Edit States
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profilePicUrl, setProfilePicUrl] = useState('');

  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.fullName || '');
      setProfilePhone(currentUser.phone || '');
      setProfileAddress(currentUser.homeAddress || '');
      setProfilePicUrl(currentUser.avatarUrl || '');
    }
  }, [currentUser]);

  // Rotating welcome headers (styled like landing page rotating phrases)
  const rotatingHeaders = [
    "What needs fixing today?",
    "What can we help you with?",
    "Need an emergency technician?",
    "Get matched with a local pro instantly."
  ];
  const [headerIndex, setHeaderIndex] = useState(0);
  const [fadeState, setFadeState] = useState('opacity-100');

  useEffect(() => {
    const headerInterval = setInterval(() => {
      setFadeState('opacity-0');
      setTimeout(() => {
        setHeaderIndex((prev) => (prev + 1) % rotatingHeaders.length);
        setFadeState('opacity-100');
      }, 300);
    }, 3800);
    return () => clearInterval(headerInterval);
  }, []);

  // Intersection Observers for Scroll Animations
  const categoriesRef = useRef(null);
  const [categoriesVisible, setCategoriesVisible] = useState(false);

  const techniciansRef = useRef(null);
  const [techniciansVisible, setTechniciansVisible] = useState(false);

  useEffect(() => {
    const observerOptions = {
      root: null,
      threshold: 0.1,
    };

    const categoriesObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setCategoriesVisible(true);
      });
    }, observerOptions);

    const techniciansObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setTechniciansVisible(true);
      });
    }, observerOptions);

    if (categoriesRef.current) categoriesObserver.observe(categoriesRef.current);
    if (techniciansRef.current) techniciansObserver.observe(techniciansRef.current);

    return () => {
      if (categoriesRef.current) categoriesObserver.unobserve(categoriesRef.current);
      if (techniciansRef.current) techniciansObserver.unobserve(techniciansRef.current);
    };
  }, [activeView]);

  // AI Chat states
  const [showAiChat, setShowAiChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { role: 'ai', text: 'Hello! I am your Rapid Repair AI Diagnosis Assistant. Describe your appliance issue or safety concern, and I will diagnose it instantly.' }
  ]);
  const [aiTyping, setAiTyping] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSendChatMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setAiTyping(true);

    try {
      const res = await fetch('http://127.0.0.1:4000/api/ai/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issueDescription: userMsg, category: 'General' })
      });
      const data = await res.json();
      
      setChatMessages(prev => [...prev, { 
        role: 'ai', 
        text: data.diagnose, 
        warning: data.safetyWarning 
      }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { 
        role: 'ai', 
        text: "Offline Fallback Diagnostics: Ensure the main power switch is off. Inspect the fixture for damage. If the problem persists, wait for your matched service technician." 
      }]);
    } finally {
      setAiTyping(false);
    }
  };

  // Mock Bookings & Receipts State
  const [serviceRequests, setServiceRequests] = useState([
    { id: 'req_3928', category: 'Electrical', desc: 'Main fuse box short circuit spark', status: 'Technician En Route', tech: 'Rajesh Kumar', date: 'Today' }
  ]);

  const [receipts, setReceipts] = useState([
    { id: 'rec_8293', category: 'Plumbing', tech: 'Amit Sharma', amount: '₹450.00', date: 'Aug 20, 2026', status: 'Paid via UPI' }
  ]);

  const handleBooking = (categoryName) => {
    const newReq = {
      id: 'req_' + Math.floor(1000 + Math.random() * 9000),
      category: categoryName,
      desc: `Emergency ${categoryName} requested`,
      status: 'Searching Technician...',
      tech: 'Assigning soon',
      date: 'Just Now'
    };
    setServiceRequests([newReq, ...serviceRequests]);
    alert(`Emergency Request for ${categoryName} submitted! We are matching you with local technicians.`);
    setActiveView('services');
  };

  // Profile Upload Handler (Base64 conversion)
  const handleProfilePicChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Save profile changes
  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updatedUser = { 
      ...currentUser, 
      fullName: profileName, 
      phone: profilePhone, 
      homeAddress: profileAddress,
      avatarUrl: profilePicUrl
    };
    setCurrentUser(updatedUser);
    sessionStorage.setItem('current_user', JSON.stringify(updatedUser));

    // Update in rapid_repair_users list in localStorage too
    const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
    const updatedUsers = localUsers.map(u => {
      if (u.email.toLowerCase() === currentUser.email.toLowerCase()) {
        return { ...u, fullName: profileName, phone: profilePhone, homeAddress: profileAddress, avatarUrl: profilePicUrl };
      }
      return u;
    });
    localStorage.setItem('rapid_repair_users', JSON.stringify(updatedUsers));
    
    alert("Success: Profile settings updated successfully.");
    setActiveView('home');
  };

  if (!currentUser) return null;

  const userInitial = currentUser.fullName ? currentUser.fullName.charAt(0).toUpperCase() : 'U';

  return (
    <div className="min-h-screen bg-obsidian text-white flex font-body select-none relative overflow-x-hidden">
      
      {/* ---------------------------------------------------- */}
      {/* LEFT SIDEBAR NAVIGATION (Fixed to screen - never scrolls) */}
      {/* ---------------------------------------------------- */}
      <aside 
        className={`bg-charcoal border-r border-zinc-950 flex flex-col py-6 transition-all duration-300 z-30 fixed left-0 top-0 h-screen shrink-0 ${sidebarExpanded ? 'w-52 px-4' : 'w-16 px-2'}`}
      >
        {/* Toggle Hamburger Header - fixed centered position */}
        <button 
          onClick={() => setSidebarExpanded(!sidebarExpanded)}
          className="w-10 h-10 rounded-xl hover:bg-zinc-800 border border-zinc-900 flex items-center justify-center text-zinc-400 hover:text-white transition duration-205 mb-8 mx-auto"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Sidebar Nav Items (Ordered: Reports, Rewards, AI Chat Logs, Safety Guides, Settings) */}
        <nav className="flex-1 w-full flex flex-col gap-3">
          
          {[
            { id: 'reports', label: 'Reports', icon: <AlertTriangle className="w-5 h-5 text-crimson-light" /> },
            { id: 'rewards', label: 'Rewards', icon: <Gift className="w-5 h-5 text-crimson-light" /> },
            { id: 'ailogs', label: 'AI Chat Logs', icon: <MessageSquare className="w-5 h-5 text-crimson-light" /> },
            { id: 'safety', label: 'Safety Guides', icon: <ShieldAlert className="w-5 h-5 text-crimson-light" /> },
            { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5 text-crimson-light" /> }
          ].map((item) => (
            <div 
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`group flex items-center gap-3 py-3 rounded-xl cursor-pointer transition-all duration-300 relative border ${activeView === item.id ? 'bg-crimson/10 border-crimson/50 text-white shadow-crimson-glow' : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50 hover:border-zinc-800'}`}
            >
              {/* Icon */}
              <div className="w-10 h-5 flex items-center justify-center shrink-0">
                {item.icon}
              </div>

              {/* Expanded Label */}
              {sidebarExpanded && (
                <span className="text-xs font-bold uppercase tracking-wider animate-fade-in">{item.label}</span>
              )}

              {/* Hover Tooltip (Shown ONLY when collapsed) */}
              {!sidebarExpanded && (
                <div className="absolute left-14 opacity-0 -translate-x-3 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 bg-charcoal border border-zinc-850 text-[9px] font-black uppercase tracking-wider py-1.5 px-3 rounded-lg text-white transition-all duration-300 shadow-xl whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </div>
          ))}

        </nav>

        {/* Logout Bottom Button (classic logout door icon with hover label) */}
        <div className="group relative flex items-center justify-center py-2 cursor-pointer w-full">
          <button 
            onClick={() => {
              sessionStorage.removeItem('current_user');
              navigate('/login');
            }}
            className="text-zinc-500 hover:text-crimson hover:scale-110 transition duration-300 flex items-center justify-center"
          >
            <LogOut className="w-5 h-5" />
          </button>
          
          {/* Logout Hover Tooltip */}
          {!sidebarExpanded && (
            <div className="absolute left-14 opacity-0 -translate-x-3 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 bg-charcoal border border-zinc-850 text-[9px] font-black uppercase tracking-wider py-1.5 px-3 rounded-lg text-white transition-all duration-305 shadow-xl whitespace-nowrap z-50">
              Sign Out
            </div>
          )}
        </div>
      </aside>

      {/* ---------------------------------------------------- */}
      {/* MAIN VIEW AREA (Padding shifts with sidebar width) */}
      {/* ---------------------------------------------------- */}
      <main className={`flex-1 flex flex-col min-h-screen relative pb-28 transition-all duration-300 ${sidebarExpanded ? 'pl-52' : 'pl-16'}`}>
        
        {/* Top Header */}
        <header className="border-b border-zinc-950 bg-charcoal/40 backdrop-blur px-8 py-5 flex items-center justify-between sticky top-0 z-20">
          
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer hover:scale-95 transition" onClick={() => setActiveView('home')}>
            <div className="bg-crimson/10 border border-crimson/40 w-7.5 h-7.5 rounded-lg flex items-center justify-center shadow-crimson-glow">
              <Wrench className="w-4 h-4 text-crimson-light" />
            </div>
            <span className="font-header font-black text-sm tracking-widest text-white">RAPID REPAIR</span>
          </div>

          <div className="hidden lg:block"></div>

          {/* Location & Avatar Block */}
          <div className="flex items-center gap-4">
            <div className="bg-black border border-zinc-850 rounded-full px-3.5 py-1.5 flex items-center gap-1.5 text-[10px] text-zinc-400 font-bold hover:border-crimson/40 transition duration-200">
              <MapPin className="w-3.5 h-3.5 text-crimson-light" />
              <span>Current: Ahmedabad, IN</span>
            </div>

            {/* Rounded Avatar Initial (Clickable to open profile settings) */}
            <div 
              onClick={() => setActiveView('profile')}
              className="w-9 h-9 bg-crimson rounded-full flex items-center justify-center font-black text-sm text-white shadow-crimson-glow hover:scale-110 active:scale-95 transition cursor-pointer overflow-hidden border border-crimson/20"
              title="Manage Profile"
            >
              {profilePicUrl ? (
                <img src={profilePicUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                userInitial
              )}
            </div>
          </div>
        </header>

        {/* View Contents Container */}
        <div className="px-8 py-10 max-w-4xl mx-auto w-full flex-1">

          {/* ---------------------------------------------------- */}
          {/* VIEW: HOME PANEL (Includes Large Welcome Hero Section) */}
          {/* ---------------------------------------------------- */}
          {activeView === 'home' && (
            <div className="flex flex-col gap-16">
              
              {/* HERO WELCOME BANNER */}
              <div className="text-center py-10 border-b border-zinc-950 flex flex-col items-center gap-4 animate-slide-up-fade">
                <h1 className="font-header font-black text-4xl md:text-5xl leading-none text-white tracking-tight">
                  Welcome, <span className="text-crimson-light">{currentUser.fullName}</span>!
                </h1>

                {/* Rotating questions line */}
                <div className="h-8 flex items-center justify-center">
                  <p className={`text-sm text-zinc-400 font-medium tracking-wide transition-all duration-300 ${fadeState}`}>
                    {rotatingHeaders[headerIndex]}
                  </p>
                </div>
              </div>

              {/* SERVICE REQUEST CATEGORIES (4 columns horizontally) */}
              <div 
                ref={categoriesRef} 
                className={`flex flex-col gap-5 transition-all duration-1000 transform ${categoriesVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'}`}
              >
                <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-crimson shadow-crimson-glow animate-pulse"></span> Select Service Request Category
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                  {[
                    { name: 'AC Repair', desc: 'Deep Cleaning & Gas Refill', icon: '❄️' },
                    { name: 'Plumbing', desc: 'Pipes, Leakage & Fittings', icon: '💧' },
                    { name: 'Electrical', desc: 'Short Circuits & Wiring', icon: '⚡' },
                    { name: 'Cleaning', desc: 'Full Home Deep Sanitation', icon: '🧹' },
                    { name: 'Gardening', desc: 'Lawn Care & Landscaping', icon: '🌱' },
                    { name: 'Carpentry', desc: 'Furniture Repair & Fittings', icon: '🔨' },
                    { name: 'Appliance', desc: 'Smart Device Diagnostics', icon: '📺' },
                    { name: 'Painting', desc: 'Wall Touches & Wallpapers', icon: '🎨' }
                  ].map((cat, idx) => (
                    <div 
                      key={cat.name}
                      onClick={() => handleBooking(cat.name)}
                      className="bg-charcoal border border-zinc-900 p-5 rounded-2xl flex flex-col items-center justify-center gap-3.5 text-center cursor-pointer transition-all duration-700 hover:-translate-y-1 hover:border-crimson hover:shadow-crimson-glow group"
                      style={{ transitionDelay: categoriesVisible ? `${idx * 100}ms` : '0ms' }}
                    >
                      <div className="w-12 h-12 bg-black/50 rounded-xl flex items-center justify-center text-2xl border border-zinc-800 shadow-inner group-hover:scale-110 transition duration-300">
                        {cat.icon}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white tracking-wide group-hover:text-crimson-light transition">{cat.name}</h4>
                        <p className="text-[8px] text-zinc-550 mt-1 leading-normal">{cat.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* RECOMMENDED TECHNICIANS (Exactly 2 columns horizontally with zoom detail transitions) */}
              <div 
                ref={techniciansRef}
                className={`flex flex-col gap-5 transition-all duration-1000 transform ${techniciansVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'}`}
              >
                <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-crimson shadow-crimson-glow animate-pulse"></span> Top Recommended Technicians
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                  {[
                    { name: 'Rajesh Kumar', specialty: 'Master Electrician', rating: '4.9', reviews: '184', badge: 'Elite • Level 5', dist: '1.2 km away', tasks: 248, xp: '4,850 / 5,000', status: 'Active & Available Now' },
                    { name: 'Vikram Patel', specialty: 'HVAC & AC Master', rating: '4.8', reviews: '120', badge: 'Gold • Level 4', dist: '2.1 km away', tasks: 192, xp: '3,200 / 4,000', status: 'Available - In Transit' },
                    { name: 'Amit Sharma', specialty: 'Expert Plumber', rating: '4.7', reviews: '96', badge: 'Gold • Level 4', dist: '3.0 km away', tasks: 135, xp: '3,800 / 4,000', status: 'Active & Available Now' },
                    { name: 'Suresh Mehta', specialty: 'Garden Specialist', rating: '5.0', reviews: '210', badge: 'Platinum • Level 5', dist: '1.8 km away', tasks: 312, xp: '4,980 / 5,000', status: 'Active & Available Now' }
                  ].map((tech, idx) => (
                    <div 
                      key={tech.name}
                      onClick={() => handleBooking(tech.specialty.split(' ')[1] || 'Service')}
                      className="bg-charcoal border border-zinc-900 p-5 rounded-2xl flex flex-col gap-4 hover:scale-[1.03] hover:shadow-[0_0_30px_rgba(213,0,0,0.25)] hover:border-crimson transition-all duration-500 ease-out cursor-pointer relative group overflow-hidden"
                      style={{ transitionDelay: techniciansVisible ? `${idx * 150}ms` : '0ms' }}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-full bg-crimson-dark/20 border border-crimson/30 flex items-center justify-center font-bold text-crimson-light text-sm shadow-inner group-hover:scale-105 transition">
                          {tech.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white group-hover:text-crimson-light transition">{tech.name}</h4>
                          <p className="text-[9px] text-zinc-550">{tech.specialty}</p>
                        </div>
                        <span className="ml-auto bg-crimson/10 border border-crimson/25 px-2.5 py-0.5 rounded text-[8px] font-bold text-crimson-light uppercase tracking-wider">
                          {tech.badge}
                        </span>
                      </div>

                      {/* Default Basic Stats */}
                      <div className="flex items-center justify-between text-[10px] border-t border-zinc-900/60 pt-3 group-hover:border-zinc-800 transition duration-300">
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                          <span className="font-bold text-white">{tech.rating}</span>
                          <span className="text-zinc-650">({tech.reviews} reviews)</span>
                        </div>
                        <div className="flex items-center gap-1 text-[9px] text-green-500 font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping"></span>
                          <span>{tech.dist}</span>
                        </div>
                      </div>

                      {/* HOVER REVEAL DETAILS (reveals detailed stats on hover) */}
                      <div className="max-h-0 opacity-0 group-hover:max-h-48 group-hover:opacity-100 overflow-hidden transition-all duration-550 ease-out flex flex-col gap-2 border-t border-zinc-850 pt-3 text-[9px] text-zinc-400 text-left">
                        <div className="flex justify-between items-center">
                          <span className="text-zinc-550">💼 Job Role:</span>
                          <span className="text-white font-bold">{tech.specialty}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-zinc-550">🏆 Experience & Level:</span>
                          <span className="text-crimson-light font-bold">{tech.badge}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-zinc-550">📈 XP Progress:</span>
                          <span className="text-white font-bold">{tech.xp} XP</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-zinc-550">✅ Completed Tasks:</span>
                          <span className="text-white font-bold">{tech.tasks} Successful Repairs</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-zinc-900/65 pt-2">
                          <span className="text-zinc-550">🟢 Live Availability:</span>
                          <span className="text-green-500 font-bold uppercase tracking-wider">{tech.status}</span>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: PROFILE MANAGEMENT PANEL (NEW) */}
          {/* ---------------------------------------------------- */}
          {activeView === 'profile' && (
            <div className="flex flex-col gap-8 animate-slide-up-fade text-left">
              <div className="border-b border-zinc-950 pb-4 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
                    <User className="w-5 h-5 text-crimson-light" /> Edit Profile Details
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1">Manage your account information and avatar</p>
                </div>
                <button 
                  onClick={() => setActiveView('home')} 
                  className="bg-zinc-900 border border-zinc-800 text-xs px-3.5 py-1.5 rounded-xl hover:text-white hover:border-zinc-700 transition"
                >
                  Back to Home
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="bg-charcoal border border-zinc-900 p-6 rounded-3xl flex flex-col gap-6">
                {/* Profile Photo Selector */}
                <div className="flex flex-col sm:flex-row items-center gap-5 border-b border-zinc-950 pb-6">
                  <div className="relative group">
                    <div className="w-20 h-20 bg-crimson rounded-full flex items-center justify-center font-black text-3xl text-white shadow-crimson-glow border border-crimson/30 overflow-hidden">
                      {profilePicUrl ? (
                        <img src={profilePicUrl} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        userInitial
                      )}
                    </div>
                    <label className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-200 cursor-pointer text-white text-[9px] font-bold uppercase tracking-wider">
                      Change
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleProfilePicChange}
                        className="hidden" 
                      />
                    </label>
                  </div>
                  <div className="text-center sm:text-left">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Avatar Settings</h4>
                    <p className="text-[10px] text-zinc-500 mt-1">Upload a custom image or let it fallback to your name initial.</p>
                  </div>
                </div>

                {/* Information inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-bold text-zinc-550">Full Name</label>
                    <input 
                      type="text" 
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      required
                      className="bg-black/40 border border-zinc-850 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-bold text-zinc-550">Phone Number</label>
                    <input 
                      type="tel" 
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      required
                      className="bg-black/40 border border-zinc-850 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-550">Home Address</label>
                    <input 
                      type="text" 
                      value={profileAddress}
                      onChange={(e) => setProfileAddress(e.target.value)}
                      required
                      className="bg-black/40 border border-zinc-850 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-white"
                    />
                  </div>
                </div>

                {/* Save button */}
                <button 
                  type="submit" 
                  className="bg-crimson text-white py-3 rounded-xl font-bold hover:scale-[1.01] transition shadow-crimson-glow text-xs uppercase tracking-wider mt-2 flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> Save Changes
                </button>
              </form>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: SAFETY GUIDELINES */}
          {/* ---------------------------------------------------- */}
          {activeView === 'safety' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade text-left">
              <div className="border-b border-zinc-950 pb-4">
                <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-crimson-light" /> Emergency Safety Guidelines
                </h2>
                <p className="text-xs text-zinc-500 mt-1">Pre-arrival security checklists for home hazards</p>
              </div>

              <div className="flex flex-col gap-4 text-xs leading-relaxed text-zinc-400">
                <div className="bg-charcoal border border-zinc-900 p-5 rounded-2xl">
                  <h4 className="font-bold text-white uppercase text-[10px] tracking-wider mb-2 text-red-500">⚡ Electrical Sparking Checklist</h4>
                  <p>1. Immediately head to the primary switch main board and cut all main power.</p>
                  <p>2. Do not use water on electrical fires under any circumstances. Keep dry extinguishers nearby.</p>
                  <p>3. Evacuate wet floor areas immediately to avoid contact conduction spikes.</p>
                </div>
                
                <div className="bg-charcoal border border-zinc-900 p-5 rounded-2xl">
                  <h4 className="font-bold text-white uppercase text-[10px] tracking-wider mb-2 text-blue-500">💧 Water Pipe Burst Checklist</h4>
                  <p>1. Locate the master valve entry link (normally near the ground boundary outside) and twist it clockwise.</p>
                  <p>2. Keep electronic appliances elevated above floor level to prevent grounding shocks.</p>
                  <p>3. Take quick photos of water boundaries for insurance documentation claims.</p>
                </div>

                <div className="bg-charcoal border border-zinc-900 p-5 rounded-2xl">
                  <h4 className="font-bold text-white uppercase text-[10px] tracking-wider mb-2 text-orange-500">🔥 Gas Leakage Checklist</h4>
                  <p>1. Immediately open all window frames to ventilate the building. Do not switch any lights or buttons on or off.</p>
                  <p>2. Turn off the regulator valve on the LPG cylinder directly.</p>
                  <p>3. Do not spark matches or fire starters. Exit the premises immediately.</p>
                </div>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: AI DIAGNOSTICS CHAT LOGS */}
          {/* ---------------------------------------------------- */}
          {activeView === 'ailogs' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              <div className="border-b border-zinc-950 pb-4">
                <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-crimson-light" /> AI Diagnostics History
                </h2>
                <p className="text-xs text-zinc-500 mt-1">Review past troubleshooting chat logs</p>
              </div>

              <div className="bg-charcoal border border-zinc-900 p-6 rounded-2xl flex flex-col gap-4 text-xs text-zinc-400 text-left">
                <div className="border-b border-zinc-950 pb-3">
                  <div className="flex justify-between items-center text-[10px] text-zinc-500 mb-1">
                    <span>Aug 21, 2026 • 2:15 PM</span>
                    <span className="text-crimson font-bold uppercase">AC Sparking Query</span>
                  </div>
                  <p className="font-bold text-white">Q: "My split AC indoor unit is shooting small sparks when switched on."</p>
                  <p className="text-zinc-550 mt-1">AI Diagnose: High circuit overloading. Main capacitor needs immediate replacement. Disconnect power lines immediately.</p>
                </div>

                <div className="pt-1">
                  <div className="flex justify-between items-center text-[10px] text-zinc-550 mb-1">
                    <span>Aug 20, 2026 • 11:30 AM</span>
                    <span className="text-crimson font-bold uppercase font-mono">Kitchen Leak Query</span>
                  </div>
                  <p className="font-bold text-white">Q: "Kitchen drain pipe has multiple pinhole cracks dripping water."</p>
                  <p className="text-zinc-550 mt-1">AI Diagnose: PVC weld wrap sealant recommended as temporary fix until matched plumber arrives on-site.</p>
                </div>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: ACTIVE SERVICES */}
          {/* ---------------------------------------------------- */}
          {activeView === 'services' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              <div className="border-b border-zinc-950 pb-4">
                <h2 className="text-lg font-black tracking-tight">Active Dispatches</h2>
                <p className="text-xs text-zinc-550 mt-1">Real-time status of your emergency dispatches</p>
              </div>

              {serviceRequests.length === 0 ? (
                <div className="bg-charcoal border border-zinc-900 p-8 rounded-2xl text-center text-xs text-zinc-500">
                  No active dispatches. Select a category on the Home page to request a technician.
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {serviceRequests.map((req) => (
                    <div key={req.id} className="bg-charcoal border border-zinc-900 p-5 rounded-2xl flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-zinc-550 font-mono font-bold">{req.id}</span>
                        <span className="bg-crimson/10 border border-crimson/25 px-3 py-1 rounded-full text-[9px] font-bold text-crimson-light uppercase tracking-wider animate-pulse">
                          {req.status}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider">{req.category} Specialist Requested</h3>
                        <p className="text-[10px] text-zinc-400 mt-1">{req.desc}</p>
                      </div>
                      <div className="flex items-center gap-3.5 border-t border-zinc-900 pt-3 text-[10px] text-zinc-550">
                        <div className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          <span>Technician: <strong className="text-white font-bold">{req.tech}</strong></span>
                        </div>
                        <div className="flex items-center gap-1 ml-auto">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{req.date}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: RECEIPTS */}
          {/* ---------------------------------------------------- */}
          {activeView === 'receipts' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              <div className="border-b border-zinc-950 pb-4">
                <h2 className="text-lg font-black tracking-tight">Receipts Ledger</h2>
                <p className="text-xs text-zinc-550 mt-1">Proof of payment and breakdown ledger receipts</p>
              </div>

              <div className="flex flex-col gap-4">
                {receipts.map((rec) => (
                  <div key={rec.id} className="bg-charcoal border border-zinc-900 p-5 rounded-2xl flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-550 font-mono font-bold">{rec.id}</span>
                        <span className="text-[8px] uppercase font-bold text-green-500 border border-green-500/20 px-1.5 py-0.5 rounded">
                          {rec.status}
                        </span>
                      </div>
                      <h3 className="text-xs font-bold text-white mt-1.5">{rec.category} Maintenance</h3>
                      <p className="text-[10px] text-zinc-550 mt-0.5">Technician: {rec.tech} • Completed on {rec.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-black text-white">{rec.amount}</p>
                      <button className="text-[9px] text-crimson hover:underline font-bold mt-1 uppercase tracking-wider">
                        Download PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: HISTORY */}
          {/* ---------------------------------------------------- */}
          {activeView === 'history' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              <div className="border-b border-zinc-950 pb-4">
                <h2 className="text-lg font-black tracking-tight">Service History</h2>
                <p className="text-xs text-zinc-550 mt-1">Past completed query orders log</p>
              </div>

              <div className="bg-charcoal border border-zinc-900 p-6 rounded-2xl flex flex-col gap-4 text-xs text-zinc-400">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                  <div>
                    <h4 className="font-bold text-white">AC Condenser Cleaning</h4>
                    <p className="text-[10px] text-zinc-550 mt-0.5">Technician: Vikram Patel</p>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-550 font-medium">Aug 18, 2026</span>
                    <p className="text-green-500 font-bold text-[10px] mt-0.5 uppercase">✓ Verified Completed</p>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-white">Kitchen Drain Unblocking</h4>
                    <p className="text-[10px] text-zinc-550 mt-0.5">Technician: Amit Sharma</p>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-550 font-medium">Aug 12, 2026</span>
                    <p className="text-green-500 font-bold text-[10px] mt-0.5 uppercase">✓ Verified Completed</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: REPORTS, REWARDS, SETTINGS */}
          {/* ---------------------------------------------------- */}
          {['reports', 'rewards', 'settings'].includes(activeView) && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              <div className="border-b border-zinc-950 pb-4">
                <h2 className="text-lg font-black tracking-tight capitalize">{activeView} Panel</h2>
                <p className="text-xs text-zinc-500 mt-1">Configure preference limits and query details</p>
              </div>

              <div className="bg-charcoal border border-zinc-900 p-8 rounded-3xl text-center text-xs text-zinc-400">
                <p className="font-bold mb-2">Configure {activeView} panel options:</p>
                <p className="text-zinc-550 leading-relaxed max-w-sm mx-auto">
                  Use the left sidebar or the bottom floating action toolbar to toggle directories. Settings updates save directly to local profiles.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* ---------------------------------------------------- */}
        {/* BOTTOM-CENTER FLOATING ACTION BAR (FAB) */}
        {/* ---------------------------------------------------- */}
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-charcoal/90 backdrop-blur border border-zinc-850 px-6 py-2.5 rounded-full flex gap-5 items-center shadow-2xl z-40 shadow-crimson-glow/35">
          {[
            { id: 'home', label: 'Home', icon: <Grid className="w-4 h-4" /> },
            { id: 'services', label: 'Services', icon: <Wrench className="w-4 h-4" /> },
            { id: 'receipts', label: 'Receipts', icon: <FileText className="w-4 h-4" /> },
            { id: 'history', label: 'History', icon: <Clock className="w-4 h-4" /> }
          ].map((fab) => (
            <button
              key={fab.id}
              onClick={() => setActiveView(fab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all duration-305 ${activeView === fab.id ? 'bg-crimson text-white shadow-crimson-glow scale-105' : 'text-zinc-550 hover:text-zinc-300'}`}
            >
              {fab.icon}
              <span>{fab.label}</span>
            </button>
          ))}
        </div>

        {/* ---------------------------------------------------- */}
        {/* AI FLOATING ACTION BOT (CUTE ROBOT SVG) */}
        {/* ---------------------------------------------------- */}
        <div 
          onClick={() => setShowAiChat(!showAiChat)}
          className="fixed bottom-6 right-6 z-40 bg-charcoal border border-zinc-800 w-14 h-14 rounded-full flex items-center justify-center cursor-pointer shadow-2xl hover:border-crimson hover:shadow-crimson-glow transition duration-300 group"
          title="AI Diagnostics Assistant"
        >
          {/* Custom Robot holding wrench SVG */}
          <svg className="w-9 h-9 transition group-hover:scale-110" viewBox="0 0 100 100" fill="none">
            {/* Robot Head */}
            <rect x="25" y="25" width="40" height="30" rx="12" fill="#fff" />
            {/* Glowing Face Shield */}
            <rect x="30" y="30" width="30" height="20" rx="6" fill="#1e1b4b" />
            {/* Glowing Blue Eyes */}
            <circle cx="38" cy="40" r="3" fill="#38bdf8" />
            <circle cx="52" cy="40" r="3" fill="#38bdf8" />
            {/* Smile */}
            <path d="M42 46 Q45 49 48 46" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
            {/* Robot Antenna */}
            <line x1="45" y1="25" x2="45" y2="18" stroke="#fff" strokeWidth="3" />
            <circle cx="45" cy="16" r="3" fill="#ef4444" />
            {/* Robot Body */}
            <rect x="33" y="58" width="24" height="24" rx="6" fill="#ffffff" />
            {/* Wrench in hand */}
            <g transform="translate(56, 45) scale(0.24)">
              <path d="M40 0 C30 0 22 8 22 18 C22 23 24 28 28 31 L20 70 L30 70 L38 38 C42 38 45 37 48 35 L70 70 L80 70 L58 31 C62 28 64 23 64 18 C64 8 56 0 46 0 Z" fill="#b91c1c" />
              <path d="M40 8 C35 8 30 12 30 18 C30 20 31 22 32 24 L24 24 L24 12 L16 12 L16 28 L32 28 C35 30 40 30 43 28 L51 28 L51 12 L43 12 L43 24 C45 22 46 20 46 18 C46 12 41 8 40 8 Z" fill="#9ca3af" />
            </g>
          </svg>
        </div>

        {/* ---------------------------------------------------- */}
        {/* AI DIAGNOSTICS CHAT DRAWER PANEL */}
        {/* ---------------------------------------------------- */}
        {showAiChat && (
          <div className="fixed bottom-24 right-6 w-80 h-96 bg-charcoal/95 backdrop-blur border border-zinc-900 rounded-3xl shadow-crimson-glow flex flex-col z-50 overflow-hidden animate-fade-in">
            
            {/* Chat Header */}
            <div className="bg-black/60 border-b border-zinc-950 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-[10px] font-black uppercase tracking-wider text-white">AI Emergency Assistant</span>
              </div>
              <button onClick={() => setShowAiChat(false)} className="text-zinc-550 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 text-[10px] leading-relaxed">
              {chatMessages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`flex flex-col gap-1 max-w-[85%] ${msg.role === 'user' ? 'bg-crimson text-white rounded-2xl rounded-tr-none p-3 ml-auto shadow-crimson-glow/10' : 'bg-black/40 border border-zinc-900 rounded-2xl rounded-tl-none p-3 mr-auto'}`}
                >
                  <p>{msg.text}</p>
                  {msg.warning && (
                    <div className="bg-red-950/20 border border-red-500/20 p-2 rounded-lg mt-1 flex items-start gap-1 text-[8px] text-red-400 font-bold uppercase">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                      <span>{msg.warning}</span>
                    </div>
                  )}
                </div>
              ))}
              {aiTyping && (
                <div className="bg-black/40 border border-zinc-900 rounded-2xl rounded-tl-none p-3 mr-auto text-zinc-550 animate-pulse max-w-[80%]">
                  AI is analyzing diagnostics...
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendChatMessage} className="bg-black/60 border-t border-zinc-950 p-2.5 flex gap-2">
              <input 
                type="text" 
                placeholder="Describe your query..." 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="bg-black/40 border border-zinc-800 rounded-xl px-3 py-2 text-xs flex-1 focus:outline-none focus:border-crimson text-white"
              />
              <button 
                type="submit" 
                className="bg-crimson text-white w-9 h-9 rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-crimson-glow shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

          </div>
        )}

      </main>
    </div>
  );
};

export default CustomerDashboard;
