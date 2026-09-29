import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Activity, Shield, Users, Layers, CreditCard, AlertOctagon, Award, Settings,
  ArrowLeft, Download, Search, Check, X, ShieldAlert, AlertTriangle, Send,
  Play, RefreshCw, Plus, MapPin, Eye, MessageSquare, Compass, CheckCircle2,
  Trash2, Sliders, Globe, Lock, Phone, Mail, UserCheck, ShieldCheck, UserX,
  Radio, Sparkles, LogOut, FileText, CheckCircle, Clock, ExternalLink
} from 'lucide-react';
import { io } from 'socket.io-client';
import TierBadge from '../components/TierBadge';
import { AdminFleetMap } from '../components/AdminFleetMap';
import { 
  subscribeToSyncEvents, 
  getActiveOrders, 
  getVerifiedWorkersList, 
  toggleWorkerSuspensionStatus, 
  getInitials, 
  isHoneyAccount,
  getPlatformReports,
  updatePlatformReportStatus
} from '../utils/syncHub';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('kpis'); // 'kpis' | 'radar' | 'kyc' | 'kanban' | 'payouts' | 'safety' | 'leaderboard' | 'settings'

  // Admin Auth Gate
  useEffect(() => {
    const userSession = sessionStorage.getItem('current_user');
    if (!userSession) {
      alert("Unauthorized Access: Please sign in as an Administrator.");
      navigate('/login');
      return;
    }
    try {
      const user = JSON.parse(userSession);
      if (user.role !== 'ADMIN') {
        alert("Access Denied: Administrator privileges required.");
        navigate('/login');
      }
    } catch (e) {
      navigate('/login');
    }
  }, [navigate]);

  // --- WEBSOCKET & REST API CONNECTION STATE ---
  const socketRef = useRef(null);
  const [isWsConnected, setIsWsConnected] = useState(false);

  // --- PERSISTENT DATA STATE ---
  const [verifiedCount, setVerifiedCount] = useState(384);
  const [revenue, setRevenue] = useState(154340.0);
  const [dispatches, setDispatches] = useState(42);
  const [disputeRate, setDisputeRate] = useState(0.8);

  // 1. Audit Log state
  const [auditLogs, setAuditLogs] = useState([
    { time: '18:38:36', text: 'Console initialized: Crimson Void system active.', type: 'info' },
    { time: '18:37:45', text: 'Checking PostgreSQL database connection status...', type: 'info' },
  ]);

  // 2. Geospatial Radar State
  const [activeWorkerMarker, setActiveWorkerMarker] = useState('arjun'); // arjun | rajesh | vikram | suresh
  const [workersOnMap, setWorkersOnMap] = useState({
    arjun: {
      name: 'Arjun S.',
      status: 'Safety SOS Triggered',
      statusColor: 'text-crimson-light font-black animate-pulse',
      pinColor: 'bg-crimson border-crimson-light animate-ping shadow-[0_0_12px_#FF1E27]',
      specialty: 'Plumbing Inspector',
      eta: 'SOS ACTIVE',
      lat: 23.0290,
      lng: 72.5080,
      coords: '23.0290° N, 72.5080° E',
      contact: 'Arjun S. (+91 98765 09912)',
      customer: 'S. Gupta (South Extension, Ahmedabad)',
      isSos: true,
      color: '#dc2626'
    },
    rajesh: {
      name: 'Rajesh Kumar',
      status: 'Active Repairing On-Site',
      statusColor: 'text-crimson font-bold',
      pinColor: 'bg-crimson border-crimson shadow-[0_0_8px_#D50000]',
      specialty: 'Master Electrician',
      eta: '0 MIN (On-site)',
      lat: 23.0210,
      lng: 72.5350,
      coords: '23.0210° N, 72.5350° E',
      contact: 'Rajesh Kumar (+91 99881 22334)',
      customer: 'Alex Guru (Navrangpura)',
      color: '#ef4444'
    },
    vikram: {
      name: 'Vikram Patel',
      status: 'In-Route to Customer',
      statusColor: 'text-lava font-bold',
      pinColor: 'bg-lava border-orange-500 shadow-[0_0_8px_#FF3D00]',
      specialty: 'HVAC & AC Master',
      eta: '12 MIN ETA',
      lat: 23.0450,
      lng: 72.5180,
      targetLat: 23.0305,
      targetLng: 72.5075,
      coords: '23.0450° N, 72.5180° E',
      contact: 'Vikram Patel (+91 95400 12890)',
      customer: 'R. Sharma (Bodakdev)',
      color: '#f97316'
    },
    suresh: {
      name: 'Suresh Mehta',
      status: 'Idle & Available',
      statusColor: 'text-green-500 font-bold',
      pinColor: 'bg-green-600 border-green-400 shadow-[0_0_8px_#22c55e]',
      specialty: 'Garden Specialist',
      eta: 'STANDBY',
      lat: 23.0520,
      lng: 72.5020,
      coords: '23.0520° N, 72.5020° E',
      contact: 'Suresh Mehta (+91 91223 34455)',
      customer: 'None (SG Highway Hub)',
      color: '#10b981'
    }
  });

  // 3. KYC Verification State
  const defaultKyc = [
    { id: 'kyc_01', name: 'Nisha Patel', email: 'nisha@rapidrepair.in', specialty: 'HVAC technician', phone: '+91 98822 33441', location: 'Ahmedabad, Gujarat', aadhaar: 'XXXX-XXXX-9012', certificate: 'ITI AC & Refrigeration Cert #HV-8802', policeStatus: 'CLEARED', time: '2 hours ago' },
    { id: 'kyc_02', name: 'Karan Johar', email: 'karan@rapidrepair.in', specialty: 'Master Carpenter', phone: '+91 91100 22334', location: 'Mumbai, Maharashtra', aadhaar: 'XXXX-XXXX-3456', certificate: 'National Trade Certificate #CP-1102', policeStatus: 'PENDING', time: '5 hours ago' },
    { id: 'kyc_03', name: 'Siddharth Malhotra', email: 'siddharth@rapidrepair.in', specialty: 'Expert Wireman', phone: '+91 90088 77665', location: 'Pune, Maharashtra', aadhaar: 'XXXX-XXXX-7890', certificate: 'State Board Electrical License #EL-7798', policeStatus: 'CLEARED', time: '1 day ago' },
    { id: 'kyc_04', name: 'Rahul Roy', email: 'rahul@rapidrepair.in', specialty: 'Sanitation Engineer', phone: '+91 88990 01122', location: 'Kolkata, WB', aadhaar: 'XXXX-XXXX-1122', certificate: 'Bio-Safety Level 2 Cert #BS-9021', policeStatus: 'PENDING', time: '2 days ago' },
    { id: 'kyc_05', name: 'Gautam Gambhir', email: 'gautam@rapidrepair.in', specialty: 'Emergency Plumber', phone: '+91 99999 11111', location: 'Delhi NCR', aadhaar: 'XXXX-XXXX-5555', certificate: 'Waterworks Board License #PL-5550', policeStatus: 'CLEARED', time: '3 days ago' }
  ];

  const [kycApplicants, setKycApplicants] = useState(() => {
    try {
      const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
      const pendingWorkers = localUsers
        .filter(u => u.role === 'WORKER' && (u.workerStatus === 'VERIFICATION_PENDING' || (u.documents && !u.isVerified)))
        .map((u, i) => ({
          id: `kyc_live_${i + 1}`,
          email: u.email,
          name: u.fullName || 'Registered Technician',
          specialty: u.serviceCategory || u.documents?.tradeCertType || 'Electrical Specialist',
          phone: u.phone || '+91 98765 43210',
          location: u.homeAddress || 'Local Dispatch Hub',
          aadhaar: u.documents?.idNumber || '8942-1092-3849',
          certificate: u.documents?.certNumber || 'State Trade License #9901',
          policeStatus: 'CLEARED',
          time: 'Just now'
        }));
      return [...pendingWorkers, ...defaultKyc];
    } catch (e) {
      return defaultKyc;
    }
  });
  const [activeKycIndex, setActiveKycIndex] = useState(0);

  // 3.1. Verified Technicians & Live Operations State
  const [kycSubView, setKycSubView] = useState('verified'); // 'verified' | 'pending'
  const [verifiedWorkers, setVerifiedWorkers] = useState(() => getVerifiedWorkersList());
  const [workerSearch, setWorkerSearch] = useState('');
  const [workerStatusFilter, setWorkerStatusFilter] = useState('ALL'); // 'ALL' | 'ONLINE' | 'ON_DUTY' | 'OFFLINE' | 'SUSPENDED'
  const [workerCategoryFilter, setWorkerCategoryFilter] = useState('ALL');
  const [selectedDossier, setSelectedDossier] = useState(null);
  const [radioPingSuccess, setRadioPingSuccess] = useState(null);

  const refreshVerifiedWorkers = () => {
    setVerifiedWorkers(getVerifiedWorkersList());
  };

  const refreshIncidents = () => {
    const reports = getPlatformReports();
    setIncidents(reports.map(r => ({
      id: r.id,
      type: r.category || 'Customer Dispute',
      typeColor: r.severity === 'CRITICAL' ? 'text-crimson-light font-black animate-pulse' : 'text-lava font-bold',
      border: r.severity === 'CRITICAL' ? 'border-crimson shadow-[0_0_15px_rgba(213,0,0,0.3)]' : 'border-lava/50',
      worker: r.counterpartyName || r.worker || (r.reporterRole === 'WORKER' ? r.reporterName : 'Assigned Worker'),
      customer: r.reporterRole === 'CUSTOMER' ? r.reporterName : (r.counterpartyName || 'Customer'),
      status: r.status || 'OPEN',
      date: r.date || 'Today',
      description: r.description,
      bookingId: r.bookingId,
      severity: r.severity
    })));
  };

  useEffect(() => {
    refreshVerifiedWorkers();
    refreshIncidents();
    const unsub = subscribeToSyncEvents((event) => {
      refreshVerifiedWorkers();
      if (event.type === 'NEW_REPORT_SUBMITTED' || event.type === 'REPORT_STATUS_UPDATED' || event.type === 'EMERGENCY_SOS_TRIGGERED') {
        refreshIncidents();
      }
    });
    return () => unsub();
  }, []);

  const handleToggleSuspend = (email, name) => {
    const isNowSuspended = toggleWorkerSuspensionStatus(email);
    refreshVerifiedWorkers();
    setAuditLogs(prev => [
      { 
        time: new Date().toTimeString().split(' ')[0], 
        text: `[ADMIN ACTION] Worker ${name} (${email}) status set to ${isNowSuspended ? 'SUSPENDED' : 'ACTIVE'}`, 
        type: isNowSuspended ? 'danger' : 'success' 
      },
      ...prev
    ]);
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem('current_user');
    sessionStorage.clear();
    localStorage.removeItem('rapid_repair_current_user');
    navigate('/login');
  };

  const handleRadioPing = (worker) => {
    setRadioPingSuccess(worker.fullName || worker.email);
    setAuditLogs(prev => [
      { 
        time: new Date().toTimeString().split(' ')[0], 
        text: `[RADIO PING] Emergency priority channel dispatched to ${worker.fullName} (${worker.phone})`, 
        type: 'warning' 
      },
      ...prev
    ]);
    setTimeout(() => setRadioPingSuccess(null), 3000);
  };

  // 4. Kanban Request Board State
  const [kanbanRequests, setKanbanRequests] = useState([
    { id: 'req_3928', customer: 'A. Sharma', category: 'Electrical', desc: 'Main fuse box short circuit spark', price: '₹1,200', elapsed: 765, col: 'dispatched', tech: 'Rajesh Kumar' },
    { id: 'req_3929', customer: 'R. Patel', category: 'Plumbing', desc: 'Pinhole crack leaks in copper mainline', price: '₹2,400', elapsed: 1420, col: 'wip', tech: 'Amit Sharma' },
    { id: 'req_3930', customer: 'V. Kulkarni', category: 'AC Repair', desc: 'Compressor thermal overload trip', price: '₹4,500', elapsed: 320, col: 'incoming', tech: 'Assigning soon' },
    { id: 'req_3931', customer: 'M. Deshmukh', category: 'Gardening', desc: 'Storm damage trunk removal', price: '₹3,200', elapsed: 2840, col: 'review', tech: 'Suresh Mehta' },
    { id: 'req_3932', customer: 'K. Ganesan', category: 'Carpentry', desc: 'Broken kitchen drawer realignment', price: '₹1,800', elapsed: 95, col: 'incoming', tech: 'Assigning soon' },
  ]);

  // 5. Payout Hub State
  const [transactions, setTransactions] = useState([
    { id: 'RR-8293', customer: 'Amit Sen', technician: 'Rajesh Kumar', base: 850, materials: 150, commissionRate: 0.12, status: 'Instant UPI Transferred' },
    { id: 'RR-8294', customer: 'R. Malhotra', technician: 'Vikram Patel', base: 1200, materials: 350, commissionRate: 0.15, status: 'Pending' },
    { id: 'RR-8295', customer: 'S. Iyer', technician: 'Amit Sharma', base: 450, materials: 0, commissionRate: 0.10, status: 'Cash Verified' },
    { id: 'RR-8296', customer: 'V. Bhatia', technician: 'Suresh Mehta', base: 1500, materials: 800, commissionRate: 0.12, status: 'Pending' },
  ]);

  // 6. SOS Emergency & Platform Reports State (Live synchronized)
  const [incidents, setIncidents] = useState(() => {
    const reports = getPlatformReports();
    return reports.map(r => ({
      id: r.id,
      type: r.category || 'Customer Dispute',
      typeColor: r.severity === 'CRITICAL' ? 'text-crimson-light font-black animate-pulse' : 'text-lava font-bold',
      border: r.severity === 'CRITICAL' ? 'border-crimson shadow-[0_0_15px_rgba(213,0,0,0.3)]' : 'border-lava/50',
      worker: r.counterpartyName || r.worker || (r.reporterRole === 'WORKER' ? r.reporterName : 'Assigned Worker'),
      customer: r.reporterRole === 'CUSTOMER' ? r.reporterName : (r.counterpartyName || 'Customer'),
      status: r.status || 'OPEN',
      date: r.date || 'Today',
      description: r.description,
      bookingId: r.bookingId,
      severity: r.severity
    }));
  });
  const [activeIncidentIndex, setActiveIncidentIndex] = useState(0);

  // 7. Leaderboard & Incentives State
  const [weeklyBonus, setWeeklyBonus] = useState(5000);
  const [technicianList, setTechnicianList] = useState([
    { rank: 1, name: 'Suresh Mehta', tier: 'PLATINUM', jobs: 312, rating: '5.0', reviews: 210, badgeHistory: ['Top Mover', 'Safe Hands'] },
    { rank: 2, name: 'Arjun Reddy', tier: 'ELITE', jobs: 235, rating: '4.9', reviews: 188, badgeHistory: ['Fast Match', 'Elite 2026'] },
    { rank: 3, name: 'Rajesh Kumar', tier: 'ELITE', jobs: 248, rating: '4.9', reviews: 184, badgeHistory: ['Emergency Pro'] },
    { rank: 4, name: 'Priya Patel', tier: 'ELITE', jobs: 168, rating: '4.9', reviews: 112, badgeHistory: ['Master AC'] },
  ]);
  const [selectedTechForAward, setSelectedTechForAward] = useState('Rajesh Kumar');
  const [awardTierType, setAwardTierType] = useState('ELITE');

  // 8. Settings Configurator State
  const [baseCommission, setBaseCommission] = useState(12.5);
  const [emergencySurcharge, setEmergencySurcharge] = useState(15);
  const [permissions, setPermissions] = useState({
    Admin: { read: true, write: true, delete: true, override: true },
    Dispatcher: { read: true, write: true, delete: false, override: true },
    SupportAgent: { read: true, write: false, delete: false, override: false }
  });

  const [translations, setTranslations] = useState({
    'CTA_DISPATCH': { en: 'Dispatch Technician', hi: 'तकनीशियन भेजें', gu: 'ટેકનિશિયન મોકલો' },
    'LABEL_STATUS': { en: 'Status', hi: 'स्थिति', gu: 'સ્થિતિ' },
    'MSG_ERROR': { en: 'Technical error: connection failed', hi: 'तकनीकी त्रुटि: कनेक्शन विफल', gu: 'તકનીકી ભૂલ: જોડાણ નિષ્ફળ' },
    'DASHBOARD_WELCOME': { en: 'Welcome back', hi: 'स्वागत है', gu: 'સ્વાગત છે' },
    'ALERT_SOS': { en: 'Safety SOS active!', hi: 'सुरक्षा आपातकाल सक्रिय!', gu: 'સુરક્ષા कટોકટી સક્રિય!' }
  });

  const [editLangKey, setEditLangKey] = useState(null);
  const [editLangValHi, setEditLangValHi] = useState('');
  const [editLangValGu, setEditLangValGu] = useState('');

  const mockChatsForIncidents = {
    'DIS-9912': [
      { sender: 'worker', text: 'I have arrived outside the gate, but the dogs are loose and the door is locked.', time: '12:35' },
      { sender: 'customer', text: 'Just open the side latch. I am in the backyard.', time: '12:37' },
      { sender: 'worker', text: 'The latch is broken and sparks are coming from the main fuse box outside! Sir, please come out.', time: '12:38' },
      { sender: 'worker', text: 'ALERT: Sparking has caught the dry wood. Safety hazard!', time: '12:39' },
      { sender: 'system', text: '🚨 SOS PANIC BUTTON INITIATED BY WORKER 🚨', time: '12:40' }
    ],
    'DIS-8802': [
      { sender: 'customer', text: 'He is charging me ₹1,500 extra for AC copper pipe but didn\'t show any invoice.', time: '11:15' },
      { sender: 'worker', text: 'Madam, I bought 3 meters of extra pipe from the hardware store. It costs ₹500 per meter.', time: '11:18' },
      { sender: 'customer', text: 'I won\'t pay. Refund my booking fee.', time: '11:20' }
    ]
  };

  const togglePermission = (role, action) => {
    setPermissions(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [action]: !prev[role][action]
      }
    }));
    setAuditLogs(prev => [
      { time: new Date().toTimeString().split(' ')[0], text: `ROLE CHANGE: Toggled ${action} permission for ${role}`, type: 'warning' },
      ...prev
    ]);
  };

  const saveSettings = () => {
    setAuditLogs(prev => [
      { time: new Date().toTimeString().split(' ')[0], text: `SYSTEM CONFIG SAVED: Commission set to ${baseCommission}%, Surcharge set to ${emergencySurcharge}%`, type: 'success' },
      ...prev
    ]);
    alert('System settings and coefficients applied successfully.');
  };

  const handleManualAward = () => {
    setTechnicianList(prev =>
      prev.map(t => {
        if (t.name === selectedTechForAward) {
          setAuditLogs(logs => [
            { time: new Date().toTimeString().split(' ')[0], text: `ADMIN BADGE ACTION: ${selectedTechForAward} promoted to ${awardTierType} tier`, type: 'success' },
            ...logs
          ]);
          return { ...t, tier: awardTierType, badgeHistory: ['Admin Promoted', ...t.badgeHistory] };
        }
        return t;
      })
    );
    alert(`Successfully promoted ${selectedTechForAward} to ${awardTierType} status.`);
  };


  // --- WEBSOCKET EVENT BINDING & TELEMETRY ---
  useEffect(() => {
    // Connect to backend server
    const socket = io('http://127.0.0.1:4000', {
      reconnectionAttempts: 5,
      timeout: 5000
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsWsConnected(true);
      setAuditLogs(prev => [
        { time: new Date().toTimeString().split(' ')[0], text: '[WS] Live connection established with dispatch server.', type: 'success' },
        ...prev
      ]);
    });

    socket.on('disconnect', () => {
      setIsWsConnected(false);
      setAuditLogs(prev => [
        { time: new Date().toTimeString().split(' ')[0], text: '[WS] Warning: Connection disconnected. Running in failover mode.', type: 'danger' },
        ...prev
      ]);
    });

    // 1. Listen for new incoming dispatch matches (triggered from mobile client matches)
    socket.on('dispatch:incoming_job', (data) => {
      const newCard = {
        id: data.requestId,
        customer: data.customerId,
        category: data.issueType,
        desc: `New job matched: ${data.issueType}`,
        price: `₹${data.payout}`,
        elapsed: 0,
        col: 'incoming',
        tech: data.workerId || 'Assigning soon'
      };

      setKanbanRequests(prev => {
        if (prev.some(r => r.id === data.requestId)) return prev;
        return [newCard, ...prev];
      });

      setAuditLogs(prev => [
        { time: new Date().toTimeString().split(' ')[0], text: `[WS EVENT] Incoming request matched: ${data.requestId} (${data.issueType})`, type: 'warning' },
        ...prev
      ]);
    });

    // 2. Listen to generic status changes broadcasted by server
    // Binding to all active IDs in our list is simulated here, but we also listen for specific updates
    const handleStatusSync = (statusData) => {
      setKanbanRequests(prev =>
        prev.map(r => {
          if (r.id === statusData.requestId) {
            const statusColMap = {
              'PENDING_DISPATCH': 'incoming',
              'EN_ROUTE': 'dispatched',
              'ARRIVED': 'dispatched',
              'IN_PROGRESS': 'wip',
              'PAYMENT_PENDING': 'review',
              'COMPLETED': 'completed'
            };
            const targetCol = statusColMap[statusData.status] || r.col;
            return { ...r, col: targetCol, price: statusData.totalCharge ? `₹${statusData.totalCharge}` : r.price };
          }
          return r;
        })
      );
      setAuditLogs(prev => [
        { time: new Date().toTimeString().split(' ')[0], text: `[WS STATUS] Request ${statusData.requestId} status changed to ${statusData.status}`, type: 'info' },
        ...prev
      ]);
    };

    // 3. Listen to location coordinates changes from technicians
    const handleLocationSync = (locData) => {
      setWorkersOnMap(prev => {
        const workerKey = Object.keys(prev).find(k => prev[k].name.toLowerCase().includes(locData.workerId.toLowerCase()));
        if (workerKey) {
          return {
            ...prev,
            [workerKey]: {
              ...prev[workerKey],
              lat: locData.lat,
              lng: locData.lng,
              coords: `${locData.lat.toFixed(4)}° N, ${locData.lng.toFixed(4)}° E`
            }
          };
        }
        return prev;
      });
    };

    socket.on('dispatch:incoming_status_sync', handleStatusSync);
    // Generic wildcard handler simulation
    socket.onAny((eventName, ...args) => {
      if (eventName.startsWith('dispatch:') && eventName.endsWith(':status_change')) {
        handleStatusSync(args[0]);
      }
      if (eventName.startsWith('worker:') && eventName.endsWith(':location_sync')) {
        handleLocationSync({ workerId: eventName.split(':')[1], lat: args[0].lat, lng: args[0].lng });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // --- TELEMETRY MOVEMENT SIMULATOR (Loopback over WS) ---
  useEffect(() => {
    if (!isWsConnected) return;

    const interval = setInterval(() => {
      // Periodically update coordinates of Vikram Patel (vikram) to demonstrate active tracking
      const newLat = workersOnMap.vikram.lat + (Math.random() - 0.5) * 0.001;
      const newLng = workersOnMap.vikram.lng + (Math.random() - 0.5) * 0.001;
      
      // Emit location update to server
      socketRef.current.emit('worker:location_update', {
        workerId: 'vikram',
        lat: newLat,
        lng: newLng
      });

    }, 6000);

    return () => clearInterval(interval);
  }, [isWsConnected, workersOnMap.vikram]);

  // Tick timers up every second
  useEffect(() => {
    const timer = setInterval(() => {
      setKanbanRequests(prev =>
        prev.map(req => {
          if (req.col !== 'completed') {
            return { ...req, elapsed: req.elapsed + 1 };
          }
          return req;
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // --- KYC REST API INTEGRATION ---
  const handleKycAction = async (action, applicant) => {
    if (action === 'approve') {
      // Update in localStorage
      try {
        const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
        const updatedUsers = localUsers.map(u => {
          if (u.email?.toLowerCase() === applicant.email?.toLowerCase() || u.fullName === applicant.name) {
            return { ...u, workerStatus: 'APPROVED', isVerified: true, tier: 'ELITE' };
          }
          return u;
        });
        localStorage.setItem('rapid_repair_users', JSON.stringify(updatedUsers));

        // If current session is this worker, update session too
        const cur = sessionStorage.getItem('current_user');
        if (cur) {
          const user = JSON.parse(cur);
          if (user.email?.toLowerCase() === applicant.email?.toLowerCase() || user.fullName === applicant.name) {
            sessionStorage.setItem('current_user', JSON.stringify({ ...user, workerStatus: 'APPROVED', isVerified: true, tier: 'ELITE' }));
          }
        }
      } catch (e) {}

      try {
        const res = await fetch('http://127.0.0.1:4000/api/worker/apply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: applicant.id, licenseNumber: 'LIC-APPROVED-' + applicant.id })
        });
        const data = await res.json();
        
        setVerifiedCount(prev => prev + 1);
        refreshVerifiedWorkers();
        setAuditLogs(prev => [
          { time: new Date().toTimeString().split(' ')[0], text: `[API SUCCESS] KYC Approved for ${applicant.name}. Status: ${data.status}`, type: 'success' },
          ...prev
        ]);
        alert(`Worker ${applicant.name} approved. Profile and badges activated! Added to Verified Specialist Roster.`);
      } catch (err) {
        // Fallback
        setVerifiedCount(prev => prev + 1);
        refreshVerifiedWorkers();
        setAuditLogs(prev => [
          { time: new Date().toTimeString().split(' ')[0], text: `[API FALLBACK] Approved ${applicant.name} in memory and local storage.`, type: 'success' },
          ...prev
        ]);
        alert(`Worker ${applicant.name} approved and activated. Added to Verified Specialist Roster.`);
      }
      setKycSubView('verified');
    } else {
      setAuditLogs(prev => [
        { time: new Date().toTimeString().split(' ')[0], text: `[API ACTION] KYC Application rejected/flagged for ${applicant.name}.`, type: 'danger' },
        ...prev
      ]);
      alert(`Action successfully submitted for applicant ${applicant.name}.`);
    }

    setKycApplicants(prev => prev.filter((_, i) => i !== activeKycIndex));
    setActiveKycIndex(0);
  };

  // --- KANBAN SOCKET.IO INTEGRATION ---
  const moveKanbanCard = (id, direction) => {
    const colsOrder = ['incoming', 'dispatched', 'wip', 'review', 'completed'];
    setKanbanRequests(prev =>
      prev.map(req => {
        if (req.id === id) {
          const currentIndex = colsOrder.indexOf(req.col);
          const newIndex = currentIndex + direction;
          if (newIndex >= 0 && newIndex < colsOrder.length) {
            const nextCol = colsOrder[newIndex];
            
            // Emit corresponding real-time event to socket server
            if (isWsConnected && socketRef.current) {
              if (nextCol === 'dispatched') {
                socketRef.current.emit('dispatch:job_accept', { requestId: req.id, workerId: 'worker_101' });
              } else if (nextCol === 'wip') {
                socketRef.current.emit('dispatch:otp_validate', { requestId: req.id, otp: '7978' }, (response) => {
                  if (response && response.success) {
                    setAuditLogs(logs => [
                      { time: new Date().toTimeString().split(' ')[0], text: `[WS CALLBACK] OTP matching callback validated: ${response.message}`, type: 'success' },
                      ...logs
                    ]);
                  }
                });
              } else if (nextCol === 'review') {
                socketRef.current.emit('dispatch:status_update', { requestId: req.id, status: 'PAYMENT_PENDING' });
              } else if (nextCol === 'completed') {
                socketRef.current.emit('dispatch:status_update', { requestId: req.id, status: 'COMPLETED' });
              }
            }

            return { ...req, col: nextCol };
          }
        }
        return req;
      })
    );
  };

  // --- FINANCIAL REST BILLING CALCULATOR INTEGRATION ---
  const handleVerifyCash = async (id, baseFee, materialCost) => {
    try {
      const res = await fetch('http://127.0.0.1:4000/api/job/receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseCharge: baseFee, convenienceFee: 50, partsCharge: materialCost, discountCode: 'RAPID10' })
      });
      const data = await res.json();
      
      setTransactions(prev =>
        prev.map(tx => tx.id === id ? { ...tx, status: 'Cash Verified' } : tx)
      );
      setRevenue(prev => prev + data.totalCharge);
      
      setAuditLogs(prev => [
        { time: new Date().toTimeString().split(' ')[0], text: `[API VERIFY] Receipt calculated. Total: ₹${data.totalCharge}. Cash verified for ${id}`, type: 'success' },
        ...prev
      ]);
      alert(`Receipt calculated via API. Base Charge: ₹${data.baseCharge}, Discount Applied: ₹${data.discountApplied}, Total: ₹${data.totalCharge}. Cash Verified!`);
    } catch (err) {
      setTransactions(prev =>
        prev.map(tx => tx.id === id ? { ...tx, status: 'Cash Verified' } : tx)
      );
      alert(`Payment verified in offline fallback mode for ${id}`);
    }
  };

  // --- SAFETY SOS ESCLATION REST API ---
  const handleIncidentIntervention = async (action, incident) => {
    if (action === 'police') {
      try {
        const res = await fetch('http://127.0.0.1:4000/api/safety/report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ requestId: incident.id, reporterId: incident.worker, details: 'SOS Escalated by admin to local police station.', lat: 23.0305, lng: 72.5075 })
        });
        const data = await res.json();
        
        setAuditLogs(prev => [
          { time: new Date().toTimeString().split(' ')[0], text: `[API ALERT] Police notified. Incident: ${incident.id}. Code: ${data.status}`, type: 'danger' },
          ...prev
        ]);
        alert(`API response: ${data.message} Patrol unit matched.`);
      } catch (err) {
        alert(`SOS Escalation details shared with local emergency services (Ahmedabad Police Control Room).`);
      }
      updatePlatformReportStatus(incident.id, 'ESCALATED_POLICE', 'Escalated to local patrol team');
      refreshIncidents();
    } else if (action === 'suspend') {
      if (incident.worker) {
        handleToggleSuspend(incident.workerEmail || 'kirtanmehta33@gmail.com', incident.worker);
      }
      updatePlatformReportStatus(incident.id, 'RESOLVED', 'Worker account suspended pending review');
      refreshIncidents();
    } else if (action === 'refund') {
      updatePlatformReportStatus(incident.id, 'REFUNDED', 'Full refund initiated for customer');
      refreshIncidents();
      alert(`Refund of booking fee approved and credited for ${incident.customer}.`);
    } else {
      updatePlatformReportStatus(incident.id, 'RESOLVED', 'Resolved by admin mediator');
      refreshIncidents();
      alert(`Incident ${incident.id} marked as resolved.`);
    }
  };

  const formatElapsed = (sec) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-obsidian text-white flex font-body select-none">
      
      {/* PERSISTENT SIDEBAR - ZERO ROUNDING */}
      <div className="w-64 bg-charcoal border-r border-crimson-dark flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-crimson-dark flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-crimson flex items-center justify-center font-bold text-xs text-white">
                R
              </div>
              <h1 className="font-header font-black text-sm tracking-widest text-crimson-light">RAPID REPAIR</h1>
            </div>
            <span className="text-[9px] bg-crimson-dark/40 border border-crimson-light/40 px-1 py-0.5 text-crimson-light font-bold">OPS</span>
          </div>

          <div className="px-3 py-4 flex flex-col gap-1">
            <button
              onClick={() => setActiveTab('kpis')}
              className={`w-full text-left px-4 py-3 text-xs font-bold transition flex items-center gap-3 ${activeTab === 'kpis' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-550 hover:bg-zinc-950 hover:text-white'}`}
            >
              <Activity className="w-4 h-4" />
              <span>KPI & Revenue Pulse</span>
            </button>

            <button
              onClick={() => setActiveTab('radar')}
              className={`w-full text-left px-4 py-3 text-xs font-bold transition flex items-center gap-3 ${activeTab === 'radar' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-550 hover:bg-zinc-950 hover:text-white'}`}
            >
              <Compass className="w-4 h-4" />
              <span>Geospatial Radar</span>
            </button>

            <button
              onClick={() => setActiveTab('kyc')}
              className={`w-full text-left px-4 py-3 text-xs font-bold transition flex items-center gap-3 ${activeTab === 'kyc' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-550 hover:bg-zinc-950 hover:text-white'}`}
            >
              <Users className="w-4 h-4" />
              <span>KYC Compliance</span>
              {kycApplicants.length > 0 && (
                <span className="ml-auto bg-crimson-light text-white text-[9px] px-1.5 py-0.5 font-black">{kycApplicants.length}</span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('kanban')}
              className={`w-full text-left px-4 py-3 text-xs font-bold transition flex items-center gap-3 ${activeTab === 'kanban' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-550 hover:bg-zinc-950 hover:text-white'}`}
            >
              <Layers className="w-4 h-4" />
              <span>Dispatch Kanban</span>
            </button>

            <button
              onClick={() => setActiveTab('payouts')}
              className={`w-full text-left px-4 py-3 text-xs font-bold transition flex items-center gap-3 ${activeTab === 'payouts' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-550 hover:bg-zinc-950 hover:text-white'}`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Settlement Hub</span>
            </button>

            <button
              onClick={() => setActiveTab('safety')}
              className={`w-full text-left px-4 py-3 text-xs font-bold transition flex items-center gap-3 ${activeTab === 'safety' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-550 hover:bg-zinc-950 hover:text-white'}`}
            >
              <AlertOctagon className="w-4 h-4" />
              <span>SOS Emergency</span>
              {incidents.filter(i => i.status === 'OPEN').length > 0 && (
                <span className="ml-auto bg-crimson-light text-white text-[9px] px-1.5 py-0.5 font-black animate-pulse">!</span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`w-full text-left px-4 py-3 text-xs font-bold transition flex items-center gap-3 ${activeTab === 'leaderboard' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-550 hover:bg-zinc-950 hover:text-white'}`}
            >
              <Award className="w-4 h-4" />
              <span>Leaderboard & Tiers</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full text-left px-4 py-3 text-xs font-bold transition flex items-center gap-3 ${activeTab === 'settings' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-550 hover:bg-zinc-950 hover:text-white'}`}
            >
              <Settings className="w-4 h-4" />
              <span>System Config</span>
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-crimson-dark flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-zinc-900 border border-crimson-dark flex items-center justify-center font-bold text-xs">
              AG
            </div>
            <div>
              <p className="text-[10px] font-bold text-white">Administrator</p>
              <p className="text-[8px] text-zinc-550">root@rapidrepair.in</p>
            </div>
          </div>
          <button
            onClick={handleAdminLogout}
            className="w-full text-center py-2 text-[10px] font-bold text-zinc-400 hover:text-red-400 transition border border-zinc-900 hover:border-crimson bg-black/40 flex items-center justify-center gap-1.5"
            title="Terminate administrator session and return to sign in"
          >
            <LogOut className="w-3 h-3" /> Logout session
          </button>
        </div>
      </div>

      {/* MAIN VIEWPORT */}
      <div className="flex-1 flex flex-col min-w-0 bg-gradient-to-b from-black via-obsidian to-black overflow-y-auto">
        
        {/* TOP BAR WITH MULTI-PANEL TESTING SWITCHER */}
        <header className="h-16 border-b border-crimson-dark px-8 flex items-center justify-between shrink-0 bg-charcoal/80 backdrop-blur-md sticky top-0 z-40">
          <div className="flex items-center gap-4">
            
            {/* 1-Click Role Switcher for Testing (Admin, Customer, Worker) */}
            <div className="flex items-center bg-black/60 border border-crimson-dark/60 p-1 rounded-xl gap-1 text-xs">
              <span className="text-[10px] text-zinc-400 font-bold uppercase px-2 flex items-center gap-1">
                <Shield className="w-3 h-3 text-crimson-light" /> Testing Switcher:
              </span>
              <button
                onClick={() => navigate('/admin')}
                className="bg-crimson text-white font-bold px-3 py-1 rounded-lg text-xs shadow-crimson-glow flex items-center gap-1.5"
                title="Admin Control Unit (Current)"
              >
                <Shield className="w-3 h-3" /> Admin Panel
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-zinc-400 hover:text-white hover:bg-zinc-900 font-bold px-3 py-1 rounded-lg text-xs transition flex items-center gap-1.5"
                title="Test Customer / User Portal"
              >
                <Users className="w-3 h-3" /> Customer Panel
              </button>
              <button
                onClick={() => navigate('/worker-dashboard')}
                className="text-zinc-400 hover:text-white hover:bg-zinc-900 font-bold px-3 py-1 rounded-lg text-xs transition flex items-center gap-1.5"
                title="Test Worker / Technician Portal"
              >
                <Layers className="w-3 h-3" /> Worker Panel
              </button>
            </div>

            <span className="text-zinc-700">|</span>
            <h2 className="text-xs font-black tracking-widest text-white uppercase hidden md:block">
              Operations Control Unit
            </h2>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isWsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></span>
              <span className="text-zinc-500">
                {isWsConnected ? 'WS Server: Connected (127.0.0.1:4000)' : 'WS Server: Disconnected (Fallback active)'}
              </span>
            </div>
            <span className="text-zinc-700">|</span>
            <span className="text-[10px] font-bold text-crimson-light uppercase bg-crimson-dark/30 px-2 py-0.5 border border-crimson-dark">
              Secured Console
            </span>
          </div>
        </header>

        {/* CONTAINER CONTENT */}
        <main className="p-8 flex-1 min-w-0">
          
          {/* VIEW 1: KPI & REVENUE PULSE */}
          {activeTab === 'kpis' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="font-header font-black text-xl tracking-tight">Executive KPI & Revenue Pulse</h1>
                  <p className="text-xs text-zinc-500 mt-1">Live dispatch telemetry and automated audit trail</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-zinc-550">Auto-refresh active (WS stream)</span>
                </div>
              </div>

              {/* KPI BANNERS */}
              <div className="grid grid-cols-4 gap-5">
                <div className="bg-charcoal border border-crimson-dark p-5 shadow-2xl relative">
                  <p className="text-[10px] text-zinc-550 uppercase tracking-wider font-bold">Total Service Revenue</p>
                  <p className="text-2xl font-header font-black text-white mt-1.5">₹{revenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  <span className="text-[9px] text-emerald-400 mt-1 inline-block">↑ 14.8% from last week</span>
                </div>
                <div className="bg-charcoal border border-crimson-dark p-5 shadow-2xl relative">
                  <p className="text-[10px] text-zinc-550 uppercase tracking-wider font-bold">Active Dispatches</p>
                  <p className="text-2xl font-header font-black text-white mt-1.5">{dispatches}</p>
                  <span className="text-[9px] text-zinc-550 mt-1 inline-block">24 in transit • 18 on-site</span>
                </div>
                <div className="bg-charcoal border border-crimson-dark p-5 shadow-2xl relative">
                  <p className="text-[10px] text-zinc-550 uppercase tracking-wider font-bold">Verified Technicians</p>
                  <p className="text-2xl font-header font-black text-white mt-1.5">{verifiedCount}</p>
                  <span className="text-[9px] text-emerald-400 mt-1 inline-block">Active: 198 | Standby: 186</span>
                </div>
                <div className="bg-charcoal border border-crimson-dark p-5 shadow-2xl relative">
                  <p className="text-[10px] text-zinc-550 uppercase tracking-wider font-bold">Dispute Resolution Rate</p>
                  <p className="text-2xl font-header font-black text-white mt-1.5">{disputeRate}%</p>
                  <span className="text-[9px] text-crimson-light mt-1 inline-block">↓ 0.2% dispute margin drop</span>
                </div>
              </div>

              {/* DATA VISUALIZATION & LIVE STREAM */}
              <div className="grid grid-cols-3 gap-6">
                
                {/* Left Side Charts */}
                <div className="col-span-2 flex flex-col gap-6">
                  {/* Revenue Area Chart Card */}
                  <div className="bg-charcoal border border-crimson-dark p-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Monthly Revenue Stream (₹)</h3>
                      <div className="flex gap-2">
                        <span className="w-3 h-3 bg-crimson inline-block"></span>
                        <span className="text-[9px] text-zinc-550 font-bold uppercase">2026 FY</span>
                      </div>
                    </div>
                    
                    {/* Simulated SVG Graph */}
                    <div className="h-48 w-full border border-zinc-900 bg-black/40 relative flex items-end">
                      <svg className="absolute bottom-0 left-0 w-full h-full p-2" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="glowRed" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#FF1E27" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#FF1E27" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        {/* Area */}
                        <path d="M 0 90 Q 20 70 40 80 T 80 30 T 100 10 L 100 100 L 0 100 Z" fill="url(#glowRed)" />
                        {/* Line */}
                        <path d="M 0 90 Q 20 70 40 80 T 80 30 T 100 10" fill="none" stroke="#FF1E27" strokeWidth="2" />
                      </svg>
                      {/* Grid Labels */}
                      <div className="absolute top-2 left-2 text-[9px] text-zinc-700">₹1,80,000</div>
                      <div className="absolute bottom-2 left-2 text-[9px] text-zinc-700">₹50,000</div>
                      <div className="absolute bottom-2 right-2 text-[9px] text-zinc-700">Current Week</div>
                    </div>
                    <div className="flex justify-between text-[9px] text-zinc-550 mt-2 font-bold px-1">
                      <span>May</span>
                      <span>Jun</span>
                      <span>Jul</span>
                      <span>Aug (Current)</span>
                    </div>
                  </div>

                  {/* Category Breakdown Donut */}
                  <div className="bg-charcoal border border-crimson-dark p-6">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">Category Volume Share</h3>
                    <div className="grid grid-cols-2 gap-4 items-center">
                      <div className="relative flex justify-center">
                        {/* SVG Donut */}
                        <svg className="w-36 h-36 transform -rotate-95" viewBox="0 0 42 42">
                          <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#121216" strokeWidth="4"></circle>
                          <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#D50000" strokeWidth="4" strokeDasharray="40 60" strokeDashoffset="100"></circle>
                          <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#FF3D00" strokeWidth="4" strokeDasharray="30 70" strokeDashoffset="60"></circle>
                          <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#FF1E27" strokeWidth="4" strokeDasharray="20 80" strokeDashoffset="30"></circle>
                          <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#7f000b" strokeWidth="4" strokeDasharray="10 90" strokeDashoffset="10"></circle>
                        </svg>
                        <div className="absolute inset-0 flex flex-col justify-center items-center">
                          <span className="text-base font-black font-header">362</span>
                          <span className="text-[8px] text-zinc-550 uppercase">Jobs</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <div className="flex justify-between items-center text-[10px]">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 bg-crimson inline-block"></span>
                            <span className="text-zinc-400">Electrical</span>
                          </div>
                          <span className="font-bold text-white">40%</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px]">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 bg-lava inline-block"></span>
                            <span className="text-zinc-400">Plumbing</span>
                          </div>
                          <span className="font-bold text-white">30%</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px]">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 bg-crimson-light inline-block"></span>
                            <span className="text-zinc-400">AC Repair</span>
                          </div>
                          <span className="font-bold text-white">20%</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px]">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 bg-[#7f000b] inline-block"></span>
                            <span className="text-zinc-400">Others</span>
                          </div>
                          <span className="font-bold text-white">10%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Side Live Activity Log Stream */}
                <div className="bg-charcoal border border-crimson-dark p-6 flex flex-col h-full min-h-[480px]">
                  <div className="flex items-center justify-between border-b border-crimson-dark pb-3 mb-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                      <span className="w-2 h-2 bg-crimson-light animate-ping rounded-full"></span>
                      <span>WebSocket Live Audit Stream</span>
                    </h3>
                    <RefreshCw className={`w-3 h-3 text-zinc-550 ${isWsConnected ? 'animate-spin' : ''}`} />
                  </div>
                  
                  <div className="flex-1 overflow-y-auto flex flex-col gap-3.5 pr-2 max-h-[400px]">
                    {auditLogs.map((log, idx) => (
                      <div key={idx} className="border-l-2 border-crimson/50 pl-3 py-1 flex flex-col gap-1 hover:bg-black/10 transition duration-150">
                        <div className="flex justify-between items-center text-[9px]">
                          <span className="text-crimson-light font-bold font-header">[{log.time}]</span>
                          <span className={`px-1 text-[8px] font-bold ${
                            log.type === 'success' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' :
                            log.type === 'danger' ? 'bg-red-950 text-red-400 border border-red-900' :
                            log.type === 'payout' ? 'bg-purple-950 text-purple-400 border border-purple-900' :
                            'bg-zinc-950 text-zinc-400 border border-zinc-900'
                          }`}>
                            {log.type.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-400 font-mono leading-tight">{log.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* VIEW 2: REAL-TIME GEOSPATIAL FLEET RADAR */}
          {activeTab === 'radar' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade h-[calc(100vh-140px)]">
              <div>
                <h1 className="font-header font-black text-xl tracking-tight">Geospatial Fleet Radar</h1>
                <p className="text-xs text-zinc-500 mt-1">Real-time GPS dispatch locations and telemetry feeds</p>
              </div>

              <div className="flex-1 grid grid-cols-3 gap-6 min-h-0">
                {/* Real-time Interactive Geospatial Fleet Radar Map */}
                <div className="col-span-2 relative min-h-[440px] flex flex-col">
                  <AdminFleetMap
                    workers={workersOnMap}
                    activeWorkerId={activeWorkerMarker}
                    onSelectWorker={(id) => setActiveWorkerMarker(id)}
                  />
                </div>

                {/* Telemetry Detail Drawer Panel */}
                <div className="bg-charcoal border border-crimson-dark p-6 flex flex-col justify-between overflow-y-auto">
                  <div>
                    <div className="border-b border-crimson-dark pb-3 mb-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Technician Telemetry</h3>
                      <p className="text-[10px] text-zinc-550 mt-0.5">Select a marker on the radar map to view data</p>
                    </div>

                    {activeWorkerMarker && (
                      <div className="flex flex-col gap-5 text-xs font-mono">
                        <div>
                          <p className="text-[9px] text-zinc-500 uppercase font-bold">Matched Technician</p>
                          <p className="text-sm font-bold font-header text-white mt-0.5">{workersOnMap[activeWorkerMarker].name}</p>
                        </div>

                        <div>
                          <p className="text-[9px] text-zinc-500 uppercase font-bold">Active Status</p>
                          <p className={`mt-0.5 ${workersOnMap[activeWorkerMarker].statusColor}`}>{workersOnMap[activeWorkerMarker].status.toUpperCase()}</p>
                        </div>

                        <div>
                          <p className="text-[9px] text-zinc-500 uppercase font-bold">Specialty trade</p>
                          <p className="text-white font-medium mt-0.5">{workersOnMap[activeWorkerMarker].specialty}</p>
                        </div>

                        <div>
                          <p className="text-[9px] text-zinc-500 uppercase font-bold">Dispatch Timer / ETA</p>
                          <p className="text-crimson-light font-black mt-0.5 text-sm">{workersOnMap[activeWorkerMarker].eta}</p>
                        </div>

                        <div>
                          <p className="text-[9px] text-zinc-500 uppercase font-bold">Current GPS Coordinates</p>
                          <p className="text-zinc-400 mt-0.5">{workersOnMap[activeWorkerMarker].coords}</p>
                        </div>

                        <div>
                          <p className="text-[9px] text-zinc-500 uppercase font-bold">Customer Target Location</p>
                          <p className="text-zinc-400 mt-0.5">{workersOnMap[activeWorkerMarker].customer}</p>
                        </div>

                        <div>
                          <p className="text-[9px] text-zinc-500 uppercase font-bold">Technician Mobile VPA</p>
                          <p className="text-zinc-500 mt-0.5">{workersOnMap[activeWorkerMarker].contact}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions Drawer Footer */}
                  {activeWorkerMarker && (
                    <div className="flex flex-col gap-2 pt-4 border-t border-crimson-dark">
                      <button
                        onClick={() => alert(`Connecting voice channel directly to ${workersOnMap[activeWorkerMarker].name}`)}
                        className="w-full text-center py-2.5 bg-crimson text-white text-xs font-bold hover:bg-crimson-light transition duration-300"
                      >
                        Initiate Voice Override
                      </button>
                      <button
                        onClick={() => {
                          if (isWsConnected && socketRef.current) {
                            socketRef.current.emit('worker:location_update', {
                              workerId: activeWorkerMarker,
                              lat: 28.6139,
                              lng: 77.2090
                            });
                            alert('Location reset command sent via WebSocket.');
                          } else {
                            alert('Offline: cannot emit reset coordinates.');
                          }
                        }}
                        className="w-full text-center py-2.5 border border-crimson text-crimson text-xs font-bold hover:bg-crimson/10 transition duration-300"
                      >
                        Re-route GPS Target
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: WORKER VERIFICATION & SPECIALIST OPERATIONS SUITE */}
          {activeTab === 'kyc' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              
              {/* Header & Sub-View Switcher */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-crimson-dark pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-crimson-light" />
                    <h1 className="font-header font-black text-xl tracking-tight text-white">
                      Specialist Roster & Verification Management
                    </h1>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    Live operational duty telemetry, admin-verified credentials, performance stats, and compliance queue
                  </p>
                </div>

                {/* Sub-Tabs: Verified Workers vs Pending Applications */}
                <div className="flex items-center bg-black/60 border border-zinc-850 p-1 rounded-2xl gap-1">
                  <button
                    onClick={() => setKycSubView('verified')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                      kycSubView === 'verified'
                        ? 'bg-crimson text-white shadow-crimson-glow'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Verified Technicians ({verifiedWorkers.length})</span>
                  </button>

                  <button
                    onClick={() => setKycSubView('pending')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                      kycSubView === 'pending'
                        ? 'bg-crimson text-white shadow-crimson-glow'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Pending Compliance Queue</span>
                    {kycApplicants.length > 0 && (
                      <span className="bg-orange-500 text-black text-[9px] px-1.5 py-0.2 rounded-full font-black">
                        {kycApplicants.length}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Radio Ping Banner if active */}
              {radioPingSuccess && (
                <div className="bg-amber-950/40 border border-amber-500/40 p-3.5 rounded-2xl flex items-center justify-between gap-3 text-amber-300 text-xs font-bold animate-fade-in shadow-lg">
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-amber-400 animate-pulse" />
                    <span>Direct Emergency Dispatch Broadcast signal transmitted to technician <strong>{radioPingSuccess}</strong>.</span>
                  </div>
                  <button onClick={() => setRadioPingSuccess(null)} className="text-zinc-400 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* ---------------------------------------------------- */}
              {/* SUB-VIEW 1: VERIFIED ACTIVE TECHNICIANS & LIVE STATUS */}
              {/* ---------------------------------------------------- */}
              {kycSubView === 'verified' && (
                <div className="flex flex-col gap-6">
                  
                  {/* Real-time Telemetry KPI Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-charcoal border border-crimson-dark/70 p-4 rounded-2xl shadow-xl flex flex-col justify-between">
                      <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Total Verified Fleet</span>
                      <div className="flex items-baseline justify-between mt-2">
                        <span className="text-2xl font-black font-header text-white font-mono">{verifiedWorkers.length}</span>
                        <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                          100% KYC Approved
                        </span>
                      </div>
                    </div>

                    <div className="bg-charcoal border border-zinc-800 p-4 rounded-2xl shadow-xl flex flex-col justify-between">
                      <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Online on Radar</span>
                      <div className="flex items-baseline justify-between mt-2">
                        <span className="text-2xl font-black font-header text-emerald-400 font-mono">
                          {verifiedWorkers.filter(w => w.regularStatus === 'ONLINE').length}
                        </span>
                        <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-bold">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span> Radar Active
                        </span>
                      </div>
                    </div>

                    <div className="bg-charcoal border border-zinc-800 p-4 rounded-2xl shadow-xl flex flex-col justify-between">
                      <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Serving Live Dispatches</span>
                      <div className="flex items-baseline justify-between mt-2">
                        <span className="text-2xl font-black font-header text-orange-400 font-mono">
                          {verifiedWorkers.filter(w => w.regularStatus === 'ON_DUTY').length}
                        </span>
                        <span className="text-[10px] text-orange-400 font-bold bg-orange-950/40 border border-orange-500/30 px-2 py-0.5 rounded-full">
                          On-Site / Transit
                        </span>
                      </div>
                    </div>

                    <div className="bg-charcoal border border-zinc-800 p-4 rounded-2xl shadow-xl flex flex-col justify-between">
                      <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Standby / Paused</span>
                      <div className="flex items-baseline justify-between mt-2">
                        <span className="text-2xl font-black font-header text-zinc-400 font-mono">
                          {verifiedWorkers.filter(w => w.regularStatus === 'OFFLINE' || w.regularStatus === 'SUSPENDED').length}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-bold">
                          Duty Paused
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Search, Filter & Quick Action Bar */}
                  <div className="bg-charcoal border border-crimson-dark/50 p-4 rounded-2xl flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shadow-lg">
                    
                    {/* Search Field */}
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={workerSearch}
                        onChange={(e) => setWorkerSearch(e.target.value)}
                        placeholder="Search verified technician by name, phone, trade, or license ID..."
                        className="w-full bg-black/50 border border-zinc-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-crimson"
                      />
                      {workerSearch && (
                        <button
                          onClick={() => setWorkerSearch('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Filter by Status */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <select
                        value={workerStatusFilter}
                        onChange={(e) => setWorkerStatusFilter(e.target.value)}
                        className="bg-black/60 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 font-bold focus:outline-none focus:border-crimson"
                      >
                        <option value="ALL">All Operational Statuses</option>
                        <option value="ONLINE">🟢 Online & Ready</option>
                        <option value="ON_DUTY">🟠 Serving Live Job</option>
                        <option value="OFFLINE">⚪ Standby / Offline</option>
                        <option value="SUSPENDED">🔴 Suspended</option>
                      </select>

                      {/* Filter by Trade */}
                      <select
                        value={workerCategoryFilter}
                        onChange={(e) => setWorkerCategoryFilter(e.target.value)}
                        className="bg-black/60 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 font-bold focus:outline-none focus:border-crimson"
                      >
                        <option value="ALL">All Trade Disciplines</option>
                        <option value="Electrical">⚡ Electrical & AC</option>
                        <option value="Plumbing">🚰 Plumbing</option>
                        <option value="Carpentry">🪚 Carpentry</option>
                        <option value="Cleaning">🧹 Cleaning & Sanitization</option>
                        <option value="Gardening">🌿 Gardening</option>
                      </select>

                      {/* Refresh Button */}
                      <button
                        onClick={refreshVerifiedWorkers}
                        className="p-2 bg-black/60 border border-zinc-800 hover:border-crimson text-zinc-400 hover:text-white rounded-xl transition"
                        title="Refresh Roster Telemetry"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Verified Workers Cards Grid / List */}
                  {verifiedWorkers.filter(w => {
                    const matchesSearch = !workerSearch || (
                      (w.fullName && w.fullName.toLowerCase().includes(workerSearch.toLowerCase())) ||
                      (w.phone && w.phone.toLowerCase().includes(workerSearch.toLowerCase())) ||
                      (w.email && w.email.toLowerCase().includes(workerSearch.toLowerCase())) ||
                      (w.licenseNumber && w.licenseNumber.toLowerCase().includes(workerSearch.toLowerCase())) ||
                      (w.serviceCategory && w.serviceCategory.toLowerCase().includes(workerSearch.toLowerCase()))
                    );
                    const matchesStatus = workerStatusFilter === 'ALL' || w.regularStatus === workerStatusFilter;
                    const matchesCategory = workerCategoryFilter === 'ALL' || (
                      w.serviceCategory && w.serviceCategory.toLowerCase().includes(workerCategoryFilter.toLowerCase())
                    );
                    return matchesSearch && matchesStatus && matchesCategory;
                  }).length === 0 ? (
                    <div className="bg-charcoal border border-zinc-850 p-12 text-center rounded-3xl flex flex-col items-center justify-center gap-3">
                      <UserCheck className="w-10 h-10 text-zinc-600 mb-1" />
                      <h3 className="font-header font-bold text-white text-base">No Verified Technicians Match Filter</h3>
                      <p className="text-xs text-zinc-400 max-w-md">
                        Try resetting search terms or switching status filters to view all active professionals.
                      </p>
                      <button
                        onClick={() => {
                          setWorkerSearch('');
                          setWorkerStatusFilter('ALL');
                          setWorkerCategoryFilter('ALL');
                        }}
                        className="mt-2 bg-crimson hover:bg-crimson-light text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-crimson-glow"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3.5">
                      {verifiedWorkers
                        .filter(w => {
                          const matchesSearch = !workerSearch || (
                            (w.fullName && w.fullName.toLowerCase().includes(workerSearch.toLowerCase())) ||
                            (w.phone && w.phone.toLowerCase().includes(workerSearch.toLowerCase())) ||
                            (w.email && w.email.toLowerCase().includes(workerSearch.toLowerCase())) ||
                            (w.licenseNumber && w.licenseNumber.toLowerCase().includes(workerSearch.toLowerCase())) ||
                            (w.serviceCategory && w.serviceCategory.toLowerCase().includes(workerSearch.toLowerCase()))
                          );
                          const matchesStatus = workerStatusFilter === 'ALL' || w.regularStatus === workerStatusFilter;
                          const matchesCategory = workerCategoryFilter === 'ALL' || (
                            w.serviceCategory && w.serviceCategory.toLowerCase().includes(workerCategoryFilter.toLowerCase())
                          );
                          return matchesSearch && matchesStatus && matchesCategory;
                        })
                        .map((worker) => {
                          const isHoney = isHoneyAccount(worker.email);
                          return (
                            <div
                              key={worker.email || worker.fullName}
                              className={`bg-charcoal border transition duration-200 p-5 rounded-3xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 shadow-xl ${
                                worker.isSuspended 
                                  ? 'border-red-900/60 bg-red-950/10' 
                                  : worker.regularStatus === 'ON_DUTY'
                                  ? 'border-orange-500/50 hover:border-orange-400'
                                  : worker.regularStatus === 'ONLINE'
                                  ? 'border-emerald-500/40 hover:border-emerald-400'
                                  : 'border-zinc-850 hover:border-crimson-dark'
                              }`}
                            >
                              
                              {/* Left: Avatar & Identity Details */}
                              <div className="flex items-center gap-4 min-w-[280px]">
                                <div className="relative shrink-0">
                                  <div className="w-14 h-14 rounded-2xl bg-zinc-900 border-2 border-crimson-dark flex items-center justify-center font-black text-sm text-white shadow-lg overflow-hidden">
                                    {worker.avatarUrl ? (
                                      <img src={worker.avatarUrl} alt={worker.fullName} className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full bg-gradient-to-br from-crimson to-zinc-900 flex items-center justify-center font-header font-black text-base text-white tracking-wider">
                                        {worker.initials || getInitials(worker.fullName)}
                                      </div>
                                    )}
                                  </div>
                                  <span 
                                    className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-charcoal ${
                                      worker.isSuspended
                                        ? 'bg-red-500'
                                        : worker.regularStatus === 'ONLINE'
                                        ? 'bg-emerald-400 animate-pulse'
                                        : worker.regularStatus === 'ON_DUTY'
                                        ? 'bg-orange-500 animate-ping'
                                        : 'bg-zinc-600'
                                    }`} 
                                    title={`Status: ${worker.regularStatus}`}
                                  />
                                </div>

                                <div>
                                  <div className="flex items-center gap-2">
                                    <h3 className="font-header font-black text-sm text-white hover:text-crimson-light transition">
                                      {worker.fullName}
                                    </h3>
                                    <span className="bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-[9px] font-bold px-1.5 py-0.2 rounded-full flex items-center gap-0.5">
                                      <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Admin Verified
                                    </span>
                                    {isHoney && (
                                      <span className="bg-yellow-950/60 border border-yellow-500/40 text-yellow-400 text-[9px] font-bold px-1.5 py-0.2 rounded-full">
                                        Master Tech
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-crimson-light font-bold mt-0.5">
                                    {worker.serviceCategory}
                                  </p>
                                  <p className="text-[10px] text-zinc-400 font-mono mt-0.5 flex items-center gap-3">
                                    <span>{worker.email}</span>
                                    <span>•</span>
                                    <span>{worker.phone}</span>
                                  </p>
                                </div>
                              </div>

                              {/* Center: Live Regular Status & Base Station */}
                              <div className="flex flex-col gap-1.5 min-w-[220px]">
                                <span className="text-[9px] text-zinc-500 uppercase font-bold tracking-wider">
                                  Current Operational Status
                                </span>
                                <div>
                                  {worker.isSuspended ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-red-950/60 border border-red-500/50 text-red-400 font-bold text-xs">
                                      <UserX className="w-3.5 h-3.5 text-red-400" /> Duty Suspended by Ops
                                    </span>
                                  ) : worker.regularStatus === 'ON_DUTY' ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-orange-950/60 border border-orange-500/50 text-orange-400 font-bold text-xs shadow-md animate-pulse">
                                      <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping"></span>
                                      On Live Job: {worker.liveJobBookingId || 'In Transit'}
                                    </span>
                                  ) : worker.regularStatus === 'ONLINE' ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-400 font-bold text-xs shadow-md">
                                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                                      🟢 Radar Online (Ready for Dispatches)
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 font-bold text-xs">
                                      ⚪ Standby / Duty Paused
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-zinc-550 flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-zinc-500" />
                                  <span className="truncate max-w-[200px]">{worker.homeAddress}</span>
                                </span>
                              </div>

                              {/* Performance & Calculated Metrics */}
                              <div className="grid grid-cols-3 gap-3 bg-black/40 border border-zinc-850 p-3 rounded-2xl text-center min-w-[260px]">
                                <div>
                                  <span className="text-[9px] text-zinc-500 uppercase font-bold block">Acceptance</span>
                                  <span className="text-xs font-black font-mono text-purple-400">{worker.acceptanceRate}%</span>
                                </div>
                                <div>
                                  <span className="text-[9px] text-zinc-500 uppercase font-bold block">Rating</span>
                                  <span className="text-xs font-black font-mono text-amber-400">
                                    {worker.rating !== 'New' ? `${worker.rating} ★` : 'New Pro'}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-[9px] text-zinc-500 uppercase font-bold block">Completed</span>
                                  <span className="text-xs font-black font-mono text-white">{worker.completedJobs} jobs</span>
                                </div>
                              </div>

                              {/* Right: Quick Action Controls */}
                              <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                                <button
                                  onClick={() => setSelectedDossier(worker)}
                                  className="bg-black/60 hover:bg-black/90 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-sm"
                                  title="Inspect full credentials & license documents"
                                >
                                  <FileText className="w-3.5 h-3.5 text-crimson-light" /> Inspect Dossier
                                </button>

                                <button
                                  onClick={() => handleRadioPing(worker)}
                                  className="p-2 bg-black/60 border border-zinc-800 hover:border-amber-500/60 text-zinc-400 hover:text-amber-400 rounded-xl transition"
                                  title="Dispatch Emergency Radio Ping"
                                >
                                  <Radio className="w-4 h-4" />
                                </button>

                                <button
                                  onClick={() => handleToggleSuspend(worker.email, worker.fullName)}
                                  className={`text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 ${
                                    worker.isSuspended
                                      ? 'bg-emerald-950/60 border border-emerald-500/50 text-emerald-400 hover:bg-emerald-900/60'
                                      : 'bg-red-950/40 border border-red-500/40 text-red-400 hover:bg-red-900/60'
                                  }`}
                                  title={worker.isSuspended ? "Re-activate worker duty" : "Temporary suspend dispatch authorization"}
                                >
                                  {worker.isSuspended ? (
                                    <>
                                      <CheckCircle className="w-3.5 h-3.5" /> Reactivate
                                    </>
                                  ) : (
                                    <>
                                      <UserX className="w-3.5 h-3.5" /> Suspend
                                    </>
                                  )}
                                </button>
                              </div>

                            </div>
                          );
                        })}
                    </div>
                  )}

                </div>
              )}

              {/* ---------------------------------------------------- */}
              {/* SUB-VIEW 2: PENDING COMPLIANCE & KYC APPLICATION QUEUE */}
              {/* ---------------------------------------------------- */}
              {kycSubView === 'pending' && (
                <div>
                  {kycApplicants.length === 0 ? (
                    <div className="bg-charcoal border border-crimson-dark p-12 text-center flex flex-col items-center gap-4 rounded-3xl">
                      <div className="w-12 h-12 bg-emerald-950 border border-emerald-500 text-emerald-400 flex items-center justify-center font-bold text-lg rounded-2xl">
                        ✓
                      </div>
                      <h3 className="font-bold text-sm text-white">All KYC Applications Processed</h3>
                      <p className="text-xs text-zinc-500 max-w-sm">
                        There are no pending compliance applications awaiting review in the queue. All applicants are verified and working.
                      </p>
                      <button
                        onClick={() => setKycSubView('verified')}
                        className="mt-2 bg-crimson hover:bg-crimson-light text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-crimson-glow"
                      >
                        View Verified Technicians Roster →
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-6 items-start">
                      
                      {/* Left Column: Applicant Queue */}
                      <div className="bg-charcoal border border-crimson-dark flex flex-col rounded-3xl overflow-hidden shadow-xl">
                        <div className="p-4 border-b border-crimson-dark bg-black/40">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                            Compliance Queue ({kycApplicants.length})
                          </h3>
                        </div>

                        <div className="flex flex-col max-h-[500px] overflow-y-auto">
                          {kycApplicants.map((app, idx) => (
                            <button
                              key={app.id}
                              onClick={() => setActiveKycIndex(idx)}
                              className={`w-full text-left p-4 border-b border-zinc-950 flex flex-col gap-1 transition duration-150 ${
                                activeKycIndex === idx ? 'bg-crimson-dark/40 border-l-4 border-l-crimson' : 'hover:bg-black/20'
                              }`}
                            >
                              <div className="flex justify-between items-center">
                                <span className="font-bold text-xs text-white">{app.name}</span>
                                <span className="text-[9px] text-zinc-550">{app.time}</span>
                              </div>
                              <div className="flex gap-2 items-center mt-1">
                                <span className="text-[9px] bg-zinc-900 border border-zinc-800 px-1 py-0.5 text-zinc-400 font-bold uppercase font-mono">
                                  {app.specialty}
                                </span>
                                <span className={`text-[8px] px-1 font-bold ${
                                  app.policeStatus === 'CLEARED' ? 'text-emerald-400 bg-emerald-950/20' : 'text-orange-400 bg-orange-950/20 animate-pulse'
                                }`}>
                                  POLICE: {app.policeStatus}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Right Column: Document Preview Panel */}
                      <div className="col-span-2 bg-charcoal border border-crimson-dark p-6 flex flex-col gap-6 rounded-3xl shadow-xl">
                        <div className="border-b border-crimson-dark pb-3 flex justify-between items-center">
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">KYC INSPECT PANEL</h3>
                            <p className="text-[10px] text-zinc-550 mt-0.5">
                              Inspecting documents for: <strong>{kycApplicants[activeKycIndex]?.name}</strong>
                            </p>
                          </div>
                          <span className="text-[10px] bg-crimson-dark/40 border border-crimson-light/40 px-2 py-0.5 font-bold text-crimson-light rounded">
                            {kycApplicants[activeKycIndex]?.id}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-5 text-xs font-mono">
                          <div className="flex flex-col gap-3">
                            <div>
                              <p className="text-[9px] text-zinc-555 uppercase">Applicant Name</p>
                              <p className="text-white font-bold font-header mt-0.5">{kycApplicants[activeKycIndex]?.name}</p>
                            </div>
                            <div>
                              <p className="text-[9px] text-zinc-555 uppercase">Location</p>
                              <p className="text-zinc-400 mt-0.5">{kycApplicants[activeKycIndex]?.location}</p>
                            </div>
                            <div>
                              <p className="text-[9px] text-zinc-555 uppercase">Aadhaar Registry Number</p>
                              <p className="text-zinc-400 mt-0.5">{kycApplicants[activeKycIndex]?.aadhaar}</p>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3">
                            <div>
                              <p className="text-[9px] text-zinc-555 uppercase">Trade Specialty</p>
                              <p className="text-crimson-light font-bold mt-0.5 uppercase">{kycApplicants[activeKycIndex]?.specialty}</p>
                            </div>
                            <div>
                              <p className="text-[9px] text-zinc-555 uppercase">Registered Mobile</p>
                              <p className="text-zinc-400 mt-0.5">{kycApplicants[activeKycIndex]?.phone}</p>
                            </div>
                            <div>
                              <p className="text-[9px] text-zinc-555 uppercase">Police Background Verification</p>
                              <p className={`font-bold mt-0.5 ${kycApplicants[activeKycIndex]?.policeStatus === 'CLEARED' ? 'text-emerald-400' : 'text-orange-400 animate-pulse'}`}>
                                {kycApplicants[activeKycIndex]?.policeStatus}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Document Previews */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="border border-zinc-900 bg-black/40 p-4 h-32 flex flex-col justify-between relative overflow-hidden rounded-2xl">
                            <div className="flex justify-between items-start">
                              <span className="text-[8px] text-zinc-600 font-bold uppercase">Government Identity (Aadhaar)</span>
                              <span className="text-[8px] bg-emerald-950 text-emerald-400 px-1 font-bold">VERIFIED</span>
                            </div>
                            <div className="text-[10px] text-zinc-550 leading-tight">
                              <p className="font-bold text-white">Unique Identification Authority of India</p>
                              <p className="mt-1">Name: {kycApplicants[activeKycIndex]?.name}</p>
                              <p>UID: {kycApplicants[activeKycIndex]?.aadhaar}</p>
                            </div>
                          </div>

                          <div className="border border-zinc-900 bg-black/40 p-4 h-32 flex flex-col justify-between relative overflow-hidden rounded-2xl">
                            <div className="flex justify-between items-start">
                              <span className="text-[8px] text-zinc-600 font-bold uppercase">Trade Certification</span>
                              <span className="text-[8px] bg-purple-950 text-purple-400 px-1 font-bold">MANUAL INSPECTION</span>
                            </div>
                            <div className="text-[10px] text-zinc-550 leading-tight">
                              <p className="font-bold text-white">State Council for Vocational Training</p>
                              <p className="mt-1 text-[8px]">{kycApplicants[activeKycIndex]?.certificate}</p>
                              <p className="text-[8px] text-zinc-700">STATUS: MATCHED OK</p>
                            </div>
                          </div>
                        </div>

                        {/* Action buttons footer */}
                        <div className="border-t border-crimson-dark pt-5 flex justify-end gap-3.5">
                          <button
                            onClick={() => handleKycAction('reject', kycApplicants[activeKycIndex])}
                            className="px-4 py-2 border border-zinc-900 text-zinc-550 text-xs font-bold hover:text-white hover:border-red-500 transition duration-200 rounded-xl"
                          >
                            Reject Application
                          </button>
                          <button
                            onClick={() => handleKycAction('request', kycApplicants[activeKycIndex])}
                            className="px-4 py-2 border border-crimson text-crimson text-xs font-bold hover:bg-crimson/10 transition duration-200 rounded-xl"
                          >
                            Request Re-upload
                          </button>
                          <button
                            onClick={() => handleKycAction('approve', kycApplicants[activeKycIndex])}
                            className="px-5 py-2.5 bg-crimson text-white text-xs font-bold hover:bg-crimson-light shadow-crimson-glow transition duration-200 rounded-xl"
                          >
                            Approve & Activate Badge
                          </button>
                        </div>

                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ---------------------------------------------------- */}
              {/* DOSSIER INSPECTOR MODAL */}
              {/* ---------------------------------------------------- */}
              {selectedDossier && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-6 animate-fade-in">
                  <div className="bg-charcoal border border-crimson-dark w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                    
                    {/* Header */}
                    <div className="p-6 border-b border-crimson-dark flex justify-between items-center bg-black/40">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-crimson-dark flex items-center justify-center font-bold text-white overflow-hidden">
                          {selectedDossier.avatarUrl ? (
                            <img src={selectedDossier.avatarUrl} alt={selectedDossier.fullName} className="w-full h-full object-cover" />
                          ) : (
                            <span className="bg-gradient-to-br from-crimson to-zinc-900 w-full h-full flex items-center justify-center font-header font-black text-sm">
                              {selectedDossier.initials || getInitials(selectedDossier.fullName)}
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="font-header font-black text-lg text-white">{selectedDossier.fullName}</h2>
                            <span className="bg-emerald-950 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              Verified
                            </span>
                          </div>
                          <p className="text-xs text-crimson-light font-bold">{selectedDossier.serviceCategory}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedDossier(null)}
                        className="w-8 h-8 rounded-xl bg-black/60 border border-zinc-800 hover:border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Body */}
                    <div className="p-6 flex flex-col gap-5 overflow-y-auto text-xs">
                      
                      {/* Operational Telemetry */}
                      <div className="p-4 bg-black/50 border border-zinc-850 rounded-2xl flex flex-col gap-2">
                        <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Live Duty Status</span>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${
                              selectedDossier.isSuspended ? 'bg-red-500' :
                              selectedDossier.regularStatus === 'ONLINE' ? 'bg-emerald-400 animate-pulse' :
                              selectedDossier.regularStatus === 'ON_DUTY' ? 'bg-orange-500 animate-ping' : 'bg-zinc-600'
                            }`} />
                            {selectedDossier.isSuspended ? 'Duty Suspended by Admin' :
                             selectedDossier.regularStatus === 'ON_DUTY' ? `Active on Job (${selectedDossier.liveJobBookingId || 'In Progress'})` :
                             selectedDossier.regularStatus === 'ONLINE' ? 'Radar Active (Online & Accepting Matches)' : 'Duty Paused / Offline'}
                          </span>
                          <span className="font-mono text-zinc-400">Acceptance Rate: <strong className="text-purple-400">{selectedDossier.acceptanceRate}%</strong></span>
                        </div>
                      </div>

                      {/* Credentials Grid */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-black/40 border border-zinc-850 rounded-2xl flex flex-col gap-1">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold">Trade License Number</span>
                          <p className="font-mono font-bold text-white text-xs mt-1">{selectedDossier.licenseNumber}</p>
                          <span className="text-[9px] text-emerald-400">Authority Verified & Signed</span>
                        </div>

                        <div className="p-4 bg-black/40 border border-zinc-850 rounded-2xl flex flex-col gap-1">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold">Government UID (Aadhaar)</span>
                          <p className="font-mono font-bold text-white text-xs mt-1">XXXX-XXXX-9082</p>
                          <span className="text-[9px] text-emerald-400">UIDAI Background Cleared</span>
                        </div>
                      </div>

                      {/* Contact & Base */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-black/40 border border-zinc-850 rounded-2xl flex flex-col gap-1">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold">Registered Mobile</span>
                          <p className="font-mono font-bold text-white text-xs mt-1">{selectedDossier.phone}</p>
                        </div>

                        <div className="p-4 bg-black/40 border border-zinc-850 rounded-2xl flex flex-col gap-1">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold">Registered Email</span>
                          <p className="font-mono font-bold text-white text-xs mt-1">{selectedDossier.email}</p>
                        </div>
                      </div>

                      <div className="p-4 bg-black/40 border border-zinc-850 rounded-2xl flex flex-col gap-1">
                        <span className="text-[10px] text-zinc-500 uppercase font-bold">Dispatch Operating Hub / Base Address</span>
                        <p className="font-bold text-white text-xs mt-1">{selectedDossier.homeAddress}</p>
                      </div>

                      {/* Performance Highlights */}
                      <div className="grid grid-cols-3 gap-3 p-4 bg-black/60 border border-zinc-850 rounded-2xl text-center">
                        <div>
                          <span className="text-[10px] text-zinc-500 uppercase font-bold">Rating</span>
                          <p className="font-black text-amber-400 font-mono text-sm mt-0.5">
                            {selectedDossier.rating !== 'New' ? `${selectedDossier.rating} ★` : 'New Pro'}
                          </p>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-500 uppercase font-bold">Total Jobs</span>
                          <p className="font-black text-white font-mono text-sm mt-0.5">{selectedDossier.completedJobs}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-500 uppercase font-bold">Total Settled</span>
                          <p className="font-black text-emerald-400 font-mono text-sm mt-0.5">
                            ₹{selectedDossier.displayEarnings.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </p>
                        </div>
                      </div>

                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-crimson-dark flex justify-between items-center bg-black/40">
                      <button
                        onClick={() => {
                          handleToggleSuspend(selectedDossier.email, selectedDossier.fullName);
                          setSelectedDossier(null);
                        }}
                        className={`text-xs font-bold px-4 py-2 rounded-xl transition ${
                          selectedDossier.isSuspended
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : 'bg-red-950/60 border border-red-500/40 text-red-400 hover:bg-red-900/60'
                        }`}
                      >
                        {selectedDossier.isSuspended ? 'Reactivate Dispatch Authorization' : 'Temporary Suspend Technician'}
                      </button>

                      <button
                        onClick={() => setSelectedDossier(null)}
                        className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs px-5 py-2 rounded-xl transition"
                      >
                        Close Dossier
                      </button>
                    </div>

                  </div>
                </div>
              )}

            </div>
          )}

          {/* VIEW 4: REAL-TIME SERVICE REQUEST KANBAN BOARD */}
          {activeTab === 'kanban' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade h-[calc(100vh-140px)]">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="font-header font-black text-xl tracking-tight">Active Dispatches Kanban Board</h1>
                  <p className="text-xs text-zinc-500 mt-1">Real-time status synchronization linked with Socket.io server</p>
                </div>
                <button
                  onClick={() => {
                    const newId = `req_${Math.floor(Math.random() * 1000 + 4000)}`;
                    const categories = ['Electrical', 'Plumbing', 'AC Repair', 'Gardening', 'Carpentry'];
                    const cat = categories[Math.floor(Math.random() * categories.length)];
                    const prices = ['₹850', '₹1,500', '₹2,100', '₹3,500'];
                    const pr = prices[Math.floor(Math.random() * prices.length)];
                    
                    if (isWsConnected && socketRef.current) {
                      socketRef.current.emit('dispatch:request_match', {
                        customerId: 'Customer_Alex',
                        category: cat,
                        lat: 28.6139,
                        lng: 77.2090
                      });
                      setDispatches(d => d + 1);
                    } else {
                      // fallback
                      setKanbanRequests(prev => [
                        { id: newId, customer: 'H. Patel', category: cat, desc: `Mock Dispatch Match`, price: pr, elapsed: 0, col: 'incoming', tech: 'Assigning soon' },
                        ...prev
                      ]);
                    }
                  }}
                  className="bg-crimson text-white px-4 py-2 text-xs font-bold flex items-center gap-1.5 hover:bg-crimson-light transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Dispatch Emergency Request
                </button>
              </div>

              {/* KANBAN BOARD COLUMNS */}
              <div className="flex-1 grid grid-cols-5 gap-4 min-h-0 overflow-x-auto pb-4">
                
                {/* COLUMN 1: Incoming / Unassigned */}
                <div className="bg-charcoal/40 border border-zinc-950 flex flex-col min-w-[200px] h-full">
                  <div className="bg-charcoal p-3 border-b border-crimson-dark flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">1. Incoming / Unassigned</span>
                    <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-[9px] px-1.5 py-0.5 font-bold">
                      {kanbanRequests.filter(r => r.col === 'incoming').length}
                    </span>
                  </div>
                  <div className="p-3 flex-1 overflow-y-auto flex flex-col gap-3">
                    {kanbanRequests.filter(r => r.col === 'incoming').map(req => (
                      <div key={req.id} className="bg-charcoal border border-zinc-900 p-3.5 flex flex-col gap-2 hover:border-crimson transition duration-200">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="font-bold text-white">{req.customer}</span>
                          <span className="text-[8px] text-zinc-550 font-mono">{req.id}</span>
                        </div>
                        <p className="text-[9px] text-zinc-400 leading-tight font-mono">{req.desc}</p>
                        <div className="flex justify-between items-center text-[10px] mt-1">
                          <span className="text-crimson-light font-bold">{req.price}</span>
                          <span className="text-[9px] text-zinc-550 font-bold uppercase">{req.category}</span>
                        </div>
                        <div className="border-t border-zinc-950 pt-2 flex justify-between items-center mt-1">
                          <span className="text-[8px] text-crimson font-mono animate-pulse">{formatElapsed(req.elapsed)}</span>
                          <button
                            onClick={() => moveKanbanCard(req.id, 1)}
                            className="bg-crimson-dark/40 border border-crimson text-white px-1.5 py-0.5 text-[9px] font-bold hover:bg-crimson"
                          >
                            Dispatch →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMN 2: Worker Dispatched */}
                <div className="bg-charcoal/40 border border-zinc-950 flex flex-col min-w-[200px] h-full">
                  <div className="bg-charcoal p-3 border-b border-crimson-dark flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">2. Dispatched</span>
                    <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-[9px] px-1.5 py-0.5 font-bold">
                      {kanbanRequests.filter(r => r.col === 'dispatched').length}
                    </span>
                  </div>
                  <div className="p-3 flex-1 overflow-y-auto flex flex-col gap-3">
                    {kanbanRequests.filter(r => r.col === 'dispatched').map(req => (
                      <div key={req.id} className="bg-charcoal border border-zinc-900 p-3.5 flex flex-col gap-2 hover:border-crimson transition duration-200">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="font-bold text-white">{req.customer}</span>
                          <span className="text-[8px] text-zinc-550 font-mono">{req.id}</span>
                        </div>
                        <p className="text-[9px] text-zinc-400 leading-tight font-mono">{req.desc}</p>
                        <div className="text-[9px] text-zinc-500">
                          <span>Tech: <strong className="text-white">{req.tech || 'Rajesh Kumar'}</strong></span>
                        </div>
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-crimson-light font-bold">{req.price}</span>
                          <span className="text-[8px] text-crimson font-mono">{formatElapsed(req.elapsed)}</span>
                        </div>
                        <div className="border-t border-zinc-950 pt-2 flex justify-between gap-1 mt-1">
                          <button
                            onClick={() => moveKanbanCard(req.id, -1)}
                            className="text-[9px] text-zinc-550 hover:text-white"
                          >
                            ← Back
                          </button>
                          <button
                            onClick={() => moveKanbanCard(req.id, 1)}
                            className="bg-crimson text-white px-2 py-0.5 text-[9px] font-bold hover:bg-crimson-light"
                          >
                            Verify OTP →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMN 3: Work in Progress */}
                <div className="bg-charcoal/40 border border-zinc-950 flex flex-col min-w-[200px] h-full">
                  <div className="bg-charcoal p-3 border-b border-crimson-dark flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">3. WIP (OTP Done)</span>
                    <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-[9px] px-1.5 py-0.5 font-bold">
                      {kanbanRequests.filter(r => r.col === 'wip').length}
                    </span>
                  </div>
                  <div className="p-3 flex-1 overflow-y-auto flex flex-col gap-3">
                    {kanbanRequests.filter(r => r.col === 'wip').map(req => (
                      <div key={req.id} className="bg-charcoal border border-zinc-900 p-3.5 flex flex-col gap-2 hover:border-crimson transition duration-200">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="font-bold text-white">{req.customer}</span>
                          <span className="text-[8px] text-zinc-550 font-mono">{req.id}</span>
                        </div>
                        <p className="text-[9px] text-zinc-400 leading-tight font-mono">{req.desc}</p>
                        <div className="text-[9px] text-emerald-400 flex items-center gap-1 font-bold">
                          <Check className="w-3 h-3" /> OTP: 7978 VERIFIED
                        </div>
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-crimson-light font-bold">{req.price}</span>
                          <span className="text-[8px] text-crimson font-mono">{formatElapsed(req.elapsed)}</span>
                        </div>
                        <div className="border-t border-zinc-950 pt-2 flex justify-between gap-1 mt-1">
                          <button
                            onClick={() => moveKanbanCard(req.id, -1)}
                            className="text-[9px] text-zinc-550 hover:text-white"
                          >
                            ← Back
                          </button>
                          <button
                            onClick={() => moveKanbanCard(req.id, 1)}
                            className="bg-crimson text-white px-2 py-0.5 text-[9px] font-bold hover:bg-crimson-light"
                          >
                            Review Job →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMN 4: Invoice Pending / Review */}
                <div className="bg-charcoal/40 border border-zinc-950 flex flex-col min-w-[200px] h-full">
                  <div className="bg-charcoal p-3 border-b border-crimson-dark flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">4. Review & Invoice</span>
                    <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-[9px] px-1.5 py-0.5 font-bold">
                      {kanbanRequests.filter(r => r.col === 'review').length}
                    </span>
                  </div>
                  <div className="p-3 flex-1 overflow-y-auto flex flex-col gap-3">
                    {kanbanRequests.filter(r => r.col === 'review').map(req => (
                      <div key={req.id} className="bg-charcoal border border-zinc-900 p-3.5 flex flex-col gap-2 hover:border-crimson transition duration-200">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="font-bold text-white">{req.customer}</span>
                          <span className="text-[8px] text-zinc-550 font-mono">{req.id}</span>
                        </div>
                        <p className="text-[9px] text-zinc-400 leading-tight font-mono">{req.desc}</p>
                        <div className="text-[9px] text-zinc-500">
                          <span>Tech: <strong className="text-white">{req.tech}</strong></span>
                        </div>
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-crimson-light font-bold">{req.price}</span>
                          <span className="text-[8px] text-crimson font-mono">{formatElapsed(req.elapsed)}</span>
                        </div>
                        <div className="border-t border-zinc-950 pt-2 flex justify-between gap-1 mt-1">
                          <button
                            onClick={() => moveKanbanCard(req.id, -1)}
                            className="text-[9px] text-zinc-550 hover:text-white"
                          >
                            ← Back
                          </button>
                          <button
                            onClick={() => moveKanbanCard(req.id, 1)}
                            className="bg-crimson text-white px-2 py-0.5 text-[9px] font-bold hover:bg-crimson-light"
                          >
                            Settle job →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMN 5: Job Completed & Settled */}
                <div className="bg-charcoal/40 border border-zinc-950 flex flex-col min-w-[200px] h-full">
                  <div className="bg-charcoal p-3 border-b border-crimson-dark flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">5. Completed & Settled</span>
                    <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-[9px] px-1.5 py-0.5 font-bold">
                      {kanbanRequests.filter(r => r.col === 'completed').length}
                    </span>
                  </div>
                  <div className="p-3 flex-1 overflow-y-auto flex flex-col gap-3">
                    {kanbanRequests.filter(r => r.col === 'completed').map(req => (
                      <div key={req.id} className="bg-charcoal/20 border border-zinc-950 p-3.5 flex flex-col gap-2 relative opacity-70">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="font-bold text-zinc-550">{req.customer}</span>
                          <span className="text-[8px] text-zinc-650 font-mono">{req.id}</span>
                        </div>
                        <p className="text-[9px] text-zinc-550 leading-tight font-mono">{req.desc}</p>
                        <div className="flex justify-between items-center text-[10px] mt-1">
                          <span className="text-zinc-500 font-bold">{req.price}</span>
                          <span className="text-[8px] bg-emerald-950 text-emerald-400 px-1 font-bold">SETTLED</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* VIEW 5: FINANCIAL SETTLEMENTS & UPI PAYOUT HUB */}
          {activeTab === 'payouts' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="font-header font-black text-xl tracking-tight">Financial Settlements & UPI Payout Hub</h1>
                  <p className="text-xs text-zinc-500 mt-1">Verify payment statuses and trigger automated merchant payouts</p>
                </div>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      alert('Bulk GST invoices prepared for downloading. Exporting 14 files.');
                    }}
                    className="border border-zinc-900 hover:border-crimson px-4 py-2 text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Download Invoices
                  </button>

                  <button
                    onClick={() => {
                      setTransactions(prev =>
                        prev.map(tx => tx.status === 'Pending' ? { ...tx, status: 'Instant UPI Transferred' } : tx)
                      );
                      alert('Automated bulk merchant payouts triggered for all pending balances.');
                    }}
                    className="bg-crimson text-white px-4 py-2 text-xs font-bold hover:bg-crimson-light shadow-crimson-glow transition"
                  >
                    Trigger Bulk Payouts
                  </button>
                </div>
              </div>

              {/* STATS STRIP */}
              <div className="grid grid-cols-4 gap-5">
                <div className="bg-charcoal border border-zinc-900 p-4">
                  <p className="text-[9px] text-zinc-550 uppercase tracking-wider font-bold">Bulk Settlement Reserve</p>
                  <p className="text-lg font-bold font-header text-white mt-1">₹42,500.00</p>
                </div>
                <div className="bg-charcoal border border-zinc-900 p-4">
                  <p className="text-[9px] text-zinc-555 uppercase tracking-wider font-bold">Commission Margin</p>
                  <p className="text-lg font-bold font-header text-white mt-1">12.5% Average</p>
                </div>
                <div className="bg-charcoal border border-zinc-900 p-4">
                  <p className="text-[9px] text-zinc-555 uppercase tracking-wider font-bold">API Gateway Status</p>
                  <p className="text-lg font-bold font-header text-emerald-400 mt-1">CONNECTED (UPI)</p>
                </div>
                <div className="bg-charcoal border border-zinc-900 p-4">
                  <p className="text-[9px] text-zinc-555 uppercase tracking-wider font-bold">Unsettled Ledger Entries</p>
                  <p className="text-lg font-bold font-header text-crimson-light mt-1">
                    {transactions.filter(t => t.status === 'Pending').length} Pending
                  </p>
                </div>
              </div>

              {/* LEDGER TABLE */}
              <div className="bg-charcoal border border-crimson-dark overflow-hidden">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="bg-black/60 border-b border-crimson-dark text-[10px] text-zinc-500 uppercase font-bold">
                      <th className="p-4">Booking ID</th>
                      <th className="p-4">Customer Name</th>
                      <th className="p-4">Assigned Technician</th>
                      <th className="p-4 text-right">Base Fee</th>
                      <th className="p-4 text-right">Material cost</th>
                      <th className="p-4 text-right">Commission (12%)</th>
                      <th className="p-4 text-right">Worker Payout</th>
                      <th className="p-4">Settlement Status</th>
                      <th className="p-4 text-right">Intervention</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map(tx => {
                      const comm = tx.base * tx.commissionRate;
                      const payout = tx.base + tx.materials - comm;
                      return (
                        <tr key={tx.id} className="border-b border-zinc-950 hover:bg-black/20 transition duration-150">
                          <td className="p-4 text-white font-bold">{tx.id}</td>
                          <td className="p-4 text-zinc-400">{tx.customer}</td>
                          <td className="p-4 text-zinc-400">{tx.technician}</td>
                          <td className="p-4 text-right text-zinc-400">₹{tx.base.toFixed(2)}</td>
                          <td className="p-4 text-right text-zinc-400">₹{tx.materials.toFixed(2)}</td>
                          <td className="p-4 text-right text-crimson-light font-bold">₹{comm.toFixed(2)}</td>
                          <td className="p-4 text-right text-emerald-400 font-bold">₹{payout.toFixed(2)}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 text-[9px] font-bold ${
                              tx.status === 'Instant UPI Transferred' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' :
                              tx.status === 'Cash Verified' ? 'bg-zinc-950 text-white border border-zinc-800' :
                              'bg-red-950 text-red-400 border border-red-900 animate-pulse'
                            }`}>
                              {tx.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-4 text-right flex justify-end gap-2">
                            {tx.status === 'Pending' && (
                              <>
                                <button
                                  onClick={() => handleVerifyCash(tx.id, tx.base, tx.materials)}
                                  className="px-2 py-1 bg-zinc-900 border border-zinc-800 text-[9px] font-bold text-zinc-400 hover:text-white hover:border-white transition"
                                >
                                  Verify Cash
                                </button>
                                <button
                                  onClick={() => handleForceUPI(tx.id, tx.technician, payout)}
                                  className="px-2 py-1 bg-crimson-dark/40 border border-crimson text-[9px] font-bold text-white hover:bg-crimson transition animate-pulse"
                                >
                                  Force UPI Payout
                                </button>
                              </>
                            )}
                            {tx.status !== 'Pending' && (
                              <span className="text-[9px] text-zinc-600 font-bold uppercase">Locked</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* VIEW 6: SAFETY, DISPUTE & SOS EMERGENCY CENTER */}
          {activeTab === 'safety' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              <div>
                <h1 className="font-header font-black text-xl tracking-tight">SOS Safety & Dispute Resolution Centre</h1>
                <p className="text-xs text-zinc-500 mt-1">Real-time incident dispatching and emergency suspension controls</p>
              </div>

              <div className="grid grid-cols-3 gap-6 items-start">
                {/* Left Column: Active Incidents Feed */}
                <div className="flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Incident Alerts</h3>
                  
                  <div className="flex flex-col gap-4">
                    {incidents.map((inc, idx) => (
                      <button
                        key={inc.id}
                        onClick={() => setActiveIncidentIndex(idx)}
                        className={`w-full text-left p-4 bg-charcoal border transition duration-150 flex flex-col gap-2 ${
                          activeIncidentIndex === idx ? 'border-white border-l-4 border-l-crimson' : inc.border
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className={`text-[9px] uppercase tracking-wider font-bold ${inc.typeColor}`}>
                            {inc.type}
                          </span>
                          <span className={`px-1 text-[8px] font-bold ${
                            inc.status === 'OPEN' ? 'bg-red-950 text-red-400' : 'bg-zinc-900 text-zinc-500'
                          }`}>
                            {inc.status}
                          </span>
                        </div>

                        <p className="text-[10px] text-zinc-400 font-mono mt-0.5">
                          ID: <strong className="text-white">{inc.id}</strong> • Tech: {inc.worker}
                        </p>
                        
                        <div className="flex justify-between items-center text-[9px] text-zinc-550 border-t border-zinc-950 pt-2 mt-1">
                          <span>Target: {inc.customer}</span>
                          <span>{inc.date}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Right Column: Dispute detail pane */}
                <div className="col-span-2 bg-charcoal border border-crimson-dark p-6 flex flex-col gap-6">
                  
                  {/* Pane Header */}
                  <div className="border-b border-crimson-dark pb-3 flex justify-between items-center">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Incident Evidence Dashboard: {incidents[activeIncidentIndex]?.id}
                      </h3>
                      <p className="text-[10px] text-zinc-550 mt-0.5">
                        Worker: <strong>{incidents[activeIncidentIndex]?.worker}</strong> | Customer: <strong>{incidents[activeIncidentIndex]?.customer}</strong>
                      </p>
                    </div>
                    <span className="text-[10px] bg-crimson-dark/40 border border-crimson-light/40 px-2 py-0.5 font-bold text-crimson-light">
                      {incidents[activeIncidentIndex]?.status}
                    </span>
                  </div>

                  {/* Split logs and GPS */}
                  <div className="grid grid-cols-2 gap-5">
                    
                    {/* Chat Logs */}
                    <div className="flex flex-col gap-3">
                      <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Live Chat transcript logs</h4>
                      
                      <div className="bg-black/60 border border-zinc-950 p-4 h-56 overflow-y-auto flex flex-col gap-3 font-mono text-[9px]">
                        {mockChatsForIncidents[incidents[activeIncidentIndex]?.id]?.map((msg, idx) => (
                          <div key={idx} className={`flex flex-col ${msg.sender === 'worker' ? 'items-start' : msg.sender === 'system' ? 'items-center' : 'items-end'}`}>
                            <div className="text-[7px] text-zinc-600 mb-0.5">{msg.sender.toUpperCase()} • {msg.time}</div>
                            <div className={`p-2 leading-tight max-w-[85%] ${
                              msg.sender === 'worker' ? 'bg-zinc-900 text-zinc-300' :
                              msg.sender === 'system' ? 'bg-red-950/60 text-crimson-light border border-crimson/30 text-center font-bold' :
                              'bg-crimson-dark/30 text-white border border-crimson-dark'
                            }`}>
                              {msg.text}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Geospatial History */}
                    <div className="flex flex-col gap-3">
                      <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">GPS Routing History</h4>
                      
                      {/* Grid representation */}
                      <div className="bg-black/60 border border-zinc-950 h-56 relative flex items-center justify-center overflow-hidden">
                        <div className="absolute inset-0 opacity-10" style={{
                          backgroundImage: 'linear-gradient(rgba(213,0,0,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(213,0,0,0.3) 1px, transparent 1px)',
                          backgroundSize: '16px 16px'
                        }}></div>
                        
                        <div className="absolute w-2.5 h-2.5 bg-crimson border-2 border-white rounded-full top-1/4 left-1/3 shadow-[0_0_8px_#D50000]"></div>
                        <div className="absolute text-[8px] text-white font-mono top-[15%] left-[22%]">WORKER GPS</div>
                        
                        <div className="absolute w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full bottom-1/3 right-1/4"></div>
                        <div className="absolute text-[8px] text-white font-mono bottom-[25%] right-[10%]">CUSTOMER TARGET</div>
                        
                        <svg className="absolute w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                          <line x1="33" y1="25" x2="50" y2="40" stroke="#FF3D00" strokeWidth="1" strokeDasharray="3,2" />
                          <line x1="50" y1="40" x2="75" y2="66" stroke="#FF3D00" strokeWidth="1" strokeDasharray="3,2" />
                        </svg>

                        <div className="absolute bottom-2 left-2 text-[8px] text-zinc-655 font-mono">INCIDENT GEOLOCATION CODE: 28.6139, 77.2090</div>
                      </div>
                    </div>

                  </div>

                  {/* Intervention Controls */}
                  <div className="border-t border-crimson-dark pt-5">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-3">Rapid Intervention Controls</h4>
                    
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleIncidentIntervention('suspend', incidents[activeIncidentIndex])}
                        className="flex-1 text-center py-2.5 bg-zinc-950 border border-red-800 text-red-500 text-xs font-bold hover:bg-red-950/20 transition"
                      >
                        Suspend Worker Account
                      </button>

                      <button
                        onClick={() => handleIncidentIntervention('police', incidents[activeIncidentIndex])}
                        className="flex-1 text-center py-2.5 bg-crimson text-white text-xs font-bold hover:bg-crimson-light shadow-crimson-glow flex items-center justify-center gap-1.5 transition animate-pulse"
                      >
                        <ShieldAlert className="w-4 h-4" /> Contact Local Police
                      </button>

                      <button
                        onClick={() => handleIncidentIntervention('refund', incidents[activeIncidentIndex])}
                        className="flex-1 text-center py-2.5 border border-zinc-900 text-zinc-400 text-xs font-bold hover:text-white hover:border-white transition"
                      >
                        Refund Booking Fee
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* VIEW 7: GAMIFICATION, BADGING & LEADERBOARD */}
          {activeTab === 'leaderboard' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              <div>
                <h1 className="font-header font-black text-xl tracking-tight">Gamification, Badging & Worker Leaderboard</h1>
                <p className="text-xs text-zinc-500 mt-1">Configure automated progression tiers and award elite merit badges</p>
              </div>

              {/* TIER SYSTEM STYLING */}
              <div className="grid grid-cols-4 gap-5">
                
                {/* Bronze */}
                <div className="bg-charcoal border border-zinc-950 p-5 relative">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] bg-orange-950/40 border border-orange-900 px-2 py-0.5 font-bold text-orange-500">BRONZE TIER</span>
                    <span className="text-[9px] text-zinc-550">Level 1-2</span>
                  </div>
                  <h4 className="font-bold text-sm text-white">10 Completed Jobs</h4>
                  <p className="text-[9px] text-zinc-500 mt-2 font-mono">System matching multiplier: 1.0x</p>
                </div>

                {/* Silver */}
                <div className="bg-charcoal border border-zinc-950 p-5 relative">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] bg-zinc-900 border border-zinc-800 px-2 py-0.5 font-bold text-zinc-300">SILVER TIER</span>
                    <span className="text-[9px] text-zinc-550">Level 3</span>
                  </div>
                  <h4 className="font-bold text-sm text-white">50 Jobs + 4.5 Rating</h4>
                  <p className="text-[9px] text-zinc-500 mt-2 font-mono">System matching multiplier: 1.1x</p>
                </div>

                {/* Gold */}
                <div className="bg-charcoal border border-zinc-950 p-5 relative">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] bg-yellow-950/40 border border-yellow-800 px-2 py-0.5 font-bold text-yellow-500">GOLD TIER</span>
                    <span className="text-[9px] text-zinc-555">Level 4</span>
                  </div>
                  <h4 className="font-bold text-sm text-white">100 Jobs + 4.8 Rating</h4>
                  <p className="text-[9px] text-zinc-500 mt-2 font-mono">System matching multiplier: 1.25x</p>
                </div>

                {/* Elite */}
                <div className="bg-charcoal border border-crimson p-5 relative shadow-[0_0_15px_rgba(213,0,0,0.2)]">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] bg-crimson-dark/40 border border-crimson px-2 py-0.5 font-bold text-crimson-light animate-pulse">ELITE STATUS</span>
                    <span className="text-[9px] text-zinc-555">Level 5</span>
                  </div>
                  <h4 className="font-bold text-sm text-white">200 Jobs + 4.9 Rating</h4>
                  <p className="text-[9px] text-crimson-light mt-2 font-mono font-bold">Zero Disputes Required • 1.5x Match</p>
                </div>

              </div>

              <div className="grid grid-cols-3 gap-6 items-start">
                
                {/* Leaderboard Table (2/3 width) */}
                <div className="col-span-2 bg-charcoal border border-crimson-dark">
                  <div className="p-4 border-b border-crimson-dark flex justify-between items-center">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Top Global standing</h3>
                    <span className="text-[10px] text-zinc-550">Calculated weekly based on completed jobs</span>
                  </div>

                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="bg-black/60 border-b border-zinc-950 text-[10px] text-zinc-500 font-bold uppercase">
                        <th className="p-3">Rank</th>
                        <th className="p-3">Technician</th>
                        <th className="p-3">Active Tier</th>
                        <th className="p-3 text-right">Jobs Completed</th>
                        <th className="p-3 text-right">Overall Rating</th>
                        <th className="p-3">Merit Badges</th>
                      </tr>
                    </thead>
                    <tbody>
                      {technicianList.map(tech => (
                        <tr key={tech.rank} className="border-b border-zinc-950 hover:bg-black/20 transition duration-150">
                          <td className="p-3 text-white font-bold">#{tech.rank}</td>
                          <td className="p-3 text-zinc-400 font-bold">{tech.name}</td>
                          <td className="p-3">
                            <TierBadge tier={tech.tier} />
                          </td>
                          <td className="p-3 text-right text-zinc-400">{tech.jobs}</td>
                          <td className="p-3 text-right text-emerald-400 font-bold">★ {tech.rating}</td>
                          <td className="p-3 flex gap-1 items-center">
                            {tech.badgeHistory.map((b, i) => (
                              <span key={i} className="text-[8px] bg-zinc-900 border border-zinc-800 text-zinc-400 px-1 py-0.5">
                                {b}
                              </span>
                            ))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Admin Gamification configuration */}
                <div className="bg-charcoal border border-crimson-dark p-6 flex flex-col gap-6">
                  
                  {/* Weekly incentive config */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">Weekly cash incentives</h3>
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] text-zinc-555">Top Earner Weekly Cash Bonus (₹)</label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={weeklyBonus}
                          onChange={(e) => setWeeklyBonus(parseInt(e.target.value) || 0)}
                          className="bg-black/60 border border-zinc-900 p-2 text-xs font-bold text-white focus:outline-none focus:border-crimson flex-1"
                        />
                        <button
                          onClick={() => {
                            alert(`Weekly bonus incentive updated to ₹${weeklyBonus}. Notifications pushed to matched technicians.`);
                          }}
                          className="bg-crimson text-white px-3 text-xs font-bold hover:bg-crimson-light transition"
                        >
                          Apply
                        </button>
                      </div>
                      <p className="text-[9px] text-zinc-555 leading-tight mt-1">
                        Active promotion: technicians matching top ranks automatically receive payouts via connected VPA channels on Sunday.
                      </p>
                    </div>
                  </div>

                  {/* Manual badge promotion override */}
                  <div className="border-t border-zinc-950 pt-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">Manual Badge Promotion</h3>
                    
                    <div className="flex flex-col gap-3 text-xs">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] text-zinc-555">Select Target Technician</label>
                        <select
                          value={selectedTechForAward}
                          onChange={(e) => setSelectedTechForAward(e.target.value)}
                          className="bg-black/60 border border-zinc-900 p-2 focus:outline-none focus:border-crimson text-zinc-400"
                        >
                          {technicianList.map(t => (
                            <option key={t.name} value={t.name}>{t.name} (Current: {t.tier})</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] text-zinc-555">Assign Target Level Status</label>
                        <select
                          value={awardTierType}
                          onChange={(e) => setAwardTierType(e.target.value)}
                          className="bg-black/60 border border-zinc-900 p-2 focus:outline-none focus:border-crimson text-zinc-400"
                        >
                          <option value="BRONZE">BRONZE STATUS</option>
                          <option value="SILVER">SILVER STATUS</option>
                          <option value="GOLD">GOLD STATUS</option>
                          <option value="ELITE">ELITE STATUS (Crimson Glow)</option>
                        </select>
                      </div>

                      <button
                        onClick={handleManualAward}
                        className="w-full text-center py-2 bg-crimson text-white text-xs font-bold hover:bg-crimson-light shadow-crimson-glow transition mt-2"
                      >
                        Force Promotion Action
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* VIEW 8: MULTI-ROLE SYSTEM SETTINGS & PLATFORM CONFIGURATOR */}
          {activeTab === 'settings' && (
            <div className="flex flex-col gap-6 animate-slide-up-fade">
              <div>
                <h1 className="font-header font-black text-xl tracking-tight">System Settings & Platform Configurator</h1>
                <p className="text-xs text-zinc-500 mt-1">Configure pricing commissions, system dictionary locales, and role matrices</p>
              </div>

              <div className="grid grid-cols-3 gap-6 items-start">
                
                {/* Left Side: Parameters (Platform Fees & Sliders) */}
                <div className="col-span-2 flex flex-col gap-6">
                  
                  {/* Platform Fees Card */}
                  <div className="bg-charcoal border border-crimson-dark p-6">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">Commission & Dispatch Surcharges</h3>
                    
                    <div className="flex flex-col gap-5 text-xs">
                      <div className="flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                          <label className="font-bold text-zinc-400">Base Commission Coefficient (%)</label>
                          <span className="font-bold text-crimson-light font-mono">{baseCommission}%</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <input
                            type="range"
                            min="10"
                            max="15"
                            step="0.5"
                            value={baseCommission}
                            onChange={(e) => setBaseCommission(parseFloat(e.target.value))}
                            className="flex-1 accent-crimson h-1 bg-zinc-950 appearance-none"
                          />
                          <span className="text-[10px] text-zinc-555">Range: 10% - 15%</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                          <label className="font-bold text-zinc-400">Emergency Surcharge Coefficient (%)</label>
                          <span className="font-bold text-crimson-light font-mono">{emergencySurcharge}%</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <input
                            type="range"
                            min="5"
                            max="20"
                            step="1"
                            value={emergencySurcharge}
                            onChange={(e) => setEmergencySurcharge(parseInt(e.target.value) || 0)}
                            className="flex-1 accent-crimson h-1 bg-zinc-950 appearance-none"
                          />
                          <span className="text-[10px] text-zinc-555">Range: 5% - 20%</span>
                        </div>
                      </div>

                      <button
                        onClick={saveSettings}
                        className="bg-crimson text-white py-2.5 font-bold hover:bg-crimson-light shadow-crimson-glow transition mt-2"
                      >
                        Apply pricing parameters
                      </button>
                    </div>
                  </div>

                  {/* Language Dictionary Card */}
                  <div className="bg-charcoal border border-crimson-dark p-6">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">System Translation dictionary registry</h3>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead>
                          <tr className="border-b border-zinc-950 text-[10px] text-zinc-550 font-bold uppercase">
                            <th className="pb-2">Token Key</th>
                            <th className="pb-2">English (Default)</th>
                            <th className="pb-2">Hindi (hi)</th>
                            <th className="pb-2">Gujarati (gu)</th>
                            <th className="pb-2 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(translations).map(([key, val]) => (
                            <tr key={key} className="border-b border-zinc-950 hover:bg-black/10">
                              <td className="py-2 text-white font-bold">{key}</td>
                              <td className="py-2 text-zinc-400">{val.en}</td>
                              <td className="py-2 text-zinc-400">{val.hi}</td>
                              <td className="py-2 text-zinc-400">{val.gu}</td>
                              <td className="py-2 text-right">
                                <button
                                  onClick={() => {
                                    setEditLangKey(key);
                                    setEditLangValHi(val.hi);
                                    setEditLangValGu(val.gu);
                                  }}
                                  className="text-[9px] text-crimson hover:underline"
                                >
                                  Edit inline
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {editLangKey && (
                      <div className="bg-black/60 border border-zinc-900 p-4 mt-4 text-xs flex flex-col gap-3">
                        <p className="font-bold text-crimson-light">Edit translation: {editLangKey}</p>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] text-zinc-500">Hindi translation</label>
                            <input
                              type="text"
                              value={editLangValHi}
                              onChange={(e) => setEditLangValHi(e.target.value)}
                              className="bg-zinc-950 border border-zinc-800 p-2 text-white"
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] text-zinc-500">Gujarati translation</label>
                            <input
                              type="text"
                              value={editLangValGu}
                              onChange={(e) => setEditLangValGu(e.target.value)}
                              className="bg-zinc-950 border border-zinc-800 p-2 text-white"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setEditLangKey(null)}
                            className="px-3 py-1 bg-zinc-900 text-zinc-450 text-[10px]"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => {
                              setTranslations(prev => ({
                                ...prev,
                                [editLangKey]: {
                                  ...prev[editLangKey],
                                  hi: editLangValHi,
                                  gu: editLangValGu
                                }
                              }));
                              setAuditLogs(prev => [
                                { time: new Date().toTimeString().split(' ')[0], text: `DICTIONARY UPDATE: Changed values for key ${editLangKey}`, type: 'success' },
                                ...prev
                              ]);
                              setEditLangKey(null);
                            }}
                            className="px-3 py-1 bg-crimson text-white text-[10px] font-bold"
                          >
                            Save Token
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                </div>

                {/* Right Side: Role Permissions matrix */}
                <div className="bg-charcoal border border-crimson-dark p-6 flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Access Matrix Configuration</h3>
                  <p className="text-[10px] text-zinc-555 leading-tight">
                    Toggle administrative capability flags across matching user profiles.
                  </p>

                  <div className="flex flex-col gap-6 text-xs mt-2">
                    
                    {/* Admin Role */}
                    <div className="border-b border-zinc-950 pb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-white">Admins</span>
                        <span className="text-[9px] bg-crimson-dark/40 border border-crimson px-1.5 py-0.2 text-crimson-light font-bold">FULL CONTROL</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={permissions.Admin.read} onChange={() => togglePermission('Admin', 'read')} className="accent-crimson" />
                          <span className="text-zinc-400">Read telemetry</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={permissions.Admin.write} onChange={() => togglePermission('Admin', 'write')} className="accent-crimson" />
                          <span className="text-zinc-400">Write parameters</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={permissions.Admin.delete} onChange={() => togglePermission('Admin', 'delete')} className="accent-crimson" />
                          <span className="text-zinc-400">Delete bookings</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={permissions.Admin.override} onChange={() => togglePermission('Admin', 'override')} className="accent-crimson" />
                          <span className="text-zinc-400">Emergency Override</span>
                        </label>
                      </div>
                    </div>

                    {/* Dispatcher Role */}
                    <div className="border-b border-zinc-950 pb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-white">Dispatchers</span>
                        <span className="text-[9px] bg-zinc-900 border border-zinc-800 px-1.5 py-0.2 text-zinc-400 font-bold">OPERATIONS</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={permissions.Dispatcher.read} onChange={() => togglePermission('Dispatcher', 'read')} className="accent-crimson" />
                          <span className="text-zinc-400">Read telemetry</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={permissions.Dispatcher.write} onChange={() => togglePermission('Dispatcher', 'write')} className="accent-crimson" />
                          <span className="text-zinc-400">Write parameters</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={permissions.Dispatcher.delete} onChange={() => togglePermission('Dispatcher', 'delete')} className="accent-crimson" />
                          <span className="text-zinc-400">Delete bookings</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={permissions.Dispatcher.override} onChange={() => togglePermission('Dispatcher', 'override')} className="accent-crimson" />
                          <span className="text-zinc-400">Emergency Override</span>
                        </label>
                      </div>
                    </div>

                    {/* Support Agent Role */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-white">Support Agents</span>
                        <span className="text-[9px] bg-zinc-900 border border-zinc-800 px-1.5 py-0.2 text-zinc-500 font-bold">READ ONLY</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={permissions.SupportAgent.read} onChange={() => togglePermission('SupportAgent', 'read')} className="accent-crimson" />
                          <span className="text-zinc-400">Read telemetry</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={permissions.SupportAgent.write} onChange={() => togglePermission('SupportAgent', 'write')} className="accent-crimson" />
                          <span className="text-zinc-400">Write parameters</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={permissions.SupportAgent.delete} onChange={() => togglePermission('SupportAgent', 'delete')} className="accent-crimson" />
                          <span className="text-zinc-400">Delete bookings</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={permissions.SupportAgent.override} onChange={() => togglePermission('SupportAgent', 'override')} className="accent-crimson" />
                          <span className="text-zinc-400">Emergency Override</span>
                        </label>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </div>
          )}

        </main>
      </div>

    </div>
  );
};

export default AdminDashboard;
