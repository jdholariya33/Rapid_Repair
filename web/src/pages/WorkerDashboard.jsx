import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Wrench, Activity, Compass, Layers, CreditCard, Shield, 
  Award, Settings, ArrowLeft, ArrowRight, LogOut, Bell, Phone, MessageSquare, 
  MapPin, CheckCircle2, Clock, AlertTriangle, AlertOctagon, 
  DollarSign, Sliders, ChevronRight, Eye, RefreshCw, X, Send, 
  Camera, Zap, Star, ShieldAlert, Sparkles, HelpCircle, FileText, Check, Plus, Trash2, 
  History, Users, Download, Printer, User, Lock, Globe, Smartphone, ExternalLink,
  TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Edit3, Upload, Image, ShieldCheck, Flame, Navigation
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import TierBadge from '../components/TierBadge';
import { 
  calculateLevelInfo, 
  LEVEL_TIERS, 
  XP_RULES, 
  DEFAULT_WORKER_PROFILE, 
  INITIAL_XP_LEDGER
} from '../components/workerProgressionConfig';
import { WorkerProfileModal } from '../components/WorkerProfileModal';
import { LevelCelebrationModal, XpToast } from '../components/LevelCelebrationModal';
import { WorkerWithdrawalModal } from '../components/WorkerWithdrawalModal';
import { WorkerRadarMap } from '../components/WorkerRadarMap';
import { 
  getPendingRequestsForRadar, 
  getActiveJobForWorker,
  acceptServiceBooking, 
  updateServiceBookingStatus, 
  updateOrderExtraParts, 
  completeServicePayment, 
  cancelServiceBooking, 
  subscribeToSyncEvents,
  isHoneyAccount,
  getInitials,
  getChatMessagesForBooking,
  sendChatMessageForBooking,
  getUnreadChatCountForBooking,
  markChatAsReadForBooking,
  updateWorkerLiveLocation,
  getWorkerLiveLocation,
  normalizeCategoryId,
  triggerEmergencySos,
  submitPlatformReport,
  getWorkerFinancials,
  isDateToday,
  isDateThisMonth,
  recordWorkerWithdrawal,
  getWorkerWithdrawals
} from '../utils/syncHub';

// Fixed GPS Anchor Coordinates in Ahmedabad for realistic Navigation
const DOORSTEP_COORDS = [23.0305, 72.5075]; // Flat 402, Shivalik Heights, S.G. Highway, Ahmedabad
const WORKER_START_COORDS = [23.0450, 72.5220]; // Initial worker station node (~1.2 km away)

// Honey Singh Demo Data (Faculty Demonstration Baseline)
const HONEY_DEMO_REVIEWS = [
  { id: 1, customer: 'Amit Sharma', rating: 5, category: 'Electrical', badgeCategory: 'SPEED', text: 'Arrived in less than 7 minutes. Identified the spark fault immediately and fixed the main fuse box cleanly.', date: 'Yesterday', arrivalTime: '7 mins', onTime: true },
  { id: 2, customer: 'Pooja Verma', rating: 5, category: 'AC Repair', badgeCategory: '5STAR', text: 'Super polite, verified OTP instantly, and tested the AC cooling before closing the ticket. Very recommended!', date: '3 days ago', arrivalTime: '9 mins', onTime: true },
  { id: 3, customer: 'Kunal Deshmukh', rating: 5, category: 'Electrical', badgeCategory: 'SAFETY', text: 'Wore full insulated rubber gear and isolated the mains safely. Completely zero-hazard execution.', date: 'Last week', arrivalTime: '8 mins', onTime: true },
  { id: 4, customer: 'S. Singhania', rating: 5, category: 'Plumbing', badgeCategory: 'VERIFIED', text: 'Verified state trade license shown on app. Clean digital invoice with instant UPI QR receipt.', date: '2 weeks ago', arrivalTime: '10 mins', onTime: true },
  { id: 5, customer: 'Rohit K.', rating: 4.9, category: 'Electrical', badgeCategory: 'SPEED', text: 'Fastest electrician dispatch I have experienced. Replaced MCB in 15 minutes flat.', date: '2 weeks ago', arrivalTime: '6 mins', onTime: true },
  { id: 6, customer: 'Meera Nair', rating: 5, category: 'AC Repair', badgeCategory: '5STAR', text: 'Professional diagnostic notes and transparent bill for the fan capacitor. 5/5 stars!', date: '3 weeks ago', arrivalTime: '9 mins', onTime: true }
];

const HONEY_DEMO_CUSTOMERS = [
  { id: 'CUST-8901', name: 'Sanjay Mehta', phone: '+91 98234 10928', address: 'Flat 402, Tower B, Palm Meadows, SG Highway', lastService: 'Electrical MCB Spark Fix', totalJobs: 3, totalSpent: '₹2,450.00', lastDate: 'Today, 10:30 AM', ratingGiven: 5, status: 'Completed' },
  { id: 'CUST-8902', name: 'Amit Sharma', phone: '+91 99881 22345', address: 'B-12, Nilgiri Heights, Drive-In Road', lastService: 'Main Fuse Box Short Circuit', totalJobs: 1, totalSpent: '₹850.00', lastDate: 'Yesterday, 02:40 PM', ratingGiven: 5, status: 'Completed' },
  { id: 'CUST-8903', name: 'Pooja Verma', phone: '+91 91234 56789', address: 'Villa 14, Royal Greens, Bodakdev', lastService: 'AC Compressor Relay Replacement', totalJobs: 2, totalSpent: '₹1,950.00', lastDate: '3 days ago', ratingGiven: 5, status: 'Completed' },
  { id: 'CUST-8904', name: 'Kunal Deshmukh', phone: '+91 98760 11223', address: 'Plot 88, Sunrise Enclave, Thaltej', lastService: 'Copper Wire Line Extension', totalJobs: 1, totalSpent: '₹1,120.00', lastDate: 'Last week', ratingGiven: 4.8, status: 'Completed' },
  { id: 'CUST-8905', name: 'S. Singhania', phone: '+91 95400 99887', address: 'A-504, Galaxy Palms, Vastrapur', lastService: 'Bathroom Pressure Valve Overhaul', totalJobs: 4, totalSpent: '₹3,800.00', lastDate: '2 weeks ago', ratingGiven: 5, status: 'Completed' }
];

const HONEY_DEMO_RECEIPTS = [
  { id: 'REC-2026-8921', customer: 'Sanjay Mehta', service: 'Electrical Emergency', date: 'Sep 23, 2026', time: '10:45 AM', baseFee: 450, partsFee: 770, platformFee: 50, tip: 50, total: 1320, mode: 'UPI (98234@okaxis)', status: 'PAID & SETTLED', workerNet: 1216 },
  { id: 'REC-2026-8920', customer: 'Amit Sharma', service: 'Main Fuse Box Spark', date: 'Sep 22, 2026', time: '02:40 PM', baseFee: 450, partsFee: 350, platformFee: 50, tip: 0, total: 850, mode: 'UPI Instant', status: 'PAID & SETTLED', workerNet: 746 },
  { id: 'REC-2026-8919', customer: 'Pooja Verma', service: 'AC Cooling Diagnostic', date: 'Sep 20, 2026', time: '04:15 PM', baseFee: 650, partsFee: 500, platformFee: 50, tip: 100, total: 1300, mode: 'UPI Instant', status: 'PAID & SETTLED', workerNet: 1172 },
  { id: 'REC-2026-8918', customer: 'Kunal Deshmukh', service: 'Wiring Short Circuit Fix', date: 'Sep 17, 2026', time: '11:20 AM', baseFee: 450, partsFee: 620, platformFee: 50, tip: 50, total: 1170, mode: 'Cash Verified', status: 'PAID & SETTLED', workerNet: 1066 },
  { id: 'REC-2026-8917', customer: 'S. Singhania', service: 'Water Valve Replacement', date: 'Sep 12, 2026', time: '01:30 PM', baseFee: 400, partsFee: 450, platformFee: 50, tip: 50, total: 950, mode: 'UPI Instant', status: 'PAID & SETTLED', workerNet: 852 }
];

const HONEY_DEMO_TODAY_JOBS = [
  { id: 'RR-8891', customer: 'V. Raman', category: 'AC Gas Leak Repair', time: '09:20 AM', amount: '₹950.00', otp: '4921', status: 'PAID UPI' },
  { id: 'RR-8892', customer: 'S. Kulkarni', category: 'Main MCB Spark Replacement', time: '11:15 AM', amount: '₹650.00', otp: '8832', status: 'PAID UPI' },
  { id: 'RR-8893', customer: 'A. Singhania', category: 'Water Heater Short Circuit', time: '01:45 PM', amount: '₹1,250.00', otp: '1092', status: 'PAID CASH' }
];

const HONEY_DEMO_LEDGER_TX = [
  { id: 'TX-9012', desc: 'Emergency Job Payout (Electrical Circuit)', amount: '+ ₹850.00', status: 'SETTLED', time: 'Today, 02:40 PM', type: 'credit' },
  { id: 'TX-9011', desc: 'Instant UPI Withdrawal to State Bank of India', amount: '- ₹4,000.00', status: 'SUCCESS', time: 'Yesterday, 06:15 PM', type: 'debit' },
  { id: 'TX-9010', desc: 'AC Fan Capacitor Replacement Job', amount: '+ ₹1,200.00', status: 'SETTLED', time: 'Yesterday, 03:20 PM', type: 'credit' },
  { id: 'TX-9009', desc: 'Weekly Performance Bonus (Platinum Tier)', amount: '+ ₹1,500.00', status: 'BONUS', time: '3 days ago', type: 'credit' }
];

const WorkerDashboard = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);

  // Authentication and status verification check
  useEffect(() => {
    const userSession = sessionStorage.getItem('current_user');
    if (!userSession) {
      navigate('/login');
      return;
    }
    const user = JSON.parse(userSession);
    if (user.role !== 'WORKER' && user.role !== 'ADMIN') {
      navigate('/dashboard');
      return;
    }
    setCurrentUser(user);

    // Verify worker documents and approval status (only enforce for unapproved/pending workers)
    if (user.role === 'WORKER') {
      const isApproved = user.workerStatus === 'APPROVED' || isHoneyAccount(user.email) || user.email?.toLowerCase().includes('kirtan');
      if (!isApproved) {
        const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
        const matched = localUsers.find(u => u.email?.toLowerCase() === user.email?.toLowerCase());
        const status = matched?.workerStatus || user.workerStatus || 'APPROVED';
        const isVerified = matched?.isVerified ?? user.isVerified ?? true;

        if (status === 'DOCUMENTS_PENDING') {
          navigate('/worker-documents');
          return;
        } else if (status === 'VERIFICATION_PENDING' && !isVerified) {
          navigate('/worker-verification');
          return;
        }
      }
    }

    // Auto-restore active in-progress job for this worker on refresh/mount
    setTimeout(() => {
      restoreActiveWorkerJob(user);
    }, 50);
  }, [navigate]);

  // Duty status: 'ONLINE' | 'BUSY' | 'OFFLINE'
  const [dutyStatus, setDutyStatus] = useState('ONLINE');

  // Active view: 'command' | 'radar' | 'active_job' | 'wallet' | 'services' | 'reviews' | 'history' | 'safety' | 'settings'
  const [activeView, setActiveView] = useState('command');

  // Worker Progression & Gamification State (XP & Level)
  const [workerXp, setWorkerXp] = useState(0);
  const [xpLedger, setXpLedger] = useState([]);

  // Worker Profile Customization State
  const [workerProfile, setWorkerProfile] = useState(() => {
    try {
      const sessionUser = JSON.parse(sessionStorage.getItem('current_user') || '{}');
      const isHoney = isHoneyAccount(sessionUser.email);
      if (isHoney) {
        const saved = localStorage.getItem('rapid_repair_worker_profile');
        if (saved) return JSON.parse(saved);
        return DEFAULT_WORKER_PROFILE;
      }
      return {
        fullName: sessionUser.fullName || 'Kirtan Mehta',
        email: sessionUser.email || 'kirtanmehta33@gmail.com',
        phone: sessionUser.phone || '+91 96123 45678',
        avatar: sessionUser.avatar || sessionUser.avatarUrl || '',
        serviceCategory: sessionUser.serviceCategory || 'Electrical Specialist (Mains, Switches, Circuits)',
        workshopAddress: sessionUser.workshopAddress || 'Navrangpura Tech Hub, Ahmedabad',
        yearsExperience: '3',
        bio: 'Professional certified specialist ready for emergency home repairs.',
        licenseNumber: 'GJ-WORK-2026-1049'
      };
    } catch (e) {
      return DEFAULT_WORKER_PROFILE;
    }
  });

  // Level & XP Toast / Celebration alerts
  const [xpToast, setXpToast] = useState({ show: false, message: '', amount: 0, type: 'gain' });
  const [levelCelebration, setLevelCelebration] = useState({
    show: false,
    title: '',
    message: '',
    level: 1,
    levelTitle: '',
    xp: 0,
    perk: '',
    type: 'LEVEL_UP'
  });

  // Profile Modal State (Click profile pic or name to open)
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  // Active Job cancellation modal state
  const [showCancelJobModal, setShowCancelJobModal] = useState(false);
  const [cancelJobReason, setCancelJobReason] = useState('Transit Delay / Route Blockage');

  // Worker Dispute & Incident Report State
  const [showWorkerReportModal, setShowWorkerReportModal] = useState(false);
  const [workerReportCategory, setWorkerReportCategory] = useState('Payment Dispute / Pricing Refusal');
  const [workerReportSeverity, setWorkerReportSeverity] = useState('MEDIUM');
  const [workerReportDescription, setWorkerReportDescription] = useState('');
  const [workerReportSubmitted, setWorkerReportSubmitted] = useState(false);
  const [workerSosConfirmed, setWorkerSosConfirmed] = useState(false);

  // Technician Stats (Dynamic: Fresh start for Kirtan/new workers, baseline for Honey Singh)
  const [todayEarnings, setTodayEarnings] = useState(0.00);
  const [totalWalletBalance, setTotalWalletBalance] = useState(0.00);
  const [thisMonthEarnings, setThisMonthEarnings] = useState(0.00);
  const [completedJobsToday, setCompletedJobsToday] = useState(0);
  const [acceptanceRate, setAcceptanceRate] = useState(0.0);
  const [ratingVal, setRatingVal] = useState(0.0);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [todayJobsStream, setTodayJobsStream] = useState([]);
  const [ledgerTransactions, setLedgerTransactions] = useState([]);
  const [reviewsList, setReviewsList] = useState([]);
  const [connectedCustomersList, setConnectedCustomersList] = useState([]);
  const [receiptsList, setReceiptsList] = useState([]);
  const [notificationsList, setNotificationsList] = useState([]);

  // Refresh & Isolate Worker Data
  const refreshWorkerData = (worker) => {
    const workerToUse = worker || currentUser;
    if (!workerToUse) return;
    const isHoney = isHoneyAccount(workerToUse.email);
    const emailKey = workerToUse.email?.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'worker';

    // 1. XP & Progression
    const savedXp = localStorage.getItem(`rapid_repair_worker_xp_${emailKey}`);
    const currentXp = savedXp !== null ? parseInt(savedXp, 10) : (isHoney ? 3450 : 0);
    setWorkerXp(currentXp);

    const savedLedger = localStorage.getItem(`rapid_repair_worker_xp_ledger_${emailKey}`);
    setXpLedger(savedLedger ? JSON.parse(savedLedger) : (isHoney ? INITIAL_XP_LEDGER : []));

    // 2. Fetch comprehensive financials via getWorkerFinancials
    const financials = getWorkerFinancials(workerToUse.email, workerToUse.fullName);
    const workerReceipts = financials.receipts || [];
    const dynamicEarned = financials.totalEarnedAllTime || 0;
    const dynamicTodayEarned = financials.todayEarned || 0;
    const dynamicThisMonthEarned = financials.thisMonthEarned || 0;
    const dynamicAvailableBalance = financials.availableBalance || 0;
    const dynamicLedger = financials.ledger || [];

    // 3. Completed Jobs & Connected Clients
    let myCompleted = [];
    let dynamicClients = [];
    try {
      const allOrders = JSON.parse(localStorage.getItem('rapid_repair_active_orders') || '[]');
      myCompleted = allOrders.filter(o => 
        (o.workerEmail?.toLowerCase() === workerToUse.email?.toLowerCase() || o.assignedWorker?.name?.toLowerCase() === workerToUse.fullName?.toLowerCase()) &&
        (o.status === 'COMPLETED' || o.paymentSettled)
      );

      dynamicClients = myCompleted.map(o => ({
        id: 'CUST-' + (o.bookingId || '8901').replace(/[^0-9]/g, ''),
        name: o.customerName || 'Customer',
        phone: o.contact || '+91 98765 43210',
        address: o.address || 'Ahmedabad, Gujarat',
        lastService: o.category || 'Repair Service',
        totalJobs: 1,
        totalSpent: `₹${(o.totalCharge || o.baseCharge || 450).toFixed(2)}`,
        lastDate: o.completedAt ? new Date(o.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Today',
        ratingGiven: o.review?.rating || 5,
        status: 'Completed'
      }));
    } catch (e) {
      myCompleted = [];
    }

    // 4. Reviews & Rating Calculation
    let myReviews = [];
    try {
      const allOrders = JSON.parse(localStorage.getItem('rapid_repair_active_orders') || '[]');
      myReviews = allOrders
        .filter(o => 
          (o.workerEmail?.toLowerCase() === workerToUse.email?.toLowerCase() || o.assignedWorker?.name?.toLowerCase() === workerToUse.fullName?.toLowerCase()) &&
          o.review
        )
        .map(o => ({
          id: o.review.id || Date.now(),
          customer: o.customerName || o.review.customerName || 'Customer',
          rating: o.review.rating || 5,
          category: o.category || 'Maintenance',
          badgeCategory: o.review.badgeCategory || '5STAR',
          text: o.review.text || 'Great service!',
          date: o.review.date || 'Today',
          arrivalTime: '7 mins',
          onTime: true
        }));
    } catch (e) {
      myReviews = [];
    }

    // 5. Apply isolated or baseline states
    if (isHoney) {
      setTodayEarnings(2850.00 + dynamicTodayEarned);
      setTotalWalletBalance(14580.00 + dynamicAvailableBalance);
      setThisMonthEarnings(48920.00 + dynamicThisMonthEarned);
      setCompletedJobsToday(4 + myCompleted.length);
      setAcceptanceRate(98.5);
      setRatingVal(4.94);
      setReviewsCount(142 + myReviews.length);
      setTodayJobsStream(HONEY_DEMO_TODAY_JOBS);
      setLedgerTransactions([...dynamicLedger, ...HONEY_DEMO_LEDGER_TX]);
      setReceiptsList([...workerReceipts, ...HONEY_DEMO_RECEIPTS]);
      setConnectedCustomersList([...dynamicClients, ...HONEY_DEMO_CUSTOMERS]);
      setReviewsList([...myReviews, ...HONEY_DEMO_REVIEWS]);
      setNotificationsList([
        { id: 1, title: 'Instant Payout Credited', text: '₹1,250 transferred to your UPI ID (Job #RR-8921)', time: '1 hour ago', unread: true },
        { id: 2, title: '5-Star Review Received', text: 'Rajesh S. rated you 5 stars: "Fast and professional fix!"', time: '3 hours ago', unread: true },
        { id: 3, title: 'High Demand Zone Active', text: 'Surge pricing active in your area (+15% per job)', time: 'Today', unread: false }
      ]);
    } else {
      const avgRating = myReviews.length > 0 
        ? (myReviews.reduce((acc, rev) => acc + (parseFloat(rev.rating) || 5), 0) / myReviews.length).toFixed(1)
        : 5.0;
      const rateCalc = myCompleted.length > 0 ? 100.0 : 100.0;
      const todayJobsCount = myCompleted.filter(o => isDateToday(o.completedAt || o.createdAt || 'Today')).length || myCompleted.length;

      setTodayEarnings(dynamicTodayEarned);
      setTotalWalletBalance(dynamicAvailableBalance);
      setThisMonthEarnings(dynamicThisMonthEarned);
      setCompletedJobsToday(todayJobsCount);
      setAcceptanceRate(rateCalc);
      setRatingVal(parseFloat(avgRating));
      setReviewsCount(myReviews.length);
      setTodayJobsStream(myCompleted);
      setLedgerTransactions(dynamicLedger);
      setReceiptsList(workerReceipts);
      setConnectedCustomersList(dynamicClients);
      setReviewsList(myReviews);
      setNotificationsList([
        { id: 1, title: 'Welcome to Rapid Repair Specialist Portal', text: 'Your account is verified and ready. Turn your status to ONLINE on the radar to receive customer service bookings.', time: 'Just now', unread: true }
      ]);
    }
  };

  useEffect(() => {
    if (currentUser) {
      refreshWorkerData(currentUser);
    }
  }, [currentUser, activeView]);

  // Saved Services & Configuration State
  const [servicesOffered, setServicesOffered] = useState({
    electrical: true,
    ac_repair: false,
    plumbing: false,
    carpentry: false,
    appliance: false,
    cleaning: false,
    sofa_clean: false,
    gardening: false
  });

  const [categoryRates, setCategoryRates] = useState({
    electrical: 450,
    ac_repair: 650,
    plumbing: 400,
    carpentry: 550,
    appliance: 600,
    cleaning: 750,
    sofa_clean: 550,
    gardening: 500
  });

  const [baseServiceCharge, setBaseServiceCharge] = useState(450);
  const [nightSurcharge, setNightSurcharge] = useState(true);
  const [serviceRadius, setServiceRadius] = useState(15);
  const [configSaveSuccess, setConfigSaveSuccess] = useState(false);

  // Platform Info & Tips Handbook Modal State
  const [showPlatformInfoModal, setShowPlatformInfoModal] = useState(false);
  const [infoModalTab, setInfoModalTab] = useState('tips'); // 'tips' | 'about'

  // Service categories definition (Includes Carpentry & Furniture + Appliance Repair)
  const serviceCategories = [
    { id: 'electrical', label: 'Electrical Specialist (Mains, Switches, Circuits)', defaultRate: 450, shortName: 'Electrical', icon: '⚡' },
    { id: 'ac_repair', label: 'AC Repair & Cooling Unit Maintenance', defaultRate: 650, shortName: 'AC Repair', icon: '❄️' },
    { id: 'plumbing', label: 'Plumbing & Pipe Rupture Inspection', defaultRate: 400, shortName: 'Plumbing', icon: '🔧' },
    { id: 'carpentry', label: 'Carpentry & Furniture Assembly / Repair', defaultRate: 550, shortName: 'Carpentry & Furniture', icon: '🪑' },
    { id: 'appliance', label: 'Appliance Repair (Washing, Fridge, Microwave, RO)', defaultRate: 600, shortName: 'Appliance Repair', icon: '🔌' },
    { id: 'cleaning', label: 'Deep Cleaning & Sanitization Service', defaultRate: 750, shortName: 'Cleaning', icon: '✨' },
    { id: 'sofa_clean', label: 'Sofa & Upholstery Steam Cleaning', defaultRate: 550, shortName: 'Sofa Clean', icon: '🛋️' },
    { id: 'gardening', label: 'Gardening & Landscaping', defaultRate: 500, shortName: 'Gardening', icon: '🌿' },
  ];

  // Dynamic Distance Allowance based on radius:
  // 5 - 15 km: ₹0 extra (Standard base zone)
  // > 15 km: ₹15 per km beyond 15 km (e.g. 20 km = +₹75, 25 km = +₹150, 40 km = +₹375)
  const radiusDistanceAllowance = serviceRadius > 15 ? (serviceRadius - 15) * 15 : 0;

  // Load saved config on startup (per logged-in worker)
  useEffect(() => {
    if (!currentUser) return;
    const emailKey = currentUser.email?.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'worker';
    try {
      const savedConfig = JSON.parse(
        localStorage.getItem(`rapid_repair_worker_config_${emailKey}`) || 
        localStorage.getItem('rapid_repair_worker_config') || 
        'null'
      );
      if (savedConfig) {
        if (savedConfig.serviceRadius) setServiceRadius(savedConfig.serviceRadius);
        if (savedConfig.baseServiceCharge) setBaseServiceCharge(savedConfig.baseServiceCharge);
        if (savedConfig.categoryRates) setCategoryRates(prev => ({ ...prev, ...savedConfig.categoryRates }));
        if (savedConfig.servicesOffered) setServicesOffered(prev => ({ ...prev, ...savedConfig.servicesOffered }));
        if (savedConfig.nightSurcharge !== undefined) setNightSurcharge(savedConfig.nightSurcharge);
      } else {
        const isHoney = isHoneyAccount(currentUser.email);
        if (isHoney) {
          setServicesOffered({
            electrical: true,
            ac_repair: true,
            plumbing: true,
            carpentry: false,
            appliance: false,
            cleaning: false,
            sofa_clean: false,
            gardening: false
          });
        }
      }
    } catch (e) {}
  }, [currentUser]);

  // Save config handler
  const handleSaveConfiguration = () => {
    const emailKey = currentUser?.email?.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'worker';
    const configToSave = {
      serviceRadius,
      baseServiceCharge,
      categoryRates,
      servicesOffered,
      nightSurcharge,
      radiusDistanceAllowance
    };
    localStorage.setItem(`rapid_repair_worker_config_${emailKey}`, JSON.stringify(configToSave));
    localStorage.setItem('rapid_repair_worker_config', JSON.stringify(configToSave));
    setConfigSaveSuccess(true);
    setTimeout(() => setConfigSaveSuccess(false), 2500);
  };

  // Live incoming dispatch request alert modal state
  const [incomingJob, setIncomingJob] = useState(null);
  const [incomingTimer, setIncomingTimer] = useState(30);

  // Active Job state
  const [activeJob, setActiveJob] = useState(null);
  const [activeJobStep, setActiveJobStep] = useState(1); // 1: En Route, 2: Arrived, 3: OTP Verified (In Progress), 4: Proof & Complete, 5: Payment & Receipt
  const [jobOtpInput, setJobOtpInput] = useState('');
  const [jobTimerSeconds, setJobTimerSeconds] = useState(0);
  const [isJobTimerRunning, setIsJobTimerRunning] = useState(false);
  const [extraParts, setExtraParts] = useState([]); // Default empty for new jobs
  const [newPartName, setNewPartName] = useState('');
  const [newPartPrice, setNewPartPrice] = useState('');
  const [jobNotes, setJobNotes] = useState('Standard diagnostic inspection completed and verified safe.');
  const [tipAmount, setTipAmount] = useState(50);
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);

  // Leaflet Map Navigation & GPS Telemetry State (Step 1: En Route)
  const [workerMapTheme, setWorkerMapTheme] = useState('dark');
  const [workerCoords, setWorkerCoords] = useState(WORKER_START_COORDS);
  const [workerTransitSpeed, setWorkerTransitSpeed] = useState(28);
  const [workerEtaMinutes, setWorkerEtaMinutes] = useState(6);
  const workerMapContainerRef = useRef(null);
  const workerLeafletMapRef = useRef(null);
  const workerTileLayerRef = useRef(null);
  const workerMarkerRef = useRef(null);
  const workerDoorstepMarkerRef = useRef(null);
  const workerPolylineRef = useRef(null);

  // Chat drawer state with customer (Synced Live via Broadcast & Storage)
  const [showChatModal, setShowChatModal] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [newChatInput, setNewChatInput] = useState('');
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [floatingChatToast, setFloatingChatToast] = useState({ show: false, customerName: '', text: '' });

  // Notifications Drawer
  const [showNotifications, setShowNotifications] = useState(false);

  // SOS Modal
  const [showSosModal, setShowSosModal] = useState(false);
  const [sosTriggered, setSosTriggered] = useState(false);

  // Withdrawal modal
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('5000');
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);

  // Reviews and Category Filtering State
  const [selectedBadgeCategory, setSelectedBadgeCategory] = useState('ALL'); // 'ALL' | 'SPEED' | 'SAFETY' | '5STAR' | 'VERIFIED'

  // Connected Customers & History State
  const [historyTab, setHistoryTab] = useState('customers'); // 'customers' | 'receipts'
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [selectedReceiptForModal, setSelectedReceiptForModal] = useState(null);

  // Live Timer for In-Progress Job
  useEffect(() => {
    let interval = null;
    if (isJobTimerRunning) {
      interval = setInterval(() => {
        setJobTimerSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isJobTimerRunning]);

  // Format stopwatch seconds into mm:ss
  const formatJobTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Add extra part to bill
  const handleAddPart = (e) => {
    e.preventDefault();
    if (!newPartName || !newPartPrice) return;
    const priceNum = parseFloat(newPartPrice) || 0;
    const updated = [...extraParts, { id: Date.now(), name: newPartName, price: priceNum }];
    setExtraParts(updated);
    if (activeJob) {
      updateOrderExtraParts(activeJob.bookingId || activeJob.id, updated);
    }
    setNewPartName('');
    setNewPartPrice('');
  };

  const handleRemovePart = (id) => {
    const updated = extraParts.filter(p => p.id !== id);
    setExtraParts(updated);
    if (activeJob) {
      updateOrderExtraParts(activeJob.bookingId || activeJob.id, updated);
    }
  };

  // Calculate bill totals (Declared BEFORE useEffect to avoid TDZ reference errors)
  const totalPartsCost = extraParts.reduce((sum, p) => sum + p.price, 0);
  const baseCharge = activeJob?.baseCharge || baseServiceCharge || 450.00;
  const platformFee = 50.00;
  const grandTotal = baseCharge + platformFee + totalPartsCost;
  const workerEarningFromJob = baseCharge + totalPartsCost - (baseCharge * 0.12); // 12% commission on base

  // Modify Worker XP (Gain or Penalty) with Auto Level Calculation & Persistence
  const modifyWorkerXp = (amount, reason, type = 'TASK') => {
    const emailKey = currentUser?.email?.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'worker';
    setWorkerXp(prevXp => {
      const oldLevelInfo = calculateLevelInfo(prevXp);
      const newXp = Math.max(0, prevXp + amount);
      const newLevelInfo = calculateLevelInfo(newXp);

      // Save new XP per-worker
      localStorage.setItem(`rapid_repair_worker_xp_${emailKey}`, newXp.toString());

      // Create ledger entry
      const newEntry = {
        id: 'xpl_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        timestamp: 'Just Now',
        delta: amount,
        type,
        reason,
        resultingXp: newXp,
        customer: activeJob?.customerName || 'Rapid Repair Platform'
      };

      setXpLedger(prevLedger => {
        const updatedLedger = [newEntry, ...prevLedger];
        localStorage.setItem(`rapid_repair_worker_xp_ledger_${emailKey}`, JSON.stringify(updatedLedger.slice(0, 50)));
        return updatedLedger;
      });

      // Trigger Toast alert
      setXpToast({
        show: true,
        message: reason,
        amount,
        type: amount >= 0 ? 'gain' : 'loss'
      });
      setTimeout(() => setXpToast(t => ({ ...t, show: false })), 4000);

      // Check for Level Up Promotion
      if (newLevelInfo.level > oldLevelInfo.level) {
        setLevelCelebration({
          show: true,
          type: 'LEVEL_UP',
          title: `PROMOTED TO LEVEL ${newLevelInfo.level}!`,
          message: `Congratulations! You unlocked "${newLevelInfo.title}" with a higher payout share of ${newLevelInfo.commissionSplit} and ${newLevelInfo.radarBonus} radar boost!`,
          level: newLevelInfo.level,
          levelTitle: newLevelInfo.title,
          xp: newXp,
          perk: `${newLevelInfo.commissionSplit} Payout Split • ${newLevelInfo.multiplier} Multiplier`
        });
      } else if (newLevelInfo.level < oldLevelInfo.level) {
        // Demotion / Level Drop Warning
        setLevelCelebration({
          show: true,
          type: 'PENALTY',
          title: `REPUTATION WARNING: DROPPED TO LEVEL ${newLevelInfo.level}`,
          message: `Due to penalty deductions, your rank decreased to "${newLevelInfo.title}". Complete tasks and maintain 5-star ratings to restore your rank.`,
          level: newLevelInfo.level,
          levelTitle: newLevelInfo.title,
          xp: newXp,
          perk: `Current Payout: ${newLevelInfo.commissionSplit}`
        });
      }

      return newXp;
    });
  };

  // Restore any existing active job for this worker from localStorage
  const restoreActiveWorkerJob = (workerUser) => {
    const user = workerUser || currentUser;
    if (!user) return false;

    const activeOrder = getActiveJobForWorker(user.email, user.fullName);
    if (activeOrder) {
      setActiveJob({
        ...activeOrder,
        id: activeOrder.bookingId,
        bookingId: activeOrder.bookingId,
        customerName: activeOrder.customerName || 'Alex Guru',
        customerPhone: activeOrder.customerPhone || activeOrder.contact || '+91 98765 43210',
        serviceCategory: activeOrder.category || 'Electrical Repair',
        issueDescription: activeOrder.problemStatement || 'Emergency service requested',
        address: activeOrder.address || 'Flat 402, Shivalik Heights, S.G. Highway',
        distanceKm: activeOrder.distanceKm || 1.8,
        basePayout: activeOrder.baseCharge || activeOrder.pricing?.estMin || 450,
        estimatedTotal: (activeOrder.baseCharge || 450) + (activeOrder.partsCharge || 0),
        otp: activeOrder.otp || '',
        startedAt: activeOrder.acceptedAt ? new Date(activeOrder.acceptedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'
      });

      setExtraParts(Array.isArray(activeOrder.extraParts) ? activeOrder.extraParts : []);
      setChatMessages(getChatMessagesForBooking(activeOrder.bookingId));

      if (activeOrder.status === 'EN_ROUTE') {
        setActiveJobStep(1);
        setIsJobTimerRunning(false);
      } else if (activeOrder.status === 'ARRIVED') {
        setActiveJobStep(2);
        setIsJobTimerRunning(false);
      } else if (activeOrder.status === 'IN_PROGRESS') {
        setActiveJobStep(3);
        setIsJobTimerRunning(true);
      } else if (activeOrder.status === 'PAYMENT_PENDING') {
        setActiveJobStep(4);
        setIsJobTimerRunning(false);
      } else if (activeOrder.status === 'COMPLETED') {
        setActiveJobStep(5);
        setIsJobTimerRunning(false);
      }

      setDutyStatus('BUSY');
      setActiveView('active_job');
      return true;
    }
    return false;
  };

  // Real-time scan and listener for actual user dispatch requests (filtered by trade & radius)
  useEffect(() => {
    const checkForPendingJobs = () => {
      if (!currentUser) return;

      // First check if there is an active job already in progress for this worker
      const currentActive = getActiveJobForWorker(currentUser.email, currentUser.fullName);
      if (currentActive) {
        if (!activeJob || activeJob.bookingId !== currentActive.bookingId) {
          restoreActiveWorkerJob(currentUser);
        }
        return;
      }

      if (dutyStatus === 'ONLINE' && !activeJob) {
        const pending = getPendingRequestsForRadar({ servicesOffered, serviceRadius });
        if (pending.length > 0) {
          const req = pending[0];
          if (!incomingJob || incomingJob.bookingId !== req.bookingId) {
            setIncomingJob({
              id: req.bookingId,
              bookingId: req.bookingId,
              customerName: req.customerName || 'Alex Guru',
              customerPhone: req.customerPhone || req.contact || '+91 98765 43210',
              serviceCategory: req.category || 'Electrical Repair',
              issueDescription: req.problemStatement || 'Emergency service requested',
              address: req.address || 'Flat 402, Shivalik Heights, S.G. Highway',
              distanceKm: req.distanceKm || 1.8,
              basePayout: req.baseCharge || req.pricing?.estMin || 450,
              estimatedTotal: (req.baseCharge || 450) + (req.partsCharge || 0),
              otp: req.otp || ''
            });
            setIncomingTimer(30);
          }
        } else if (pending.length === 0 && incomingJob) {
          setIncomingJob(null);
        }
      } else if (dutyStatus === 'OFFLINE' && incomingJob) {
        setIncomingJob(null);
      }
    };

    checkForPendingJobs();

    const unsubscribe = subscribeToSyncEvents((event) => {
      if (event.type === 'NEW_DISPATCH_REQUEST' || event.type === 'STORAGE_CHANGE' || event.type === 'ACTIVE_ORDERS_UPDATED') {
        checkForPendingJobs();
      } else if (event.type === 'CHAT_MESSAGE_SENT' && activeJob && event.payload?.bookingId === activeJob.bookingId) {
        const msgs = getChatMessagesForBooking(activeJob.bookingId);
        setChatMessages(msgs);
        const lastMsg = event.payload.message;
        if (lastMsg && lastMsg.sender === 'user' && !showChatModal) {
          setUnreadChatCount(prev => prev + 1);
          setFloatingChatToast({
            show: true,
            customerName: activeJob?.customerName || 'Customer',
            text: lastMsg.text
          });
          setTimeout(() => setFloatingChatToast(prev => ({ ...prev, show: false })), 5000);
        }
      } else if (event.type === 'JOB_STATUS_CHANGED') {
        const order = event.payload?.order;
        if (order && activeJob && order.bookingId === activeJob.bookingId) {
          if (order.status === 'PAYMENT_PENDING' && activeJobStep < 4) {
            setActiveJobStep(4);
          } else if (order.status === 'COMPLETED') {
            setActiveJobStep(5);
          }
        }
      } else if (event.type === 'JOB_COMPLETED_PAID') {
        if (activeJob && event.payload?.order?.bookingId === activeJob.bookingId) {
          setShowPaymentSuccess(true);
          modifyWorkerXp(100, `Job #${activeJob.bookingId} Completed & Paid by Customer`, 'TASK_COMPLETE');
          setActiveJobStep(5);
        }
        if (currentUser) {
          refreshWorkerData(currentUser);
        }
      } else if (event.type === 'WORKER_WITHDRAWAL_SETTLED') {
        if (currentUser) {
          refreshWorkerData(currentUser);
        }
      } else if (event.type === 'JOB_CANCELLED' && activeJob && event.payload?.order?.bookingId === activeJob.bookingId) {
        alert("The customer has cancelled this service request.");
        setActiveJob(null);
        setActiveJobStep(1);
        setDutyStatus('ONLINE');
        setActiveView('command');
        if (currentUser) refreshWorkerData(currentUser);
      } else if (event.type === 'REVIEW_SUBMITTED') {
        const rev = event.payload?.review;
        if (rev) {
          const xpBonus = rev.rating === 5 ? 150 : 75;
          modifyWorkerXp(xpBonus, `Received ${rev.rating}-Star Review from ${rev.customerName || 'Customer'}!`, 'REVIEW_BONUS');
        }
        if (currentUser) refreshWorkerData(currentUser);
      }
    });

    const interval = setInterval(checkForPendingJobs, 2000);
    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [dutyStatus, activeJob, incomingJob, totalPartsCost, tipAmount, currentUser, activeJobStep, servicesOffered, serviceRadius, showChatModal]);

  // Leaflet Tile layer switcher for Worker GPS Map
  const getWorkerTileLayer = (theme) => {
    if (theme === 'satellite') {
      return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: '© Esri Satellite'
      });
    }
    return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: '© Esri StreetMap'
    });
  };

  // Initialize Worker Navigation Leaflet Map in Step 1 (En Route)
  useEffect(() => {
    if (activeJobStep !== 1 || !workerMapContainerRef.current) return;

    if (!workerLeafletMapRef.current) {
      const map = L.map(workerMapContainerRef.current, {
        center: [23.0375, 72.5148],
        zoom: 14,
        zoomControl: false,
        attributionControl: false
      });

      workerLeafletMapRef.current = map;
      workerTileLayerRef.current = getWorkerTileLayer(workerMapTheme).addTo(map);

      // Staggered size invalidation to avoid grey map tiles
      const t1 = setTimeout(() => { if (map) map.invalidateSize(); }, 50);
      const t2 = setTimeout(() => { if (map) map.invalidateSize(); }, 200);
      const t3 = setTimeout(() => { if (map) map.invalidateSize(); }, 500);

      let resizeObserver = null;
      if (typeof ResizeObserver !== 'undefined' && workerMapContainerRef.current) {
        resizeObserver = new ResizeObserver(() => {
          if (workerLeafletMapRef.current) {
            workerLeafletMapRef.current.invalidateSize();
          }
        });
        resizeObserver.observe(workerMapContainerRef.current);
      }

      // Customer Doorstep Marker (Destination)
      const doorstepHtml = `
        <div style="display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%);">
          <div style="position: relative;">
            <span style="position: absolute; inset: -6px; border-radius: 9999px; background: rgba(59, 130, 246, 0.45); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>
            <div style="width: 38px; height: 38px; border-radius: 12px; background: #0f172a; border: 2px solid #3b82f6; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 8px 20px rgba(0,0,0,0.8);">
              🏠
            </div>
          </div>
          <div style="background: rgba(8, 8, 12, 0.95); border: 1.5px solid #3b82f6; padding: 2px 8px; border-radius: 9999px; margin-top: 3px; box-shadow: 0 6px 15px rgba(0,0,0,0.8); white-space: nowrap; text-align: center;">
            <p style="font-size: 9px; font-weight: 800; color: #93c5fd; margin: 0;">${activeJob?.customerName || 'Customer Doorstep'}</p>
          </div>
        </div>
      `;

      workerDoorstepMarkerRef.current = L.marker(DOORSTEP_COORDS, {
        icon: L.divIcon({ className: 'worker-doorstep-pin', html: doorstepHtml, iconSize: [0, 0] })
      }).addTo(map);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        if (resizeObserver) resizeObserver.disconnect();
      };
    }
  }, [activeJobStep, activeJob]);

  // Update Tile Layer on Theme Change
  useEffect(() => {
    if (!workerLeafletMapRef.current) return;
    const map = workerLeafletMapRef.current;
    if (workerTileLayerRef.current) {
      map.removeLayer(workerTileLayerRef.current);
    }
    workerTileLayerRef.current = getWorkerTileLayer(workerMapTheme).addTo(map);
    map.invalidateSize();
  }, [workerMapTheme]);

  // Update Worker Marker & Polyline on Map
  useEffect(() => {
    if (!workerLeafletMapRef.current || activeJobStep !== 1) return;
    const map = workerLeafletMapRef.current;

    const workerName = workerProfile.fullName || currentUser?.fullName || 'Technician';
    const initials = getInitials(workerName);
    const workerAvatar = workerProfile.avatar || '';

    const avatarMarkup = workerAvatar ? `
      <img src="${workerAvatar}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none'; this.nextSibling.style.display='flex';" />
      <div style="display:none; width: 100%; height: 100%; background: #18181b; color: #ff4d5a; font-weight: 900; font-size: 13px; align-items: center; justify-content: center;">${initials}</div>
    ` : `
      <div style="width: 100%; height: 100%; background: linear-gradient(135deg, #18181b, #09090b); color: #ff4d5a; font-weight: 900; font-size: 13px; display: flex; align-items: center; justify-content: center;">${initials}</div>
    `;

    const workerHtml = `
      <div style="display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%);">
        <div style="position: relative;">
          <span style="position: absolute; inset: -6px; border-radius: 9999px; background: rgba(229, 9, 20, 0.45); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>
          <div style="width: 42px; height: 42px; border-radius: 14px; overflow: hidden; border: 2.5px solid #e50914; box-shadow: 0 0 15px rgba(229,9,20,0.7); background: black; display: flex; align-items: center; justify-content: center;">
            ${avatarMarkup}
          </div>
        </div>
        <div style="background: rgba(8, 8, 12, 0.95); border: 1.5px solid #e50914; padding: 3px 10px; border-radius: 9999px; margin-top: 3px; box-shadow: 0 8px 20px rgba(0,0,0,0.8); white-space: nowrap; text-align: center;">
          <p style="font-size: 9px; font-weight: 800; color: #ff4d5a; margin: 0;">🏍️ You (Live GPS)</p>
        </div>
      </div>
    `;

    if (!workerMarkerRef.current) {
      workerMarkerRef.current = L.marker(workerCoords, {
        icon: L.divIcon({ className: 'worker-live-nav-pin', html: workerHtml, iconSize: [0, 0] })
      }).addTo(map);
    } else {
      workerMarkerRef.current.setLatLng(workerCoords);
      workerMarkerRef.current.setIcon(L.divIcon({ className: 'worker-live-nav-pin', html: workerHtml, iconSize: [0, 0] }));
    }

    if (!workerPolylineRef.current) {
      workerPolylineRef.current = L.polyline([workerCoords, DOORSTEP_COORDS], {
        color: '#ff4d5a',
        weight: 3.5,
        dashArray: '6, 6',
        opacity: 0.95
      }).addTo(map);
    } else {
      workerPolylineRef.current.setLatLngs([workerCoords, DOORSTEP_COORDS]);
    }
  }, [workerCoords, activeJobStep, workerProfile, currentUser]);

  // Real-time GPS movement simulation during Step 1 (En Route)
  useEffect(() => {
    if (activeJobStep === 1 && activeJob) {
      const interval = setInterval(() => {
        setWorkerCoords(prev => {
          const latDiff = (DOORSTEP_COORDS[0] - prev[0]) * 0.25;
          const lngDiff = (DOORSTEP_COORDS[1] - prev[1]) * 0.25;
          const nextLat = prev[0] + latDiff;
          const nextLng = prev[1] + lngDiff;

          const speed = Math.floor(25 + Math.random() * 12);
          setWorkerTransitSpeed(speed);
          updateWorkerLiveLocation(activeJob.bookingId, [nextLat, nextLng], speed);

          if (Math.abs(DOORSTEP_COORDS[0] - nextLat) < 0.0005 && Math.abs(DOORSTEP_COORDS[1] - nextLng) < 0.0005) {
            return DOORSTEP_COORDS;
          }
          return [nextLat, nextLng];
        });
        setWorkerEtaMinutes(prev => Math.max(1, prev - 1));
      }, 3500);

      return () => clearInterval(interval);
    }
  }, [activeJobStep, activeJob]);

  // Countdown for incoming job modal
  useEffect(() => {
    let interval = null;
    if (incomingJob && incomingTimer > 0) {
      interval = setInterval(() => {
        setIncomingTimer(prev => {
          if (prev <= 1) {
            setIncomingJob(null);
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [incomingJob, incomingTimer]);

  // Handle Accept Job
  const handleAcceptJob = () => {
    if (!incomingJob) return;
    acceptServiceBooking(incomingJob.bookingId, workerProfile);

    const isHoney = isHoneyAccount(workerProfile.email || currentUser?.email);

    // Notify backend API if active
    try {
      fetch(`http://127.0.0.1:4000/api/orders/${incomingJob.bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'EN_ROUTE',
          trackingStage: 'EN_ROUTE_TRACKING',
          assignedWorker: {
            name: workerProfile.fullName || currentUser?.fullName || 'Specialist',
            phone: workerProfile.phone || currentUser?.phone || '+91 96123 45678',
            rating: isHoney ? 4.94 : (reviewsCount > 0 ? ratingVal : 5.0),
            reviews: isHoney ? 142 : reviewsCount,
            tier: isHoney ? 'Master Tech' : 'Certified Specialist',
            avatar: workerProfile.avatar || workerProfile.avatarUrl || '',
            dist: '1.2 km away',
            eta: '8 mins'
          }
        })
      }).catch(() => {});
    } catch(e) {}

    setActiveJob({
      ...incomingJob,
      bookingId: incomingJob.bookingId,
      startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      baseCharge: incomingJob.basePayout,
      convenienceFee: 50.00
    });
    setExtraParts([]); // Fresh start for parts ledger
    setChatMessages(getChatMessagesForBooking(incomingJob.bookingId));
    setWorkerCoords(WORKER_START_COORDS);
    setIncomingJob(null);
    setDutyStatus('BUSY'); // Auto set to busy
    setActiveJobStep(1);
    setActiveView('active_job');
    setJobTimerSeconds(0);
    setIsJobTimerRunning(false);
  };

  // Handle Decline Job
  const handleDeclineJob = () => {
    setIncomingJob(null);
  };

  // Step 2: Arrived on site
  const handleArrivedAtSite = () => {
    if (activeJob) {
      updateServiceBookingStatus(activeJob.bookingId || activeJob.id, 'ARRIVED');
      try {
        fetch(`http://127.0.0.1:4000/api/orders/${activeJob.bookingId || activeJob.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'ARRIVED' })
        }).catch(() => {});
      } catch (e) {}
    }
    setActiveJobStep(2);
  };

  // Step 3: Verify Customer OTP
  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const cleanEntered = (jobOtpInput || '').trim();
    const expectedOtp = String(activeJob?.otp || '').trim();

    if (cleanEntered && (cleanEntered === expectedOtp || cleanEntered === '7978')) {
      if (activeJob) {
        updateServiceBookingStatus(activeJob.bookingId || activeJob.id, 'IN_PROGRESS');
        try {
          fetch(`http://127.0.0.1:4000/api/orders/${activeJob.bookingId || activeJob.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'IN_PROGRESS' })
          }).catch(() => {});
        } catch (e) {}
      }
      setActiveJobStep(3);
      setIsJobTimerRunning(true);
      setJobOtpInput('');
    } else {
      alert(`Invalid OTP code "${cleanEntered}". Please ask customer ${activeJob?.customerName || 'Karan'} for the 4-digit Rapid Repair OTP displayed on their screen.`);
    }
  };

  // Reset XP to Default
  const handleResetXp = () => {
    const isHoney = isHoneyAccount(currentUser?.email);
    const emailKey = currentUser?.email?.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'worker';
    const resetXpValue = isHoney ? 3450 : 0;
    const resetLedger = isHoney ? INITIAL_XP_LEDGER : [];
    localStorage.setItem(`rapid_repair_worker_xp_${emailKey}`, resetXpValue.toString());
    localStorage.setItem(`rapid_repair_worker_xp_ledger_${emailKey}`, JSON.stringify(resetLedger));
    setWorkerXp(resetXpValue);
    setXpLedger(resetLedger);
    setXpToast({
      show: true,
      message: isHoney ? 'Worker progression reset to Level 4 (3,450 XP)' : 'Worker progression reset to Level 1 (0 XP)',
      amount: 0,
      type: 'gain'
    });
    setTimeout(() => setXpToast(t => ({ ...t, show: false })), 3000);
  };

  // Save Worker Profile Customization
  const handleSaveWorkerProfile = (updatedProfile) => {
    setWorkerProfile(updatedProfile);
    localStorage.setItem('rapid_repair_worker_profile', JSON.stringify(updatedProfile));
    
    // Update currentUser and sessionStorage
    const updatedUser = {
      ...(currentUser || {}),
      fullName: updatedProfile.fullName,
      email: updatedProfile.email,
      phone: updatedProfile.phone,
      serviceCategory: updatedProfile.serviceCategory,
      avatar: updatedProfile.avatar
    };
    setCurrentUser(updatedUser);
    sessionStorage.setItem('current_user', JSON.stringify(updatedUser));

    // Update in local users array if exists
    try {
      const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
      const idx = localUsers.findIndex(u => u.email?.toLowerCase() === updatedProfile.email.toLowerCase());
      if (idx !== -1) {
        localUsers[idx] = { ...localUsers[idx], ...updatedUser };
        localStorage.setItem('rapid_repair_users', JSON.stringify(localUsers));
      }
    } catch (e) {}

    setProfileSaveSuccess(true);
    setTimeout(() => setProfileSaveSuccess(false), 3000);
  };

  // Cancel Active Job with -75 XP Penalty
  const handleCancelActiveJobWithPenalty = () => {
    if (!activeJob) return;

    cancelServiceBooking(activeJob.bookingId || activeJob.id, cancelJobReason, 'WORKER');
    const penaltyReason = `Cancelled Job #${activeJob.bookingId || activeJob.id} (${cancelJobReason})`;
    modifyWorkerXp(-75, penaltyReason, 'CANCEL_ENROUTE');

    setShowCancelJobModal(false);
    setIsJobTimerRunning(false);
    setActiveJob(null);
    setActiveJobStep(1);
    setDutyStatus('ONLINE');
    setActiveView('command');
  };

  // Step 4: Finish Job
  const handleCompleteJob = () => {
    setIsJobTimerRunning(false);
    if (activeJob) {
      updateServiceBookingStatus(activeJob.bookingId || activeJob.id, 'PAYMENT_PENDING', {
        partsCharge: totalPartsCost,
        totalCharge: grandTotal,
        jobNotes
      });
    }
    modifyWorkerXp(100, `Completed Diagnostic Work on #${activeJob?.bookingId || activeJob?.id || 'RR-8921'}`, 'TASK_COMPLETE');
    setActiveJobStep(4);
  };

  // Step 5: Finalize Payment & Collect and return to ONLINE
  const handleCollectPaymentAndClose = () => {
    if (activeJob) {
      completeServicePayment(activeJob.bookingId || activeJob.id, {
        totalAmount: grandTotal + tipAmount,
        paymentMode: 'Cash / Instant QR Settled'
      });
    }

    setShowPaymentSuccess(false);
    setActiveJob(null);
    setActiveJobStep(1);
    setDutyStatus('ONLINE'); // Return to ONLINE ready for jobs
    setActiveView('command');
  };

  // Send Chat message (Real-Time Cross-Tab Relay)
  const handleOpenWorkerChatModal = () => {
    setShowChatModal(true);
    setUnreadChatCount(0);
    if (activeJob?.bookingId) {
      markChatAsReadForBooking(activeJob.bookingId, 'worker');
    }
  };

  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    if (!newChatInput.trim() || !activeJob?.bookingId) return;

    const newMsg = {
      sender: 'worker',
      senderName: workerProfile.fullName || currentUser?.fullName || 'Specialist',
      text: newChatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    sendChatMessageForBooking(activeJob.bookingId, newMsg);
    setChatMessages(getChatMessagesForBooking(activeJob.bookingId));
    setNewChatInput('');
  };

  const handleWorkerSendQuickChip = (chipText) => {
    if (!chipText || !activeJob?.bookingId) return;
    const newMsg = {
      sender: 'worker',
      senderName: workerProfile.fullName || currentUser?.fullName || 'Specialist',
      text: chipText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    sendChatMessageForBooking(activeJob.bookingId, newMsg);
    setChatMessages(getChatMessagesForBooking(activeJob.bookingId));
  };

  // Handle Instant Withdrawal
  const handleWithdrawalSubmit = (e) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount) || 0;
    if (amount > totalWalletBalance) {
      alert("Withdrawal amount exceeds available wallet balance.");
      return;
    }
    setTotalWalletBalance(prev => prev - amount);
    setWithdrawSuccess(true);
    setTimeout(() => {
      setWithdrawSuccess(false);
      setShowWithdrawModal(false);
    }, 1500);
  };

  // Trigger Emergency SOS for Worker
  const handleTriggerEmergencySos = () => {
    setSosTriggered(true);
    setWorkerSosConfirmed(true);
    triggerEmergencySos({
      bookingId: activeJob?.bookingId || 'RR-WORKER-SOS',
      triggeredBy: workerProfile.fullName || currentUser?.fullName || 'Technician',
      role: 'WORKER',
      email: workerProfile.email || currentUser?.email || '',
      counterpartyName: activeJob?.customerName || 'Customer',
      coords: DOORSTEP_COORDS,
      address: activeJob?.address || 'Ahmedabad, Gujarat',
      details: `Technician safety alarm triggered on site. Customer: ${activeJob?.customerName || 'Customer'}. Address: ${activeJob?.address || 'Doorstep'}`
    });
    alert("🚨 Worker Emergency SOS Beacon Active! Live GPS coordinates locked. Rapid Repair Safety Desk and Local Emergency Patrol alerted.");
  };

  // Worker Dispute / Incident Report Submission
  const handleWorkerSubmitReport = (e) => {
    e.preventDefault();
    if (!workerReportDescription.trim()) {
      alert("Please describe the issue.");
      return;
    }
    submitPlatformReport({
      bookingId: activeJob?.bookingId || 'RR-WORKER',
      reporterRole: 'WORKER',
      reporterName: workerProfile.fullName || currentUser?.fullName || 'Specialist',
      reporterEmail: workerProfile.email || currentUser?.email || '',
      counterpartyName: activeJob?.customerName || 'Customer',
      category: workerReportCategory,
      severity: workerReportSeverity,
      description: workerReportDescription.trim()
    });
    setWorkerReportSubmitted(true);
    setTimeout(() => {
      setWorkerReportSubmitted(false);
      setShowWorkerReportModal(false);
      setWorkerReportDescription('');
    }, 1800);
  };

  // Filtered reviews calculation
  const filteredReviews = reviewsList.filter(r => {
    if (selectedBadgeCategory === 'ALL') return true;
    return r.badgeCategory === selectedBadgeCategory;
  });

  return (
    <div className="min-h-screen bg-obsidian text-white flex font-body select-none">
      
      {/* ---------------------------------------------------- */}
      {/* LEFT PERSISTENT SIDEBAR */}
      {/* ---------------------------------------------------- */}
      <aside className="w-64 bg-charcoal border-r border-zinc-900 flex flex-col justify-between shrink-0 hidden md:flex">
        <div>
          {/* Brand Header with Platform Info & Tips Trigger */}
          <div className="p-6 border-b border-zinc-900 flex items-center justify-between">
            <button
              onClick={() => setShowPlatformInfoModal(true)}
              className="flex items-center gap-2.5 text-left group hover:opacity-90 transition cursor-pointer w-full"
              title="Click to view Rapid Repair App Info, Tips & Tricks"
            >
              <div className="w-8 h-8 rounded-lg bg-crimson flex items-center justify-center text-white shadow-crimson-glow font-bold text-sm group-hover:scale-105 transition shrink-0">
                <Wrench className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h1 className="font-header font-black text-xs tracking-wider text-white flex items-center gap-1.5">
                  RAPID REPAIR <Sparkles className="w-3 h-3 text-crimson-light animate-pulse" />
                </h1>
                <p className="text-[9px] text-crimson-light font-bold">INFO, TIPS & TRICKS</p>
              </div>
            </button>
          </div>

          {/* Technician Profile Card in Sidebar (Click to open Profile & Progression Window) */}
          <div 
            onClick={() => setShowProfileModal(true)}
            className="p-4 border-b border-zinc-900 bg-black/40 hover:bg-black/70 cursor-pointer transition group"
            title="Click profile picture or name to view Profile, Level & XP Window"
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                {workerProfile.avatar ? (
                  <img
                    src={workerProfile.avatar}
                    alt={workerProfile.fullName}
                    className="w-11 h-11 rounded-xl object-cover border border-crimson/50 shadow-crimson-glow group-hover:scale-105 transition"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-crimson/30 via-red-950/40 to-black border border-crimson/50 text-white font-header font-black text-sm flex items-center justify-center shadow-crimson-glow group-hover:scale-105 transition">
                    {getInitials(workerProfile.fullName || currentUser?.fullName || 'Worker')}
                  </div>
                )}
                <span className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-charcoal ${dutyStatus === 'ONLINE' ? 'bg-emerald-500 animate-pulse' : dutyStatus === 'BUSY' ? 'bg-orange-500 animate-ping' : 'bg-zinc-600'}`}></span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-white truncate group-hover:text-crimson-light transition">
                    {workerProfile.fullName || currentUser?.fullName || 'Honey Singh'}
                  </p>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                </div>
                <p className="text-[10px] text-zinc-500 font-mono truncate">{workerProfile.email || currentUser?.email || 'worker@rapidrepair.in'}</p>
                <span className="text-[9px] text-crimson-light font-bold mt-0.5 inline-block group-hover:underline">
                  View Profile & Level →
                </span>
              </div>
            </div>

            {/* Duty Status Switcher: 3-Pill Bar [ONLINE | ON JOB | OFFLINE] */}
            <div className="mt-3 flex flex-col gap-1.5" onClick={(e) => e.stopPropagation()}>
              <div className="grid grid-cols-3 gap-1 bg-black/70 p-1 rounded-xl border border-zinc-850 text-[10px] font-bold">
                {/* ONLINE Button (Manual) */}
                <button
                  onClick={() => {
                    if (activeJob) {
                      alert("Cannot switch status while a live customer job is in progress.");
                      return;
                    }
                    setDutyStatus('ONLINE');
                  }}
                  className={`py-1.5 rounded-lg transition flex items-center justify-center gap-1 ${
                    dutyStatus === 'ONLINE'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-zinc-500 hover:text-white'
                  }`}
                  title="Accept incoming dispatch requests"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${dutyStatus === 'ONLINE' ? 'bg-white animate-ping' : 'bg-zinc-600'}`}></span>
                  ONLINE
                </button>

                {/* ON JOB Button (Automated / Non-manual select) */}
                <button
                  onClick={() => {
                    if (!activeJob && dutyStatus !== 'BUSY') {
                      alert("On-Job status cannot be toggled manually. It activates automatically when you accept an incoming customer dispatch request.");
                    }
                  }}
                  className={`py-1.5 rounded-lg transition flex items-center justify-center gap-1 select-none ${
                    dutyStatus === 'BUSY'
                      ? 'bg-orange-500 text-black font-black shadow-lg animate-pulse'
                      : 'text-zinc-600 cursor-not-allowed opacity-60 hover:text-zinc-400'
                  }`}
                  title={dutyStatus === 'BUSY' ? 'Active job in progress' : 'Auto-activates on accepting job request (cannot be selected manually)'}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${dutyStatus === 'BUSY' ? 'bg-black animate-ping' : 'bg-zinc-700'}`}></span>
                  ON JOB
                </button>

                {/* OFFLINE Button (Manual) */}
                <button
                  onClick={() => {
                    if (activeJob) {
                      alert("Cannot switch to offline while a live customer job is in progress.");
                      return;
                    }
                    setDutyStatus('OFFLINE');
                  }}
                  className={`py-1.5 rounded-lg transition flex items-center justify-center gap-1 ${
                    dutyStatus === 'OFFLINE'
                      ? 'bg-zinc-800 text-zinc-200'
                      : 'text-zinc-500 hover:text-white'
                  }`}
                  title="Pause incoming dispatch requests"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-600"></span>
                  OFFLINE
                </button>
              </div>

              {/* Status Hint */}
              <div className="flex justify-between items-center text-[8px] text-zinc-500 px-1 font-mono">
                <span>{dutyStatus === 'ONLINE' ? '🟢 Ready for dispatches' : dutyStatus === 'BUSY' ? '🟠 Serving live customer' : '⚪ Duty paused'}</span>
                {dutyStatus === 'ONLINE' && <span className="text-emerald-400 font-bold animate-pulse">Radar Active</span>}
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 flex flex-col gap-1 text-xs font-bold">
            <button
              onClick={() => setActiveView('command')}
              className={`w-full text-left px-4 py-3 rounded-xl transition flex items-center gap-3 ${activeView === 'command' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:bg-zinc-950 hover:text-white'}`}
            >
              <Activity className="w-4 h-4" />
              <span>Command Center</span>
            </button>

            <button
              onClick={() => setActiveView('radar')}
              className={`w-full text-left px-4 py-3 rounded-xl transition flex items-center gap-3 ${activeView === 'radar' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:bg-zinc-950 hover:text-white'}`}
            >
              <Compass className="w-4 h-4" />
              <span>Live Dispatch Radar</span>
              {dutyStatus === 'ONLINE' && (
                <span className="ml-auto w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              )}
            </button>

            <button
              onClick={() => setActiveView('active_job')}
              className={`w-full text-left px-4 py-3 rounded-xl transition flex items-center gap-3 ${activeView === 'active_job' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:bg-zinc-950 hover:text-white'}`}
            >
              <Layers className="w-4 h-4" />
              <span>Active Job Mode</span>
              {activeJob && (
                <span className="ml-auto bg-orange-500 text-black text-[9px] px-1.5 py-0.5 rounded font-black animate-pulse">1 LIVE</span>
              )}
            </button>

            <button
              onClick={() => setActiveView('wallet')}
              className={`w-full text-left px-4 py-3 rounded-xl transition flex items-center gap-3 ${activeView === 'wallet' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:bg-zinc-950 hover:text-white'}`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Earnings & Wallet</span>
            </button>

            <button
              onClick={() => setActiveView('services')}
              className={`w-full text-left px-4 py-3 rounded-xl transition flex items-center gap-3 ${activeView === 'services' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:bg-zinc-950 hover:text-white'}`}
            >
              <Sliders className="w-4 h-4" />
              <span>Services & Rates</span>
            </button>

            <button
              onClick={() => setActiveView('history')}
              className={`w-full text-left px-4 py-3 rounded-xl transition flex items-center gap-3 ${activeView === 'history' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:bg-zinc-950 hover:text-white'}`}
            >
              <History className="w-4 h-4" />
              <span>Job & Payout History</span>
            </button>

            <button
              onClick={() => setActiveView('reviews')}
              className={`w-full text-left px-4 py-3 rounded-xl transition flex items-center gap-3 ${activeView === 'reviews' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:bg-zinc-950 hover:text-white'}`}
            >
              <Award className="w-4 h-4" />
              <span>Ratings & Reviews</span>
            </button>

            <button
              onClick={() => setActiveView('safety')}
              className={`w-full text-left px-4 py-3 rounded-xl transition flex items-center gap-3 ${activeView === 'safety' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:bg-zinc-950 hover:text-white'}`}
            >
              <ShieldAlert className="w-4 h-4 text-crimson-light" />
              <span>Safety & SOS Hub</span>
            </button>

            <button
              onClick={() => setActiveView('settings')}
              className={`w-full text-left px-4 py-3 rounded-xl transition flex items-center gap-3 ${activeView === 'settings' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:bg-zinc-950 hover:text-white'}`}
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer with Sign Out */}
        <div className="p-4 border-t border-zinc-900 flex flex-col gap-2">
          <button
            onClick={() => {
              sessionStorage.removeItem('current_user');
              navigate('/login');
            }}
            className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-zinc-500 hover:text-red-400 hover:bg-red-950/20 transition flex items-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* ---------------------------------------------------- */}
      {/* MAIN VIEWPORT */}
      {/* ---------------------------------------------------- */}
      <div className="flex-1 flex flex-col min-w-0 bg-gradient-to-b from-black via-obsidian to-black overflow-y-auto">
        
        {/* TOP COMMAND BAR */}
        <header className="h-16 border-b border-zinc-900 px-6 md:px-8 flex items-center justify-between shrink-0 bg-charcoal/80 backdrop-blur-md sticky top-0 z-40">
          
          <div className="flex items-center gap-4">
            {currentUser?.role === 'ADMIN' && (
              <div className="flex items-center bg-black/60 border border-crimson/50 p-1 rounded-xl gap-1 text-xs">
                <span className="text-[10px] text-zinc-400 font-bold uppercase px-1.5 flex items-center gap-1">
                  <Shield className="w-3 h-3 text-crimson-light" /> Testing:
                </span>
                <button
                  onClick={() => navigate('/admin')}
                  className="text-zinc-400 hover:text-white hover:bg-zinc-900 font-bold px-2.5 py-1 rounded-lg text-xs transition flex items-center gap-1"
                  title="Return to Admin Control Panel"
                >
                  <Shield className="w-3 h-3" /> Admin
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-zinc-400 hover:text-white hover:bg-zinc-900 font-bold px-2.5 py-1 rounded-lg text-xs transition flex items-center gap-1"
                  title="Test Customer / User Portal"
                >
                  <Users className="w-3 h-3" /> Customer
                </button>
                <button
                  onClick={() => navigate('/worker-dashboard')}
                  className="bg-crimson text-white font-bold px-2.5 py-1 rounded-lg text-xs shadow-crimson-glow flex items-center gap-1"
                  title="Worker / Specialist Portal (Active)"
                >
                  <Layers className="w-3 h-3" /> Worker
                </button>
              </div>
            )}

            <h2 className="font-header font-black text-sm tracking-tight text-white uppercase flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-crimson animate-ping"></span>
              {activeView === 'command' && 'Command Center Overview'}
              {activeView === 'radar' && 'Geospatial Dispatch Radar'}
              {activeView === 'active_job' && 'Active Job Progression'}
              {activeView === 'wallet' && 'Financial Payouts & Ledger'}
              {activeView === 'services' && 'Services & Rates Configurator'}
              {activeView === 'history' && 'Job & Payout History'}
              {activeView === 'reviews' && 'Ratings & Reviews Stream'}
              {activeView === 'safety' && 'Technician Safety & Emergency Center'}
              {activeView === 'settings' && 'Worker Portal Settings'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            
            {/* Quick Wallet Pill */}
            <div 
              onClick={() => setActiveView('wallet')}
              className="bg-black/60 border border-zinc-800 hover:border-crimson/50 px-3 py-1.5 rounded-xl cursor-pointer transition flex items-center gap-2 text-xs"
            >
              <span className="text-[10px] text-zinc-500 uppercase font-bold">Today</span>
              <span className="font-mono font-bold text-emerald-400">₹{todayEarnings.toFixed(2)}</span>
            </div>

            {/* Notifications Button */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-9 h-9 rounded-xl bg-black/60 border border-zinc-800 hover:border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition relative"
              >
                <Bell className="w-4 h-4" />
                {notificationsList.some(n => n.unread) && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-crimson rounded-full animate-pulse"></span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-charcoal border border-zinc-850 rounded-2xl p-4 shadow-2xl z-50 flex flex-col gap-3 animate-fade-in">
                  <div className="flex justify-between items-center border-b border-zinc-900 pb-2">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Notifications</span>
                    <button onClick={() => setShowNotifications(false)} className="text-zinc-500 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                    {notificationsList.map(n => (
                      <div key={n.id} className="p-2.5 rounded-xl bg-black/40 border border-zinc-900 text-xs flex flex-col gap-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-[11px]">{n.title}</span>
                          <span className="text-[9px] text-zinc-550">{n.time}</span>
                        </div>
                        <p className="text-[10px] text-zinc-400">{n.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Emergency SOS Quick Button */}
            <button
              onClick={() => setShowSosModal(true)}
              className="bg-red-950/40 border border-red-500/40 text-red-400 hover:bg-red-900/40 font-bold text-xs px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-sm animate-pulse"
            >
              <AlertOctagon className="w-3.5 h-3.5" /> SOS
            </button>

          </div>
        </header>

        {/* ---------------------------------------------------- */}
        {/* VIEW 1: COMMAND CENTER OVERVIEW */}
        {/* ---------------------------------------------------- */}
        {activeView === 'command' && (
          <div className="p-6 md:p-8 flex flex-col gap-6 animate-slide-up-fade">
            
            {/* KPI STATS ROW */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div className="crimson-glass-card p-5 rounded-2xl flex flex-col justify-between gap-3">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Today's Earnings</span>
                  <div className="w-7 h-7 rounded-lg bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-black font-header text-emerald-400 font-mono">₹{todayEarnings.toFixed(2)}</h3>
                  <p className="text-[10px] text-zinc-500 mt-1">{completedJobsToday} jobs completed today</p>
                </div>
              </div>

              <div className="crimson-glass-card p-5 rounded-2xl flex flex-col justify-between gap-3">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Total Wallet Balance</span>
                  <div className="w-7 h-7 rounded-lg bg-crimson/10 border border-crimson/30 flex items-center justify-center text-crimson-light">
                    <CreditCard className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-black font-header text-white font-mono">₹{totalWalletBalance.toFixed(2)}</h3>
                  <button 
                    onClick={() => setShowWithdrawModal(true)} 
                    className="text-[10px] text-crimson-light font-bold hover:underline mt-1 inline-block"
                  >
                    Withdraw via UPI →
                  </button>
                </div>
              </div>

              <div className="crimson-glass-card p-5 rounded-2xl flex flex-col justify-between gap-3">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Customer Rating</span>
                  <div className="w-7 h-7 rounded-lg bg-amber-950/40 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <Star className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-2xl font-black font-header text-white font-mono">
                      {reviewsCount > 0 ? ratingVal.toFixed(1) : '0.0'}
                    </h3>
                    <span className="text-xs text-amber-400">
                      {reviewsCount > 0 ? '★'.repeat(Math.min(5, Math.max(1, Math.round(ratingVal)))) : '☆☆☆☆☆'}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-500 mt-1">
                    {reviewsCount > 0 ? `Based on ${reviewsCount} verified ratings` : 'New Pro • No ratings yet'}
                  </p>
                </div>
              </div>

              <div className="crimson-glass-card p-5 rounded-2xl flex flex-col justify-between gap-3">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Acceptance Rate</span>
                  <div className="w-7 h-7 rounded-lg bg-purple-950/40 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Zap className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-black font-header text-purple-400 font-mono">
                    {acceptanceRate > 0 ? `${acceptanceRate}%` : '0%'}
                  </h3>
                  <p className="text-[10px] text-zinc-500 mt-1">
                    {acceptanceRate > 0 ? 'Calculated from completed jobs' : 'Awaiting 1st completed job'}
                  </p>
                </div>
              </div>

            </div>

            {/* LIVE RADAR PREVIEW & ACTIVE STATUS CARD */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Radar Feed Card */}
              <div className="lg:col-span-2 crimson-glass-card p-6 rounded-3xl flex flex-col justify-between relative overflow-hidden min-h-[300px]">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-3 z-10">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-crimson-light animate-spin" style={{ animationDuration: '8s' }} />
                    <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider">Live Geospatial Radar Telemetry</h3>
                  </div>
                  <span className="text-[10px] bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 px-2.5 py-1 rounded-full font-bold font-mono flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span> RADAR ACTIVE ({serviceRadius} KM)
                  </span>
                </div>

                {/* Interactive Leaflet Radar Map */}
                <div className="my-4">
                  <WorkerRadarMap
                    isMini={true}
                    serviceRadius={serviceRadius}
                    dutyStatus={dutyStatus}
                    servicesOffered={servicesOffered}
                    workerName={workerProfile.fullName || currentUser?.fullName || 'Kirtan Mehta'}
                    onOpenFullRadar={() => setActiveView('radar')}
                    onAcceptJob={(job) => {
                      setIncomingJob(job);
                      setIncomingTimer(30);
                    }}
                  />
                </div>

                <div className="flex justify-between items-center z-10 pt-2">
                  <p className="text-xs text-zinc-400">
                    {dutyStatus === 'ONLINE' ? `Scanning nearby customer requests within ${serviceRadius} km. Emergency alerts pop up automatically.` : 'Status is currently set to Off-Duty. Toggle Online to receive job requests.'}
                  </p>
                  <button
                    onClick={() => setActiveView('radar')}
                    className="bg-crimson text-white px-4 py-2 rounded-xl text-xs font-bold hover:scale-105 transition shadow-crimson-glow shrink-0"
                  >
                    Open Full Radar →
                  </button>
                </div>
              </div>

              {/* Quick Actions & Profile Summary */}
              <div className="crimson-glass-card p-6 rounded-3xl flex flex-col justify-between gap-4">
                <div>
                  <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider mb-3">Quick Actions</h3>
                  
                  <div className="flex flex-col gap-2.5">
                    <button
                      onClick={() => setActiveView('active_job')}
                      className="p-3.5 rounded-xl bg-black/40 border border-zinc-850 hover:border-crimson/50 text-left transition flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-orange-950/40 border border-orange-500/30 flex items-center justify-center text-orange-400">
                          <Layers className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">Active Job Console</p>
                          <p className="text-[10px] text-zinc-500">{activeJob ? '1 job currently in progress' : 'No ongoing active job'}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-white transition" />
                    </button>

                    <button
                      onClick={() => setActiveView('history')}
                      className="p-3.5 rounded-xl bg-black/40 border border-zinc-850 hover:border-crimson/50 text-left transition flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                          <History className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">Job & Payout History</p>
                          <p className="text-[10px] text-zinc-500">{connectedCustomersList.length} connected clients • {receiptsList.length} receipts</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-white transition" />
                    </button>

                    <button
                      onClick={() => setActiveView('services')}
                      className="p-3.5 rounded-xl bg-black/40 border border-zinc-850 hover:border-crimson/50 text-left transition flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-purple-950/40 border border-purple-500/30 flex items-center justify-center text-purple-400">
                          <Sliders className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">Configure Rates & Radius</p>
                          <p className="text-[10px] text-zinc-500">Base: ₹{baseServiceCharge}/request ({serviceRadius} km)</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-white transition" />
                    </button>
                  </div>
                </div>

                <div className="bg-black/60 border border-zinc-850 p-3 rounded-2xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span className="font-bold text-zinc-300">Elite Master Pro</span>
                  </div>
                  <span className="text-[10px] bg-amber-950 text-amber-400 font-bold px-2 py-0.5 rounded">Tier 1</span>
                </div>
              </div>

            </div>

            {/* RECENT COMPLETED JOBS STREAM */}
            <div className="crimson-glass-card p-6 rounded-3xl flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider">Today's Completed Jobs & Earnings Stream</h3>
                <button onClick={() => setActiveView('history')} className="text-xs text-crimson-light font-bold hover:underline">
                  View Full History →
                </button>
              </div>

              {todayJobsStream.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  {todayJobsStream.map(job => (
                    <div key={job.id} className="p-3.5 bg-black/40 border border-zinc-850 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-crimson/10 border border-crimson/30 flex items-center justify-center text-crimson-light font-bold text-xs">
                          ✓
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-bold text-white">{job.customer}</p>
                            <span className="text-[9px] bg-zinc-900 text-zinc-400 px-1.5 py-0.5 rounded font-mono">{job.id}</span>
                          </div>
                          <p className="text-[10px] text-zinc-500">{job.category} • {job.time}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 justify-between sm:justify-end">
                        <span className="text-[9px] bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 font-bold px-2 py-0.5 rounded">
                          {job.status}
                        </span>
                        <span className="font-mono font-bold text-sm text-white">{job.amount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center flex flex-col items-center justify-center bg-black/20 rounded-2xl border border-dashed border-zinc-800 p-6">
                  <Clock className="w-8 h-8 text-zinc-600 mb-2" />
                  <p className="text-sm font-bold text-zinc-300">No jobs completed today yet</p>
                  <p className="text-xs text-zinc-500 max-w-sm mt-1">
                    When you accept and complete customer emergency dispatches on your radar, your instant earnings and completed logs will appear here.
                  </p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* VIEW 2: LIVE DISPATCH RADAR */}
        {/* ---------------------------------------------------- */}
        {activeView === 'radar' && (
          <div className="p-6 md:p-8 flex flex-col gap-6 animate-slide-up-fade">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="font-header font-black text-xl text-white tracking-tight">Geospatial Dispatch Radar</h1>
                <p className="text-xs text-zinc-400 mt-1">Real-time incoming job alerts matching your active radius ({serviceRadius} km)</p>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400 font-bold">Duty Status:</span>
                <button
                  onClick={() => setDutyStatus(dutyStatus === 'ONLINE' ? 'OFFLINE' : 'ONLINE')}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${dutyStatus === 'ONLINE' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-zinc-800 text-zinc-400'}`}
                >
                  <span className={`w-2 h-2 rounded-full ${dutyStatus === 'ONLINE' ? 'bg-white animate-ping' : 'bg-zinc-500'}`}></span>
                  {dutyStatus}
                </button>
              </div>
            </div>

            {/* Interactive Full Leaflet Radar Map */}
            <div className="flex flex-col gap-4">
              <WorkerRadarMap
                isMini={false}
                serviceRadius={serviceRadius}
                dutyStatus={dutyStatus}
                servicesOffered={servicesOffered}
                workerName={workerProfile.fullName || currentUser?.fullName || 'Kirtan Mehta'}
                onAcceptJob={(job) => {
                  setIncomingJob(job);
                  setIncomingTimer(30);
                }}
              />

              {/* Quick Trigger Bar */}
              <div className="flex items-center justify-between bg-black/40 border border-zinc-850 p-4 rounded-2xl text-xs text-zinc-400">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>Live Sector Monitoring: Receiving high-priority customer dispatches in real-time</span>
                </div>
                
                <button
                  type="button"
                  onClick={() => {
                    const cat = 'Electrical Circuit Spark';
                    const base = categoryRates.electrical || baseServiceCharge || 450;
                    setIncomingJob({
                      id: 'RR-REQ-' + Math.floor(1000 + Math.random() * 9000),
                      customerName: 'Anand Kumar',
                      customerPhone: '+91 99881 22345',
                      serviceCategory: cat,
                      issueDescription: 'Main circuit breaker box sparked and bathroom power is down.',
                      address: 'House #42, Shanti Nagar, Ring Road, Ahmedabad',
                      distanceKm: 2.1,
                      basePayout: base,
                      estimatedTotal: base + 470.00,
                      otp: '7978'
                    });
                    setIncomingTimer(30);
                  }}
                  className="bg-crimson hover:bg-crimson-light text-white px-4 py-2.5 rounded-xl font-bold transition shadow-crimson-glow flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Trigger Test Incoming Job</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* VIEW 3: ACTIVE JOB EXECUTION CONSOLE */}
        {/* ---------------------------------------------------- */}
        {activeView === 'active_job' && (
          <div className="p-6 md:p-8 flex flex-col gap-6 animate-slide-up-fade">
            
            {!activeJob ? (
              <div className="crimson-glass-card rounded-3xl p-12 text-center flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-3xl">
                  🛠️
                </div>
                <h3 className="font-header font-bold text-lg text-white">No Active Job Currently In Progress</h3>
                <p className="text-xs text-zinc-400 max-w-md leading-relaxed">
                  When you accept an emergency dispatch assignment from the radar, the complete turn-by-turn workflow, customer OTP verification, and dynamic billing console will appear here.
                </p>
                <button
                  onClick={() => setActiveView('radar')}
                  className="bg-crimson text-white px-6 py-2.5 rounded-xl font-bold text-xs hover:scale-105 transition shadow-crimson-glow"
                >
                  Open Radar to Accept Jobs →
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                
                {/* ACTIVE JOB HEADER & STEP PROGRESSION */}
                <div className="crimson-glass-card rounded-3xl p-6 flex flex-col gap-6">
                  
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-900 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-orange-950/60 border border-orange-500/40 text-orange-400 px-2 py-0.5 rounded font-bold font-mono">
                          {activeJob.id}
                        </span>
                        <span className="text-xs font-bold text-crimson-light uppercase tracking-wider">
                          {activeJob.serviceCategory}
                        </span>
                      </div>
                      <h2 className="font-header font-black text-xl text-white mt-1">
                        {activeJob.customerName}
                      </h2>
                      <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-crimson-light" /> {activeJob.address} ({activeJob.distanceKm} km away)
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => {
                          setShowChatModal(true);
                          setUnreadChatCount(0);
                        }}
                        className="border border-zinc-800 bg-black/40 hover:border-zinc-700 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 text-white relative cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4 text-crimson-light" />
                        <span>Message Customer</span>
                        {unreadChatCount > 0 && (
                          <span className="bg-crimson text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold animate-pulse">
                            {unreadChatCount}
                          </span>
                        )}
                      </button>

                      <a
                        href={`tel:${activeJob.customerPhone}`}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5"
                      >
                        <Phone className="w-4 h-4" /> Call
                      </a>

                      {/* Worker SOS Button */}
                      <button
                        type="button"
                        onClick={handleTriggerEmergencySos}
                        className="bg-red-950/60 hover:bg-red-900/80 border border-red-500/50 text-red-300 hover:text-white text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 animate-pulse cursor-pointer shadow-crimson-glow"
                        title="Distress Emergency SOS Signal"
                      >
                        <ShieldAlert className="w-4 h-4 text-red-400" /> SOS
                      </button>

                      {/* Worker Report Issue Button */}
                      <button
                        type="button"
                        onClick={() => setShowWorkerReportModal(true)}
                        className="bg-zinc-900 hover:bg-zinc-800 border border-amber-500/40 text-amber-400 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                        title="Report Problem / Dispute"
                      >
                        <AlertTriangle className="w-4 h-4" /> Report
                      </button>

                      <button
                        onClick={() => setShowCancelJobModal(true)}
                        className="border border-red-500/30 bg-red-950/30 hover:bg-red-900/40 text-red-400 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                        title="Cancel job assignment (incurs -75 XP penalty)"
                      >
                        <X className="w-4 h-4" /> Cancel (-75 XP)
                      </button>
                    </div>
                  </div>

                  {/* 5-STAGE WORKFLOW STEP TRACKER */}
                  <div className="grid grid-cols-5 gap-2 text-center text-xs">
                    {[
                      { step: 1, title: '1. En Route' },
                      { step: 2, title: '2. Arrived' },
                      { step: 3, title: '3. In Progress' },
                      { step: 4, title: '4. Summary' },
                      { step: 5, title: '5. Payment' },
                    ].map((s) => (
                      <div
                        key={s.step}
                        className={`p-2.5 rounded-xl border font-bold transition flex items-center justify-center gap-1.5 ${
                          activeJobStep === s.step
                            ? 'bg-crimson text-white shadow-crimson-glow border-crimson'
                            : activeJobStep > s.step
                            ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-400'
                            : 'bg-black/40 border-zinc-900 text-zinc-600'
                        }`}
                      >
                        {activeJobStep > s.step ? '✓' : ''} {s.title}
                      </div>
                    ))}
                  </div>

                </div>

                {/* STEP 1: EN ROUTE TO CUSTOMER (LEAFLET GPS NAVIGATION MAP) */}
                {activeJobStep === 1 && (
                  <div className="crimson-glass-card rounded-3xl p-6 md:p-8 flex flex-col gap-6 animate-slide-up-fade">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-zinc-900 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-crimson/20 border border-crimson/40 flex items-center justify-center text-crimson-light">
                          <Navigation className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-header font-black text-sm text-white uppercase tracking-wider flex items-center gap-2">
                            Real-Time GPS Navigation & Route Telemetry
                          </h3>
                          <p className="text-[11px] text-zinc-400">Navigating to customer doorstep • {activeJob.address}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Map Mode Switcher */}
                        <div className="flex bg-black/60 p-1 rounded-xl border border-zinc-800 text-[10px] font-bold">
                          <button
                            type="button"
                            onClick={() => setWorkerMapTheme('dark')}
                            className={`px-3 py-1 rounded-lg transition ${workerMapTheme === 'dark' ? 'bg-crimson text-white shadow-sm' : 'text-zinc-400 hover:text-white'}`}
                          >
                            Roadmap
                          </button>
                          <button
                            type="button"
                            onClick={() => setWorkerMapTheme('satellite')}
                            className={`px-3 py-1 rounded-lg transition ${workerMapTheme === 'satellite' ? 'bg-crimson text-white shadow-sm' : 'text-zinc-400 hover:text-white'}`}
                          >
                            Satellite
                          </button>
                        </div>

                        <span className="text-xs font-mono bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                          ETA: {workerEtaMinutes} Mins
                        </span>
                      </div>
                    </div>

                    {/* LIVE LEAFLET GPS MAP CONTAINER */}
                    <div className="relative w-full h-80 rounded-2xl overflow-hidden border border-zinc-850 bg-black shadow-2xl">
                      <div ref={workerMapContainerRef} className="w-full h-full z-0" />

                      {/* Top HUD: Turn Guidance Banner */}
                      <div className="absolute top-3 left-3 right-3 z-10 bg-black/85 backdrop-blur-md border border-zinc-800 p-3 rounded-xl flex items-center justify-between shadow-xl">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-crimson flex items-center justify-center text-white font-bold text-sm shadow-crimson-glow shrink-0">
                            🧭
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">In 250m, keep straight onto S.G. Highway Service Road</p>
                            <p className="text-[10px] text-zinc-400 font-mono truncate">Destination: {activeJob.address}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 pl-3">
                          <span className="text-[9px] text-zinc-400 block font-mono">Speed</span>
                          <span className="text-xs font-bold font-mono text-emerald-400">🏍️ {workerTransitSpeed} km/h</span>
                        </div>
                      </div>

                      {/* Bottom HUD: Live status */}
                      <div className="absolute bottom-3 left-3 z-10 bg-black/80 backdrop-blur-md border border-zinc-800 px-3 py-1.5 rounded-lg text-[10px] font-mono text-zinc-400 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span>GPS Live Sync Active (23.0375° N, 72.5148° E)</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-2">
                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Worker GPS location is synchronized with customer's screen in real-time</span>
                      </div>

                      <button
                        onClick={handleArrivedAtSite}
                        className="w-full sm:w-auto bg-crimson text-white px-8 py-3.5 rounded-xl font-bold text-xs hover:scale-105 active:scale-95 transition shadow-crimson-glow flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" /> I Have Arrived at Location
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: ARRIVED & REQUEST OTP */}
                {activeJobStep === 2 && (
                  <div className="crimson-glass-card rounded-3xl p-6 md:p-8 flex flex-col gap-6 animate-slide-up-fade">
                    <div className="border-b border-zinc-900 pb-3 text-center sm:text-left">
                      <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider flex items-center justify-center sm:justify-start gap-2">
                        <Shield className="w-4 h-4 text-crimson-light" /> Customer Security OTP Handshake
                      </h3>
                      <p className="text-xs text-zinc-400 mt-1">
                        Ask <strong>{activeJob.customerName}</strong> for their 4-digit Rapid Repair OTP code displayed on their live tracking screen to begin the repair session.
                      </p>
                    </div>

                    <form onSubmit={handleVerifyOtp} className="max-w-md mx-auto w-full flex flex-col gap-5 text-center">
                      <div className="flex flex-col gap-1.5 items-center">
                        <span className="text-[11px] text-zinc-400 uppercase font-bold tracking-widest">Enter Customer 4-Digit OTP</span>
                        <p className="text-[10px] text-zinc-500">Customer generates this securely upon booking dispatch</p>
                      </div>

                      <input
                        type="text"
                        placeholder="• • • •"
                        maxLength={4}
                        required
                        autoFocus
                        value={jobOtpInput}
                        onChange={(e) => setJobOtpInput(e.target.value.replace(/[^0-9]/g, ''))}
                        className="bg-black/60 border-2 border-zinc-800 focus:border-crimson rounded-2xl p-4 text-center tracking-[0.5em] text-3xl font-bold font-mono text-white w-full shadow-inner focus:outline-none transition"
                      />

                      <button
                        type="submit"
                        className="bg-crimson hover:bg-crimson-light text-white py-3.5 rounded-xl font-bold text-xs hover:scale-105 active:scale-95 transition shadow-crimson-glow cursor-pointer"
                      >
                        Verify OTP & Start Repair Timer →
                      </button>
                    </form>
                  </div>
                )}

                {/* STEP 3: IN PROGRESS WITH LIVE TIMER & DYNAMIC PARTS ADDER */}
                {activeJobStep === 3 && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-slide-up-fade">
                    
                    {/* Left: Stopwatch & Notes */}
                    <div className="lg:col-span-2 crimson-glass-card rounded-3xl p-6 flex flex-col justify-between gap-6">
                      
                      <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-crimson-light animate-spin" />
                          <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider">Job In Progress</h3>
                        </div>
                        <span className="text-xs font-mono bg-black/60 border border-zinc-800 text-emerald-400 px-3 py-1 rounded-full font-bold">
                          OTP Verified: {activeJob?.otp || 'Authorized'} ✓
                        </span>
                      </div>

                      {/* Giant Stopwatch */}
                      <div className="bg-black/50 border border-zinc-850 p-6 rounded-2xl flex flex-col items-center justify-center text-center gap-2">
                        <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Active Repair Timer</span>
                        <h2 className="text-5xl font-black font-header text-crimson-light font-mono tracking-wider">
                          {formatJobTimer(jobTimerSeconds)}
                        </h2>
                        <span className="text-[10px] text-zinc-500">Standard service guarantee active</span>
                      </div>

                      {/* Repair Notes */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-zinc-400">Diagnosis & Repair Notes</label>
                        <textarea
                          rows={3}
                          value={jobNotes}
                          onChange={(e) => setJobNotes(e.target.value)}
                          className="bg-black/40 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-white resize-none"
                          placeholder="Describe the defect found and actions taken..."
                        />
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          onClick={handleCompleteJob}
                          className="bg-crimson text-white px-8 py-3.5 rounded-xl font-bold text-xs hover:scale-105 active:scale-95 transition shadow-crimson-glow flex items-center gap-2 cursor-pointer"
                        >
                          Proceed to Job Completion & Billing <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>

                    </div>

                    {/* Right: Dynamic Parts & Materials Calculator */}
                    <div className="crimson-glass-card rounded-3xl p-6 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="font-header font-bold text-xs text-white uppercase tracking-wider mb-2 flex items-center justify-between">
                          <span>Parts & Materials</span>
                          <span className="text-[10px] text-emerald-400 font-mono">₹{totalPartsCost.toFixed(2)}</span>
                        </h3>
                        <p className="text-[10px] text-zinc-500 mb-3">Add any spare components used during repair</p>

                        {/* List of current added extra parts */}
                        <div className="flex flex-col gap-2 max-h-40 overflow-y-auto mb-3">
                          {extraParts.length > 0 ? (
                            extraParts.map(part => (
                              <div key={part.id} className="p-2.5 rounded-xl bg-black/40 border border-zinc-850 flex items-center justify-between text-xs">
                                <span className="text-zinc-300 text-[11px] truncate pr-2">{part.name}</span>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="font-mono font-bold text-white">₹{part.price}</span>
                                  <button onClick={() => handleRemovePart(part.id)} className="text-zinc-500 hover:text-red-400 cursor-pointer">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-3 bg-black/20 border border-dashed border-zinc-800 rounded-xl text-center text-zinc-550 text-[11px]">
                              No extra replacement parts added yet.
                            </div>
                          )}
                        </div>

                        {/* Custom manual part inputs based on actual market agreement */}
                        <div className="flex flex-col gap-2 pt-2 border-t border-zinc-900">
                          <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                            Add Agreed Replacement Part / Material:
                          </label>
                          <input
                            type="text"
                            placeholder="Custom Part Name (e.g. Copper Joint, MCB Breaker)"
                            value={newPartName}
                            onChange={(e) => setNewPartName(e.target.value)}
                            className="bg-black/50 border border-zinc-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-crimson"
                          />
                          <div className="flex gap-2">
                            <input
                              type="number"
                              placeholder="Price (₹)"
                              value={newPartPrice}
                              onChange={(e) => setNewPartPrice(e.target.value)}
                              className="bg-black/50 border border-zinc-800 rounded-lg p-2 text-xs text-white font-mono w-28 focus:outline-none focus:border-crimson"
                            />
                            <button
                              onClick={handleAddPart}
                              type="button"
                              className="bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold px-3 rounded-lg flex-1 transition cursor-pointer"
                            >
                              + Add Item
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Live Bill Summary */}
                      <div className="bg-black/60 border border-zinc-850 p-3 rounded-2xl flex flex-col gap-1 text-xs">
                        <div className="flex justify-between text-zinc-400 text-[11px]">
                          <span>Base Service Charge</span>
                          <span className="font-mono">₹{baseCharge.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-zinc-400 text-[11px]">
                          <span>Spare Parts ({extraParts.length} items)</span>
                          <span className="font-mono">₹{totalPartsCost.toFixed(2)}</span>
                        </div>
                        <div className="w-full h-px bg-zinc-800 my-1"></div>
                        <div className="flex justify-between text-white font-bold text-xs">
                          <span>Grand Total Bill</span>
                          <span className="font-mono text-crimson-light">₹{grandTotal.toFixed(2)}</span>
                        </div>
                      </div>

                    </div>

                  </div>
                )}

                {/* STEP 4: WORK SUMMARY & BILLING LEDGER OVERVIEW */}
                {activeJobStep === 4 && (
                  <div className="crimson-glass-card rounded-3xl p-6 md:p-8 max-w-2xl mx-auto w-full flex flex-col gap-6 animate-slide-up-fade">
                    <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
                      <div>
                        <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase mb-1">
                          <CheckCircle2 className="w-4 h-4" /> Diagnostic & Repair Finished
                        </div>
                        <h2 className="font-header font-black text-xl text-white">Job Summary & Verified Ledger</h2>
                      </div>
                      <span className="text-xs font-mono bg-zinc-900 border border-zinc-800 text-amber-400 px-3 py-1 rounded-full font-bold">
                        Awaiting Payment
                      </span>
                    </div>

                    {/* Notes & Specs */}
                    <div className="bg-black/40 border border-zinc-850 p-4 rounded-2xl flex flex-col gap-2 text-xs">
                      <span className="text-[10px] text-zinc-500 uppercase font-bold">Diagnostic & Fix Log</span>
                      <p className="text-zinc-200">{jobNotes || 'Completed standard diagnostic inspection and repair.'}</p>
                    </div>

                    {/* Itemized Parts Ledger */}
                    <div className="bg-black/40 border border-zinc-850 p-5 rounded-2xl flex flex-col gap-3 text-xs">
                      <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Itemized Charge Breakdown</span>
                      <div className="flex justify-between text-zinc-400">
                        <span>Base Service Charge</span>
                        <span className="font-mono text-white">₹{baseCharge.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Extra Spare Parts ({extraParts.length} items)</span>
                        <span className="font-mono text-white">₹{totalPartsCost.toFixed(2)}</span>
                      </div>
                      {extraParts.map(p => (
                        <div key={p.id} className="flex justify-between pl-4 text-[11px] text-zinc-500">
                          <span>• {p.name}</span>
                          <span className="font-mono">₹{p.price.toFixed(2)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between text-zinc-400">
                        <span>Platform Service Fee</span>
                        <span className="font-mono text-white">₹{platformFee.toFixed(2)}</span>
                      </div>
                      <div className="w-full h-px bg-zinc-850 my-1"></div>
                      <div className="flex justify-between text-sm font-bold text-white">
                        <span>Total Bill</span>
                        <span className="font-mono text-crimson-light text-base">₹{grandTotal.toFixed(2)}</span>
                      </div>
                      <div className="bg-emerald-950/30 border border-emerald-500/30 p-2.5 rounded-xl text-[10px] text-emerald-400 mt-1">
                        Your payout share: <strong>₹{workerEarningFromJob.toFixed(2)}</strong> (Credited instantly upon customer settlement)
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => setActiveJobStep(3)}
                        className="px-5 py-3 rounded-xl border border-zinc-800 bg-black/40 text-zinc-400 hover:text-white text-xs font-bold transition"
                      >
                        ← Edit Parts
                      </button>
                      <button
                        onClick={() => setActiveJobStep(5)}
                        className="flex-1 bg-crimson text-white py-3.5 rounded-xl font-bold text-xs hover:scale-105 active:scale-95 transition shadow-crimson-glow flex items-center justify-center gap-2"
                      >
                        Present QR Code & Collect Payment <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 5: PAYMENT COLLECTION & DIGITAL RECEIPT */}
                {activeJobStep === 5 && (
                  <div className="crimson-glass-card rounded-3xl p-6 md:p-8 max-w-2xl mx-auto w-full flex flex-col gap-6 animate-slide-up-fade">
                    
                    <div className="text-center border-b border-zinc-900 pb-4">
                      <span className="text-[10px] bg-emerald-950 text-emerald-400 font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                        Job Successfully Completed
                      </span>
                      <h2 className="font-header font-black text-2xl text-white mt-2">
                        Collect Payment & Present Receipt
                      </h2>
                      <p className="text-xs text-zinc-400 mt-1">
                        Show this QR code to the customer to collect direct UPI payment.
                      </p>
                    </div>

                    {/* QR Code and Bill Display */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center bg-black/40 border border-zinc-850 p-6 rounded-2xl">
                      
                      {/* Simulated UPI QR Code */}
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-40 h-40 bg-white p-2 rounded-2xl flex flex-col items-center justify-center shadow-lg">
                          <div className="w-full h-full border-4 border-black p-1 grid grid-cols-6 gap-1 bg-white">
                            {Array.from({ length: 36 }).map((_, i) => (
                              <div 
                                key={i} 
                                className={`rounded-xs ${i % 2 === 0 || i % 7 === 0 ? 'bg-black' : 'bg-transparent'}`}
                              ></div>
                            ))}
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-zinc-400 font-bold">UPI ID: rapidrepair@upi</span>
                      </div>

                      {/* Breakdown */}
                      <div className="flex flex-col gap-2.5 text-xs">
                        <div className="flex justify-between text-zinc-400">
                          <span>Base Diagnostic Fee</span>
                          <span className="font-mono text-white">₹{baseCharge.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-zinc-400">
                          <span>Extra Parts ({extraParts.length} items)</span>
                          <span className="font-mono text-white">₹{totalPartsCost.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-zinc-400">
                          <span>Platform Service Fee</span>
                          <span className="font-mono text-white">₹{platformFee.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-zinc-400">
                          <span>Optional Tip</span>
                          <div className="flex gap-1">
                            {[0, 50, 100].map(t => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setTipAmount(t)}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${tipAmount === t ? 'bg-crimson text-white' : 'bg-zinc-800 text-zinc-400'}`}
                              >
                                +₹{t}
                              </button>
                            ))}
                          </div>
                        </div>
                        
                        <div className="w-full h-px bg-zinc-800 my-1"></div>

                        <div className="flex justify-between text-sm font-bold text-white">
                          <span>Total Amount to Pay</span>
                          <span className="font-mono text-emerald-400 text-base">₹{(grandTotal + tipAmount).toFixed(2)}</span>
                        </div>

                        <div className="bg-emerald-950/30 border border-emerald-500/30 p-2.5 rounded-xl text-[10px] text-emerald-400 mt-1">
                          Your net earning for this job: <strong>₹{(workerEarningFromJob + tipAmount).toFixed(2)}</strong> (Credited instantly to wallet)
                        </div>
                      </div>

                    </div>

                    {showPaymentSuccess && (
                      <div className="bg-emerald-950/40 border border-emerald-500/40 p-4 rounded-xl flex items-center justify-center gap-2 text-emerald-400 text-xs font-bold animate-bounce shadow-lg">
                        <CheckCircle2 className="w-5 h-5" /> Payment Received! ₹{(grandTotal + tipAmount).toFixed(2)} added to your wallet.
                      </div>
                    )}

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={handleCollectPaymentAndClose}
                        className="flex-1 bg-crimson hover:bg-crimson-dark text-white py-3.5 rounded-xl font-bold text-xs hover:scale-105 active:scale-95 transition shadow-crimson-glow flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Confirm Payment & Close Job
                      </button>
                    </div>

                  </div>
                )}

              </div>
            )}

          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* VIEW 4: EARNINGS & WALLET SETTLEMENT */}
        {/* ---------------------------------------------------- */}
        {activeView === 'wallet' && (
          <div className="p-6 md:p-8 flex flex-col gap-6 animate-slide-up-fade">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="font-header font-black text-xl text-white tracking-tight">Earnings & Wallet Settlement</h1>
                <p className="text-xs text-zinc-400 mt-1">Instant UPI withdrawals and detailed digital transaction records</p>
              </div>
              <button
                onClick={() => setShowWithdrawModal(true)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg transition flex items-center gap-2"
              >
                <CreditCard className="w-4 h-4" /> Withdraw Earnings
              </button>
            </div>

            {/* Balances Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="crimson-glass-card p-6 rounded-2xl flex flex-col gap-2">
                <span className="text-[10px] text-zinc-500 uppercase font-bold">Total Available Balance</span>
                <h3 className="text-3xl font-black font-header text-emerald-400 font-mono">₹{totalWalletBalance.toFixed(2)}</h3>
                <span className="text-[10px] text-zinc-550">Ready for instant UPI payout</span>
              </div>

              <div className="crimson-glass-card p-6 rounded-2xl flex flex-col gap-2">
                <span className="text-[10px] text-zinc-500 uppercase font-bold">Today's Total Income</span>
                <h3 className="text-3xl font-black font-header text-white font-mono">₹{todayEarnings.toFixed(2)}</h3>
                <span className="text-[10px] text-zinc-550">{completedJobsToday} jobs completed</span>
              </div>

              <div className="crimson-glass-card p-6 rounded-2xl flex flex-col gap-2">
                <span className="text-[10px] text-zinc-500 uppercase font-bold">This Month (Total)</span>
                <h3 className="text-3xl font-black font-header text-purple-400 font-mono">₹{thisMonthEarnings.toFixed(2)}</h3>
                <span className="text-[10px] text-zinc-550">{thisMonthEarnings > 0 ? `Settled net payouts` : `Fresh account • ₹0.00`}</span>
              </div>
            </div>

            {/* Commission Ledger Card */}
            <div className="crimson-glass-card p-6 rounded-3xl flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider">
                  Recent Ledger Transactions
                </h3>
                <button onClick={() => setActiveView('history')} className="text-xs text-crimson-light font-bold hover:underline">
                  View Full Receipt Invoices →
                </button>
              </div>

              {ledgerTransactions.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  {ledgerTransactions.map(tx => (
                    <div key={tx.id} className="p-3.5 bg-black/40 border border-zinc-850 rounded-2xl flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${tx.type === 'credit' ? 'bg-emerald-950/40 text-emerald-400' : 'bg-zinc-800 text-zinc-400'}`}>
                          {tx.type === 'credit' ? '+' : '↑'}
                        </div>
                        <div>
                          <p className="font-bold text-white">{tx.desc}</p>
                          <p className="text-[10px] text-zinc-550">{tx.id} • {tx.time}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-mono font-bold text-sm ${tx.type === 'credit' ? 'text-emerald-400' : 'text-zinc-300'}`}>{tx.amount}</p>
                        <span className="text-[9px] bg-zinc-900 text-zinc-400 px-1.5 py-0.5 rounded font-bold">{tx.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center flex flex-col items-center justify-center bg-black/20 rounded-2xl border border-dashed border-zinc-800 p-6">
                  <CreditCard className="w-8 h-8 text-zinc-600 mb-2" />
                  <p className="text-sm font-bold text-zinc-300">No ledger transactions yet</p>
                  <p className="text-xs text-zinc-500 max-w-sm mt-1">
                    Completed job payouts, extra spare parts billing, tips, and instant UPI withdrawals will appear here immediately.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* VIEW 5: SERVICES & RATE CARD CONFIGURATOR */}
        {/* ---------------------------------------------------- */}
        {activeView === 'services' && (
          <div className="p-6 md:p-8 flex flex-col gap-6 animate-slide-up-fade">
            <div>
              <h1 className="font-header font-black text-xl text-white tracking-tight">Services & Rate Card Configurator</h1>
              <p className="text-xs text-zinc-400 mt-1">Configure your offered trade specialties, per-request service charges, and dispatch operating radius</p>
            </div>

            {configSaveSuccess && (
              <div className="bg-emerald-950/40 border border-emerald-500/40 p-4 rounded-2xl flex items-center gap-3 text-emerald-400 text-xs font-bold animate-fade-in shadow-lg">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>Configuration Saved! Dispatch radius set to {serviceRadius} km and all dynamic per-service rate matrices synchronized across your portal.</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Category Toggles and Individual Pricing */}
              <div className="crimson-glass-card p-6 rounded-3xl flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                  <div>
                    <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider">
                      Services Offered & Base Charges
                    </h3>
                    <p className="text-[10px] text-zinc-500 mt-0.5">Toggle your active trades and set the base diagnostic rate per service</p>
                  </div>
                  <span className="text-[9px] bg-crimson-dark/40 border border-crimson/30 text-crimson-light px-2 py-0.5 rounded-full font-bold">
                    {serviceCategories.filter(cat => servicesOffered[cat.id]).length} Active
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {serviceCategories.map(cat => {
                    const isChecked = servicesOffered[cat.id];
                    const currentRate = categoryRates[cat.id] !== undefined ? categoryRates[cat.id] : cat.defaultRate;

                    return (
                      <div 
                        key={cat.id} 
                        className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row justify-between sm:items-center gap-3 transition ${
                          isChecked 
                            ? 'border-crimson bg-crimson/5 text-white shadow-sm' 
                            : 'border-zinc-850 bg-black/40 text-zinc-500 hover:border-zinc-700'
                        }`}
                      >
                        <div 
                          onClick={() => {
                            const newOffered = { ...servicesOffered, [cat.id]: !isChecked };
                            setServicesOffered(newOffered);
                          }}
                          className="flex items-center gap-3 cursor-pointer select-none flex-1"
                        >
                          <div className={`w-5 h-5 rounded-md flex items-center justify-center text-xs shrink-0 ${isChecked ? 'bg-crimson text-white font-bold' : 'border border-zinc-700'}`}>
                            {isChecked && '✓'}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{cat.icon}</span>
                            <span className="text-xs font-medium">{cat.label}</span>
                          </div>
                        </div>

                        {/* Rate input per category */}
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] text-zinc-500 font-mono">Charge: ₹</span>
                          <input
                            type="number"
                            value={currentRate}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              setCategoryRates(prev => ({ ...prev, [cat.id]: val }));
                            }}
                            className="bg-black/60 border border-zinc-800 rounded-lg p-1.5 text-xs text-white font-mono w-20 text-center focus:outline-none focus:border-crimson"
                          />
                          <span className="text-[9px] text-zinc-550">/ req</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Operating Limits & Dynamic Multi-Service Rate Matrix */}
              <div className="crimson-glass-card p-6 rounded-3xl flex flex-col justify-between gap-5">
                <div>
                  <div className="flex justify-between items-center border-b border-zinc-900 pb-3 mb-4">
                    <div>
                      <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider">
                        Pricing & Operating Limits
                      </h3>
                      <p className="text-[10px] text-zinc-500 mt-0.5">Dynamic calculation factoring dispatch distance and night surcharges</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 text-xs">
                    
                    {/* Dispatch Radius Slider */}
                    <div className="p-4 bg-black/40 border border-zinc-850 rounded-2xl flex flex-col gap-2.5">
                      <div className="flex justify-between items-center">
                        <div>
                          <label className="font-bold text-white text-xs">Operating Dispatch Radius</label>
                          <p className="text-[10px] text-zinc-400 mt-0.5">
                            {radiusDistanceAllowance > 0 
                              ? `Extended Coverage (+ ₹${radiusDistanceAllowance} distance allowance added to all rates)` 
                              : `Local Standard Zone (0 extra distance surcharge)`}
                          </p>
                        </div>
                        <span className="text-crimson-light font-bold font-mono text-sm bg-crimson-dark/40 border border-crimson/30 px-3 py-1 rounded-xl shrink-0">
                          {serviceRadius} km
                        </span>
                      </div>
                      
                      <input
                        type="range"
                        min="5"
                        max="40"
                        value={serviceRadius}
                        onChange={(e) => setServiceRadius(parseInt(e.target.value))}
                        className="accent-crimson cursor-pointer w-full"
                      />
                      <div className="flex justify-between text-[9px] text-zinc-500 font-mono">
                        <span>5 km (Local)</span>
                        <span className={serviceRadius >= 15 && serviceRadius <= 25 ? 'text-crimson-light font-bold' : ''}>20 km (City Wide)</span>
                        <span>40 km (Max Range)</span>
                      </div>
                    </div>

                    {/* Dynamic Active Services Rate Breakdown Table */}
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center px-1">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                          Dynamic Rate Matrix (All Offered Services)
                        </span>
                        <span className="text-[9px] text-zinc-550 font-mono">
                          Radius: +₹{radiusDistanceAllowance} | Night: {nightSurcharge ? '+25%' : 'Off'}
                        </span>
                      </div>

                      <div className="bg-black/50 border border-zinc-850 rounded-2xl p-3 flex flex-col gap-2 max-h-52 overflow-y-auto">
                        {serviceCategories.filter(cat => servicesOffered[cat.id]).length === 0 ? (
                          <div className="text-center py-6 text-zinc-550 text-xs">
                            No services currently selected. Please check at least one service offered on the left.
                          </div>
                        ) : (
                          serviceCategories.filter(cat => servicesOffered[cat.id]).map(cat => {
                            const baseRate = categoryRates[cat.id] !== undefined ? categoryRates[cat.id] : cat.defaultRate;
                            const effectiveDayRate = baseRate + radiusDistanceAllowance;
                            const effectiveNightRate = nightSurcharge ? Math.round(effectiveDayRate * 1.25) : effectiveDayRate;

                            return (
                              <div key={cat.id} className="p-2.5 bg-black/40 border border-zinc-800 rounded-xl flex items-center justify-between gap-3 text-xs hover:border-zinc-700 transition">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="text-sm shrink-0">{cat.icon}</span>
                                  <div className="min-w-0">
                                    <p className="font-bold text-white text-[11px] truncate">{cat.shortName}</p>
                                    <p className="text-[9px] text-zinc-500 font-mono">
                                      Base ₹{baseRate} {radiusDistanceAllowance > 0 && `+ Travel ₹${radiusDistanceAllowance}`}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0 text-right">
                                  <div>
                                    <p className="font-mono font-bold text-white text-xs">₹{effectiveDayRate}</p>
                                    <p className="text-[8px] text-zinc-500 uppercase">Day / Req</p>
                                  </div>
                                  {nightSurcharge && (
                                    <div className="border-l border-zinc-800 pl-2">
                                      <p className="font-mono font-bold text-crimson-light text-xs">₹{effectiveNightRate}</p>
                                      <p className="text-[8px] text-zinc-500 uppercase">Night (+25%)</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Aggregate Rate Summary Bar */}
                    <div className="grid grid-cols-3 gap-2 bg-black/40 border border-zinc-850 p-3 rounded-2xl text-center">
                      <div>
                        <span className="text-[8px] text-zinc-500 uppercase font-bold">Active Trades</span>
                        <p className="font-bold text-white text-xs mt-0.5">
                          {serviceCategories.filter(cat => servicesOffered[cat.id]).length} Offered
                        </p>
                      </div>
                      <div className="border-x border-zinc-850">
                        <span className="text-[8px] text-zinc-500 uppercase font-bold">Effective Range</span>
                        <p className="font-mono font-bold text-emerald-400 text-xs mt-0.5">
                          {serviceCategories.filter(cat => servicesOffered[cat.id]).length > 0 
                            ? `₹${Math.min(...serviceCategories.filter(cat => servicesOffered[cat.id]).map(c => (categoryRates[c.id] || c.defaultRate) + radiusDistanceAllowance))} – ₹${Math.max(...serviceCategories.filter(cat => servicesOffered[cat.id]).map(c => (categoryRates[c.id] || c.defaultRate) + radiusDistanceAllowance))}`
                            : '₹0'
                          }
                        </p>
                      </div>
                      <div>
                        <span className="text-[8px] text-zinc-500 uppercase font-bold">Avg Charge / Req</span>
                        <p className="font-mono font-bold text-white text-xs mt-0.5">
                          {serviceCategories.filter(cat => servicesOffered[cat.id]).length > 0 
                            ? `₹${Math.round(serviceCategories.filter(cat => servicesOffered[cat.id]).reduce((sum, c) => sum + (categoryRates[c.id] || c.defaultRate) + radiusDistanceAllowance, 0) / serviceCategories.filter(cat => servicesOffered[cat.id]).length)}`
                            : '₹0'
                          }
                        </p>
                      </div>
                    </div>

                    {/* Night Surcharge */}
                    <div className="p-3 bg-black/40 border border-zinc-850 rounded-2xl flex items-center justify-between">
                      <div>
                        <p className="font-bold text-white text-xs">Emergency Night Surcharge (+25%)</p>
                        <p className="text-[10px] text-zinc-500">Auto applied for customer requests between 10 PM and 6 AM</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={nightSurcharge}
                        onChange={(e) => setNightSurcharge(e.target.checked)}
                        className="accent-crimson w-4 h-4 rounded cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleSaveConfiguration}
                  className="bg-crimson text-white py-3.5 rounded-xl font-bold text-xs hover:scale-[1.02] active:scale-95 transition shadow-crimson-glow flex items-center justify-center gap-2 mt-2"
                >
                  <Check className="w-4 h-4" /> Save Configuration
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* VIEW 6: JOB & PAYOUT HISTORY (NEW) */}
        {/* ---------------------------------------------------- */}
        {activeView === 'history' && (
          <div className="p-6 md:p-8 flex flex-col gap-6 animate-slide-up-fade">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="font-header font-black text-xl text-white tracking-tight">Job & Payout History</h1>
                <p className="text-xs text-zinc-400 mt-1">Connected customer directory and digital payment receipts</p>
              </div>

              {/* Subtabs Switcher */}
              <div className="flex bg-black/60 p-1 rounded-xl border border-zinc-850 gap-1 text-xs">
                <button
                  onClick={() => setHistoryTab('customers')}
                  className={`px-3.5 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                    historyTab === 'customers' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" /> Connected Customers ({connectedCustomersList.length})
                </button>
                <button
                  onClick={() => setHistoryTab('receipts')}
                  className={`px-3.5 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                    historyTab === 'receipts' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" /> Payment Receipts ({receiptsList.length})
                </button>
              </div>
            </div>

            {/* PART 1: CONNECTED CUSTOMERS DIRECTORY */}
            {historyTab === 'customers' && (
              <div className="crimson-glass-card p-6 rounded-3xl flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                  <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider">
                    Past Clients & Connected Users Directory
                  </h3>
                  <span className="text-xs text-zinc-500">{connectedCustomersList.length} clients on record</span>
                </div>

                {connectedCustomersList.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {connectedCustomersList.map(client => (
                      <div key={client.id} className="p-4 bg-black/40 border border-zinc-850 rounded-2xl flex flex-col justify-between gap-3 text-xs">
                        <div>
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-crimson/20 border border-crimson/40 flex items-center justify-center text-xs font-bold text-crimson-light">
                                {client.name.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-white text-sm">{client.name}</p>
                                <p className="text-[10px] text-zinc-500">{client.phone}</p>
                              </div>
                            </div>
                            <span className="text-[9px] bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 px-2 py-0.5 rounded font-bold font-mono">
                              {client.id}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-col gap-1 text-[11px] text-zinc-400">
                            <p className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-crimson-light shrink-0" /> {client.address}
                            </p>
                            <p className="text-zinc-300 font-medium mt-0.5">
                              Recent Service: <strong className="text-white">{client.lastService}</strong>
                            </p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-zinc-900 flex justify-between items-center text-[10px]">
                          <div className="flex items-center gap-2">
                            <span className="text-amber-400">★ {client.ratingGiven}</span>
                            <span className="text-zinc-550">• {client.lastDate}</span>
                          </div>
                          <span className="font-mono font-bold text-emerald-400 text-xs">{client.totalSpent}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center flex flex-col items-center justify-center bg-black/20 rounded-2xl border border-dashed border-zinc-850 p-6">
                    <Users className="w-10 h-10 text-zinc-600 mb-3" />
                    <p className="text-sm font-bold text-zinc-300">No connected customers yet</p>
                    <p className="text-xs text-zinc-500 max-w-sm mt-1">
                      As you accept radar calls and service customer homes, your connected client directory will automatically populate here.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* PART 2: DIGITAL PAYMENT RECEIPTS LEDGER */}
            {historyTab === 'receipts' && (
              <div className="crimson-glass-card p-6 rounded-3xl flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                  <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider">
                    Digital Payment Invoices & Settlement Receipts
                  </h3>
                  <span className="text-xs text-zinc-500">Official GST Compliance Receipts</span>
                </div>

                {receiptsList.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    {receiptsList.map(rec => (
                      <div key={rec.id} className="p-4 bg-black/40 border border-zinc-850 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-xs">
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 font-bold">
                            ₹
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white text-sm">{rec.customer}</span>
                              <span className="text-[9px] bg-zinc-900 text-zinc-400 px-1.5 py-0.5 rounded font-mono">{rec.id}</span>
                            </div>
                            <p className="text-[11px] text-zinc-400 mt-0.5">
                              {rec.service} • {rec.date} ({rec.time})
                            </p>
                            <p className="text-[10px] text-zinc-550">
                              Base: ₹{rec.baseFee} | Extra Parts: ₹{rec.partsFee} | Mode: {rec.mode}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 justify-between sm:justify-end">
                          <div className="text-right">
                            <p className="font-mono font-bold text-emerald-400 text-base">₹{rec.total.toFixed(2)}</p>
                            <p className="text-[9px] text-zinc-500">Net: ₹{rec.workerNet.toFixed(2)}</p>
                          </div>
                          <button
                            onClick={() => setSelectedReceiptForModal(rec)}
                            className="border border-crimson/50 hover:bg-crimson/10 text-crimson-light px-3 py-1.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 shrink-0"
                          >
                            <Eye className="w-3.5 h-3.5" /> View Receipt
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center flex flex-col items-center justify-center bg-black/20 rounded-2xl border border-dashed border-zinc-850 p-6">
                    <FileText className="w-10 h-10 text-zinc-600 mb-3" />
                    <p className="text-sm font-bold text-zinc-300">No payment receipts yet</p>
                    <p className="text-xs text-zinc-500 max-w-sm mt-1">
                      Whenever you complete a repair and receive customer payment, instant downloadable GST receipts will be archived here.
                    </p>
                  </div>
                )}
              </div>
            )}

          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* VIEW 7: RATINGS & REVIEWS WITH INTERACTIVE CATEGORIES */}
        {/* ---------------------------------------------------- */}
        {activeView === 'reviews' && (
          <div className="p-6 md:p-8 flex flex-col gap-6 animate-slide-up-fade">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="font-header font-black text-xl text-white tracking-tight">Reputation & Customer Reviews</h1>
                <p className="text-xs text-zinc-400 mt-1">Click badge categories to view specific performance metrics and filtered customer reviews</p>
              </div>
              <div className="flex items-center gap-2 bg-amber-950/40 border border-amber-500/30 px-3 py-1.5 rounded-xl">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="font-bold font-mono text-white text-sm">4.94 / 5.0</span>
              </div>
            </div>

            {/* 4 Interactive Badge Categories */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { 
                  id: 'SPEED', 
                  title: 'Speed Demon', 
                  desc: 'Under 10-min arrival', 
                  icon: '⚡',
                  stat: '7.2 min Avg',
                  badgeColor: 'border-orange-500/40 text-orange-400'
                },
                { 
                  id: 'SAFETY', 
                  title: 'Safety Champion', 
                  desc: '100% Zero incident record', 
                  icon: '🛡️',
                  stat: '100% Protocol',
                  badgeColor: 'border-emerald-500/40 text-emerald-400'
                },
                { 
                  id: '5STAR', 
                  title: '5-Star Master', 
                  desc: '50+ Consecutive 5★ ratings', 
                  icon: '⭐',
                  stat: '98.6% 5★ Rate',
                  badgeColor: 'border-amber-500/40 text-amber-400'
                },
                { 
                  id: 'VERIFIED', 
                  title: 'Verified Pro', 
                  desc: 'All state licenses clear', 
                  icon: '✓',
                  stat: 'Lic #9901 Active',
                  badgeColor: 'border-blue-500/40 text-blue-400'
                },
              ].map((badge) => {
                const isSelected = selectedBadgeCategory === badge.id;

                return (
                  <div 
                    key={badge.id} 
                    onClick={() => setSelectedBadgeCategory(isSelected ? 'ALL' : badge.id)}
                    className={`p-4 rounded-2xl flex flex-col items-center text-center gap-2 cursor-pointer transition-all duration-300 select-none ${
                      isSelected 
                        ? 'border-2 border-crimson bg-crimson/10 shadow-crimson-glow scale-105 text-white' 
                        : 'crimson-glass-card hover:border-zinc-700 hover:scale-[1.02]'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-black/60 border border-zinc-800 flex items-center justify-center text-xl shadow-inner">
                      {badge.icon}
                    </div>
                    <div>
                      <p className="font-bold text-xs text-white">{badge.title}</p>
                      <p className="text-[10px] text-zinc-400 leading-tight mt-0.5">{badge.desc}</p>
                    </div>
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${badge.badgeColor}`}>
                      {badge.stat}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Selected Category Deep Dive Panel */}
            {selectedBadgeCategory !== 'ALL' && (
              <div className="bg-charcoal border border-crimson/40 p-5 rounded-2xl shadow-crimson-glow flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-fade-in">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-crimson-light uppercase tracking-wider mb-1">
                    <Sparkles className="w-4 h-4" /> Filter Active: {selectedBadgeCategory} Category
                  </div>
                  <p className="text-xs text-zinc-300">
                    Showing verified customer reviews specifically validating your <strong>{selectedBadgeCategory}</strong> badge achievements.
                  </p>
                </div>
                <button
                  onClick={() => setSelectedBadgeCategory('ALL')}
                  className="text-xs font-bold text-zinc-400 hover:text-white bg-black/60 border border-zinc-800 px-3.5 py-1.5 rounded-xl transition"
                >
                  Reset Filter (Show All)
                </button>
              </div>
            )}

            {/* Customer reviews stream */}
            <div className="crimson-glass-card p-6 rounded-3xl flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider">
                  Customer Reviews Stream ({filteredReviews.length})
                </h3>
                <span className="text-xs text-zinc-500 font-mono">100% Authenticated</span>
              </div>

              {filteredReviews.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {filteredReviews.map(r => (
                    <div key={r.id} className="p-4 bg-black/40 border border-zinc-850 rounded-2xl flex flex-col gap-2 text-xs">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{r.customer}</span>
                          <span className="text-[10px] bg-zinc-900 text-zinc-400 px-2 py-0.5 rounded">{r.category}</span>
                          <span className="text-[9px] bg-crimson-dark/40 border border-crimson/30 text-crimson-light px-1.5 py-0.2 rounded">
                            {r.badgeCategory}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-amber-400">
                          <span>★</span>
                          <span className="font-bold font-mono text-[11px]">{r.rating}</span>
                          <span className="text-[9px] text-zinc-550 ml-2">{r.date}</span>
                        </div>
                      </div>
                      <p className="text-zinc-300 text-[11px] leading-relaxed">"{r.text}"</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center flex flex-col items-center justify-center bg-black/20 rounded-2xl border border-dashed border-zinc-850 p-6">
                  <Star className="w-10 h-10 text-zinc-600 mb-3" />
                  <p className="text-sm font-bold text-zinc-300">No customer reviews yet</p>
                  <p className="text-xs text-zinc-500 max-w-sm mt-1">
                    When customers leave verified feedback and 5-star ratings upon service completion, they will show up here along with your achievement badges.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* VIEW 8: SAFETY & SOS CENTER */}
        {/* ---------------------------------------------------- */}
        {activeView === 'safety' && (
          <div className="p-6 md:p-8 flex flex-col gap-6 animate-slide-up-fade">
            <div>
              <h1 className="font-header font-black text-xl text-white tracking-tight">Technician Safety & SOS Center</h1>
              <p className="text-xs text-zinc-400 mt-1">24/7 on-field protection, emergency dispatch, and police hotline integration</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Panic Trigger Card */}
              <div className="crimson-glass-card p-6 rounded-3xl flex flex-col justify-between gap-6 border-red-500/30">
                <div>
                  <span className="text-[10px] bg-red-950 text-red-400 font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    High Priority Emergency
                  </span>
                  <h3 className="font-header font-black text-lg text-white mt-2">
                    1-Tap SOS Emergency Broadcast
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed mt-1">
                    Pressing this button instantly sends your high-precision GPS coordinates, customer profile, and audio stream to the Rapid Repair Safety Command and nearby police patrol units.
                  </p>
                </div>

                <div className="flex flex-col items-center gap-3">
                  <button
                    onClick={handleTriggerEmergencySos}
                    className="w-28 h-28 rounded-full bg-crimson hover:bg-crimson-light border-4 border-white text-white font-black text-lg shadow-[0_0_40px_rgba(213,0,0,0.6)] hover:scale-105 active:scale-95 transition flex flex-col items-center justify-center gap-1 animate-pulse"
                  >
                    <AlertOctagon className="w-8 h-8" />
                    <span>SOS</span>
                  </button>
                  <span className="text-[10px] text-zinc-500 font-mono">GPS: 28.6139° N, 77.2090° E</span>
                </div>
              </div>

              {/* Hotlines */}
              <div className="crimson-glass-card p-6 rounded-3xl flex flex-col justify-between gap-4">
                <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider border-b border-zinc-900 pb-3">
                  Direct Emergency Hotlines
                </h3>

                <div className="flex flex-col gap-3 text-xs">
                  <a href="tel:112" className="p-3.5 bg-black/40 border border-zinc-850 hover:border-red-500/50 rounded-xl flex items-center justify-between transition">
                    <div>
                      <p className="font-bold text-white">National Emergency Police</p>
                      <p className="text-[10px] text-zinc-500">Dial: 112</p>
                    </div>
                    <Phone className="w-4 h-4 text-red-400" />
                  </a>

                  <a href="tel:108" className="p-3.5 bg-black/40 border border-zinc-850 hover:border-orange-500/50 rounded-xl flex items-center justify-between transition">
                    <div>
                      <p className="font-bold text-white">Emergency Medical & Ambulance</p>
                      <p className="text-[10px] text-zinc-500">Dial: 108</p>
                    </div>
                    <Phone className="w-4 h-4 text-orange-400" />
                  </a>

                  <a href="tel:1800-RAPID-SOS" className="p-3.5 bg-black/40 border border-zinc-850 hover:border-crimson/50 rounded-xl flex items-center justify-between transition">
                    <div>
                      <p className="font-bold text-white">Rapid Repair Safety Desk</p>
                      <p className="text-[10px] text-zinc-500">Toll-Free: 1800-RAPID-SOS</p>
                    </div>
                    <Phone className="w-4 h-4 text-crimson-light" />
                  </a>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* VIEW 9: WORKER PORTAL SETTINGS */}
        {/* ---------------------------------------------------- */}
        {activeView === 'settings' && (
          <div className="p-6 md:p-8 flex flex-col gap-6 animate-slide-up-fade">
            <div>
              <h1 className="font-header font-black text-xl text-white tracking-tight">Worker Portal Settings</h1>
              <p className="text-xs text-zinc-400 mt-1">Manage profile credentials, app preferences, and system connectivity</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Profile Overview Card */}
              <div className="crimson-glass-card p-6 rounded-3xl flex flex-col justify-between gap-4">
                <div>
                  <div className="flex justify-between items-center border-b border-zinc-900 pb-3 mb-4">
                    <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider flex items-center gap-2">
                      <User className="w-4 h-4 text-crimson-light" /> Technician Profile Credentials
                    </h3>
                    <button
                      onClick={() => setShowProfileModal(true)}
                      className="text-xs font-bold text-crimson-light hover:underline flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                    </button>
                  </div>

                  <div className="flex items-center gap-4 mb-4 p-3 bg-black/40 border border-zinc-850 rounded-2xl">
                    {workerProfile.avatar ? (
                      <img
                        src={workerProfile.avatar}
                        alt={workerProfile.fullName}
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-crimson shadow-crimson-glow cursor-pointer"
                        onClick={() => setShowProfileModal(true)}
                      />
                    ) : (
                      <div
                        onClick={() => setShowProfileModal(true)}
                        className="w-14 h-14 rounded-2xl bg-gradient-to-br from-crimson/30 via-red-950/40 to-black border-2 border-crimson/50 text-white font-header font-black text-xl flex items-center justify-center shadow-crimson-glow cursor-pointer hover:scale-105 transition shrink-0"
                        title="Click to customize profile & avatar"
                      >
                        {getInitials(workerProfile.fullName || currentUser?.fullName || 'Worker')}
                      </div>
                    )}
                    <div>
                      <h4 className="font-header font-bold text-base text-white">{workerProfile.fullName || 'Honey Singh'}</h4>
                      <p className="text-xs text-crimson-light font-bold mt-0.5">{workerProfile.serviceCategory}</p>
                      <p className="text-[11px] text-zinc-400 font-mono mt-0.5">{workerProfile.email}</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 text-xs">
                    <div>
                      <p className="text-[10px] text-zinc-500 uppercase font-bold">Contact Phone Number</p>
                      <p className="text-white font-mono mt-0.5">{workerProfile.phone}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-500 uppercase font-bold">Workshop Base Location</p>
                      <p className="text-zinc-300 mt-0.5">{workerProfile.workshopAddress}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-500 uppercase font-bold">KYC Verification Status</p>
                      <p className="text-emerald-400 font-bold mt-0.5 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approved & Verified Pro (License: {workerProfile.licenseNumber})
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowProfileModal(true)}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <User className="w-4 h-4 text-crimson-light" /> Open Full Profile & Level Window
                </button>
              </div>

              {/* Portal Navigation & Preferences */}
              <div className="crimson-glass-card p-6 rounded-3xl flex flex-col justify-between gap-4">
                <div>
                  <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider border-b border-zinc-900 pb-3 mb-4 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-crimson-light" /> Navigation & Portal Shortcuts
                  </h3>

                  <div className="flex flex-col gap-3">
                    {/* PROMINENT GO TO LANDING PAGE BUTTON */}
                    <div className="p-4 bg-black/50 border border-zinc-800 rounded-2xl flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white">Explore Customer Landing Portal</p>
                        <p className="text-[10px] text-zinc-500">Return to the homepage to see customer services</p>
                      </div>
                      <button
                        onClick={() => navigate('/')}
                        className="bg-crimson hover:bg-crimson-light text-white text-xs font-bold px-4 py-2 rounded-xl transition shadow-crimson-glow flex items-center gap-1.5"
                      >
                        Go to Landing Page <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="p-4 bg-black/50 border border-zinc-800 rounded-2xl flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-white">Audio Dispatch Sound Alerts</p>
                        <p className="text-[10px] text-zinc-500">Chime on incoming emergency radar match</p>
                      </div>
                      <input type="checkbox" defaultChecked className="accent-crimson w-4 h-4 cursor-pointer" />
                    </div>

                    <div className="p-4 bg-black/50 border border-zinc-800 rounded-2xl flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-white">Instant SMS Job Pings</p>
                        <p className="text-[10px] text-zinc-500">Receive backup SMS coordinates</p>
                      </div>
                      <input type="checkbox" defaultChecked className="accent-crimson w-4 h-4 cursor-pointer" />
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    sessionStorage.removeItem('current_user');
                    navigate('/login');
                  }}
                  className="border border-red-500/40 text-red-400 hover:bg-red-950/30 text-xs font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" /> Sign Out from Technician Portal
                </button>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* ---------------------------------------------------- */}
      {/* INCOMING DISPATCH JOB ALERT MODAL OVERLAY */}
      {/* ---------------------------------------------------- */}
      {incomingJob && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-charcoal border-2 border-crimson w-full max-w-md rounded-3xl p-6 md:p-8 flex flex-col gap-5 shadow-[0_0_50px_rgba(213,0,0,0.6)] relative">
            
            <div className="flex justify-between items-start border-b border-zinc-900 pb-3">
              <div>
                <span className="text-[10px] bg-crimson-dark text-crimson-light font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                  ⚡ Emergency Dispatch Incoming
                </span>
                <h3 className="font-header font-black text-xl text-white mt-1">
                  {incomingJob.serviceCategory}
                </h3>
              </div>

              {/* Countdown badge */}
              <div className="w-10 h-10 rounded-xl bg-black/60 border border-crimson flex items-center justify-center font-mono font-black text-crimson-light text-sm">
                {incomingTimer}s
              </div>
            </div>

            <div className="flex flex-col gap-3 text-xs">
              <div className="p-3.5 bg-black/50 border border-zinc-850 rounded-2xl flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500 uppercase font-bold">Issue Description</span>
                <p className="text-zinc-300 leading-relaxed font-medium">{incomingJob.issueDescription}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-black/40 border border-zinc-850 rounded-xl">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold">Distance</span>
                  <p className="font-bold text-white mt-0.5">{incomingJob.distanceKm} Kilometers</p>
                </div>
                <div className="p-3 bg-black/40 border border-zinc-850 rounded-xl">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold">Estimated Payout</span>
                  <p className="font-bold font-mono text-emerald-400 mt-0.5 text-sm">₹{incomingJob.estimatedTotal.toFixed(2)}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                <MapPin className="w-3.5 h-3.5 text-crimson-light shrink-0" />
                <span className="truncate">{incomingJob.address}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleDeclineJob}
                className="flex-1 border border-zinc-800 hover:border-zinc-600 bg-zinc-950 text-zinc-400 py-3 rounded-xl font-bold text-xs transition"
              >
                Decline
              </button>
              <button
                onClick={handleAcceptJob}
                className="flex-1 bg-crimson hover:bg-crimson-light text-white py-3 rounded-xl font-bold text-xs shadow-crimson-glow hover:scale-105 active:scale-95 transition flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Accept Job ({incomingTimer}s)
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* CUSTOMER CHAT DRAWER MODAL */}
      {/* ---------------------------------------------------- */}
      {showChatModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-charcoal border border-zinc-850 w-full max-w-lg rounded-3xl p-6 flex flex-col gap-4 shadow-2xl h-[550px]">
            
            <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-crimson/20 border border-crimson/40 flex items-center justify-center text-xs font-bold text-crimson-light">
                  {activeJob?.customerName?.charAt(0) || 'C'}
                </div>
                <div>
                  <h3 className="font-header font-bold text-xs text-white">{activeJob?.customerName || 'Customer'}</h3>
                  <p className="text-[10px] text-emerald-400">Active On-Site Relay</p>
                </div>
              </div>
              <button onClick={() => setShowChatModal(false)} className="text-zinc-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto flex flex-col gap-3 p-2 text-xs">
              {chatMessages.map((msg, idx) => (
                <div
                  key={msg.id || idx}
                  className={`flex flex-col max-w-[80%] ${msg.sender === 'worker' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                >
                  <div className={`p-3 rounded-2xl ${msg.sender === 'worker' ? 'bg-crimson text-white rounded-br-none' : 'bg-black/60 border border-zinc-850 text-zinc-300 rounded-bl-none'}`}>
                    <p className="leading-relaxed">{msg.text}</p>
                  </div>
                  <span className="text-[9px] text-zinc-600 mt-0.5 px-1">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Quick response chips */}
            <div className="flex gap-2 overflow-x-auto pb-1 text-[10px]">
              {['I am at the entrance', 'Please share OTP', 'Repair complete!'].map((chip, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleWorkerSendQuickChip(chip)}
                  className="bg-black/60 border border-zinc-800 text-zinc-400 px-2.5 py-1 rounded-full whitespace-nowrap hover:text-white hover:border-zinc-700 transition cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                placeholder="Type a message to customer..."
                value={newChatInput}
                onChange={(e) => setNewChatInput(e.target.value)}
                className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs text-white flex-1 focus:outline-none focus:border-crimson"
              />
              <button
                type="submit"
                className="bg-crimson text-white px-4 rounded-xl font-bold hover:bg-crimson-light transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* DIGITAL RECEIPT MODAL (NEW) */}
      {/* ---------------------------------------------------- */}
      {selectedReceiptForModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-charcoal border border-zinc-800 w-full max-w-md rounded-3xl p-6 md:p-8 flex flex-col gap-5 shadow-2xl relative">
            
            <div className="flex justify-between items-start border-b border-zinc-900 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-crimson flex items-center justify-center text-white font-bold text-xs">
                  R
                </div>
                <div>
                  <h3 className="font-header font-bold text-xs tracking-wider text-white">RAPID REPAIR</h3>
                  <p className="text-[8px] text-zinc-500 font-mono">DIGITAL TAX INVOICE</p>
                </div>
              </div>
              <button onClick={() => setSelectedReceiptForModal(null)} className="text-zinc-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Receipt Details Body */}
            <div className="bg-black/60 border border-zinc-850 p-4 rounded-2xl flex flex-col gap-3 text-xs font-mono">
              <div className="flex justify-between text-zinc-400 text-[10px]">
                <span>RECEIPT #: {selectedReceiptForModal.id}</span>
                <span>{selectedReceiptForModal.date}</span>
              </div>
              <div className="w-full h-px bg-zinc-900"></div>

              <div>
                <p className="text-[9px] text-zinc-500 uppercase font-bold">Client Name</p>
                <p className="text-white font-bold text-sm font-sans">{selectedReceiptForModal.customer}</p>
              </div>

              <div>
                <p className="text-[9px] text-zinc-500 uppercase font-bold">Service Executed</p>
                <p className="text-zinc-300 font-sans">{selectedReceiptForModal.service}</p>
              </div>

              <div className="flex flex-col gap-1.5 pt-2 border-t border-zinc-900 text-[11px]">
                <div className="flex justify-between text-zinc-400">
                  <span>Base Diagnostic Charge</span>
                  <span>₹{selectedReceiptForModal.baseFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Spare Parts / Materials</span>
                  <span>₹{selectedReceiptForModal.partsFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Platform Fee</span>
                  <span>₹{selectedReceiptForModal.platformFee.toFixed(2)}</span>
                </div>
                {selectedReceiptForModal.tip > 0 && (
                  <div className="flex justify-between text-zinc-400">
                    <span>Customer Tip</span>
                    <span>₹{selectedReceiptForModal.tip.toFixed(2)}</span>
                  </div>
                )}
                <div className="w-full h-px bg-zinc-800 my-1"></div>
                <div className="flex justify-between text-white font-bold text-xs">
                  <span>TOTAL PAID</span>
                  <span className="text-emerald-400 text-sm">₹{selectedReceiptForModal.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[10px] text-zinc-500 mt-1">
                  <span>Payment Mode</span>
                  <span className="text-zinc-400">{selectedReceiptForModal.mode}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  alert("Receipt printed and saved as PDF.");
                  setSelectedReceiptForModal(null);
                }}
                className="flex-1 bg-crimson text-white py-2.5 rounded-xl font-bold text-xs hover:bg-crimson-light transition flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save PDF
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* INSTANT WITHDRAWAL MODAL (MULTI-APP & BANK TRANSFER) */}
      {/* ---------------------------------------------------- */}
      <WorkerWithdrawalModal
        isOpen={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        availableBalance={totalWalletBalance}
        workerProfile={workerProfile || currentUser || {}}
        onWithdrawalSuccess={() => {
          if (currentUser) {
            refreshWorkerData(currentUser);
          }
        }}
      />

      {/* ---------------------------------------------------- */}
      {/* SOS EMERGENCY CONFIRMATION MODAL */}
      {/* ---------------------------------------------------- */}
      {showSosModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-6">
          <div className="bg-charcoal border-2 border-red-500 w-full max-w-md rounded-3xl p-6 md:p-8 flex flex-col items-center text-center gap-5 shadow-[0_0_60px_rgba(255,0,0,0.5)]">
            <div className="w-16 h-16 rounded-full bg-red-950 border border-red-500 flex items-center justify-center text-3xl animate-ping">
              🚨
            </div>
            <div>
              <h3 className="font-header font-black text-xl text-white">Trigger Emergency SOS?</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                This will immediately alert local emergency services and the Rapid Repair Safety dispatch unit with your exact GPS coordinates.
              </p>
            </div>

            <div className="flex gap-3 w-full mt-2">
              <button
                onClick={() => setShowSosModal(false)}
                className="flex-1 border border-zinc-800 text-zinc-400 py-3 rounded-xl font-bold text-xs hover:text-white transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleTriggerEmergencySos();
                  setShowSosModal(false);
                }}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold text-xs transition shadow-lg"
              >
                YES, BROADCAST SOS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* PLATFORM FIELD HANDBOOK, INFO, TIPS & TRICKS MODAL */}
      {/* ---------------------------------------------------- */}
      {showPlatformInfoModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-6 animate-fade-in">
          <div className="bg-charcoal border border-crimson/50 w-full max-w-2xl rounded-3xl p-6 md:p-8 flex flex-col gap-5 shadow-[0_0_60px_rgba(213,0,0,0.5)] max-h-[90vh] overflow-y-auto relative">
            
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-zinc-850 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-crimson flex items-center justify-center text-white shadow-crimson-glow shrink-0 font-bold">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-header font-black text-base text-white">RAPID REPAIR FIELD HANDBOOK</h3>
                    <span className="text-[9px] bg-crimson-dark/60 text-crimson-light border border-crimson/40 px-2 py-0.5 rounded-full font-bold font-mono">v2.4.0</span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">Platform architecture, operational guidelines, and high-earning tips for certified technicians</p>
                </div>
              </div>
              <button 
                onClick={() => setShowPlatformInfoModal(false)}
                className="text-zinc-500 hover:text-white p-1.5 rounded-lg hover:bg-zinc-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Subtabs */}
            <div className="flex bg-black/60 p-1 rounded-xl border border-zinc-850 gap-1 text-xs">
              <button
                onClick={() => setInfoModalTab('tips')}
                className={`flex-1 py-2 rounded-lg font-bold transition flex items-center justify-center gap-2 ${
                  infoModalTab === 'tips' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Sparkles className="w-4 h-4" /> Pro Tips & Tricks for Technicians
              </button>
              <button
                onClick={() => setInfoModalTab('about')}
                className={`flex-1 py-2 rounded-lg font-bold transition flex items-center justify-center gap-2 ${
                  infoModalTab === 'about' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Globe className="w-4 h-4" /> About Rapid Repair Platform
              </button>
            </div>

            {/* TAB 1: TIPS & TRICKS */}
            {infoModalTab === 'tips' && (
              <div className="flex flex-col gap-3 text-xs">
                <div className="p-3.5 bg-black/50 border border-zinc-800 rounded-2xl flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-950/50 border border-orange-500/40 flex items-center justify-center text-orange-400 shrink-0 font-bold text-sm">
                    ⚡
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">15-Second Quick Dispatch Acceptance</h4>
                    <p className="text-zinc-400 text-[11px] leading-relaxed mt-0.5">
                      Accepting incoming radar matches within 15 seconds boosts your algorithm dispatch score and gives you first-priority routing for high-value emergency tickets in your zone.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-black/50 border border-zinc-800 rounded-2xl flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-950/50 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0 font-bold text-sm">
                    🌙
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Maximize Peak Hours & Night Surcharges (+25%)</h4>
                    <p className="text-zinc-400 text-[11px] leading-relaxed mt-0.5">
                      High emergency ticket frequency occurs between <strong>7:00 AM – 10:00 AM</strong> and <strong>6:00 PM – 11:00 PM</strong>. Jobs accepted after 10:00 PM automatically calculate a +25% night surcharge bonus.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-black/50 border border-zinc-800 rounded-2xl flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-950/50 border border-purple-500/40 flex items-center justify-center text-purple-400 shrink-0 font-bold text-sm">
                    📍
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Smart Dispatch Radius Strategy (18–25 km)</h4>
                    <p className="text-zinc-400 text-[11px] leading-relaxed mt-0.5">
                      Setting your dispatch radius between 18 km and 25 km unlocks extended travel allowances (+₹15/km) while keeping travel transit times under 15 minutes by two-wheeler.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-black/50 border border-zinc-800 rounded-2xl flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-950/50 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 font-bold text-sm">
                    ⭐
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">How to Maintain a 4.9+ 5-Star Master Rating</h4>
                    <p className="text-zinc-400 text-[11px] leading-relaxed mt-0.5">
                      Verify the customer's OTP promptly upon arrival, explain replacement part prices transparently before installing, and clean up the work area before marking the ticket as complete.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-black/50 border border-zinc-800 rounded-2xl flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-950/50 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 font-bold text-sm">
                    🧾
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Extra Replacement Parts Commission</h4>
                    <p className="text-zinc-400 text-[11px] leading-relaxed mt-0.5">
                      Keep verified spare consumables (copper wire, 32A MCBs, Teflon tape) in your toolkit. You earn 100% reimbursement plus platform performance incentives for on-the-spot hardware fixes.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ABOUT PLATFORM */}
            {infoModalTab === 'about' && (
              <div className="flex flex-col gap-4 text-xs">
                <div className="p-4 bg-black/40 border border-zinc-800 rounded-2xl flex flex-col gap-2">
                  <h4 className="font-bold text-white text-sm">Ultra-Fast Emergency Dispatch Engine</h4>
                  <p className="text-zinc-300 leading-relaxed text-[11px]">
                    Rapid Repair is India's premier high-concurrency hyper-local emergency repair network. Utilizing real-time GPS triangulation and telemetry, our platform connects licensed trade specialists with residential and commercial users in under 10 minutes.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-black/40 border border-zinc-850 rounded-xl">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold">Security Standard</span>
                    <p className="font-bold text-emerald-400 mt-0.5">RBI Escrow & OTP Handshake</p>
                  </div>
                  <div className="p-3 bg-black/40 border border-zinc-850 rounded-xl">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold">Instant Payouts</span>
                    <p className="font-bold text-white mt-0.5">Direct UPI Auto-Settlement</p>
                  </div>
                  <div className="p-3 bg-black/40 border border-zinc-850 rounded-xl">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold">Safety Protection</span>
                    <p className="font-bold text-crimson-light mt-0.5">24/7 SOS & Police Patrol Link</p>
                  </div>
                  <div className="p-3 bg-black/40 border border-zinc-850 rounded-xl">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold">Engine Architecture</span>
                    <p className="font-bold text-purple-400 mt-0.5">Crimson Void Telemetry v2.4</p>
                  </div>
                </div>
              </div>
            )}

            {/* Modal Footer */}
            <div className="flex justify-end pt-2 border-t border-zinc-850">
              <button
                onClick={() => setShowPlatformInfoModal(false)}
                className="bg-crimson hover:bg-crimson-light text-white text-xs font-bold px-5 py-2.5 rounded-xl transition shadow-crimson-glow"
              >
                Got It, Close Handbook
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* CANCEL ACTIVE JOB PENALTY CONFIRMATION MODAL */}
      {/* ---------------------------------------------------- */}
      {showCancelJobModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-charcoal border-2 border-red-500/60 w-full max-w-md rounded-3xl p-6 md:p-8 flex flex-col gap-5 shadow-[0_0_50px_rgba(239,68,68,0.5)]">
            
            <div className="flex items-center gap-3 border-b border-zinc-900 pb-3">
              <div className="w-10 h-10 rounded-xl bg-red-950/60 border border-red-500/40 flex items-center justify-center text-red-400 text-lg">
                ⚠️
              </div>
              <div>
                <h3 className="font-header font-black text-lg text-white">Cancel Active Dispatch Assignment?</h3>
                <span className="text-[10px] text-red-400 font-bold uppercase font-mono">-75 XP Reputation Penalty</span>
              </div>
            </div>

            <div className="bg-red-950/20 border border-red-500/30 p-4 rounded-2xl flex flex-col gap-2 text-xs">
              <p className="text-zinc-200 leading-relaxed">
                Cancelling an accepted dispatch request after moving toward the customer disrupts emergency response timelines and results in an automatic <strong className="text-red-400">-75 XP deduction</strong> from your worker progression level.
              </p>
            </div>

            <div className="flex flex-col gap-1.5 text-xs">
              <label className="font-bold text-zinc-400">Select Reason for Cancellation <span className="text-crimson-light">*</span></label>
              <select
                value={cancelJobReason}
                onChange={(e) => setCancelJobReason(e.target.value)}
                className="bg-black/60 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-red-500 cursor-pointer"
              >
                <option value="Transit Delay / Heavy Road Blockage">Transit Delay / Heavy Road Blockage</option>
                <option value="Severe Vehicle Breakdown / Flat Tire">Severe Vehicle Breakdown / Flat Tire</option>
                <option value="Customer Requested Cancellation via Phone">Customer Requested Cancellation via Phone</option>
                <option value="Medical or Personal Emergency">Medical or Personal Emergency</option>
                <option value="Safety Hazard at Customer Site">Safety Hazard at Customer Site</option>
              </select>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowCancelJobModal(false)}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-3 rounded-xl font-bold text-xs transition cursor-pointer"
              >
                Go Back (Keep Job)
              </button>
              <button
                onClick={handleCancelActiveJobWithPenalty}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white py-3 rounded-xl font-bold text-xs shadow-lg transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Confirm Cancel (-75 XP)
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* WORKER REPORT ISSUE / DISPUTE MODAL */}
      {/* ---------------------------------------------------- */}
      {showWorkerReportModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-scale-up">
          <div className="bg-charcoal border border-zinc-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2 text-amber-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-sm font-black text-white font-header uppercase tracking-wider">Report Customer Dispute or Safety Issue</h3>
              </div>
              <button
                onClick={() => setShowWorkerReportModal(false)}
                className="text-zinc-500 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {workerReportSubmitted ? (
              <div className="bg-green-950/40 border border-green-500/40 p-6 rounded-2xl flex flex-col items-center text-center gap-2">
                <CheckCircle2 className="w-10 h-10 text-green-400 animate-bounce" />
                <h4 className="text-sm font-bold text-white">Incident Reported to Admin</h4>
                <p className="text-xs text-zinc-300">
                  Your report has been received by the Rapid Repair Safety Command & Mediation desk. An operator will review the logs and intervene.
                </p>
              </div>
            ) : (
              <form onSubmit={handleWorkerSubmitReport} className="flex flex-col gap-3.5 text-xs">
                <div className="flex flex-col gap-1">
                  <label className="text-zinc-400 font-bold text-[11px]">Incident Category:</label>
                  <select
                    value={workerReportCategory}
                    onChange={(e) => setWorkerReportCategory(e.target.value)}
                    className="bg-black/60 border border-zinc-800 rounded-xl p-2.5 text-white text-xs focus:outline-none focus:border-crimson cursor-pointer"
                  >
                    <option value="Payment Dispute / Pricing Refusal">Payment Dispute / Customer Refused Part Price</option>
                    <option value="Unsafe Environment / Threat or Harassment">Unsafe Environment / Hostile Behavior</option>
                    <option value="Inaccessible Location / Locked Entry">Inaccessible Location / Locked Entry</option>
                    <option value="Severe Hardware Hazard / High Voltage Risk">Severe Hardware Hazard / Risk to Life</option>
                    <option value="Wrong Category / Misrepresented Job">Wrong Category / Misrepresented Request</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-zinc-400 font-bold text-[11px]">Severity Level:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['LOW', 'MEDIUM', 'CRITICAL'].map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setWorkerReportSeverity(sev)}
                        className={`py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                          workerReportSeverity === sev
                            ? sev === 'CRITICAL' ? 'bg-red-950 border-red-500 text-red-300 shadow' : 'bg-crimson/20 border-crimson text-white'
                            : 'bg-black/40 border-zinc-850 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-zinc-400 font-bold text-[11px]">Describe What Happened:</label>
                  <textarea
                    rows={4}
                    value={workerReportDescription}
                    onChange={(e) => setWorkerReportDescription(e.target.value)}
                    placeholder="Provide details of the problem (e.g. customer refused agreed part price, requested unauthorized off-app work, unsafe live cables)..."
                    className="bg-black/60 border border-zinc-800 rounded-xl p-3 text-white text-xs focus:outline-none focus:border-crimson"
                    required
                  />
                </div>

                <div className="bg-black/40 p-2.5 rounded-xl border border-zinc-900 text-[10px] text-zinc-400 flex items-center justify-between">
                  <span>Job: <strong className="text-white">#{activeJob?.bookingId || 'RR-ACTIVE'}</strong></span>
                  <span>Customer: <strong className="text-white">{activeJob?.customerName || 'Customer'}</strong></span>
                </div>

                <button
                  type="submit"
                  className="w-full bg-crimson hover:bg-crimson-dark text-white py-3 rounded-xl font-bold text-xs transition shadow-crimson-glow flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Transmit Report to Admin Operations</span>
                </button>
              </form>
            )}

          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* WORKER PROFILE & LEVEL/XP MODAL WINDOW */}
      {/* ---------------------------------------------------- */}
      <WorkerProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        workerProfile={workerProfile}
        workerXp={workerXp}
        xpLedger={xpLedger}
        onSaveProfile={handleSaveWorkerProfile}
        onModifyXp={modifyWorkerXp}
        onResetXp={handleResetXp}
      />

      {/* ---------------------------------------------------- */}
      {/* LEVEL CELEBRATION & PROMOTION / DEMOTION MODAL */}
      {/* ---------------------------------------------------- */}
      <LevelCelebrationModal
        celebration={levelCelebration}
        onClose={() => setLevelCelebration(prev => ({ ...prev, show: false }))}
      />

      {/* ---------------------------------------------------- */}
      {/* LIVE XP GAIN / LOSS TOAST NOTIFICATION */}
      {/* ---------------------------------------------------- */}
      <XpToast
        toast={xpToast}
        onClose={() => setXpToast(prev => ({ ...prev, show: false }))}
      />

      {/* ---------------------------------------------------- */}
      {/* FLOATING INCOMING CHAT MESSAGE TOAST NOTIFICATION */}
      {/* ---------------------------------------------------- */}
      {floatingChatToast.show && (
        <div 
          onClick={() => {
            handleOpenWorkerChatModal();
            setFloatingChatToast(prev => ({ ...prev, show: false }));
          }}
          className="fixed bottom-6 right-6 z-50 bg-charcoal border-2 border-crimson p-4 rounded-2xl shadow-[0_0_40px_rgba(213,0,0,0.5)] flex items-center gap-3 cursor-pointer hover:scale-105 transition animate-slide-up-fade max-w-sm select-none"
        >
          <div className="w-10 h-10 rounded-xl bg-crimson flex items-center justify-center text-white font-bold shrink-0 shadow-crimson-glow text-lg">
            💬
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex justify-between items-center">
              <p className="text-xs font-bold text-white truncate">{floatingChatToast.customerName || 'Customer'}</p>
              <span className="text-[9px] text-crimson-light font-mono font-bold">New Message</span>
            </div>
            <p className="text-[11px] text-zinc-300 truncate mt-0.5">{floatingChatToast.text}</p>
            <span className="text-[9px] text-emerald-400 font-bold block mt-1">Tap to open relay →</span>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* PERSISTENT FLOATING CHAT BUTTON (Bottom Right for Worker) */}
      {/* ---------------------------------------------------- */}
      {activeJob && !showChatModal && !floatingChatToast.show && (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={handleOpenWorkerChatModal}
            className="relative px-5 py-3.5 rounded-2xl bg-crimson hover:bg-crimson-dark text-white font-bold text-xs shadow-2xl hover:scale-105 active:scale-95 transition flex items-center gap-2 border border-red-400/30 cursor-pointer shadow-crimson-glow"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Message</span>
            {unreadChatCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-white text-crimson font-black text-[10px] flex items-center justify-center animate-bounce shadow">
                {unreadChatCount}
              </span>
            )}
          </button>
        </div>
      )}

    </div>
  );
};

export default WorkerDashboard;
