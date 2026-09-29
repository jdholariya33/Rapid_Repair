import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Wrench, User, Mail, Phone, MapPin, Search, Grid, FileText, 
  AlertTriangle, Gift, Settings, Menu, X, ArrowRight, Star, 
  Send, HelpCircle, ShieldAlert, CheckCircle2, Clock, LogOut, MessageSquare, Camera, Maximize2, Minimize2, Plus, 
  Minus, Globe, Palette, ShieldCheck, CreditCard, Bell, Key, Trash2, Smartphone, Radio, ArrowLeft, ExternalLink
} from 'lucide-react';
import { 
  subscribeToSyncEvents, 
  cancelServiceBooking, 
  isAlexAccount, 
  getInitials,
  getChatMessagesForBooking,
  sendChatMessageForBooking,
  getUnreadChatCountForBooking,
  markChatAsReadForBooking
} from '../utils/syncHub';

// Faculty Demo Records for Alex Guru
const ALEX_DEMO_REPORTS = [
  { id: 'rep_101', category: 'Electrical', desc: 'Main fuse box overheating test', status: 'Approved', date: 'Aug 26, 2026' },
  { id: 'rep_102', category: 'Plumbing', desc: 'Pressure valve structural safety audit', status: 'In Progress', date: 'Aug 25, 2026' },
  { id: 'rep_103', category: 'AC Repair', desc: 'Coolant leakage and sensor log check', status: 'Resolved', date: 'Aug 24, 2026' },
  { id: 'rep_104', category: 'Electrical', desc: 'Ground wire leak voltage analysis', status: 'Under Review', date: 'Aug 23, 2026' },
  { id: 'rep_105', category: 'Plumbing', desc: 'Drain flow capacity audit', status: 'In Progress', date: 'Aug 22, 2026' },
  { id: 'rep_106', category: 'Carpentry', desc: 'Hinge fatigue structural review', status: 'Approved', date: 'Aug 21, 2026' },
  { id: 'rep_107', category: 'Appliance', desc: 'Smart thermostat sensor calibrations', status: 'Resolved', date: 'Aug 20, 2026' },
  { id: 'rep_108', category: 'Gardening', desc: 'Municipal root line clearing check', status: 'Under Review', date: 'Aug 19, 2026' },
  { id: 'rep_109', category: 'Electrical', desc: 'Emergency backup battery audit', status: 'In Progress', date: 'Aug 18, 2026' },
  { id: 'rep_110', category: 'AC Repair', desc: 'Condenser exhaust airflow test', status: 'Resolved', date: 'Aug 17, 2026' },
  { id: 'rep_111', category: 'Cleaning', desc: 'Full warehouse chemical sanitation audit', status: 'Approved', date: 'Aug 16, 2026' }
];

const ALEX_DEMO_REQUESTS = [
  { id: 'req_3928', category: 'Electrical', desc: 'Main fuse box short circuit spark', status: 'Completed', tech: 'Honey Singh', date: 'Today' },
  { id: 'req_3929', category: 'Plumbing', desc: 'Pinhole crack leaks in copper mainline', status: 'Completed', tech: 'Amit Sharma', date: 'Today' },
  { id: 'req_3930', category: 'AC Repair', desc: 'Compressor thermal overload trip', status: 'Completed', tech: 'Vikram Patel', date: 'Today' },
  { id: 'req_3931', category: 'Gardening', desc: 'Storm damage trunk removal', status: 'Completed', tech: 'Suresh Mehta', date: 'Yesterday' },
  { id: 'req_3932', category: 'Carpentry', desc: 'Broken kitchen drawer realignment', status: 'Completed', tech: 'Rohan Shah', date: 'Yesterday' },
  { id: 'req_3933', category: 'Cleaning', desc: 'Post-construction sanitation', status: 'Completed', tech: 'Ananya Joshi', date: 'Aug 24, 2026' },
  { id: 'req_3934', category: 'Painting', desc: 'Living room damp sealing coat', status: 'Completed', tech: 'Neha Gupta', date: 'Aug 23, 2026' },
  { id: 'req_3935', category: 'Appliance', desc: 'Induction stove glass replacement', status: 'Completed', tech: 'Arjun Reddy', date: 'Aug 22, 2026' },
  { id: 'req_3936', category: 'AC Repair', desc: 'AC filter wash & blower cleaning', status: 'Completed', tech: 'Jyothi Rani', date: 'Aug 21, 2026' },
  { id: 'req_3937', category: 'Plumbing', desc: 'Kitchen sink trap blockage clearing', status: 'Completed', tech: 'Vinay Prasad', date: 'Aug 20, 2026' },
  { id: 'req_3938', category: 'Electrical', desc: 'Emergency backup battery swap', status: 'Completed', tech: 'Dinesh Nair', date: 'Aug 19, 2026' },
  { id: 'req_3939', category: 'Gardening', desc: 'Lawn trimming and weed spray', status: 'Completed', tech: 'Kavita Iyer', date: 'Aug 18, 2026' },
  { id: 'req_3940', category: 'Cleaning', desc: 'Living room deep steam wash', status: 'Completed', tech: 'Asha Bhosle', date: 'Aug 17, 2026' }
];

const ALEX_DEMO_REWARDS = [
  { id: 'rew_1', title: '₹150 Emergency Discount Voucher', code: 'EMERGENCY150', desc: 'Get ₹150 off any emergency service dispatch charge.' },
  { id: 'rew_2', title: 'Free AC Safety & Overload Audit', code: 'ACFREEAUDIT', desc: 'Complimentary sensor check for your split AC unit.' },
  { id: 'rew_3', title: '15% Off Furniture Assembly & Carpentry', code: 'CARPENTER15', desc: 'Valid on cabinet hinge replacements & realignments.' },
  { id: 'rew_4', title: 'Plumbing Checkup Voucher (Zero Fee)', code: 'PLUMBWRENCH', desc: 'Waives the diagnostic matching fee on pipeline audits.' },
  { id: 'rew_5', title: '₹200 Gardening Upgrade Package', code: 'GREENLEAF', desc: 'Complimentary weed treatment with any lawn mowing task.' }
];

const ALEX_DEMO_RECEIPTS = [
  { id: 'rec_8293', category: 'Plumbing', tech: 'Amit Sharma', amount: '₹450.00', date: 'Aug 20, 2026', status: 'Paid via UPI' },
  { id: 'rec_8294', category: 'AC Repair', tech: 'Vikram Patel', amount: '₹1,200.00', date: 'Aug 18, 2026', status: 'Paid via NetBanking' },
  { id: 'rec_8295', category: 'Electrical', tech: 'Rajesh Kumar', amount: '₹850.00', date: 'Aug 15, 2026', status: 'Paid via UPI' },
  { id: 'rec_8296', category: 'Cleaning', tech: 'Ananya Joshi', amount: '₹1,500.00', date: 'Aug 12, 2026', status: 'Paid via Card' },
  { id: 'rec_8297', category: 'Gardening', tech: 'Suresh Mehta', amount: '₹350.05', date: 'Aug 10, 2026', status: 'Paid via Cash' },
  { id: 'rec_8298', category: 'Carpentry', tech: 'Rohan Shah', amount: '₹600.00', date: 'Aug 08, 2026', status: 'Paid via UPI' },
  { id: 'rec_8299', category: 'Appliance', tech: 'Arjun Reddy', amount: '₹750.00', date: 'Aug 05, 2026', status: 'Paid via UPI' },
  { id: 'rec_8300', category: 'Painting', tech: 'Neha Gupta', amount: '₹2,200.00', date: 'Aug 02, 2026', status: 'Paid via UPI' },
  { id: 'rec_8301', category: 'Electrical', tech: 'Dinesh Nair', amount: '₹950.00', date: 'Jul 30, 2026', status: 'Paid via NetBanking' },
  { id: 'rec_8302', category: 'AC Repair', tech: 'Kirti Verma', amount: '₹1,100.00', date: 'Jul 28, 2026', status: 'Paid via Card' },
  { id: 'rec_8303', category: 'Plumbing', tech: 'Vinay Prasad', amount: '₹550.00', date: 'Jul 25, 2026', status: 'Paid via UPI' },
  { id: 'rec_8304', category: 'Gardening', tech: 'Kavita Iyer', amount: '₹400.00', date: 'Jul 22, 2026', status: 'Paid via Cash' }
];

const ALEX_DEMO_HISTORY = [
  { id: 'hist_1', title: 'AC Condenser Blower Clean', tech: 'Vikram Patel', date: 'Aug 18, 2026', status: 'Completed' },
  { id: 'hist_2', title: 'Kitchen Drain P-Trap Clean', tech: 'Amit Sharma', date: 'Aug 12, 2026', status: 'Completed' },
  { id: 'hist_3', title: 'Living Room Outlet Swap', tech: 'Rajesh Kumar', date: 'Aug 10, 2026', status: 'Completed' },
  { id: 'hist_4', title: 'Full Bathroom Deep Clean', tech: 'Ananya Joshi', date: 'Aug 05, 2026', status: 'Completed' },
  { id: 'hist_5', title: 'Main Lawn Trimming', tech: 'Suresh Mehta', date: 'Aug 02, 2026', status: 'Completed' },
  { id: 'hist_6', title: 'Main Gate Bolt Realignment', tech: 'Rohan Shah', date: 'Jul 30, 2026', status: 'Completed' },
  { id: 'hist_7', title: 'Oven Grill Diagnostic', tech: 'Arjun Reddy', date: 'Jul 28, 2026', status: 'Completed' },
  { id: 'hist_8', title: 'Ceiling Patch Waterproofing', tech: 'Neha Gupta', date: 'Jul 25, 2026', status: 'Completed' },
  { id: 'hist_9', title: 'Switchboard Wire Recalibration', tech: 'Dinesh Nair', date: 'Jul 22, 2026', status: 'Completed' },
  { id: 'hist_10', title: 'Refrigerator Fan Dusting', tech: 'Gagan Deep', date: 'Jul 20, 2026', status: 'Completed' },
  { id: 'hist_11', title: 'Water Pump Gasket Replacement', tech: 'Vinay Prasad', date: 'Jul 18, 2026', status: 'Completed' },
  { id: 'hist_12', title: 'Backyard Weed Clearing Audit', tech: 'Kavita Iyer', date: 'Jul 15, 2026', status: 'Completed' }
];

const ALEX_DEMO_AI_LOGS = [
  { id: 'log_01', date: 'Aug 27, 2026 • 9:30 AM', query: 'Electrical sparking inside outlet', reply: 'High hazard risk. Immediately switch off main circuit breaker. Do not touch.' },
  { id: 'log_02', date: 'Aug 26, 2026 • 2:15 PM', query: 'AC unit dripping water indoors', reply: 'Drain pipe block. Clear the water pipe exit. Power off unit.' },
  { id: 'log_03', date: 'Aug 25, 2026 • 11:30 AM', query: 'Main valve plumbing crack leak', reply: 'Shut municipal valve. Wrap leak with PVC weld tape immediately.' },
  { id: 'log_04', date: 'Aug 24, 2026 • 5:40 PM', query: 'Strong kitchen LPG gas odor', reply: 'Open all windows immediately. Do not touch switchboards. Evacuate.' },
  { id: 'log_05', date: 'Aug 23, 2026 • 1:10 PM', query: 'Lawn pump vibration noise', reply: 'Check motor gasket seating. Ensure no pebbles are stuck in impeller.' },
  { id: 'log_06', date: 'Aug 22, 2026 • 4:20 PM', query: 'Wooden drawer drawer sliders stuck', reply: 'Clean tracks. Apply dry silicone spray lubricant or paraffin wax.' },
  { id: 'log_07', date: 'Aug 21, 2026 • 10:15 AM', query: 'Smart thermostat wifi loop', reply: 'Perform 10-second hardware reset. Verify 2.4GHz connection band.' },
  { id: 'log_08', date: 'Aug 20, 2026 • 3:30 PM', query: 'Fumes smell in fresh wall paint', reply: 'Keep exhaust fans active. Increase outdoor ventilation airflow.' },
  { id: 'log_09', date: 'Aug 19, 2026 • 12:45 PM', query: 'Main breaker tripping instantly', reply: 'Overload or short circuit hazard. Unplug appliance, call wireman.' },
  { id: 'log_10', date: 'Aug 18, 2026 • 6:15 PM', query: 'Bathroom sink faucet loose handle', reply: 'Tighten hexagonal set screw behind handle caps using allen key.' },
  { id: 'log_11', date: 'Aug 17, 2026 • 8:20 AM', query: 'Induction plate overheating code E4', reply: 'Verify cookware base flatness. Clean intake filter below device.' }
];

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

  // View state: 'home' | 'services' | 'receipts' | 'reports' | 'rewards' | 'settings' | 'history' | 'ailogs' | 'safety' | 'profile' | 'quickhelp'
  const [activeView, setActiveView] = useState('home');

  // Sidebar expanded toggle state
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  // Logout confirmation modal state
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // User active booked orders from localStorage
  const [userActiveBookings, setUserActiveBookings] = useState([]);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [showDashboardChatModal, setShowDashboardChatModal] = useState(false);
  const [dashboardChatBooking, setDashboardChatBooking] = useState(null);
  const [dashboardChatMessages, setDashboardChatMessages] = useState([]);
  const [dashboardChatInput, setDashboardChatInput] = useState('');
  const [dashboardChatToast, setDashboardChatToast] = useState({ show: false, techName: '', text: '', bookingId: '' });

  const calculateUnreadMessages = (bookings) => {
    const list = bookings || userActiveBookings;
    let total = 0;
    for (const b of list) {
      if (b.bookingId) {
        total += getUnreadChatCountForBooking(b.bookingId, 'user');
      }
    }
    setUnreadMessageCount(total);
  };

  const loadActiveBookings = () => {
    try {
      const orders = JSON.parse(localStorage.getItem('rapid_repair_active_orders') || '[]');
      const sessionUser = JSON.parse(sessionStorage.getItem('current_user') || '{}');
      const active = orders.filter(o => {
        const isNotDone = o.status !== 'COMPLETED' && o.status !== 'CANCELLED';
        if (!sessionUser?.email) return isNotDone;
        const isMyOrder = !o.customerEmail || o.customerEmail.toLowerCase() === sessionUser.email.toLowerCase() || (isAlexAccount(sessionUser.email) && isAlexAccount(o.customerEmail));
        return isNotDone && isMyOrder;
      });
      setUserActiveBookings(active);
      calculateUnreadMessages(active);
      if (active.length > 0 && !dashboardChatBooking) {
        setDashboardChatBooking(active[0]);
      }
    } catch (e) {
      setUserActiveBookings([]);
    }
  };

  const handleOpenDashboardChat = (booking) => {
    const target = booking || userActiveBookings[0];
    if (!target) return;
    setDashboardChatBooking(target);
    setDashboardChatMessages(getChatMessagesForBooking(target.bookingId));
    setShowDashboardChatModal(true);
    markChatAsReadForBooking(target.bookingId, 'user');
    setUnreadMessageCount(0);
    setDashboardChatToast(prev => ({ ...prev, show: false }));
  };

  const handleSendDashboardMessage = (e) => {
    if (e) e.preventDefault();
    if (!dashboardChatInput.trim() || !dashboardChatBooking?.bookingId) return;

    const userMsg = {
      sender: 'user',
      senderName: currentUser?.fullName || 'Customer',
      text: dashboardChatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    sendChatMessageForBooking(dashboardChatBooking.bookingId, userMsg);
    setDashboardChatMessages(getChatMessagesForBooking(dashboardChatBooking.bookingId));
    setDashboardChatInput('');
  };

  const handleSendDashboardQuickChip = (chipText) => {
    if (!chipText || !dashboardChatBooking?.bookingId) return;
    const userMsg = {
      sender: 'user',
      senderName: currentUser?.fullName || 'Customer',
      text: chipText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    sendChatMessageForBooking(dashboardChatBooking.bookingId, userMsg);
    setDashboardChatMessages(getChatMessagesForBooking(dashboardChatBooking.bookingId));
  };

  useEffect(() => {
    loadActiveBookings();
    const unsubscribe = subscribeToSyncEvents((event) => {
      loadActiveBookings();
      if (currentUser) {
        refreshCustomerData(currentUser);
      }
      if (event?.type === 'CHAT_MESSAGE_SENT') {
        const payload = event.payload;
        if (payload?.bookingId) {
          const matched = userActiveBookings.find(b => b.bookingId === payload.bookingId);
          calculateUnreadMessages();
          if (showDashboardChatModal && dashboardChatBooking?.bookingId === payload.bookingId) {
            setDashboardChatMessages(getChatMessagesForBooking(payload.bookingId));
            markChatAsReadForBooking(payload.bookingId, 'user');
          } else if (payload.message?.sender === 'worker') {
            const tech = matched?.assignedWorker?.name || 'Technician';
            setDashboardChatToast({
              show: true,
              techName: tech,
              text: payload.message.text,
              bookingId: payload.bookingId
            });
            setTimeout(() => setDashboardChatToast(prev => ({ ...prev, show: false })), 6000);
          }
        }
      } else if (event?.type === 'CHAT_READ_RECEIPT' && event.payload?.role === 'user') {
        calculateUnreadMessages();
      }
    });
    return () => unsubscribe();
  }, [activeView, currentUser, showDashboardChatModal, dashboardChatBooking]);

  const handleCancelActiveOrder = (bookingId) => {
    if (window.confirm("Are you sure you want to cancel this active service booking?")) {
      cancelServiceBooking(bookingId, "Cancelled by user from dashboard", "CUSTOMER");
      loadActiveBookings();
    }
  };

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

  // Map & Geolocation States
  const [gpsCoords, setGpsCoords] = useState(null);
  const [mapQuery, setMapQuery] = useState('Ahmedabad, India');
  const [mapZoom, setMapZoom] = useState(14);
  const [showFullMap, setShowFullMap] = useState(false);
  const [mapSearchInput, setMapSearchInput] = useState('');

  // Settings view preference states
  const [settingsLanguage, setSettingsLanguage] = useState('English');
  const [settingsTheme, setSettingsTheme] = useState('Crimson Void');
  const [settingsDistanceUnit, setSettingsDistanceUnit] = useState('Kilometers (km)');
  const [settings2fa, setSettings2fa] = useState(true);
  const [settingsBiometric, setSettingsBiometric] = useState(false);
  const [settingsAutoInvoice, setSettingsAutoInvoice] = useState(true);
  const [settingsGstin, setSettingsGstin] = useState('');
  const [sosPrimary, setSosPrimary] = useState('+91 98765 43210');
  const [sosSecondary, setSosSecondary] = useState('+91 91234 56789');
  
  // Notification states
  const [alertDispatchSms, setAlertDispatchSms] = useState(true);
  const [alertDispatchWhatsapp, setAlertDispatchWhatsapp] = useState(true);
  const [alertDispatchPush, setAlertDispatchPush] = useState(true);
  const [alertMarketing, setAlertMarketing] = useState(false);

  // Technicians Show More toggle state
  const [showAllTechnicians, setShowAllTechnicians] = useState(false);

  // Fetch actual browser GPS location on load
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setGpsCoords({ lat: latitude, lng: longitude });
          setMapQuery(`${latitude},${longitude}`);
        },
        () => {
          console.log("GPS access denied. Falling back to Ahmedabad city view.");
          setMapQuery('Ahmedabad, India');
        }
      );
    }
  }, []);

  // Handle address searches inside the map modal
  const handleMapSearchSubmit = (e) => {
    e.preventDefault();
    if (mapSearchInput.trim()) {
      setMapQuery(mapSearchInput);
      setMapSearchInput('');
    }
  };

  // ----------------------------------------------------
  // LOCALIZATION SYSTEM (English, Hindi, Gujarati)
  // ----------------------------------------------------
  const translations = {
    English: {
      welcome: "Welcome",
      whatNeedsFixing: "What needs fixing today?",
      whatCanHelp: "What can we help you with?",
      needEmergency: "Need an emergency technician?",
      getMatched: "Get matched with a local pro instantly.",
      selectCategory: "Select Service Request Category",
      topRecommended: "Top Recommended Technicians",
      quickHelp: "Quick Help",
      reports: "Reports",
      rewards: "Rewards",
      aiChatLogs: "AI Chat Logs",
      safetyGuides: "Safety Guides",
      settings: "Settings",
      signOut: "Sign Out",
      returnToLanding: "Return to Landing",
      activeDispatches: "Active Dispatches",
      receiptsLedger: "Receipts Ledger",
      serviceHistory: "Service History",
      editProfile: "Edit Profile Details",
      saveChanges: "Save Changes",
      searchTips: "Search DIY tips (e.g. bulb, plant, leakage)...",
      criticalSafetyWarning: "Critical Safety Warning",
      stepByStep: "Step-by-Step DIY Guide",
      acRepair: "AC Repair",
      plumbing: "Plumbing",
      electrical: "Electrical",
      cleaning: "Cleaning",
      gardening: "Gardening",
      carpentry: "Carpentry",
      appliance: "Appliance",
      painting: "Painting",
      acRepairDesc: "Deep Cleaning & Gas Refill",
      plumbingDesc: "Pipes, Leakage & Fittings",
      electricalDesc: "Short Circuits & Wiring",
      cleaningDesc: "Full Home Deep Sanitation",
      gardeningDesc: "Lawn Care & Landscaping",
      carpentryDesc: "Furniture Repair & Fittings",
      applianceDesc: "Smart Device Diagnostics",
      paintingDesc: "Wall Touches & Wallpapers",
    },
    Hindi: {
      welcome: "स्वागत है",
      whatNeedsFixing: "आज क्या मरम्मत करनी है?",
      whatCanHelp: "हम आपकी क्या मदद कर सकते हैं?",
      needEmergency: "आपातकालीन तकनीशियन की आवश्यकता है?",
      getMatched: "तुरंत स्थानीय पेशेवर से जुड़ें।",
      selectCategory: "सेवा अनुरोध श्रेणी चुनें",
      topRecommended: "शीर्ष अनुशंसित तकनीशियन",
      quickHelp: "त्वरित सहायता",
      reports: "रिपोर्ट",
      rewards: "पुरस्कार",
      aiChatLogs: "एआई चैट लॉग",
      safetyGuides: "सुरक्षा गाइड",
      settings: "सेटिंग्स",
      signOut: "साइन आउट",
      returnToLanding: "होम पेज पर जाएं",
      activeDispatches: "सक्रिय प्रेषण",
      receiptsLedger: "रसीद बही",
      serviceHistory: "सेवा इतिहास",
      editProfile: "प्रोफ़ाइल विवरण संपादित करें",
      saveChanges: "बदलाव सहेजें",
      searchTips: "DIY सुझाव खोजें (जैसे बल्ब, पौधा, रिसाव)...",
      criticalSafetyWarning: "महत्वपूर्ण सुरक्षा चेतावनी",
      stepByStep: "चरण-दर-चरण डीआईवाई गाइड",
      acRepair: "एसी मरम्मत",
      plumbing: "प्लंबिंग",
      electrical: "इलेक्ट्रिकल",
      cleaning: "सफाई",
      gardening: "बागवानी",
      carpentry: "कारपेंट्री",
      appliance: "उपकरण",
      painting: "पेंटिंग",
      acRepairDesc: "गहरी सफाई और गैस रिफिल",
      plumbingDesc: "पाइप, रिसाव और फिटिंग",
      electricalDesc: "शॉर्ट सर्किट और वायरिंग",
      cleaningDesc: "पूर्ण गृह गहन स्वच्छता",
      gardeningDesc: "लॉन की देखभाल और भूनिर्माण",
      carpentryDesc: "फर्नीचर की मरम्मत और फिटिंग",
      applianceDesc: "स्मार्ट डिवाइस डायग्नोस्टिक्स",
      paintingDesc: "दीवार के स्पर्श और वॉलपेपर",
    },
    Gujarati: {
      welcome: "સ્વાગત છે",
      whatNeedsFixing: "આજે શું રીપેર કરવાનું છે?",
      whatCanHelp: "અમે તમને શું મદદ કરી શકીએ?",
      needEmergency: "તાત્કાલિક ટેકનિશિયનની જરૂર છે?",
      getMatched: "સ્થાનિક નિષ્ણાતો સાથે ત્વરિત જોડાઓ.",
      selectCategory: "સેવા વિનંતી શ્રેણી પસંદ કરો",
      topRecommended: "ટોચના ભલામણ કરેલ ટેકનિશિયનો",
      quickHelp: "ત્વરિત સહાયતા",
      reports: "અહેવાલો",
      rewards: "પુરસ્કારો",
      aiChatLogs: "એઆઈ ચેટ લૉગ્સ",
      safetyGuides: "સુરક્ષા માર્ગદર્શિકા",
      settings: "સેટિંગ્સ",
      signOut: "સાઇન આઉટ",
      returnToLanding: "હોમ પેજ પર જાઓ",
      activeDispatches: "સક્રિય સેવાઓ",
      receiptsLedger: "રસીદ ચોપડો",
      serviceHistory: "સેવા ઇતિહાસ",
      editProfile: "પ્રોફાઇલ વિગતો સંપાદિત કરો",
      saveChanges: "ફેરફારો સાચવો",
      searchTips: "DIY ટિપ્સ શોધો (દા.ત. બલ્બ, છોડ, લીકેજ)...",
      criticalSafetyWarning: "મહત્વપૂર્ણ સુરક્ષા ચેતવણી",
      stepByStep: "પગલું-દર-પગલું DIY માર્ગદર્શિકા",
      acRepair: "એસી રીપેર",
      plumbing: "પ્લમ્બિંગ",
      electrical: "ઇલેક્ટ્રિકલ",
      cleaning: "સફાઈ",
      gardening: "બાગકામ",
      carpentry: "સુથારી કામ",
      appliance: "ઉપકરણો",
      painting: "કલર કામ",
      acRepairDesc: "ડીપ ક્લીનિંગ અને ગેસ રિફિલ",
      plumbingDesc: "પાઇપ, લીકેજ અને ફિટિંગ",
      electricalDesc: "શોર્ટ સર્કિટ અને વાયરિંગ",
      cleaningDesc: "સમગ્ર ઘરની ઊંડી સ્વચ્છતા",
      gardeningDesc: "લૉનની સંભાળ અને લેન્ડસ્કેપિંગ",
      carpentryDesc: "ફર્નિચર સમારકામ અને ફિટિંગ",
      applianceDesc: "スマート ઉપકરણ નિદાન",
      paintingDesc: "દિવાલના ટચ અને વોલપેપર્સ",
    }
  };

  const t = translations[settingsLanguage] || translations['English'];

  // Rotating welcome headers
  const rotatingHeaders = [
    t.whatNeedsFixing,
    t.whatCanHelp,
    t.needEmergency,
    t.getMatched
  ];
  const [headerIndex, setHeaderIndex] = useState(0);
  const [fadeState, setFadeState] = useState('opacity-100');

  useEffect(() => {
    const headerInterval = setInterval(() => {
      setFadeState('opacity-0');
      setTimeout(() => {
        setHeaderIndex((prev) => (prev + 1) % rotatingHeaders.length);
        setFadeState('opacity-100');
      }, 305);
    }, 3800);
    return () => clearInterval(headerInterval);
  }, [settingsLanguage]);

  // ----------------------------------------------------
  // DYNAMIC THEME MODE CONFIG
  // ----------------------------------------------------
  const themeStyles = {
    'Crimson Void': {
      bg: 'bg-obsidian bg-gradient-to-b from-[#08080A] via-[#0D0714] to-[#08080A]',
      card: 'bg-charcoal border-zinc-900',
      cardHover: 'hover:border-crimson hover:shadow-crimson-glow/20',
      textAccent: 'text-crimson-light',
      bgAccent: 'bg-crimson border-crimson-light text-white shadow-crimson-glow',
      glow: 'shadow-crimson-glow',
      iconColor: 'text-crimson-light',
      indicator: 'border-l-2 border-crimson',
      badge: 'bg-crimson/10 border-crimson/25 text-crimson-light',
      badgeSuccess: 'bg-green-950/20 border-green-500/20 text-green-500',
      activeTab: 'bg-crimson/10 border-crimson/50 text-white shadow-crimson-glow',
      btnHover: 'bg-crimson border border-crimson-light hover:scale-105 active:scale-95 shadow-crimson-glow hover:shadow-crimson-light/40 text-white',
      dangerBorder: 'border-red-500/20 bg-red-950/10 text-red-400'
    },
    'Midnight Navy': {
      bg: 'bg-[#050B14] bg-gradient-to-b from-[#03060E] via-[#09152A] to-[#03060E]',
      card: 'bg-[#0A1120] border-blue-950/65',
      cardHover: 'hover:border-blue-500 hover:shadow-blue-500/20',
      textAccent: 'text-blue-400',
      bgAccent: 'bg-blue-600 border-blue-400 text-white shadow-blue-500/20',
      glow: 'shadow-[0_0_15px_rgba(29,78,216,0.35)]',
      iconColor: 'text-blue-400',
      indicator: 'border-l-2 border-blue-500',
      badge: 'bg-blue-950/40 border-blue-500/25 text-blue-450',
      badgeSuccess: 'bg-emerald-950/20 border-emerald-500/20 text-emerald-450',
      activeTab: 'bg-blue-600/15 border-blue-500/50 text-white shadow-[0_0_15px_rgba(29,78,216,0.35)]',
      btnHover: 'bg-blue-600 border border-blue-400 hover:scale-105 active:scale-95 shadow-blue-500/30 hover:shadow-blue-400/40 text-white',
      dangerBorder: 'border-amber-500/20 bg-amber-950/10 text-amber-400'
    },
    'OLED Stealth': {
      bg: 'bg-black',
      card: 'bg-[#101010] border-zinc-800',
      cardHover: 'hover:border-white hover:shadow-none',
      textAccent: 'text-white',
      bgAccent: 'bg-zinc-800 border-zinc-700 text-white',
      glow: 'shadow-none',
      iconColor: 'text-white',
      indicator: 'border-l-2 border-white',
      badge: 'bg-zinc-900 border-zinc-750 text-zinc-300',
      badgeSuccess: 'bg-zinc-900 border-zinc-750 text-zinc-300',
      activeTab: 'bg-zinc-900 border-zinc-700 text-white',
      btnHover: 'bg-zinc-850 hover:bg-zinc-800 border border-zinc-700 hover:scale-105 active:scale-95 text-white',
      dangerBorder: 'border-zinc-700 bg-zinc-950 text-zinc-400'
    }
  };

  const theme = themeStyles[settingsTheme] || themeStyles['Crimson Void'];

  // Scroll visibility observers
  const categoriesRef = useRef(null);
  const [categoriesVisible, setCategoriesVisible] = useState(true);

  const techniciansRef = useRef(null);
  const [techniciansVisible, setTechniciansVisible] = useState(true);

  useEffect(() => {
    const observerOptions = { root: null, threshold: 0.1 };
    const categoriesObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setCategoriesVisible(true); });
    }, observerOptions);
    const techniciansObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setTechniciansVisible(true); });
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
      setChatMessages(prev => [...prev, { role: 'ai', text: data.diagnose, warning: data.safetyWarning }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'ai', text: "Offline Fallback Diagnostics: Ensure the main power switch is off. Inspect the fixture for damage. If the problem persists, wait for your matched service technician." }]);
    } finally {
      setAiTyping(false);
    }
  };

  // Seeding 36 Technicians with real Unsplash profiles
  const [technicians] = useState([
    { name: 'Rajesh Kumar', specialty: 'Master Electrician', rating: '4.9', reviews: '184', badge: 'Elite • Level 5', dist: '1.2 km away', tasks: 248, xp: '4,850 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Vikram Patel', specialty: 'HVAC & AC Master', rating: '4.8', reviews: '120', badge: 'Gold • Level 4', dist: '2.1 km away', tasks: 192, xp: '3,200 / 4,000', status: 'Available - In Transit', img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Amit Sharma', specialty: 'Expert Plumber', rating: '4.7', reviews: '96', badge: 'Gold • Level 4', dist: '3.0 km away', tasks: 135, xp: '3,800 / 4,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Suresh Mehta', specialty: 'Garden Specialist', rating: '5.0', reviews: '210', badge: 'Platinum • Level 5', dist: '1.8 km away', tasks: 312, xp: '4,980 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Priya Patel', specialty: 'AC Maintenance Engineer', rating: '4.9', reviews: '112', badge: 'Elite • Level 5', dist: '1.5 km away', tasks: 168, xp: '4,680 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Neha Gupta', specialty: 'Wall Design Painter', rating: '4.8', reviews: '88', badge: 'Gold • Level 4', dist: '2.4 km away', tasks: 95, xp: '3,100 / 4,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Rohan Shah', specialty: 'Furniture Carpenter', rating: '4.9', reviews: '140', badge: 'Platinum • Level 5', dist: '2.8 km away', tasks: 180, xp: '4,500 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Ananya Joshi', specialty: 'Home Sanitation Pro', rating: '4.7', reviews: '72', badge: 'Silver • Level 3', dist: '1.9 km away', tasks: 64, xp: '2,800 / 3,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Dinesh Nair', specialty: 'Industrial Wireman', rating: '4.9', reviews: '164', badge: 'Elite • Level 5', dist: '3.2 km away', tasks: 210, xp: '4,900 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Kirti Verma', specialty: 'Cooling System Expert', rating: '4.8', reviews: '105', badge: 'Gold • Level 4', dist: '2.5 km away', tasks: 128, xp: '3,500 / 4,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Manoj Tiwari', specialty: 'Pipe Leak Inspector', rating: '4.6', reviews: '82', badge: 'Silver • Level 3', dist: '4.1 km away', tasks: 90, xp: '2,400 / 3,000', status: 'Available - In Transit', img: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Sunita Rao', specialty: 'Landscaping Architect', rating: '5.0', reviews: '220', badge: 'Platinum • Level 5', dist: '1.6 km away', tasks: 320, xp: '4,950 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Harish Rao', specialty: 'Short Circuit Specialist', rating: '4.9', reviews: '195', badge: 'Elite • Level 5', dist: '1.4 km away', tasks: 230, xp: '4,850 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Pooja Hegde', specialty: 'Smart TV Installer', rating: '4.7', reviews: '54', badge: 'Gold • Level 4', dist: '2.3 km away', tasks: 48, xp: '3,100 / 4,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1534751516642-a131ffd107fd?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Sanjay Dutt', specialty: 'Heavy Wood Craftsman', rating: '4.8', reviews: '130', badge: 'Gold • Level 4', dist: '3.4 km away', tasks: 142, xp: '3,800 / 4,000', status: 'Available - In Transit', img: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Ritu Singh', specialty: 'Sanitization Supervisor', rating: '4.9', reviews: '102', badge: 'Elite • Level 5', dist: '2.0 km away', tasks: 115, xp: '4,750 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Arjun Reddy', specialty: 'Appliance Repairer', rating: '4.6', reviews: '40', badge: 'Silver • Level 3', dist: '2.9 km away', tasks: 35, xp: '2,100 / 3,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Divya Teja', specialty: 'Texture Paint Artist', rating: '4.8', reviews: '92', badge: 'Gold • Level 4', dist: '3.1 km away', tasks: 80, xp: '3,400 / 4,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Kiran Kumar', specialty: 'High Voltage Lineman', rating: '4.9', reviews: '150', badge: 'Platinum • Level 5', dist: '2.2 km away', tasks: 175, xp: '4,600 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Jyothi Rani', specialty: 'AC Filter Cleaner', rating: '4.7', reviews: '78', badge: 'Gold • Level 4', dist: '1.7 km away', tasks: 88, xp: '3,200 / 4,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Vinay Prasad', specialty: 'Emergency Plumber', rating: '4.8', reviews: '110', badge: 'Gold • Level 4', dist: '2.7 km away', tasks: 120, xp: '3,600 / 4,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Kavita Iyer', specialty: 'Soil & Plant Expert', rating: '5.0', reviews: '185', badge: 'Platinum • Level 5', dist: '2.5 km away', tasks: 198, xp: '4,800 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Rahul Deshmukh', specialty: 'Cabinet Joiner', rating: '4.9', reviews: '160', badge: 'Elite • Level 5', dist: '3.8 km away', tasks: 215, xp: '4,800 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Lata Sharma', specialty: 'Eco-friendly Cleaner', rating: '4.7', reviews: '60', badge: 'Silver • Level 3', dist: '2.1 km away', tasks: 52, xp: '2,100 / 3,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1534751516642-a131ffd107fd?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Gagan Deep', specialty: 'Microwave Diagnostic', rating: '4.6', reviews: '50', badge: 'Silver • Level 3', dist: '3.6 km away', tasks: 45, xp: '2,200 / 3,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Meera Sen', specialty: 'Stencil Wall Artist', rating: '4.9', reviews: '118', badge: 'Elite • Level 5', dist: '2.6 km away', tasks: 130, xp: '4,755 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Ajay Devgn', specialty: 'Panel Box Repairer', rating: '4.8', reviews: '142', badge: 'Gold • Level 4', dist: '1.9 km away', tasks: 165, xp: '3,800 / 4,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Shila Dixit', specialty: 'Duct Vent Cleaner', rating: '4.7', reviews: '85', badge: 'Gold • Level 4', dist: '2.2 km away', tasks: 74, xp: '3,200 / 4,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Nitin Gadkari', specialty: 'Sewer Line Auditor', rating: '4.9', reviews: '180', badge: 'Platinum • Level 5', dist: '2.3 km away', tasks: 220, xp: '4,800 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Shalini Kapoor', specialty: 'Bonsai Care Specialist', rating: '5.0', reviews: '192', badge: 'Platinum • Level 5', dist: '3.0 km away', tasks: 210, xp: '4,900 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Vijay Mallya', specialty: 'Door Hinge Specialist', rating: '4.7', reviews: '100', badge: 'Gold • Level 4', dist: '4.5 km away', tasks: 110, xp: '3,450 / 4,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Asha Bhosle', specialty: 'Home Deep Steam Cleaner', rating: '4.8', reviews: '67', badge: 'Silver • Level 3', dist: '1.8 km away', tasks: 58, xp: '2,300 / 3,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Vivek Oberoi', specialty: 'Refrigerator Analyst', rating: '4.6', reviews: '75', badge: 'Silver • Level 3', dist: '3.3 km away', tasks: 80, xp: '2,150 / 3,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Rekha Ganesan', specialty: 'Exterior Wall Painter', rating: '4.9', reviews: '154', badge: 'Elite • Level 5', dist: '2.9 km away', tasks: 185, xp: '4,800 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Anil Kapoor', specialty: 'Generator Repairer', rating: '4.9', reviews: '188', badge: 'Elite • Level 5', dist: '1.5 km away', tasks: 260, xp: '4,880 / 5,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80' },
    { name: 'Juhi Chawla', specialty: 'Laundry Machine Expert', rating: '4.8', reviews: '126', badge: 'Gold • Level 4', dist: '2.0 km away', tasks: 140, xp: '3,800 / 4,000', status: 'Active & Available Now', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80' }
  ]);

  // Dynamic user data states (Fresh for new users, Pre-seeded for Alex Guru demo)
  const [reports, setReports] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [historyItems, setHistoryItems] = useState([]);
  const [aiLogs, setAiLogs] = useState([]);

  // Data Refresh Engine for Isolated User Experience
  const refreshCustomerData = (user) => {
    const userToUse = user || currentUser;
    if (!userToUse) return;
    const isAlex = isAlexAccount(userToUse.email);

    // 1. Hazard Reports
    setReports(isAlex ? ALEX_DEMO_REPORTS : []);

    // 2. Rewards & Vouchers
    setRewards(isAlex ? ALEX_DEMO_REWARDS : [
      { id: 'rew_welcome_1', title: '₹100 New Customer Welcome Voucher', code: 'WELCOME100', desc: 'Get ₹100 instant off on your first emergency technician dispatch.' },
      { id: 'rew_welcome_2', title: 'Free Safety & Inspection Audit', code: 'FREEDIAGNOSTIC', desc: 'Complimentary home electrical/leakage check with any booking.' },
      { id: 'rew_welcome_3', title: '15% Off AC Maintenance', code: 'COOLPRO15', desc: 'Valid on AC filter cleaning and coolant checks.' }
    ]);

    // 3. AI Chat Logs
    setAiLogs(isAlex ? ALEX_DEMO_AI_LOGS : []);

    // 4. Service Requests / Orders
    try {
      const allOrders = JSON.parse(localStorage.getItem('rapid_repair_active_orders') || '[]');
      const userOrders = allOrders.filter(o => 
        o.customerEmail?.toLowerCase() === userToUse.email?.toLowerCase() || 
        o.customerName?.toLowerCase() === userToUse.fullName?.toLowerCase()
      );

      if (isAlex) {
        setServiceRequests([...userOrders, ...ALEX_DEMO_REQUESTS]);
      } else {
        setServiceRequests(userOrders);
      }
    } catch (e) {
      setServiceRequests(isAlex ? ALEX_DEMO_REQUESTS : []);
    }

    // 5. Digital Receipts
    try {
      const allReceipts = JSON.parse(localStorage.getItem('rapid_repair_receipts') || '[]');
      const userReceipts = allReceipts.filter(r => 
        r.customerEmail?.toLowerCase() === userToUse.email?.toLowerCase() || 
        r.customer?.toLowerCase() === userToUse.fullName?.toLowerCase()
      );

      if (isAlex) {
        setReceipts([...userReceipts, ...ALEX_DEMO_RECEIPTS]);
      } else {
        setReceipts(userReceipts);
      }
    } catch (e) {
      setReceipts(isAlex ? ALEX_DEMO_RECEIPTS : []);
    }

    // 6. Service History
    try {
      const allOrders = JSON.parse(localStorage.getItem('rapid_repair_active_orders') || '[]');
      const completedUserOrders = allOrders
        .filter(o => 
          (o.customerEmail?.toLowerCase() === userToUse.email?.toLowerCase() || o.customerName?.toLowerCase() === userToUse.fullName?.toLowerCase()) && 
          o.status === 'COMPLETED'
        )
        .map(o => ({
          id: o.bookingId,
          title: (o.category || 'Maintenance') + ' Specialist',
          tech: o.assignedWorker?.name || 'Assigned Specialist',
          date: o.completedAt ? new Date(o.completedAt).toLocaleDateString('en-GB') : 'Today',
          status: 'Completed'
        }));

      if (isAlex) {
        setHistoryItems([...completedUserOrders, ...ALEX_DEMO_HISTORY]);
      } else {
        setHistoryItems(completedUserOrders);
      }
    } catch (e) {
      setHistoryItems(isAlex ? ALEX_DEMO_HISTORY : []);
    }
  };

  useEffect(() => {
    if (currentUser) {
      refreshCustomerData(currentUser);
    }
  }, [currentUser, activeView]);

  // Seeding exactly 18 DIY Tips
  const [diyTips] = useState([
    { question: "How to attach a light bulb in the holder safely?", category: "Electrical", steps: ["1. Turn off the wall switch and the main room circuit breaker.", "2. Ensure your hands are completely dry, and stand on a rubber mat or dry wooden stool.", "3. Gently push the bulb pin locks into the holder slots.", "4. Push upward slightly and twist clockwise until the pins click lock securely into place."], warning: "Never replace bulbs on active circuits or while standing on wet floors." },
    { question: "How to fix the leakage of a toilet flush valve?", category: "Plumbing", steps: ["1. Turn off the water supply valve situated behind the toilet tank.", "2. Flush the toilet to empty all water inside the reservoir tank.", "3. Check the rubber flapper seal at the bottom for dust, cracks, or warping.", "4. Clean scale deposits from the flush rim seat or snap on a fresh flapper seal."], warning: "Avoid over-tightening the tank bolts as it may crack the ceramic structure." },
    { question: "How to clean the ceiling fan blades safely?", category: "Cleaning", steps: ["1. Turn off the speed regulator and primary wall power switch.", "2. Slide a cotton pillowcase completely over one of the fan blades.", "3. Press your hands against the top and bottom of the blade and slide the pillowcase off.", "4. This gathers all loose dust inside the case instead of letting it scatter onto the floor."], warning: "Do not put excessive body weight on the fan blades to prevent bending the alignment." },
    { question: "How to shape a domestic garden plant correctly?", category: "Gardening", steps: ["1. Locate diseased, crossing, or dead stems.", "2. Clean your pruning shears with rubbing alcohol to prevent spreading bacteria.", "3. Cut stems at a 45-degree angle about 1/4 inch above an outward-facing leaf bud.", "4. Prune the top canopy slightly to stimulate lush growth on lower branches."], warning: "Never shear off more than 20% of a plant's total leaf volume at one time." },
    { question: "How much water does a houseplant need?", category: "Gardening", steps: ["1. Press your finger 1 inch down into the soil to check moisture levels.", "2. If dry, water the soil thoroughly until water leaks out the drainage holes.", "3. Empty the runoff water from the drainage tray to prevent root rot.", "4. Let the topsoil dry out before watering again."], warning: "Watering too frequently causes root rot, which kills plants faster than dry soil." },
    { question: "How to wash split AC filters and plates?", category: "AC Repair", steps: ["1. Shut off the wall electrical switch connected to the AC unit.", "2. Lift the front cover panel of the indoor AC casing.", "3. Carefully slide out the mesh filter frames.", "4. Wash the filters under cold running water. Let them dry completely before re-inserting."], warning: "Never run the AC unit without filters or while the filters are damp." },
    { question: "How to connect two copper wires safely with electrical tape?", category: "Electrical", steps: ["1. Confirm both wires are unplugged and isolated from any live voltage.", "2. Strip 1 inch of insulation from both wire ends.", "3. Cross and twist the exposed copper strands tightly around one another.", "4. Wrap with vinyl electrical tape, extending 1 inch past the exposed copper."], warning: "Electrical tape is temporary. Always use wire nuts or junction boxes for home walls." },
    { question: "How to fix a loose internet Ethernet RJ45 cable?", category: "Appliance", steps: ["1. Inspect the small plastic locking clip on the RJ45 jack.", "2. Gently bend the plastic clip outward to restore its spring snap tension.", "3. Insert the connector back into your router port until you hear a clear click.", "4. Use a network coupler if you need to connect two short cords together."], warning: "Avoid bending the cable at sharp 90-degree angles as it damages internal copper wires." },
    { question: "How to plant a tree in the backyard?", category: "Gardening", steps: ["1. Dig a hole twice as wide as the root ball but matching its exact depth.", "2. Carefully place the tree trunk base level with the surrounding ground.", "3. Backfill the hole with soil mixed with compost, packing gently.", "4. Water the soil heavily and add 2 inches of mulch over the base."], warning: "Always call municipal services to verify underground pipe lines before digging." },
    { question: "How to fix the squeaking noise of home motors or machines?", category: "Appliance", steps: ["1. Switch off machine power.", "2. Locate the rotating motor bearings or gear sleeves.", "3. Apply 2-3 drops of dry silicone lubricant or light machine oil.", "4. Rotate the parts manually to let the fluid slide into the gears."], warning: "Do not use WD-40 on electric motor bearings, as it strips off the original heavy grease." },
    { question: "How to assemble a wooden drawer handle?", category: "Carpentry", steps: ["1. Align the handle bracket over the pre-drilled holes in the drawer board.", "2. Slide the mounting screws from the inside of the drawer.", "3. Align screw threads with the handle slots and turn by hand.", "4. Tighten with a manual Phillips screwdriver."], warning: "Do not use power drills as they can easily split wooden grains or strip metal screws." },
    { question: "How to treat wall mold before applying new paint?", category: "Painting", steps: ["1. Create a mixture of 1 part bleach to 3 parts warm water.", "2. Scrub the black mold area thoroughly with a stiff nylon scrub brush.", "3. Wipe down the wall with clean water and let dry for 24 hours.", "4. Cover the spot with a specialized mold-blocking primer before painting."], warning: "Wear a dust mask and safety goggles to avoid inhaling airborne mold spores." },
    { question: "How to safely reset a tripped circuit breaker?", category: "Electrical", steps: ["1. Locate your main electrical panel door.", "2. Find the breaker switch that is halfway between the ON and OFF positions.", "3. Toggle that switch fully to the OFF position first until it clicks.", "4. Toggle it back to the ON position to restore sector electricity."], warning: "If the breaker trips again immediately, unplug the last device. Do not force it back ON." },
    { question: "How to clean refrigerator condenser coils?", category: "Appliance", steps: ["1. Unplug the refrigerator power cord from the wall outlet.", "2. Locate the coils at the bottom front behind the kickplate or on the back.", "3. Vacuum all dust bunnies and debris using a brush wand attachment.", "4. Wipe the floor and slide the refrigerator back in place."], warning: "Dirty coils restrict heat transfer, making the compressor run hot and double energy costs." },
    { question: "How to bleed trapped air out of a water radiator?", category: "Plumbing", steps: ["1. Switch off the home central heating system.", "2. Place a collection bowl under the bleed valve at the top corner.", "3. Insert a radiator valve key and slowly twist counter-clockwise.", "4. Close the valve tightly the moment water begins to drip out instead of air."], warning: "Trapped steam or escaping water can be extremely hot. Wear insulated work gloves." },
    { question: "How to repair a squeaky metal door hinge?", category: "Carpentry", steps: ["1. Place a nail below the hinge pin and tap upward with a hammer.", "2. Pull the pin out and rub off rust spots with steel wool.", "3. Apply a thin coating of petroleum jelly or heavy lithium grease.", "4. Slide the pin back into the hinge sleeves."], warning: "Clean up grease drippings immediately to avoid staining finished door paints." },
    { question: "How to clean kitchen grease from tile grout lines?", category: "Cleaning", steps: ["1. Mix 2 parts baking soda with 1 part water to create a paste.", "2. Apply the paste to greasy grout lines and let sit for 10 minutes.", "3. Scrub the lines using a stiff-bristled tile brush.", "4. Spray with vinegar, rinse with warm water, and dry."], warning: "Do not use wire brushes as they scratch tile glaze, leaving them prone to faster greasing." },
    { question: "How to patch small holes in drywall walls?", category: "Painting", steps: ["1. Sand down the edges of the wall hole to clear loose plaster.", "2. Apply a self-adhesive fiberglass mesh patch over the hole.", "3. Spread joint compound over the mesh using a flexible putty knife.", "4. Sand smooth when dry, apply primer, and color match paint."], warning: "Apply multiple thin layers of compound. A single thick layer will shrink and crack." }
  ]);

  const [diySearchQuery, setDiySearchQuery] = useState('');

  // Filtering DIY Tips
  const filteredTips = diyTips.filter(tip => 
    tip.question.toLowerCase().includes(diySearchQuery.toLowerCase()) || 
    tip.category.toLowerCase().includes(diySearchQuery.toLowerCase())
  );

  const handleProfilePicChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { setProfilePicUrl(reader.result); };
      reader.readAsDataURL(file);
    }
  };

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

  const userInitial = getInitials(currentUser.fullName || 'Customer');
  const mapIframeSrc = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=${mapZoom}&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className={`min-h-screen ${theme.bg} text-white flex font-body select-none relative overflow-x-hidden transition-all duration-500`}>
      
      {/* ---------------------------------------------------- */}
      {/* LEFT SIDEBAR NAVIGATION */}
      {/* ---------------------------------------------------- */}
      <aside 
        className={`border-r border-zinc-950 flex flex-col py-6 transition-all duration-300 z-30 fixed left-0 top-0 h-screen shrink-0 ${theme.card} ${sidebarExpanded ? 'w-52 px-4' : 'w-16 px-2'}`}
      >
        <button 
          onClick={() => setSidebarExpanded(!sidebarExpanded)}
          className="w-10 h-10 rounded-xl hover:bg-zinc-800/40 border border-zinc-900 flex items-center justify-center text-zinc-400 hover:text-white transition duration-205 mb-8 mx-auto"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav className="flex-1 w-full flex flex-col gap-3">
          {[
            { id: 'quickhelp', label: t.quickHelp, icon: <HelpCircle className="w-5 h-5" /> },
            { id: 'reports', label: t.reports, icon: <AlertTriangle className="w-5 h-5" /> },
            { id: 'rewards', label: t.rewards, icon: <Gift className="w-5 h-5" /> },
            { id: 'ailogs', label: t.aiChatLogs, icon: <MessageSquare className="w-5 h-5" /> },
            { id: 'safety', label: t.safetyGuides, icon: <ShieldAlert className="w-5 h-5" /> },
            { id: 'settings', label: t.settings, icon: <Settings className="w-5 h-5" /> }
          ].map((item) => (
            <div 
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`group flex items-center gap-3 py-3 rounded-xl cursor-pointer transition-all duration-300 relative border ${activeView === item.id ? theme.activeTab : 'border-transparent text-zinc-550 hover:text-zinc-300 hover:bg-zinc-900/40'}`}
            >
              <div className={`w-10 h-5 flex items-center justify-center shrink-0 ${activeView === item.id ? theme.iconColor : 'text-zinc-500 group-hover:text-zinc-300'}`}>
                {item.icon}
              </div>

              {sidebarExpanded && (
                <span className="text-xs font-bold uppercase tracking-wider animate-fade-in">{item.label}</span>
              )}

              {!sidebarExpanded && (
                <div className={`absolute left-14 opacity-0 -translate-x-3 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 border text-[9px] font-black uppercase tracking-wider py-1.5 px-3 rounded-lg text-white transition-all duration-300 shadow-xl whitespace-nowrap z-50 ${theme.card}`}>
                  {item.label}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="flex flex-col gap-2 w-full pt-2 border-t border-zinc-900/60">
          {/* Sign Out */}
          <div className="group relative flex items-center py-2 cursor-pointer w-full">
            <button 
              onClick={() => setShowLogoutModal(true)}
              className={`flex items-center gap-3 w-full transition duration-300 text-zinc-500 hover:text-red-500 ${sidebarExpanded ? 'px-3 py-2 rounded-xl hover:bg-red-950/20' : 'justify-center hover:scale-110'}`}
              title="Sign Out"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              {sidebarExpanded && (
                <span className="text-xs font-bold uppercase tracking-wider animate-fade-in">{t.signOut}</span>
              )}
            </button>
            
            {!sidebarExpanded && (
              <div className={`absolute left-14 opacity-0 -translate-x-3 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 border text-[9px] font-black uppercase tracking-wider py-1.5 px-3 rounded-lg text-white transition-all duration-305 shadow-xl whitespace-nowrap z-50 ${theme.card}`}>
                {t.signOut}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ---------------------------------------------------- */}
      {/* MAIN VIEW AREA */}
      {/* ---------------------------------------------------- */}
      <main className={`flex-1 flex flex-col min-h-screen relative pb-28 transition-all duration-305 ${sidebarExpanded ? 'pl-52' : 'pl-16'}`}>
        
        <header className="border-b border-zinc-950 bg-black/30 backdrop-blur px-8 py-5 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 cursor-pointer hover:scale-95 transition" onClick={() => setActiveView('home')}>
              <div className={`border w-7.5 h-7.5 rounded-lg flex items-center justify-center ${theme.activeTab}`}>
                <Wrench className="w-4 h-4" />
              </div>
              <span className="font-header font-black text-sm tracking-widest text-white">RAPID REPAIR</span>
            </div>

            {currentUser?.role === 'ADMIN' && (
              <div className="hidden sm:flex items-center bg-black/60 border border-crimson/50 p-1 rounded-xl gap-1 text-xs ml-2">
                <span className="text-[10px] text-zinc-400 font-bold uppercase px-1.5 flex items-center gap-1">
                  Testing:
                </span>
                <button
                  onClick={() => navigate('/admin')}
                  className="text-zinc-400 hover:text-white hover:bg-zinc-900 font-bold px-2 py-1 rounded-lg text-xs transition"
                  title="Return to Admin Panel"
                >
                  Admin
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="bg-crimson text-white font-bold px-2 py-1 rounded-lg text-xs shadow-crimson-glow"
                  title="Customer Panel (Active)"
                >
                  Customer
                </button>
                <button
                  onClick={() => navigate('/worker-dashboard')}
                  className="text-zinc-400 hover:text-white hover:bg-zinc-900 font-bold px-2 py-1 rounded-lg text-xs transition"
                  title="Test Worker Panel"
                >
                  Worker
                </button>
              </div>
            )}
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-[9px] font-bold tracking-widest text-zinc-550 uppercase">
            <span>Client Panel</span>
            <span>&gt;</span>
            <span className={theme.textAccent}>{activeView}</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications Bell & Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
                className="relative w-9 h-9 rounded-xl bg-black border border-zinc-850 hover:border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition duration-200 cursor-pointer"
                title="Notifications & Comms"
              >
                <Bell className={`w-4 h-4 ${unreadMessageCount > 0 ? 'text-crimson-light animate-bounce' : ''}`} />
                {unreadMessageCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-crimson text-white text-[9px] font-black flex items-center justify-center shadow-crimson-glow animate-pulse">
                    {unreadMessageCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown Panel */}
              {showNotificationDropdown && (
                <div className={`absolute top-12 right-0 w-80 md:w-96 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl z-50 animate-scale-up ${theme.card} ${theme.glow}`}>
                  <div className="bg-black/80 px-4 py-3 border-b border-zinc-850 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-crimson-light" />
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Notifications & Comms</h4>
                    </div>
                    <button
                      onClick={() => setShowNotificationDropdown(false)}
                      className="text-zinc-500 hover:text-white text-xs cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="max-h-80 overflow-y-auto p-3 flex flex-col gap-2.5 text-xs">
                    {userActiveBookings.length > 0 && (
                      <div className="bg-black/60 border border-crimson/30 rounded-xl p-3 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-crimson-light uppercase font-mono">
                            Active Job #{userActiveBookings[0].bookingId}
                          </span>
                          <span className="text-[9px] text-green-400 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping"></span> Live
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-300">
                          Technician <strong>{userActiveBookings[0].assignedWorker?.name || 'Assigned Specialist'}</strong> is assigned to your {userActiveBookings[0].category}.
                        </p>
                        <div className="flex gap-2 mt-1">
                          <button
                            onClick={() => {
                              setShowNotificationDropdown(false);
                              handleOpenDashboardChat(userActiveBookings[0]);
                            }}
                            className="flex-1 bg-crimson hover:bg-crimson-dark text-white py-1.5 rounded-lg font-bold text-[11px] transition flex items-center justify-center gap-1.5 cursor-pointer shadow-crimson-glow"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Open Comms</span>
                            {unreadMessageCount > 0 && (
                              <span className="bg-white text-crimson text-[9px] font-black px-1.5 py-0.2 rounded-full">
                                {unreadMessageCount}
                              </span>
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setShowNotificationDropdown(false);
                              navigate('/track-dispatch', { state: { booking: userActiveBookings[0] } });
                            }}
                            className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg font-bold text-[11px] border border-zinc-800 transition cursor-pointer"
                          >
                            Track GPS
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="bg-black/40 border border-zinc-900 rounded-xl p-3 flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-green-950/50 border border-green-500/30 flex items-center justify-center text-green-400 shrink-0 font-bold text-xs">
                        ✓
                      </div>
                      <div>
                        <h5 className="font-bold text-white text-[11px]">Security Verification Ready</h5>
                        <p className="text-[10px] text-zinc-400 mt-0.5">Your doorstep OTP handshake is active for emergency dispatches.</p>
                        <span className="text-[8px] text-zinc-600 font-mono block mt-1">Encrypted Node</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="relative group">
              <div className="bg-black border border-zinc-850 rounded-full px-3.5 py-1.5 flex items-center gap-1.5 text-[10px] text-zinc-400 font-bold hover:border-zinc-700 transition duration-200 cursor-pointer">
                <MapPin className={`w-3.5 h-3.5 animate-pulse ${theme.iconColor}`} />
                <span>Current: Ahmedabad, IN</span>
              </div>
              
              <div className={`absolute top-12 right-0 w-80 h-64 border rounded-2xl overflow-hidden shadow-2xl z-50 transition-all duration-305 scale-0 group-hover:scale-100 origin-top-right flex flex-col justify-between ${theme.card} ${theme.glow}`}>
                <div className="bg-black/60 px-3 py-1.5 border-b border-zinc-950 flex items-center justify-between text-[8px] uppercase tracking-wider font-black text-zinc-405">
                  <span>📍 GPS Map View</span>
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setMapZoom(prev => Math.min(prev + 1, 20)); }}
                      className="w-4 h-4 bg-zinc-800 hover:bg-zinc-700 text-white rounded flex items-center justify-center font-bold text-[10px] active:scale-90"
                      title="Zoom In"
                    >
                      +
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setMapZoom(prev => Math.max(prev - 1, 10)); }}
                      className="w-4 h-4 bg-zinc-800 hover:bg-zinc-700 text-white rounded flex items-center justify-center font-bold text-[10px] active:scale-90"
                      title="Zoom Out"
                    >
                      -
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setShowFullMap(true); }}
                      className={`w-4 h-4 rounded flex items-center justify-center active:scale-90 ml-1 text-white ${theme.bgAccent}`}
                      title="Full Screen Mode"
                    >
                      <Maximize2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>
                <iframe 
                  title="Hover Google Map Ahmedabad"
                  src={mapIframeSrc}
                  className="w-full flex-1 border-0"
                  allowFullScreen="" 
                  loading="lazy"
                ></iframe>
              </div>
            </div>

            <div 
              onClick={() => setActiveView('profile')}
              className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm text-white hover:scale-110 active:scale-95 transition cursor-pointer overflow-hidden border ${theme.bgAccent}`}
              title="Manage Profile"
            >
              {profilePicUrl ? <img src={profilePicUrl} alt="Avatar" className="w-full h-full object-cover" /> : userInitial}
            </div>
          </div>
        </header>

        <div className="px-8 py-10 max-w-4xl mx-auto w-full flex-1">

          {/* ---------------------------------------------------- */}
          {/* VIEW: HOME PANEL */}
          {/* ---------------------------------------------------- */}
          {activeView === 'home' && (
            <div className="flex flex-col gap-16 animate-slide-up-fade">
              
              <div className="text-center py-10 border-b border-zinc-950 flex flex-col items-center gap-4">
                <h1 className="font-header font-black text-4xl md:text-5xl leading-none text-white tracking-tight">
                  {t.welcome}, <span className={theme.textAccent}>{currentUser.fullName}</span>!
                </h1>
                <div className="h-8 flex items-center justify-center">
                  <p className={`text-sm text-zinc-400 font-medium tracking-wide transition-all duration-305 ${fadeState}`}>
                    {rotatingHeaders[headerIndex]}
                  </p>
                </div>
              </div>

              {/* ACTIVE EMERGENCY DISPATCH BANNER (IF BOOKING EXISTS) */}
              {userActiveBookings.length > 0 && (
                <div className="bg-gradient-to-r from-red-950/40 via-charcoal to-black border-2 border-crimson rounded-3xl p-5 md:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-crimson-glow animate-fade-in -mt-6">
                  <div className="flex items-start gap-4 text-left">
                    <div className="w-12 h-12 rounded-2xl bg-crimson/20 border border-crimson/40 flex items-center justify-center text-2xl shrink-0 shadow-lg animate-pulse">
                      {userActiveBookings[0].categoryIcon || '🚨'}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded bg-crimson/30 border border-crimson text-crimson-light">
                          Active Dispatch • #{userActiveBookings[0].bookingId}
                        </span>
                        <span className="text-[9px] font-mono text-green-400 font-bold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping"></span>
                          {userActiveBookings[0].trackingStage === 'EN_ROUTE_TRACKING' || userActiveBookings[0].status === 'IN_TRANSIT'
                            ? 'Technician En Route (Live GPS)'
                            : userActiveBookings[0].trackingStage === 'WORKER_MATCHED' || userActiveBookings[0].status === 'MATCHED'
                            ? 'Technician Found • Tap to Connect'
                            : userActiveBookings[0].trackingStage === 'ARRIVED' || userActiveBookings[0].status === 'ARRIVED'
                            ? 'Technician Arrived at Doorstep'
                            : 'Radar Scanning Pro...'}
                        </span>
                        {unreadMessageCount > 0 && (
                          <span className="text-[9px] font-mono font-bold text-white bg-crimson px-2 py-0.5 rounded-full flex items-center gap-1 shadow animate-pulse">
                            💬 {unreadMessageCount} New Message{unreadMessageCount > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm md:text-base font-black font-header text-white mt-1">
                        {userActiveBookings[0].category}
                      </h3>
                      <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">
                        {userActiveBookings[0].problemStatement}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-[10px] text-zinc-400">
                        <span>Technician: <strong className="text-white">{userActiveBookings[0].assignedWorker?.name || 'Assigned Specialist'}</strong></span>
                        <span>•</span>
                        <span className="text-crimson-light font-mono font-bold">Start OTP: {userActiveBookings[0].otp}</span>
                        <span>•</span>
                        <span className="text-zinc-300 font-mono">Est: ₹{userActiveBookings[0].pricing?.estMin || 477} – ₹{userActiveBookings[0].pricing?.estMax || 677}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto shrink-0 pt-2 md:pt-0">
                    <button
                      onClick={() => handleOpenDashboardChat(userActiveBookings[0])}
                      className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-750 text-zinc-200 hover:text-white px-4 py-3 rounded-xl font-bold text-xs transition flex items-center gap-1.5 cursor-pointer relative"
                      title="Direct Chat with Specialist"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                      <span>Message</span>
                      {unreadMessageCount > 0 && (
                        <span className="w-4 h-4 rounded-full bg-crimson text-white text-[9px] font-black flex items-center justify-center animate-bounce">
                          {unreadMessageCount}
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => navigate('/track-dispatch', { state: { booking: userActiveBookings[0] } })}
                      className="flex-1 md:flex-none bg-crimson hover:bg-crimson-dark text-white px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-crimson-glow flex items-center justify-center gap-2 hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Radio className="w-3.5 h-3.5 animate-pulse" />
                      <span>
                        {userActiveBookings[0].trackingStage === 'WORKER_MATCHED' || userActiveBookings[0].status === 'MATCHED'
                          ? 'Review & Connect Technician'
                          : userActiveBookings[0].trackingStage === 'ARRIVED' || userActiveBookings[0].status === 'ARRIVED'
                          ? 'View Arrival & OTP'
                          : 'Track Live Dispatch'}
                      </span>
                    </button>
                    <button
                      onClick={() => setActiveView('services')}
                      className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:text-white text-zinc-400 px-3.5 py-3 rounded-xl font-bold text-xs transition cursor-pointer"
                      title="View All Bookings"
                    >
                      View All
                    </button>
                  </div>
                </div>
              )}

              {/* SERVICE REQUEST CATEGORIES */}
              <div 
                ref={categoriesRef} 
                className={`flex flex-col gap-5 transition-all duration-1000 transform ${categoriesVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'}`}
              >
                <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full animate-pulse ${theme.bgAccent}`}></span> {t.selectCategory}
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                  {[
                    { name: t.acRepair, key: 'acRepair', icon: '❄️', desc: t.acRepairDesc },
                    { name: t.plumbing, key: 'plumbing', icon: '💧', desc: t.plumbingDesc },
                    { name: t.electrical, key: 'electrical', icon: '⚡', desc: t.electricalDesc },
                    { name: t.cleaning, key: 'cleaning', icon: '🧹', desc: t.cleaningDesc },
                    { name: t.gardening, key: 'gardening', icon: '🌱', desc: t.gardeningDesc },
                    { name: t.carpentry, key: 'carpentry', icon: '🔨', desc: t.carpentryDesc },
                    { name: t.appliance, key: 'appliance', icon: '📺', desc: t.applianceDesc },
                    { name: t.painting, key: 'painting', icon: '🎨', desc: t.paintingDesc }
                  ].map((cat, idx) => (
                    <div 
                      key={cat.key}
                      onClick={() => navigate(`/book-service?category=${cat.key}`)}
                      className={`p-5 rounded-2xl flex flex-col items-center justify-center gap-3.5 text-center cursor-pointer transition-all duration-500 hover:-translate-y-1 group border ${theme.card} ${theme.cardHover}`}
                      style={{ transitionDelay: `${(idx % 4) * 75}ms` }}
                    >
                      <div className="w-12 h-12 bg-black/50 rounded-xl flex items-center justify-center text-2xl border border-zinc-800 shadow-inner group-hover:scale-110 transition duration-300">
                        {cat.icon}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white tracking-wide group-hover:text-crimson-light transition">{cat.name}</h4>
                        <p className="text-[8px] text-zinc-550 mt-1 leading-normal">{cat.desc}</p>
                      </div>
                      <span className="text-[8px] font-bold text-crimson-light opacity-0 group-hover:opacity-100 transition duration-200 mt-1 flex items-center gap-1">
                        Book Now <ArrowRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: QUICK HELP (DIY TIPS & TRICKS) */}
          {/* ---------------------------------------------------- */}
          {activeView === 'quickhelp' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade text-left">
              <div className="border-b border-zinc-950 pb-4">
                <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
                  <HelpCircle className={`w-5 h-5 ${theme.iconColor}`} /> {t.quickHelp}
                </h2>
                <p className="text-xs text-zinc-500 mt-1">18+ Free step-by-step DIY tips for common household repairs</p>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-zinc-550 absolute left-4 top-3.5" />
                <input 
                  type="text" 
                  placeholder={t.searchTips}
                  value={diySearchQuery}
                  onChange={(e) => setDiySearchQuery(e.target.value)}
                  className={`w-full border rounded-2xl pl-11 pr-4 py-3 text-xs text-white focus:outline-none focus:border-zinc-650 ${theme.card}`}
                />
              </div>

              <div className="flex flex-col gap-4">
                {filteredTips.map((tip, idx) => (
                  <div 
                    key={idx}
                    className={`p-5 rounded-2xl flex flex-col gap-2 transition-all duration-300 group cursor-pointer relative overflow-hidden border ${theme.card} ${theme.cardHover}`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-white group-hover:text-zinc-200 transition duration-300">
                        {tip.question}
                      </h3>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${theme.badge}`}>
                        {tip.category}
                      </span>
                    </div>

                    <div className="max-h-0 opacity-0 group-hover:max-h-[300px] group-hover:opacity-100 overflow-hidden transition-all duration-550 ease-in-out flex flex-col gap-3 border-t border-zinc-900/60 pt-3 mt-1.5">
                      <div className="text-[10px] text-zinc-400 flex flex-col gap-1.5">
                        <strong className="text-white uppercase tracking-wider text-[8px] text-zinc-500">{t.stepByStep}:</strong>
                        {tip.steps.map((step, sIdx) => <p key={sIdx} className="leading-relaxed">{step}</p>)}
                      </div>

                      <div className={`p-2.5 rounded-xl flex items-start gap-1.5 text-[9px] font-bold uppercase ${theme.dangerBorder}`}>
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <span className="block mb-0.5 font-black">{t.criticalSafetyWarning}:</span>
                          <span className="normal-case font-normal text-zinc-400">{tip.warning}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredTips.length === 0 && (
                  <p className="text-xs text-zinc-500 text-center py-6">No matching DIY tips found. Try another search query.</p>
                )}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: PROFILE MANAGEMENT PANEL */}
          {/* ---------------------------------------------------- */}
          {activeView === 'profile' && (
            <div className="flex flex-col gap-8 animate-slide-up-fade text-left">
              <div className="border-b border-zinc-950 pb-4 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
                    <User className={`w-5 h-5 ${theme.iconColor}`} /> {t.editProfile}
                  </h2>
                  <p className="text-xs text-zinc-550 mt-1">Manage your account information and avatar</p>
                </div>
                <button 
                  onClick={() => setActiveView('home')} 
                  className="bg-zinc-900 border border-zinc-800 text-xs px-3.5 py-1.5 rounded-xl hover:text-white hover:border-zinc-700 transition"
                >
                  Back to Home
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className={`p-6 rounded-3xl flex flex-col gap-6 border ${theme.card}`}>
                <div className="flex flex-col sm:flex-row items-center gap-5 border-b border-zinc-950 pb-6">
                  <div className="relative group">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center font-black text-3xl text-white overflow-hidden border ${theme.bgAccent}`}>
                      {profilePicUrl ? <img src={profilePicUrl} alt="Avatar" className="w-full h-full object-cover" /> : userInitial}
                    </div>
                    <label className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-200 cursor-pointer text-white text-[9px] font-bold uppercase tracking-wider">
                      Change
                      <input type="file" accept="image/*" onChange={handleProfilePicChange} className="hidden" />
                    </label>
                  </div>
                  <div className="text-center sm:text-left">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Avatar Settings</h4>
                    <p className="text-[10px] text-zinc-555 mt-1">Upload a custom image or let it fallback to your name initial.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-bold text-zinc-555">Full Name</label>
                    <input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} required className="bg-black/40 border border-zinc-850 rounded-xl p-3 text-xs focus:outline-none focus:border-zinc-700 text-white" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-bold text-zinc-555">Phone Number</label>
                    <input type="tel" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} required className="bg-black/40 border border-zinc-850 rounded-xl p-3 text-xs focus:outline-none focus:border-zinc-700 text-white" />
                  </div>
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-555">Home Address</label>
                    <input type="text" value={profileAddress} onChange={(e) => setProfileAddress(e.target.value)} required className="bg-black/40 border border-zinc-850 rounded-xl p-3 text-xs focus:outline-none focus:border-zinc-700 text-white" />
                  </div>
                </div>

                <button type="submit" className={`py-3 rounded-xl font-bold text-xs uppercase tracking-wider mt-2 flex items-center justify-center gap-2 ${theme.btnHover}`}>
                  <CheckCircle2 className="w-4 h-4" /> {t.saveChanges}
                </button>
              </form>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: REPORTS */}
          {/* ---------------------------------------------------- */}
          {activeView === 'reports' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade text-left">
              <div className="border-b border-zinc-950 pb-4">
                <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
                  <AlertTriangle className={`w-5 h-5 ${theme.iconColor}`} /> {t.reports}
                </h2>
                <p className="text-xs text-zinc-550 mt-1">Review structural hazard logs and review progress</p>
              </div>

              <div className="flex flex-col gap-4">
                {reports.length > 0 ? (
                  reports.map((rep) => (
                    <div key={rep.id} className={`p-5 rounded-2xl flex items-center justify-between gap-4 border ${theme.card}`}>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-zinc-500 font-mono font-bold">{rep.id}</span>
                          <span className={`text-[8px] uppercase font-bold border px-1.5 py-0.5 rounded ${rep.status === 'Resolved' ? 'text-green-500 border-green-500/20' : rep.status === 'Approved' ? 'text-blue-500 border-blue-500/20' : 'text-orange-500 border-orange-500/20'}`}>
                            {rep.status}
                          </span>
                        </div>
                        <h3 className="text-xs font-bold text-white mt-1.5">{rep.category} Hazard Assessment</h3>
                        <p className="text-[10px] text-zinc-400 mt-1">{rep.desc}</p>
                      </div>
                      <span className="text-[10px] text-zinc-555 font-bold whitespace-nowrap">{rep.date}</span>
                    </div>
                  ))
                ) : (
                  <div className="bg-charcoal/40 border border-zinc-900 rounded-2xl p-8 text-center text-zinc-500 text-xs">
                    <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
                    <p className="text-zinc-300 font-bold">No Hazard Reports Filed</p>
                    <p className="text-[11px] text-zinc-500 mt-1">Property safety assessments and electrical load audit reports will be archived here.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: REWARDS */}
          {/* ---------------------------------------------------- */}
          {activeView === 'rewards' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade text-left">
              <div className="border-b border-zinc-950 pb-4">
                <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
                  <Gift className={`w-5 h-5 ${theme.iconColor}`} /> {t.rewards}
                </h2>
                <p className="text-xs text-zinc-550 mt-1">Redeem active discount coupons and vouchers</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {rewards.map((rew) => (
                  <div key={rew.id} className={`p-5 rounded-2xl flex flex-col gap-4 justify-between relative group transition border ${theme.card} ${theme.cardHover}`}>
                    <div>
                      <h3 className="text-xs font-black text-white">{rew.title}</h3>
                      <p className="text-[10px] text-zinc-400 mt-1.5">{rew.desc}</p>
                    </div>
                    <div className="flex items-center justify-between border-t border-zinc-900/60 pt-3 mt-1">
                      <span className="bg-black border border-zinc-850 px-3 py-1.5 rounded-lg text-[9px] font-mono font-black tracking-widest text-zinc-300">{rew.code}</span>
                      <button onClick={() => alert(`Coupon code "${rew.code}" copied to clipboard!`)} className={`text-[9px] font-black uppercase tracking-wider transition ${theme.textAccent}`}>Copy Code</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: SAFETY GUIDELINES */}
          {/* ---------------------------------------------------- */}
          {activeView === 'safety' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade text-left">
              <div className="border-b border-zinc-950 pb-4">
                <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
                  <ShieldAlert className={`w-5 h-5 ${theme.iconColor}`} /> {t.safetyGuides}
                </h2>
                <p className="text-xs text-zinc-555 mt-1">Pre-arrival security checklists for home hazards</p>
              </div>

              <div className="flex flex-col gap-4 text-xs leading-relaxed text-zinc-400">
                <div className={`p-5 rounded-2xl border ${theme.card}`}>
                  <h4 className="font-bold text-white uppercase text-[10px] tracking-wider mb-2 text-red-500">⚡ Electrical Sparking Checklist</h4>
                  <p>1. Immediately head to the primary switch main board and cut all main power.</p>
                  <p>2. Do not use water on electrical fires under any circumstances. Keep dry extinguishers nearby.</p>
                  <p>3. Evacuate wet floor areas immediately to avoid contact conduction spikes.</p>
                </div>
                <div className={`p-5 rounded-2xl border ${theme.card}`}>
                  <h4 className="font-bold text-white uppercase text-[10px] tracking-wider mb-2 text-blue-500">💧 Water Pipe Burst Checklist</h4>
                  <p>1. Locate the master valve entry link (normally near the ground boundary outside) and twist it clockwise.</p>
                  <p>2. Keep electronic appliances elevated above floor level to prevent grounding shocks.</p>
                  <p>3. Take quick photos of water boundaries for insurance documentation claims.</p>
                </div>
                <div className={`p-5 rounded-2xl border ${theme.card}`}>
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
                  <MessageSquare className={`w-5 h-5 ${theme.iconColor}`} /> {t.aiChatLogs}
                </h2>
                <p className="text-xs text-zinc-550 mt-1">Review past troubleshooting chat logs</p>
              </div>

              <div className={`p-6 rounded-2xl flex flex-col gap-5 text-xs text-zinc-400 text-left border ${theme.card}`}>
                {aiLogs.length > 0 ? (
                  aiLogs.map((log, idx) => (
                    <div key={idx} className="border-b border-zinc-950 last:border-0 pb-4 last:pb-0">
                      <div className="flex justify-between items-center text-[9px] text-zinc-555 mb-1.5 font-bold uppercase">
                        <span>{log.date}</span>
                        <span className={theme.textAccent}>Query Log #{idx+1}</span>
                      </div>
                      <p className="font-bold text-white">Q: "{log.query}"</p>
                      <p className="text-zinc-555 mt-1">AI Diagnose: {log.reply}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-zinc-500 text-xs">
                    <MessageSquare className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
                    <p className="text-zinc-300 font-bold">No AI Diagnostic Logs</p>
                    <p className="text-[11px] text-zinc-500 mt-1">Interactive troubleshooting logs with the Rapid Repair AI Diagnostic Assistant will appear here.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: ACTIVE SERVICES */}
          {/* ---------------------------------------------------- */}
          {activeView === 'services' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade text-left">
              {/* Clean Services Header */}
              <div className="border-b border-zinc-950 pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black tracking-tight text-white">{t.activeDispatches}</h2>
                  <p className="text-xs text-zinc-400 mt-1">Review your active bookings and emergency service requests</p>
                </div>
                <div>
                  <button
                    onClick={() => navigate('/book-service')}
                    className="bg-crimson hover:bg-crimson-dark text-white px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-crimson-glow flex items-center gap-1.5 hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5" /> + Book New Service
                  </button>
                </div>
              </div>

              {/* Promo Banner */}
              <div 
                onClick={() => navigate('/book-service')}
                className="bg-gradient-to-r from-crimson-dark/40 via-charcoal to-black p-4 rounded-2xl border border-crimson/30 cursor-pointer hover:border-crimson transition flex items-center justify-between shadow-lg group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-crimson/20 border border-crimson/40 flex items-center justify-center text-xl group-hover:scale-110 transition">
                    🚨
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white group-hover:text-crimson-light transition">Need an Emergency Technician Right Now?</h4>
                    <p className="text-[10px] text-zinc-400">Upload photos, describe issue & get on-site technician in under 15 mins</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-crimson-light group-hover:translate-x-1 transition flex items-center gap-1">
                  Book Now <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* SECTION: YOUR ACTIVE BOOKINGS */}
              <div className="flex flex-col gap-3">
                <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  Active Bookings ({userActiveBookings.length})
                </h3>

                {userActiveBookings.length > 0 ? (
                  <div className="flex flex-col gap-4">
                    {userActiveBookings.map((order) => (
                      <div 
                        key={order.bookingId}
                        className="bg-gradient-to-r from-charcoal via-zinc-950 to-charcoal border-2 border-crimson/60 rounded-3xl p-5 md:p-6 flex flex-col gap-4 shadow-crimson-glow/20 relative overflow-hidden"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-900 pb-3">
                          <div className="flex items-center gap-2.5">
                            <span className="text-2xl">{order.categoryIcon || '🛠️'}</span>
                            <div>
                              <span className="text-[10px] font-mono font-bold text-zinc-400">BOOKING ID: #{order.bookingId}</span>
                              <h4 className="text-sm font-black font-header text-white">{order.category}</h4>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider border animate-pulse ${
                              order.trackingStage === 'EN_ROUTE_TRACKING' || order.status === 'IN_TRANSIT'
                                ? 'bg-green-950/40 border-green-500/40 text-green-400'
                                : order.trackingStage === 'WORKER_MATCHED' || order.status === 'MATCHED'
                                ? 'bg-yellow-950/40 border-yellow-500/40 text-yellow-400'
                                : order.trackingStage === 'ARRIVED' || order.status === 'ARRIVED'
                                ? 'bg-crimson/20 border-crimson/40 text-crimson-light'
                                : 'bg-zinc-900 border-zinc-750 text-zinc-300'
                            }`}>
                              ● {order.statusText || 'Technician Dispatched'}
                            </span>
                            <span className="px-2.5 py-1 rounded-full text-[9px] font-mono font-bold bg-green-950/40 border border-green-500/30 text-green-400">
                              OTP: {order.otp}
                            </span>
                          </div>
                        </div>

                        {/* Problem info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">Problem Statement</span>
                            <p className="text-zinc-200">{order.problemStatement}</p>
                            {order.tags && order.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {order.tags.map((tag, tIdx) => (
                                  <span key={tIdx} className="text-[8px] bg-black/60 border border-zinc-800 text-zinc-300 px-2 py-0.5 rounded">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col gap-1.5 bg-black/40 p-3 rounded-2xl border border-zinc-900 text-[11px]">
                            <div className="flex justify-between text-zinc-400">
                              <span>Assigned Specialist:</span>
                              <strong className="text-white">{order.assignedWorker?.name || 'Rajesh Kumar'}</strong>
                            </div>
                            <div className="flex justify-between text-zinc-400">
                              <span>Estimated Cost:</span>
                              <strong className="text-crimson-light font-mono">₹{order.pricing?.estMin || 477} – ₹{order.pricing?.estMax || 677}</strong>
                            </div>
                            <div className="flex justify-between text-zinc-400">
                              <span>Delivery Address:</span>
                              <span className="text-zinc-300 text-right truncate max-w-[160px]">{order.address}</span>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-zinc-900 pt-3">
                          <span className="text-[9px] text-zinc-500 font-mono">Booked on: {order.timestamp || 'Today'}</span>
                          <div className="flex items-center gap-2.5 w-full sm:w-auto">
                            <button
                              type="button"
                              onClick={() => handleCancelActiveOrder(order.bookingId)}
                              className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-red-400 px-4 py-2.5 rounded-xl font-bold text-xs transition border border-zinc-800 cursor-pointer"
                            >
                              Cancel Booking
                            </button>
                            <button
                              type="button"
                              onClick={() => navigate('/track-dispatch', { state: { booking: order } })}
                              className="bg-crimson hover:bg-crimson-dark text-white px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-crimson-glow flex items-center justify-center gap-1.5 hover:scale-105 active:scale-95 cursor-pointer"
                            >
                              <Radio className="w-3.5 h-3.5 animate-pulse" />
                              <span>
                                {order.trackingStage === 'WORKER_MATCHED' || order.status === 'MATCHED'
                                  ? 'Review & Connect Technician'
                                  : order.trackingStage === 'ARRIVED' || order.status === 'ARRIVED'
                                  ? 'View Arrival & OTP'
                                  : 'Track Live Dispatch & Map'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-charcoal/40 border border-zinc-900 rounded-2xl p-6 text-center text-zinc-500 text-xs">
                    <p>You have no active emergency dispatches right now.</p>
                    <button
                      onClick={() => navigate('/book-service')}
                      className="mt-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 px-4 py-2 rounded-xl text-xs font-bold border border-zinc-800 transition cursor-pointer"
                    >
                      Book a Service Now
                    </button>
                  </div>
                )}
              </div>

              {/* SECTION: PREVIOUS & SEEDED SERVICE HISTORY */}
              <div className="flex flex-col gap-3 mt-4">
                <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest">
                  Recent Service Records
                </h3>

                <div className="flex flex-col gap-3">
                  {serviceRequests.length > 0 ? (
                    serviceRequests.map((req) => (
                      <div 
                        key={req.id} 
                        className={`p-4 rounded-2xl flex flex-col gap-2.5 border transition ${theme.card}`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-zinc-500 font-mono font-bold">{req.id}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider ${req.status === 'Completed' ? 'bg-green-950/20 text-green-500 border border-green-500/20' : 'bg-zinc-900 text-zinc-400 border border-zinc-800'}`}>
                            {req.status}
                          </span>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider">{req.category} Specialist</h4>
                          <p className="text-[10px] text-zinc-400 mt-0.5">{req.desc}</p>
                        </div>
                        <div className="flex items-center gap-3.5 border-t border-zinc-900/60 pt-2 text-[9px] text-zinc-500">
                          <div className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            <span>Technician: <strong className="text-zinc-300 font-bold">{req.tech}</strong></span>
                          </div>
                          <div className="flex items-center gap-1 ml-auto">
                            <Clock className="w-3 h-3" />
                            <span>{req.date}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="bg-charcoal/40 border border-zinc-900 rounded-2xl p-8 text-center text-zinc-500 text-xs">
                      <Clock className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
                      <p className="text-zinc-300 font-bold">No Past Service Records</p>
                      <p className="text-[11px] text-zinc-500 mt-1">You have a fresh account! Book an emergency service dispatch above to track records here.</p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: RECEIPTS */}
          {/* ---------------------------------------------------- */}
          {activeView === 'receipts' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              <div className="border-b border-zinc-950 pb-4">
                <h2 className="text-lg font-black tracking-tight">{t.receiptsLedger}</h2>
                <p className="text-xs text-zinc-555 mt-1">Proof of payment and breakdown ledger receipts</p>
              </div>

              <div className="flex flex-col gap-4">
                {receipts.length > 0 ? (
                  receipts.map((rec) => (
                    <div key={rec.id} className={`p-5 rounded-2xl flex items-center justify-between gap-4 border ${theme.card}`}>
                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-zinc-555 font-mono font-bold">{rec.id}</span>
                          <span className="text-[8px] uppercase font-bold text-green-500 border border-green-500/20 px-1.5 py-0.5 rounded">
                            {rec.status}
                          </span>
                        </div>
                        <h3 className="text-xs font-bold text-white mt-1.5">{rec.category || rec.service || 'Maintenance'} Maintenance</h3>
                        <p className="text-[10px] text-zinc-555 mt-0.5">Technician: {rec.tech || rec.technician} • Completed on {rec.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-black text-white">{typeof rec.amount === 'number' ? `₹${rec.amount.toFixed(2)}` : (rec.amount || (rec.total ? `₹${rec.total.toFixed(2)}` : '₹450.00'))}</p>
                        <button onClick={() => alert(`Downloading payment receipt PDF for ID ${rec.id}`)} className={`text-[9px] hover:underline font-bold mt-1 uppercase tracking-wider ${theme.textAccent}`}>Download PDF</button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className={`p-8 rounded-2xl text-center text-zinc-500 text-xs border ${theme.card}`}>
                    <FileText className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
                    <p className="text-zinc-300 font-bold">No Payment Receipts Found</p>
                    <p className="text-[11px] text-zinc-500 mt-1">Once a technician completes your repair service and payment is settled, official GST compliance receipts will appear here.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: HISTORY */}
          {/* ---------------------------------------------------- */}
          {activeView === 'history' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              <div className="border-b border-zinc-950 pb-4">
                <h2 className="text-lg font-black tracking-tight">{t.serviceHistory}</h2>
                <p className="text-xs text-zinc-555 mt-1">Past completed query orders log</p>
              </div>

              <div className={`p-6 rounded-2xl flex flex-col gap-5 text-xs text-zinc-400 border ${theme.card}`}>
                {historyItems.length > 0 ? (
                  historyItems.map((hist) => (
                    <div key={hist.id} className="flex justify-between items-center border-b border-zinc-950 last:border-0 pb-4 last:pb-0">
                      <div className="text-left">
                        <h4 className="font-bold text-white">{hist.title}</h4>
                        <p className="text-[10px] text-zinc-555 mt-0.5 font-medium">Technician: {hist.tech}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-zinc-550 font-bold">{hist.date}</span>
                        <p className="text-green-500 font-bold text-[10px] mt-0.5 uppercase tracking-wider">✓ {hist.status}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-zinc-500 text-xs">
                    <Clock className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
                    <p className="text-zinc-300 font-bold">No Service History Found</p>
                    <p className="text-[11px] text-zinc-500 mt-1">Completed query orders and historical repair logs will be safely archived here.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: SETTINGS */}
          {/* ---------------------------------------------------- */}
          {activeView === 'settings' && (
            <div className="flex flex-col gap-8 animate-slide-up-fade text-left">
              <div className="border-b border-zinc-950 pb-4 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
                    <Settings className={`w-5 h-5 ${theme.iconColor}`} /> {t.settings}
                  </h2>
                  <p className="text-xs text-zinc-550 mt-1">Manage regional languages, active sessions, payments, and safety triggers</p>
                </div>
                <span className={`text-[9px] px-3 py-1 rounded-full font-black uppercase tracking-widest ${theme.badge}`}>
                  Crimson Void v2.4.0
                </span>
              </div>

              <div className="flex flex-col gap-6">

                {/* SECTION 1: ACCOUNT & PROFILE MANAGEMENT */}
                <div className={`border rounded-3xl p-6 flex flex-col gap-5 ${theme.card}`}>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900/60 pb-3">
                    <User className={`w-4 h-4 ${theme.iconColor}`} /> Account & Profile Management
                  </h3>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-black/40 border border-zinc-900 p-4 rounded-2xl">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center font-black text-2xl text-white overflow-hidden border ${theme.bgAccent}`}>
                      {profilePicUrl ? <img src={profilePicUrl} alt="Avatar" className="w-full h-full object-cover" /> : userInitial}
                    </div>
                    <div className="text-center sm:text-left flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <h4 className="text-xs font-bold text-white uppercase tracking-wide">{profileName || 'Alex Guru'}</h4>
                        <div className="flex gap-1.5 justify-center sm:justify-start">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest ${theme.badgeSuccess}`}>Verified Customer</span>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest ${theme.badge}`}>Level 2 Explorer</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-zinc-550 mt-1">{currentUser.email} • {profilePhone || '+91 98765 43210'}</p>
                    </div>
                    <button onClick={() => setActiveView('profile')} className="bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 px-3.5 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider text-white transition active:scale-95">Edit Info</button>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] uppercase font-bold text-zinc-500">📍 Saved Address Pins</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-black/20 border border-zinc-900 p-3.5 rounded-xl flex flex-col justify-between hover:border-zinc-850 transition">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] font-bold text-white">🏠 Home Address</span>
                            <span className={`text-[7px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider ${theme.badge}`}>Default</span>
                          </div>
                          <p className="text-[9px] text-zinc-555 leading-relaxed">{profileAddress || 'B-402, Satellite, Ahmedabad, IN'}</p>
                        </div>
                        <div className="flex gap-2 justify-end mt-3 border-t border-zinc-900/60 pt-2 text-[8px] font-bold uppercase tracking-wider text-zinc-405">
                          <button onClick={() => setActiveView('profile')} className="hover:text-white">Edit</button>
                          <span className="text-zinc-650">|</span>
                          <button className="text-zinc-600 cursor-not-allowed">Default Set</button>
                        </div>
                      </div>

                      <div className="bg-black/20 border border-zinc-900 p-3.5 rounded-xl flex flex-col justify-between hover:border-zinc-850 transition">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] font-bold text-white">🏢 Office Location</span>
                          </div>
                          <p className="text-[9px] text-zinc-555 leading-relaxed">A-801, Synergy Square, SG Highway, Ahmedabad, IN</p>
                        </div>
                        <div className="flex gap-2 justify-end mt-3 border-t border-zinc-900/60 pt-2 text-[8px] font-bold uppercase tracking-wider text-zinc-405">
                          <button onClick={() => alert("Edit Office Location feature triggered")} className="hover:text-white">Edit</button>
                          <span className="text-zinc-650">|</span>
                          <button onClick={() => alert("Office address set to default")} className={`hover:${theme.textAccent}`}>Set Default</button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-zinc-900/60 pt-3">
                    <span className="text-[9px] uppercase font-bold text-zinc-500">🚨 Emergency SOS Dispatch Contacts</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[8px] uppercase font-bold text-zinc-550">Primary Contact (SMS Trigger)</label>
                        <input type="text" value={sosPrimary} onChange={(e) => setSosPrimary(e.target.value)} className="bg-black/40 border border-zinc-850 rounded-xl p-2.5 text-[10px] focus:outline-none focus:border-zinc-705 text-white" />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[8px] uppercase font-bold text-zinc-550">Secondary Contact (SOS Call)</label>
                        <input type="text" value={sosSecondary} onChange={(e) => setSosSecondary(e.target.value)} className="bg-black/40 border border-zinc-850 rounded-xl p-2.5 text-[10px] focus:outline-none focus:border-zinc-705 text-white" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 2: REGIONAL & CUSTOMIZATION PREFERENCES */}
                <div className={`border rounded-3xl p-6 flex flex-col gap-5 ${theme.card}`}>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900/60 pb-3">
                    <Globe className={`w-4 h-4 ${theme.iconColor}`} /> Regional & Customization Preferences
                  </h3>

                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] uppercase font-bold text-zinc-500">🌐 Choose Account Language</span>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {[
                        { code: 'English', label: 'English (US)' },
                        { code: 'Hindi', label: 'हिन्दी (Hindi)' },
                        { code: 'Gujarati', label: 'ગુજરાતી (Gujarati)' },
                        { code: 'Marathi', label: 'मराठी (Marathi)' },
                        { code: 'Tamil', label: 'தமிழ் (Tamil)' },
                        { code: 'Telugu', label: 'తెలుగు (Telugu)' },
                        { code: 'Punjabi', label: 'ਪੰਜਾਬી (Punjabi)' },
                        { code: 'Haryani', label: 'हरियाणवी (Haryani)' }
                      ].map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => setSettingsLanguage(lang.code)}
                          className={`py-2 px-3 border rounded-xl text-[9px] font-bold transition duration-200 active:scale-95 ${settingsLanguage === lang.code ? theme.activeTab : 'bg-black/20 border-zinc-900 text-zinc-400 hover:border-zinc-800'}`}
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-zinc-900/60 pt-3">
                    <span className="text-[9px] uppercase font-bold text-zinc-500">🎨 Visual UI Portal Theme</span>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: 'Crimson Void', label: 'Crimson Void', desc: 'Dark & Red Neon' },
                        { id: 'Midnight Navy', label: 'Midnight Navy', desc: 'Oceanic Blue' },
                        { id: 'OLED Stealth', label: 'OLED Stealth', desc: 'Pure Dark Black' }
                      ].map((th) => (
                        <button
                          key={th.id}
                          onClick={() => setSettingsTheme(th.id)}
                          className={`p-3 border rounded-xl text-left transition flex flex-col justify-between h-20 ${settingsTheme === th.id ? theme.activeTab : 'bg-black/20 border-zinc-900 hover:border-zinc-800'}`}
                        >
                          <span className={`text-[10px] font-black uppercase tracking-wider ${settingsTheme === th.id ? theme.textAccent : 'text-white'}`}>{th.label}</span>
                          <span className="text-[8px] text-zinc-550 leading-normal">{th.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-zinc-900/60 pt-3">
                    <div className="flex flex-col gap-2">
                      <span className="text-[9px] uppercase font-bold text-zinc-500">📏 Distance Tracking Units</span>
                      <div className="flex gap-2">
                        {['Kilometers (km)', 'Miles (mi)'].map((unit) => (
                          <button
                            key={unit}
                            onClick={() => setSettingsDistanceUnit(unit)}
                            className={`flex-1 py-2 px-3 border rounded-xl text-[9px] font-bold transition ${settingsDistanceUnit === unit ? theme.activeTab : 'bg-black/20 border-zinc-900 text-zinc-400 hover:border-zinc-800'}`}
                          >
                            {unit}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className="text-[9px] uppercase font-bold text-zinc-500">₹ Billing Currency</span>
                      <div className="bg-black/20 border border-zinc-900 p-2.5 rounded-xl text-[10px] text-zinc-400 font-bold flex items-center justify-between">
                        <span>Indian Rupee (₹ INR)</span>
                        <span className={`text-[8px] uppercase tracking-wider font-mono ${theme.textAccent}`}>Preset Default</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 3: SECURITY & PRIVACY HUB */}
                <div className={`border rounded-3xl p-6 flex flex-col gap-5 ${theme.card}`}>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900/60 pb-3">
                    <ShieldCheck className={`w-4 h-4 ${theme.iconColor}`} /> Security & Privacy Hub
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-black/20 border border-zinc-900 p-4 rounded-2xl flex items-center justify-between">
                      <div>
                        <h4 className="text-[10px] font-bold text-white">🔐 Two-Factor OTP Authentication</h4>
                        <p className="text-[8px] text-zinc-550 mt-0.5">Send OTP pin to WhatsApp / SMS on new logins</p>
                      </div>
                      <button 
                        onClick={() => setSettings2fa(!settings2fa)}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-205 focus:outline-none flex ${settings2fa ? 'bg-zinc-700 justify-end' : 'bg-zinc-800 justify-start'}`}
                        style={{ backgroundColor: settings2fa ? (settingsTheme === 'Crimson Void' ? '#ef4444' : settingsTheme === 'Midnight Navy' ? '#2563eb' : '#ffffff') : '#27272a' }}
                      >
                        <span className="w-4.5 h-4.5 bg-white rounded-full shadow-inner block"></span>
                      </button>
                    </div>

                    <div className="bg-black/20 border border-zinc-900 p-4 rounded-2xl flex items-center justify-between">
                      <div>
                        <h4 className="text-[10px] font-bold text-white">👆 Biometric Portal Login</h4>
                        <p className="text-[8px] text-zinc-550 mt-0.5">Enable Fingerprint or Face ID prompt</p>
                      </div>
                      <button 
                        onClick={() => setSettingsBiometric(!settingsBiometric)}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-205 focus:outline-none flex ${settingsBiometric ? 'bg-zinc-700 justify-end' : 'bg-zinc-800 justify-start'}`}
                        style={{ backgroundColor: settingsBiometric ? (settingsTheme === 'Crimson Void' ? '#ef4444' : settingsTheme === 'Midnight Navy' ? '#2563eb' : '#ffffff') : '#27272a' }}
                      >
                        <span className="w-4.5 h-4.5 bg-white rounded-full shadow-inner block"></span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-zinc-900/60 pt-3">
                    <span className="text-[9px] uppercase font-bold text-zinc-500">💻 Active Session Manager</span>
                    <div className="bg-black/30 border border-zinc-900 p-3.5 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Smartphone className={`w-5 h-5 ${theme.iconColor}`} />
                        <div>
                          <p className="text-[10px] font-bold text-white">Chrome Browser on Windows PC</p>
                          <p className="text-[8px] text-zinc-550 mt-0.5">Location: Ahmedabad, India • IP: 192.168.1.45 (Active Now)</p>
                        </div>
                      </div>
                      <button onClick={() => alert("Sessions revoked successfully.")} className={`text-[9px] hover:underline font-black uppercase tracking-wider transition ${theme.textAccent}`}>Revoke Others</button>
                    </div>
                  </div>
                </div>

                {/* SECTION 4: PAYMENTS & BILLING */}
                <div className={`border rounded-3xl p-6 flex flex-col gap-5 ${theme.card}`}>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900/60 pb-3">
                    <CreditCard className={`w-4 h-4 ${theme.iconColor}`} /> Payments & Itemized Billing
                  </h3>

                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] uppercase font-bold text-zinc-500">💳 Tokenized UPI & Cards</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-black/20 border border-zinc-900 p-3.5 rounded-xl flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-mono font-bold text-white">alex@oksbi</p>
                          <p className="text-[8px] text-zinc-550 mt-0.5">Primary UPI Address</p>
                        </div>
                        <span className="text-[7px] text-green-500 font-bold uppercase tracking-widest">Verified</span>
                      </div>
                      <div className="bg-black/20 border border-zinc-900 p-3.5 rounded-xl flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-mono font-bold text-white">•••• •••• •••• 9840</p>
                          <p className="text-[8px] text-zinc-550 mt-0.5">HDFC Bank Debit Card</p>
                        </div>
                        <span className="text-[7px] text-green-500 font-bold uppercase tracking-widest">Verified</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-zinc-900/60 pt-3">
                    <div className="bg-black/20 border border-zinc-900 p-4 rounded-xl flex items-center justify-between">
                      <div>
                        <h4 className="text-[10px] font-bold text-white">🧾 Auto-Email PDF Invoices</h4>
                        <p className="text-[8px] text-zinc-550 mt-0.5">Receive billing receipts instantly</p>
                      </div>
                      <button 
                        onClick={() => setSettingsAutoInvoice(!settingsAutoInvoice)}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-205 focus:outline-none flex ${settingsAutoInvoice ? 'bg-zinc-700 justify-end' : 'bg-zinc-800 justify-start'}`}
                        style={{ backgroundColor: settingsAutoInvoice ? (settingsTheme === 'Crimson Void' ? '#ef4444' : settingsTheme === 'Midnight Navy' ? '#2563eb' : '#ffffff') : '#27272a' }}
                      >
                        <span className="w-4.5 h-4.5 bg-white rounded-full shadow-inner block"></span>
                      </button>
                    </div>

                    <div className="bg-black/20 border border-zinc-900 p-4 rounded-xl flex flex-col justify-between gap-1.5">
                      <label className="text-[9px] uppercase font-bold text-zinc-555">Business GSTIN (Optional)</label>
                      <input 
                        type="text" 
                        placeholder="24AAAAA1111A1Z1" 
                        value={settingsGstin}
                        onChange={(e) => setSettingsGstin(e.target.value)}
                        className="bg-black border border-zinc-850 rounded-lg p-2 text-[10px] focus:outline-none focus:border-zinc-700 text-white placeholder-zinc-800 font-mono uppercase" 
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 5: NOTIFICATION ALERTS */}
                <div className={`border rounded-3xl p-6 flex flex-col gap-5 ${theme.card}`}>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900/60 pb-3">
                    <Bell className={`w-4 h-4 ${theme.iconColor}`} /> Notification & Push Alerts
                  </h3>

                  <div className="flex flex-col gap-3">
                    <div className="bg-black/20 border border-zinc-900 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h4 className="text-[10px] font-bold text-white">🔔 Real-time Worker Dispatch Notifications</h4>
                        <p className="text-[8px] text-zinc-550 mt-0.5">SMS, WhatsApp, and App push updates on matching technicians</p>
                      </div>
                      <div className="flex gap-3 shrink-0">
                        <label className="flex items-center gap-1.5 text-[9px] font-bold text-zinc-400 cursor-pointer">
                          <input type="checkbox" checked={alertDispatchSms} onChange={() => setAlertDispatchSms(!alertDispatchSms)} /> SMS
                        </label>
                        <label className="flex items-center gap-1.5 text-[9px] font-bold text-zinc-400 cursor-pointer">
                          <input type="checkbox" checked={alertDispatchWhatsapp} onChange={() => setAlertDispatchWhatsapp(!alertDispatchWhatsapp)} /> WhatsApp
                        </label>
                        <label className="flex items-center gap-1.5 text-[9px] font-bold text-zinc-400 cursor-pointer">
                          <input type="checkbox" checked={alertDispatchPush} onChange={() => setAlertDispatchPush(!alertDispatchPush)} /> App Push
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 6: SUPPORT & DANGER ZONE */}
                <div className={`border rounded-3xl p-6 flex flex-col gap-6 ${theme.card}`}>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900/60 pb-3">
                    <ShieldAlert className={`w-4 h-4 ${theme.iconColor}`} /> Support, Legal & Danger Zone
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-black/20 border border-zinc-900 p-4 rounded-2xl flex flex-col gap-2">
                      <h4 className="text-[10px] font-bold text-white uppercase tracking-wider">🛡️ Safety & Insurance</h4>
                      <p className="text-[9px] text-zinc-500 leading-relaxed">Read details about our property damage guarantee.</p>
                      <button onClick={() => alert("Displaying Property Damage Protection terms...")} className={`text-left text-[9px] font-black uppercase mt-1 tracking-wider hover:underline ${theme.textAccent}`}>Read Insurance Policy</button>
                    </div>
                    <div className="bg-black/20 border border-zinc-900 p-4 rounded-2xl flex flex-col gap-2">
                      <h4 className="text-[10px] font-bold text-white uppercase tracking-wider">📜 Privacy & Terms</h4>
                      <p className="text-[9px] text-zinc-500 leading-relaxed">Verify our user data policies and Grievance details.</p>
                      <button onClick={() => alert("Displaying Privacy Policy details...")} className={`text-left text-[9px] font-black uppercase mt-1 tracking-wider hover:underline ${theme.textAccent}`}>Read Privacy Terms</button>
                    </div>
                  </div>

                  <div className={`border p-5 rounded-2xl flex flex-col gap-4 text-left ${theme.dangerBorder}`}>
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5 text-red-500">
                        <AlertTriangle className="w-4 h-4 shrink-0" /> Critical Danger Zone
                      </h4>
                      <p className="text-[9px] text-zinc-550 mt-1">Actions here are permanent and clear all local backup logs</p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-1 border-t border-zinc-900/60">
                      <button onClick={() => alert("Account temporarily deactivated.")} className="bg-black/35 hover:bg-black/50 border border-zinc-900 py-2.5 px-4 rounded-xl text-[9px] font-bold uppercase tracking-wider text-orange-500 transition active:scale-95">Deactivate Account</button>
                      <button 
                        onClick={() => {
                          const confirm = window.confirm("Are you sure you want to permanently delete your Alex Guru customer account? This action is irreversible.");
                          if (confirm) {
                            sessionStorage.removeItem('current_user');
                            navigate('/login');
                          }
                        }}
                        className={`py-2.5 px-4 rounded-xl text-[9px] font-black uppercase tracking-wider transition active:scale-95 flex items-center gap-1.5 ${theme.btnHover}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete Account & Data
                      </button>
                    </div>
                  </div>
                </div>

                {/* SECTION 7: PUBLIC LANDING PORTAL NAVIGATION */}
                <div className={`border rounded-3xl p-6 flex flex-col gap-4 ${theme.card}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                        <Globe className={`w-4 h-4 ${theme.iconColor}`} /> Public Landing Portal & Explore
                      </h3>
                      <p className="text-[9px] text-zinc-500 mt-1">Visit the public homepage to explore emergency services, customer guarantees, and instant live dispatch demo.</p>
                    </div>
                    <button
                      onClick={() => navigate('/')}
                      className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider text-white transition flex items-center justify-center gap-2 shrink-0 ${theme.activeTab} hover:scale-105 active:scale-95`}
                    >
                      <ArrowLeft className="w-4 h-4" /> Go to Landing Page
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW: PROFILE MANAGEMENT */}
          {/* ---------------------------------------------------- */}
          {activeView === 'profile' && (
            <div className="flex flex-col gap-8 animate-slide-up-fade text-left">
              <div className="border-b border-zinc-950 pb-4 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
                    <User className={`w-5 h-5 ${theme.iconColor}`} /> Profile & Account Customization
                  </h2>
                  <p className="text-xs text-zinc-550 mt-1">Upload profile avatar, update personal contact details, and save primary service address</p>
                </div>
                <button
                  onClick={() => setActiveView('home')}
                  className="text-xs text-zinc-400 hover:text-white flex items-center gap-1.5 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="flex flex-col gap-6">
                {/* Photo & Avatar Customization Card */}
                <div className={`border rounded-3xl p-6 flex flex-col gap-5 ${theme.card}`}>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900/60 pb-3">
                    <Camera className={`w-4 h-4 ${theme.iconColor}`} /> Profile Photo & Badge Avatar
                  </h3>

                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative">
                      {profilePicUrl ? (
                        <img 
                          src={profilePicUrl} 
                          alt="Profile Preview" 
                          className="w-24 h-24 rounded-3xl object-cover border-2 border-crimson shadow-crimson-glow"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-crimson/30 via-red-950/40 to-black border-2 border-crimson/50 text-white font-header font-black text-2xl flex items-center justify-center shadow-crimson-glow">
                          {userInitial}
                        </div>
                      )}
                      <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-charcoal flex items-center justify-center text-[10px] text-black font-bold">✓</span>
                    </div>

                    <div className="flex flex-col gap-3 flex-1 text-center sm:text-left">
                      <div>
                        <h4 className="text-sm font-bold text-white">Avatar Display Mode</h4>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          {profilePicUrl 
                            ? 'Custom profile picture active. You can replace or switch back to your fresh 2-letter initials badge anytime.' 
                            : `Initials Badge (${userInitial}) active for your fresh account.`}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2.5 justify-center sm:justify-start">
                        <label className="bg-crimson hover:bg-crimson-dark text-white font-bold text-xs px-4 py-2 rounded-xl cursor-pointer transition shadow-crimson-glow flex items-center gap-2">
                          <Camera className="w-3.5 h-3.5" /> Upload Photo
                          <input type="file" accept="image/*" onChange={handleProfilePicChange} className="hidden" />
                        </label>
                        {profilePicUrl && (
                          <button
                            type="button"
                            onClick={() => setProfilePicUrl('')}
                            className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold text-xs px-4 py-2 rounded-xl transition border border-zinc-800 flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-400" /> Use Initials ({userInitial})
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Personal Information Form */}
                <div className={`border rounded-3xl p-6 flex flex-col gap-5 ${theme.card}`}>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900/60 pb-3">
                    <User className={`w-4 h-4 ${theme.iconColor}`} /> Personal Information
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Full Name</label>
                      <input 
                        type="text" 
                        value={profileName} 
                        onChange={(e) => setProfileName(e.target.value)} 
                        className="bg-black/60 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-crimson transition"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Registered Email (Fixed)</label>
                      <input 
                        type="email" 
                        value={currentUser.email} 
                        disabled
                        className="bg-black/30 border border-zinc-900 rounded-xl px-3.5 py-2.5 text-xs text-zinc-500 font-mono cursor-not-allowed"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Contact Phone</label>
                      <input 
                        type="tel" 
                        value={profilePhone} 
                        onChange={(e) => setProfilePhone(e.target.value)} 
                        className="bg-black/60 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-crimson transition"
                        placeholder="+91 98765 43210"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Primary Service Address</label>
                      <input 
                        type="text" 
                        value={profileAddress} 
                        onChange={(e) => setProfileAddress(e.target.value)} 
                        className="bg-black/60 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-crimson transition"
                        placeholder="Flat, Building, Street, Area, City"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-zinc-900/60">
                    <button
                      type="button"
                      onClick={() => setActiveView('home')}
                      className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white px-5 py-2.5 rounded-xl text-xs font-bold transition border border-zinc-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-crimson hover:bg-crimson-dark text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-crimson-glow flex items-center gap-2 hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Save Profile Changes
                    </button>
                  </div>
                </div>
              </form>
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
              onClick={() => {
                setActiveView(fab.id);
                setCategoriesVisible(true);
                setTechniciansVisible(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all duration-350 ${activeView === fab.id ? theme.bgAccent + ' scale-105' : 'text-zinc-550 hover:text-zinc-300'}`}
            >
              {fab.icon}
              <span>{fab.label}</span>
            </button>
          ))}
        </div>

        {/* AI FLOATING BOT */}
        <div 
          onClick={() => setShowAiChat(!showAiChat)}
          className="fixed bottom-6 right-6 z-40 bg-charcoal border border-zinc-800 w-14 h-14 rounded-full flex items-center justify-center cursor-pointer shadow-2xl hover:border-crimson hover:shadow-crimson-glow transition duration-300 group"
          title="AI Diagnostics Assistant"
        >
          <svg className="w-9 h-9 transition group-hover:scale-110" viewBox="0 0 100 100" fill="none">
            <rect x="25" y="25" width="40" height="30" rx="12" fill="#fff" />
            <rect x="30" y="30" width="30" height="20" rx="6" fill="#1e1b4b" />
            <circle cx="38" cy="40" r="3" fill="#38bdf8" />
            <circle cx="52" cy="40" r="3" fill="#38bdf8" />
            <path d="M42 46 Q45 49 48 46" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="45" y1="25" x2="45" y2="18" stroke="#fff" strokeWidth="3" />
            <circle cx="45" cy="16" r="3" fill="#ef4444" />
            <rect x="33" y="58" width="24" height="24" rx="6" fill="#ffffff" />
            <g transform="translate(56, 45) scale(0.24)">
              <path d="M40 0 C30 0 22 8 22 18 C22 23 24 28 28 31 L20 70 L30 70 L38 38 C42 38 45 37 48 35 L70 70 L80 70 L58 31 C62 28 64 23 64 18 C64 8 56 0 46 0 Z" fill="#b91c1c" />
              <path d="M40 8 C35 8 30 12 30 18 C30 20 31 22 32 24 L24 24 L24 12 L16 12 L16 28 L32 28 C35 30 40 30 43 28 L51 28 L51 12 L43 12 L43 24 C45 22 46 20 46 18 C46 12 41 8 40 8 Z" fill="#9ca3af" />
            </g>
          </svg>
        </div>

        {/* AI DIAGNOSTICS CHAT DRAWER */}
        {showAiChat && (
          <div className="fixed bottom-24 right-6 w-80 h-96 bg-charcoal/95 backdrop-blur border border-zinc-900 rounded-3xl shadow-crimson-glow flex flex-col z-50 overflow-hidden animate-fade-in">
            <div className="bg-black/60 border-b border-zinc-950 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-[10px] font-black uppercase tracking-wider text-white">AI Emergency Assistant</span>
              </div>
              <button onClick={() => setShowAiChat(false)} className="text-zinc-550 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 text-[10px] leading-relaxed">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex flex-col gap-1 max-w-[85%] ${msg.role === 'user' ? 'bg-crimson text-white rounded-2xl rounded-tr-none p-3 ml-auto shadow-crimson-glow/10' : 'bg-black/40 border border-zinc-900 rounded-2xl rounded-tl-none p-3 mr-auto'}`}>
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

            <form onSubmit={handleSendChatMessage} className="bg-black/60 border-t border-zinc-950 p-2.5 flex gap-2">
              <input type="text" placeholder="Describe your query..." value={chatInput} onChange={(e) => setChatInput(e.target.value)} className="bg-black/40 border border-zinc-800 rounded-xl px-3 py-2 text-xs flex-1 focus:outline-none focus:border-crimson text-white" />
              <button type="submit" className="bg-crimson text-white w-9 h-9 rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-crimson-glow shrink-0 cursor-pointer">
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

      </main>

      {/* FULL SCREEN MAP MODAL */}
      {showFullMap && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-6 animate-fade-in">
          <div className={`relative border rounded-3xl w-full max-w-4xl h-[85vh] overflow-hidden flex flex-col shadow-2xl ${theme.card} ${theme.glow}`}>
            
            <div className="bg-black/60 px-6 py-4 border-b border-zinc-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-header font-black text-sm uppercase tracking-wider text-white">Ahmedabad, IN - Live GPS Map</h3>
                <p className="text-[9px] text-zinc-500 uppercase tracking-widest mt-0.5">Explore emergency worker zones globally</p>
              </div>

              <form onSubmit={handleMapSearchSubmit} className="flex gap-2 shrink-0">
                <input type="text" placeholder="Search city, address or coordinates..." value={mapSearchInput} onChange={(e) => setMapSearchInput(e.target.value)} className="bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-zinc-750 w-56 placeholder-zinc-650" />
                <button type="submit" className={`px-3.5 py-2 rounded-xl text-xs font-bold ${theme.btnHover}`}>Rotate Focus</button>
              </form>
            </div>

            <iframe title="Full Screen Google Map" src={mapIframeSrc} className="w-full flex-1 border-0" allowFullScreen="" loading="lazy"></iframe>

            <div className="bg-black/60 px-6 py-3 border-t border-zinc-950 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">Interactive Zoom:</span>
                <button onClick={() => setMapZoom(prev => Math.min(prev + 1, 20))} className="w-7 h-7 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg flex items-center justify-center font-bold text-sm active:scale-90"><Plus className="w-3.5 h-3.5" /></button>
                <button onClick={() => setMapZoom(prev => Math.max(prev - 1, 10))} className="w-7 h-7 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg flex items-center justify-center font-bold text-sm active:scale-90"><Minus className="w-3.5 h-3.5" /></button>
                <span className="text-[9px] text-zinc-400 font-mono font-bold ml-2">Level: {mapZoom}x</span>
              </div>
              <button onClick={() => setShowFullMap(false)} className="bg-zinc-850 hover:bg-zinc-800 border border-zinc-800 hover:text-white px-5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5">
                <Minimize2 className="w-3.5 h-3.5" /> Close Map View
              </button>
            </div>

          </div>
        </div>
      )}

        {/* ---------------------------------------------------- */}
        {/* FLOATING ACTION MESSAGE BUTTON (Bottom Right when active booking exists) */}
        {/* ---------------------------------------------------- */}
        {userActiveBookings.length > 0 && !showDashboardChatModal && (
          <div className="fixed bottom-6 right-24 z-40 flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={() => handleOpenDashboardChat(userActiveBookings[0])}
              className="relative px-5 py-3.5 rounded-2xl bg-crimson hover:bg-crimson-dark text-white font-bold text-xs shadow-2xl hover:scale-105 active:scale-95 transition flex items-center gap-2 border border-red-400/30 cursor-pointer shadow-crimson-glow"
              title="Open Live Chat Relay"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Message</span>
              {unreadMessageCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-white text-crimson font-black text-[10px] flex items-center justify-center animate-bounce shadow">
                  {unreadMessageCount}
                </span>
              )}
            </button>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* FLOATING INCOMING CHAT MESSAGE TOAST */}
        {/* ---------------------------------------------------- */}
        {dashboardChatToast.show && (
          <div 
            onClick={() => {
              const target = userActiveBookings.find(b => b.bookingId === dashboardChatToast.bookingId) || userActiveBookings[0];
              handleOpenDashboardChat(target);
            }}
            className="fixed bottom-24 right-6 z-50 bg-charcoal border-2 border-crimson p-4 rounded-2xl shadow-[0_0_40px_rgba(213,0,0,0.5)] flex items-center gap-3 cursor-pointer hover:scale-105 transition animate-slide-up-fade max-w-sm select-none"
          >
            <div className="w-10 h-10 rounded-xl bg-crimson flex items-center justify-center text-white font-bold shrink-0 shadow-crimson-glow text-lg">
              💬
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between items-center">
                <p className="text-xs font-bold text-white truncate">{dashboardChatToast.techName || 'Specialist'}</p>
                <span className="text-[9px] text-crimson-light font-mono font-bold">New Message</span>
              </div>
              <p className="text-[11px] text-zinc-300 truncate mt-0.5">{dashboardChatToast.text}</p>
              <span className="text-[9px] text-emerald-400 font-bold block mt-1">Tap to open relay →</span>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* DASHBOARD LIVE CHAT MODAL DRAWER */}
        {/* ---------------------------------------------------- */}
        {showDashboardChatModal && dashboardChatBooking && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center md:justify-end p-4 md:p-6 animate-fade-in">
            <div className="bg-charcoal border border-zinc-800 rounded-3xl w-full max-w-lg h-[540px] shadow-2xl flex flex-col overflow-hidden animate-scale-up">
              
              {/* Header */}
              <div className="bg-black/90 p-4 border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-crimson/40 flex items-center justify-center font-bold text-sm text-crimson-light">
                    {getInitials(dashboardChatBooking.assignedWorker?.name || 'Specialist')}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                      {dashboardChatBooking.assignedWorker?.name || 'Specialist'}
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    </h3>
                    <p className="text-[9px] text-zinc-400">Assigned Technician • Job #{dashboardChatBooking.bookingId}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDashboardChatModal(false)}
                  className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Suggestion Chips */}
              <div className="bg-black/40 px-3 py-2 border-b border-zinc-900 flex gap-1.5 overflow-x-auto text-[10px]">
                {['Are you nearby?', 'What replacement parts do we need?', 'I am available outside the gate', 'Please check the main switchboard'].map((chip, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSendDashboardQuickChip(chip)}
                    className="px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 hover:border-crimson text-zinc-300 hover:text-white whitespace-nowrap transition cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Messages Feed */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5 text-xs bg-black/30">
                {dashboardChatMessages.length === 0 && (
                  <div className="my-auto text-center text-zinc-500 text-[11px] py-6">
                    <MessageSquare className="w-8 h-8 mx-auto text-zinc-700 mb-2 opacity-50" />
                    <p>Encrypted live comms active with {dashboardChatBooking.assignedWorker?.name || 'Technician'}.</p>
                    <p className="text-[9px] text-zinc-600 mt-0.5">Send a message below or pick a quick suggestion chip.</p>
                  </div>
                )}
                {dashboardChatMessages.map((msg, idx) => (
                  <div 
                    key={msg.id || idx}
                    className={`flex flex-col max-w-[80%] rounded-2xl p-3 ${
                      msg.sender === 'user' 
                        ? 'ml-auto bg-crimson text-white rounded-br-none shadow-md' 
                        : 'mr-auto bg-zinc-900/95 border border-zinc-800 text-zinc-200 rounded-bl-none'
                    }`}
                  >
                    <span className={`text-[8px] font-bold mb-0.5 ${msg.sender === 'user' ? 'text-red-200' : 'text-zinc-400'}`}>
                      {msg.senderName || (msg.sender === 'user' ? 'You' : dashboardChatBooking.assignedWorker?.name || 'Specialist')}
                    </span>
                    <p className="text-[11px] leading-relaxed">{msg.text}</p>
                    <span className={`text-[7px] mt-1 ${msg.sender === 'user' ? 'text-red-200 text-right' : 'text-zinc-500 text-left'}`}>
                      {msg.time}
                    </span>
                  </div>
                ))}
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendDashboardMessage} className="p-3 bg-black/90 border-t border-zinc-800 flex gap-2">
                <input 
                  type="text"
                  value={dashboardChatInput}
                  onChange={(e) => setDashboardChatInput(e.target.value)}
                  placeholder="Type your message to technician..."
                  className="flex-1 bg-zinc-900/90 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-crimson"
                  autoFocus
                />
                <button 
                  type="submit"
                  className="bg-crimson hover:bg-crimson-dark text-white px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-crimson-glow cursor-pointer flex items-center justify-center"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

            </div>
          </div>
        )}

      {/* CONFIRM LOGOUT MODAL */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-charcoal border border-zinc-800 rounded-3xl p-6 md:p-8 max-w-sm w-full shadow-2xl relative text-center flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-red-950/40 border border-red-500/40 flex items-center justify-center text-red-400 text-xl shadow-crimson-glow">
              <LogOut className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-base font-black font-header text-white">Confirm Sign Out?</h3>
              <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                Are you sure you want to sign out of your account? You will need your credentials to access active dispatches and services again.
              </p>
            </div>

            <div className="w-full grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white py-3 rounded-xl font-bold text-xs border border-zinc-800 transition"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => {
                  sessionStorage.removeItem('current_user');
                  setShowLogoutModal(false);
                  navigate('/login');
                }}
                className="bg-crimson hover:bg-crimson-dark text-white py-3 rounded-xl font-bold text-xs transition shadow-crimson-glow"
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CustomerDashboard;
