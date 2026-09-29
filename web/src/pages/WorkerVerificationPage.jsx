import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Wrench, Shield, Clock, CheckCircle2, AlertTriangle, ArrowRight, 
  ArrowLeft, Sparkles, Award, RefreshCw, Zap, ExternalLink, 
  Check, HelpCircle, FileText, Smartphone, HeartHandshake, Play, Star, ChevronRight
} from 'lucide-react';

const WorkerVerificationPage = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [isApproved, setIsApproved] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Documents received. Background clearance verification in progress.');

  // Active interactive activity tab: 'trivia' | 'checklist' | 'tips' | 'timeline'
  const [activeActivityTab, setActiveActivityTab] = useState('trivia');

  // Mini-Game Trivia State
  const triviaQuestions = [
    {
      id: 1,
      q: "When arriving on-site for an electrical or plumbing emergency, what is the FIRST thing you must do before starting work?",
      options: [
        "Request payment upfront in cash",
        "Verify the customer's 4-digit OTP code in your app",
        "Disassemble all switches immediately",
        "Call customer support for permission"
      ],
      correct: 1,
      explanation: "Security OTP verification is mandatory on-site to validate dispatch matching and activate insurance coverage."
    },
    {
      id: 2,
      q: "What should you do before inspecting a high-voltage distribution box showing scorch marks?",
      options: [
        "Touch wires with bare hands to check warmth",
        "Pour water to cool down the box",
        "Turn off the main upstream breaker switch and wear insulated gloves",
        "Ignore the smell and turn all breakers on"
      ],
      correct: 2,
      explanation: "Always isolate mains power and use insulated tools rated for at least 1000V to avoid electrocution."
    },
    {
      id: 3,
      q: "If additional spare parts (e.g. copper pipe, capacitor) are required during a repair, how should billing be handled?",
      options: [
        "Charge whatever you want without telling the customer",
        "Add the parts into the Rapid Repair in-app bill calculator with clear pricing before finalizing",
        "Ask the customer to pay you privately outside the platform",
        "Leave the repair unfinished"
      ],
      correct: 1,
      explanation: "All material costs must be transparently entered into the in-app bill generator to generate an official digital invoice."
    },
    {
      id: 4,
      q: "If a worker encounters an unsafe physical environment or aggressive dispute, what in-app feature should be triggered?",
      options: [
        "Cancel the app account",
        "Argue with the customer",
        "Press the 1-Tap Emergency SOS Panic Button",
        "Wait outside in the dark"
      ],
      correct: 2,
      explanation: "The Emergency SOS button instantly broadcasts GPS coordinates to the Rapid Repair Safety Command Center and local authorities."
    },
    {
      id: 5,
      q: "What is the best way to earn 5-star customer ratings and higher tips on Rapid Repair?",
      options: [
        "Arrive on time, wear your badge, maintain cleanliness, and explain the fix politely",
        "Rush through the job without testing",
        "Demand a 5-star rating aggressively before leaving",
        "Refuse to answer customer questions"
      ],
      correct: 0,
      explanation: "Punctuality, neatness, and clear communication consistently yield 5-star ratings and unlock Platinum tier bonuses."
    }
  ];

  const [currentTriviaIdx, setCurrentTriviaIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [triviaScore, setTriviaScore] = useState(0);
  const [triviaFinished, setTriviaFinished] = useState(false);
  const [hasAnswered, setHasAnswered] = useState(false);

  // Toolkit Checklist state
  const [gearChecklist, setGearChecklist] = useState([
    { id: 'multimeter', name: 'Digital Multimeter / Voltage Tester (CAT III/IV)', checked: true },
    { id: 'gloves', name: '1000V Insulated Safety Gloves & Rubber Shoes', checked: true },
    { id: 'wrenches', name: 'Standard & Adjustable Pipe Wrench Set', checked: true },
    { id: 'flashlight', name: 'Rechargeable Work Headlamp / High-Lumen Torch', checked: false },
    { id: 'tape', name: 'Self-Fusing Silicone & Heavy Duty Teflon Tape', checked: false },
    { id: 'firstaid', name: 'Rapid Response Compact First-Aid & Burn Gel Pack', checked: false },
  ]);

  const toggleGearCheck = (id) => {
    setGearChecklist(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  // Check auth & status
  useEffect(() => {
    const checkUser = () => {
      const userSession = sessionStorage.getItem('current_user');
      if (!userSession) {
        navigate('/login');
        return;
      }
      const user = JSON.parse(userSession);
      if (user.role !== 'WORKER') {
        navigate('/dashboard');
        return;
      }
      setCurrentUser(user);

      // Check worker status in localStorage
      const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
      const matched = localUsers.find(u => u.email?.toLowerCase() === user.email?.toLowerCase());

      // If documents were not submitted, navigate to /worker-documents
      if (!matched?.workerStatus || matched?.workerStatus === 'DOCUMENTS_PENDING') {
        navigate('/worker-documents');
        return;
      }

      // If approved by admin
      if (matched?.workerStatus === 'APPROVED' || user.workerStatus === 'APPROVED' || matched?.isVerified) {
        setIsApproved(true);
      }
    };

    checkUser();

    // Listen for storage events (e.g. admin approved in another tab)
    const handleStorageChange = (e) => {
      if (e.key === 'rapid_repair_users' || e.key === 'current_user') {
        checkUser();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Periodic live check every 3 seconds
    const interval = setInterval(checkUser, 3000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [navigate]);

  // Handle manual status check click
  const handleCheckStatusNow = () => {
    setIsCheckingStatus(true);
    setTimeout(() => {
      const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
      const matched = localUsers.find(u => u.email?.toLowerCase() === currentUser?.email?.toLowerCase());
      
      if (matched?.workerStatus === 'APPROVED' || matched?.isVerified) {
        setIsApproved(true);
        setShowCelebration(true);
        setStatusMessage('Verification Approved! You are authorized to accept emergency jobs.');
      } else {
        setIsCheckingStatus(false);
        setStatusMessage('Credentials under review. Background check active. Typical approval time: 5 - 15 minutes.');
      }
    }, 800);
  };

  // Fast-track demo approval trigger
  const handleFastTrackApproval = () => {
    const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
    const userIndex = localUsers.findIndex(u => u.email?.toLowerCase() === currentUser?.email?.toLowerCase());

    if (userIndex >= 0) {
      localUsers[userIndex] = {
        ...localUsers[userIndex],
        workerStatus: 'APPROVED',
        isVerified: true,
        tier: 'ELITE',
        rating: 5.0
      };
      localStorage.setItem('rapid_repair_users', JSON.stringify(localUsers));
    }

    const updatedUser = {
      ...currentUser,
      workerStatus: 'APPROVED',
      isVerified: true,
      tier: 'ELITE'
    };
    sessionStorage.setItem('current_user', JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);

    setIsApproved(true);
    setShowCelebration(true);
  };

  const handleTriviaAnswer = (index) => {
    if (hasAnswered) return;
    setSelectedOption(index);
    setHasAnswered(true);

    if (index === triviaQuestions[currentTriviaIdx].correct) {
      setTriviaScore(prev => prev + 1);
    }
  };

  const handleNextTrivia = () => {
    if (currentTriviaIdx + 1 < triviaQuestions.length) {
      setCurrentTriviaIdx(prev => prev + 1);
      setSelectedOption(null);
      setHasAnswered(false);
    } else {
      setTriviaFinished(true);
    }
  };

  const handleResetTrivia = () => {
    setCurrentTriviaIdx(0);
    setSelectedOption(null);
    setHasAnswered(false);
    setTriviaScore(0);
    setTriviaFinished(false);
  };

  return (
    <div className="min-h-screen bg-obsidian text-white flex flex-col font-body select-none">
      
      {/* ---------------------------------------------------- */}
      {/* TOP HEADER WITH TWO-WAY LANDING NAVIGATION */}
      {/* ---------------------------------------------------- */}
      <header className="border-b border-zinc-900 bg-charcoal/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 group cursor-pointer">
            <div className="bg-crimson/10 border border-crimson/30 w-8 h-8 rounded-lg flex items-center justify-center shadow-crimson-glow group-hover:scale-105 transition">
              <Wrench className="w-4 h-4 text-crimson-light animate-pulse" />
            </div>
            <span className="font-header font-extrabold text-sm tracking-wider text-white">RAPID REPAIR</span>
          </Link>
          <span className="text-[10px] bg-orange-950/40 border border-orange-500/40 px-2 py-0.5 rounded text-orange-400 font-bold flex items-center gap-1 animate-pulse">
            <Clock className="w-3 h-3" /> VERIFICATION STAGE
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick Return to Landing Page Button */}
          <button 
            onClick={() => navigate('/')} 
            className="border border-zinc-800 bg-black/40 text-zinc-400 hover:text-white hover:border-zinc-700 text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Landing Page
          </button>

          <button 
            onClick={() => {
              sessionStorage.removeItem('current_user');
              navigate('/login');
            }}
            className="text-xs text-zinc-500 hover:text-white px-2.5 py-2 transition"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* ---------------------------------------------------- */}
      {/* MAIN VIEWPORT */}
      {/* ---------------------------------------------------- */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-6 md:p-8 flex flex-col gap-6">
        
        {/* TOP STATUS HERO CARD */}
        <div className="crimson-glass-card rounded-3xl p-6 md:p-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Glowing Background Sphere */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-crimson-dark/15 rounded-full blur-[90px] -z-10 pointer-events-none"></div>

          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-orange-950/30 border border-orange-500/40 flex items-center justify-center text-3xl shadow-lg relative">
                {isApproved ? '🎉' : '⏳'}
                <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-charcoal flex items-center justify-center ${isApproved ? 'bg-emerald-500' : 'bg-orange-500 animate-ping'}`}></div>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-400">Welcome, {currentUser?.fullName || 'Technician'}</span>
                <span className="text-[9px] bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded font-mono">
                  {currentUser?.email}
                </span>
              </div>
              <h1 className="font-header font-black text-xl md:text-2xl text-white">
                {isApproved ? 'Identity & Credentials Verified!' : 'Worker Application Under Review'}
              </h1>
              <p className="text-xs text-zinc-400 max-w-xl leading-relaxed">
                {isApproved 
                  ? 'Your profile and trade licenses have been approved by the Rapid Repair Compliance team. You are now authorized to accept live emergency job requests!'
                  : statusMessage}
              </p>
            </div>
          </div>

          {/* ACTIONS ON TOP CARD */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0 w-full md:w-auto">
            {isApproved ? (
              <button 
                onClick={() => navigate('/worker-dashboard')}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-6 py-3.5 rounded-xl shadow-lg hover:scale-105 active:scale-95 transition flex items-center justify-center gap-2"
              >
                <Wrench className="w-4 h-4" /> Open Worker Dashboard <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button 
                  onClick={handleCheckStatusNow}
                  disabled={isCheckingStatus}
                  className="bg-crimson text-white font-bold text-xs px-5 py-3 rounded-xl shadow-crimson-glow hover:scale-105 active:scale-95 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isCheckingStatus ? 'animate-spin' : ''}`} />
                  {isCheckingStatus ? 'Pinging Telemetry...' : 'Check Approval Status'}
                </button>

                {/* FAST TRACK DEMO APPROVAL BUTTON */}
                <button 
                  onClick={handleFastTrackApproval}
                  className="border border-emerald-500/50 bg-emerald-950/30 text-emerald-400 hover:bg-emerald-900/40 text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5"
                  title="Click to instantly simulate admin approval without switching pages"
                >
                  <Zap className="w-3.5 h-3.5 text-emerald-400" /> Fast-Track Demo Approval
                </button>
              </>
            )}
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 4-STAGE VERIFICATION PIPELINE */}
        {/* ---------------------------------------------------- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { 
              step: '01', 
              title: 'Documents Submitted', 
              desc: 'Government ID & Trade Certificate received', 
              status: 'COMPLETED',
              icon: FileText
            },
            { 
              step: '02', 
              title: 'Automated AI Scan', 
              desc: 'License validity and OCR verified', 
              status: 'COMPLETED',
              icon: Sparkles
            },
            { 
              step: '03', 
              title: 'Police & KYC Check', 
              desc: 'Jurisdictional records clearance in queue', 
              status: isApproved ? 'COMPLETED' : 'IN_PROGRESS',
              icon: Shield
            },
            { 
              step: '04', 
              title: 'Admin Authorization', 
              desc: 'Official digital badge & dispatch activation', 
              status: isApproved ? 'COMPLETED' : 'PENDING',
              icon: Award
            },
          ].map((pipeline, i) => {
            const Icon = pipeline.icon;
            const isDone = pipeline.status === 'COMPLETED';
            const isInProgress = pipeline.status === 'IN_PROGRESS';

            return (
              <div 
                key={pipeline.step}
                className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all duration-300 ${
                  isDone 
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400' 
                    : isInProgress 
                    ? 'bg-orange-950/20 border-orange-500/40 text-orange-400 shadow-[0_0_15px_rgba(255,100,0,0.15)]' 
                    : 'bg-charcoal/50 border-zinc-900 text-zinc-550'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold opacity-60">STEP {pipeline.step}</span>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                    isDone ? 'bg-emerald-500 text-black' : isInProgress ? 'bg-orange-500 text-black animate-pulse' : 'bg-zinc-850 text-zinc-600'
                  }`}>
                    {isDone ? '✓' : isInProgress ? '⏳' : '•'}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 font-bold text-xs text-white mb-1">
                    <Icon className="w-3.5 h-3.5" />
                    <span>{pipeline.title}</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 leading-relaxed">{pipeline.desc}</p>
                </div>

                <div className="pt-2 border-t border-zinc-900/60 flex items-center justify-between text-[9px] font-bold uppercase tracking-wider">
                  <span className={isDone ? 'text-emerald-400' : isInProgress ? 'text-orange-400 font-black animate-pulse' : 'text-zinc-600'}>
                    {pipeline.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* ---------------------------------------------------- */}
        {/* INTERACTIVE WAITING & ENGAGEMENT HUB */}
        {/* ---------------------------------------------------- */}
        <div className="crimson-glass-card rounded-3xl p-6 md:p-8 flex flex-col gap-6">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-900 pb-4">
            <div>
              <div className="flex items-center gap-2 text-crimson-light text-xs font-bold uppercase tracking-wider mb-1">
                <Sparkles className="w-4 h-4" /> Interactive Worker Onboarding Lounge
              </div>
              <h2 className="font-header font-black text-lg text-white">
                Spend Time & Prepare While You Wait
              </h2>
            </div>

            {/* TAB SELECTORS */}
            <div className="flex bg-black/60 p-1 rounded-xl border border-zinc-850 gap-1 text-xs">
              <button
                onClick={() => setActiveActivityTab('trivia')}
                className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                  activeActivityTab === 'trivia' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" /> Skill Trivia Quiz
              </button>
              <button
                onClick={() => setActiveActivityTab('checklist')}
                className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                  activeActivityTab === 'checklist' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" /> Gear Checklist
              </button>
              <button
                onClick={() => setActiveActivityTab('tips')}
                className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                  activeActivityTab === 'tips' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Star className="w-3.5 h-3.5" /> 5-Star Pro Guide
              </button>
            </div>
          </div>

          {/* TAB 1: SKILL TRIVIA MINI GAME */}
          {activeActivityTab === 'trivia' && (
            <div className="flex flex-col gap-5 animate-slide-up-fade">
              {!triviaFinished ? (
                <div className="flex flex-col gap-5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400 font-bold">
                      Question {currentTriviaIdx + 1} of {triviaQuestions.length}
                    </span>
                    <span className="bg-crimson-dark/30 border border-crimson/30 text-crimson-light px-3 py-1 rounded-full font-bold text-[11px]">
                      Score: {triviaScore} / {triviaQuestions.length}
                    </span>
                  </div>

                  <div className="bg-black/50 border border-zinc-850 p-5 rounded-2xl">
                    <h3 className="font-header font-bold text-sm text-white leading-relaxed">
                      {triviaQuestions[currentTriviaIdx].q}
                    </h3>
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {triviaQuestions[currentTriviaIdx].options.map((opt, optIdx) => {
                      const isSelected = selectedOption === optIdx;
                      const isCorrect = optIdx === triviaQuestions[currentTriviaIdx].correct;

                      let btnStyle = 'border-zinc-800 bg-black/30 hover:border-zinc-700 text-zinc-300';
                      if (hasAnswered) {
                        if (isCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-950/40 text-emerald-300 font-bold shadow-[0_0_10px_rgba(16,185,129,0.3)]';
                        } else if (isSelected) {
                          btnStyle = 'border-red-500 bg-red-950/40 text-red-300 font-bold';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          disabled={hasAnswered}
                          onClick={() => handleTriviaAnswer(optIdx)}
                          className={`p-4 rounded-xl border text-left text-xs transition duration-200 flex items-start gap-3 ${btnStyle}`}
                        >
                          <span className="w-5 h-5 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="leading-relaxed">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation feedback */}
                  {hasAnswered && (
                    <div className="bg-charcoal border border-zinc-800 p-4 rounded-xl flex flex-col gap-2 animate-fade-in text-xs">
                      <div className="flex items-center gap-2 font-bold text-white">
                        {selectedOption === triviaQuestions[currentTriviaIdx].correct ? (
                          <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Correct Answer!</span>
                        ) : (
                          <span className="text-red-400 flex items-center gap-1"><AlertTriangle className="w-4 h-4" /> Incorrect</span>
                        )}
                      </div>
                      <p className="text-zinc-400 leading-relaxed text-[11px]">
                        {triviaQuestions[currentTriviaIdx].explanation}
                      </p>
                      <div className="flex justify-end mt-2">
                        <button
                          onClick={handleNextTrivia}
                          className="bg-crimson text-white px-5 py-2 rounded-xl text-xs font-bold hover:scale-105 transition shadow-crimson-glow"
                        >
                          {currentTriviaIdx + 1 === triviaQuestions.length ? 'View Final Results' : 'Next Question →'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Trivia completion screen */
                <div className="bg-black/50 border border-zinc-850 p-8 rounded-2xl flex flex-col items-center text-center gap-4 animate-fade-in">
                  <div className="w-16 h-16 rounded-2xl bg-amber-950/40 border border-amber-500/40 flex items-center justify-center text-3xl shadow-lg">
                    🏆
                  </div>
                  <div>
                    <h3 className="font-header font-black text-lg text-white">Trivia Challenge Completed!</h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      You scored <span className="text-crimson-light font-bold text-sm">{triviaScore} out of {triviaQuestions.length}</span>!
                    </p>
                  </div>
                  {triviaScore >= 3 && (
                    <div className="bg-emerald-950/30 border border-emerald-500/30 p-3 rounded-xl flex items-center gap-2 text-emerald-400 text-xs font-bold">
                      <Award className="w-4 h-4" /> Certified Knowledge Badge Unlocked (+50 Starter Reputation Points)
                    </div>
                  )}
                  <button
                    onClick={handleResetTrivia}
                    className="border border-zinc-800 hover:border-zinc-600 text-zinc-300 text-xs font-bold px-5 py-2.5 rounded-xl transition"
                  >
                    Play Trivia Again
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: GEAR & TOOLKIT CHECKLIST */}
          {activeActivityTab === 'checklist' && (
            <div className="flex flex-col gap-4 animate-slide-up-fade">
              <p className="text-xs text-zinc-400 leading-relaxed">
                Ensure you have all standard professional tools ready before accepting your first dispatch assignment:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {gearChecklist.map((gear) => (
                  <div 
                    key={gear.id}
                    onClick={() => toggleGearCheck(gear.id)}
                    className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                      gear.checked ? 'border-emerald-500/40 bg-emerald-950/20 text-white' : 'border-zinc-850 bg-black/40 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <span className="text-xs font-medium leading-relaxed pr-2">{gear.name}</span>
                    <div className={`w-5 h-5 rounded-lg flex items-center justify-center text-xs shrink-0 ${
                      gear.checked ? 'bg-emerald-500 text-black font-bold' : 'border border-zinc-700 bg-zinc-900'
                    }`}>
                      {gear.checked && '✓'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: 5-STAR PRO BEST PRACTICES */}
          {activeActivityTab === 'tips' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-slide-up-fade">
              <div className="bg-black/40 border border-zinc-850 p-5 rounded-2xl flex flex-col gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-crimson/10 border border-crimson/30 flex items-center justify-center text-crimson-light font-bold text-sm">
                  1
                </div>
                <h4 className="font-bold text-xs text-white">Instant OTP Handshake</h4>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Always verify the customer's 4-digit code in-app before opening fixtures. This protects both parties under platform insurance.
                </p>
              </div>

              <div className="bg-black/40 border border-zinc-850 p-5 rounded-2xl flex flex-col gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-crimson/10 border border-crimson/30 flex items-center justify-center text-crimson-light font-bold text-sm">
                  2
                </div>
                <h4 className="font-bold text-xs text-white">Clear In-App Invoicing</h4>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Enter any spare parts purchased directly into the app bill calculator. Present the dynamic UPI QR code on your phone screen.
                </p>
              </div>

              <div className="bg-black/40 border border-zinc-850 p-5 rounded-2xl flex flex-col gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-crimson/10 border border-crimson/30 flex items-center justify-center text-crimson-light font-bold text-sm">
                  3
                </div>
                <h4 className="font-bold text-xs text-white">Clean & Tidy Worksite</h4>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Always clean up wire clippings, pipe shavings, and debris before marking the repair complete. It directly drives 5-star reviews!
                </p>
              </div>
            </div>
          )}

        </div>

        {/* ---------------------------------------------------- */}
        {/* TWO-WAY NAVIGATION FOOTER BANNER */}
        {/* ---------------------------------------------------- */}
        <div className="bg-charcoal/80 border border-zinc-900 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-crimson/10 border border-crimson/30 flex items-center justify-center text-crimson-light shrink-0">
              <ExternalLink className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Want to explore service offerings or customer features?</h4>
              <p className="text-[11px] text-zinc-500">You can return to the landing page anytime. Your verification state will remain active in the top navigation.</p>
            </div>
          </div>

          <button 
            onClick={() => navigate('/')} 
            className="bg-crimson text-white px-5 py-2.5 rounded-xl font-bold text-xs hover:scale-105 active:scale-95 transition shadow-crimson-glow shrink-0 flex items-center gap-2"
          >
            Explore Landing Page <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </main>

      {/* ---------------------------------------------------- */}
      {/* CELEBRATION MODAL OVERLAY ON APPROVAL */}
      {/* ---------------------------------------------------- */}
      {showCelebration && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-charcoal border border-crimson-light/50 w-full max-w-md rounded-3xl p-8 flex flex-col items-center text-center gap-5 shadow-[0_0_50px_rgba(213,0,0,0.4)] relative">
            
            <div className="w-20 h-20 rounded-full bg-emerald-950/60 border-2 border-emerald-500 flex items-center justify-center text-4xl animate-bounce shadow-lg">
              ✨
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[10px] bg-emerald-950 text-emerald-400 font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Official Verification Granted
              </span>
              <h3 className="font-header font-black text-2xl text-white">
                Congratulations, {currentUser?.fullName || 'Technician'}!
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Your Rapid Repair technician profile is verified and active. You are now equipped with real-time geospatial dispatch matching.
              </p>
            </div>

            <div className="w-full bg-black/50 border border-zinc-850 p-4 rounded-2xl flex justify-around text-center text-xs">
              <div>
                <p className="text-[10px] text-zinc-500 uppercase font-bold">Tier Level</p>
                <p className="font-black text-emerald-400 mt-0.5">ELITE PRO</p>
              </div>
              <div className="w-px bg-zinc-850"></div>
              <div>
                <p className="text-[10px] text-zinc-500 uppercase font-bold">Initial Rating</p>
                <p className="font-black text-white mt-0.5">★ 5.0 (Verified)</p>
              </div>
              <div className="w-px bg-zinc-850"></div>
              <div>
                <p className="text-[10px] text-zinc-500 uppercase font-bold">Instant Payout</p>
                <p className="font-black text-emerald-400 mt-0.5">ACTIVE</p>
              </div>
            </div>

            <button
              onClick={() => navigate('/worker-dashboard')}
              className="w-full bg-crimson text-white py-3.5 rounded-xl font-bold text-xs hover:scale-105 active:scale-95 transition shadow-crimson-glow flex items-center justify-center gap-2"
            >
              Enter Worker Dashboard Now <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default WorkerVerificationPage;
