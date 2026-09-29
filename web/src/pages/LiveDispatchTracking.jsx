import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  ArrowLeft, Wrench, Shield, Zap, Droplet, Sparkles, MapPin, Phone, 
  MessageSquare, Clock, CheckCircle2, AlertTriangle, User, Star, 
  Send, RefreshCw, ChevronRight, Eye, X, Radio, Navigation, ShieldCheck, 
  CreditCard, Check, Compass, Share2, Info, Crosshair, Download, Printer, QrCode, ThumbsUp,
  AlertOctagon, ShieldAlert, LifeBuoy, Headphones, FileWarning
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  getActiveOrders, 
  getActiveRequestForUser,
  updateServiceBookingStatus, 
  completeServicePayment, 
  submitServiceReview, 
  cancelServiceBooking,
  subscribeToSyncEvents,
  getChatMessagesForBooking,
  sendChatMessageForBooking,
  getUnreadChatCountForBooking,
  markChatAsReadForBooking,
  getWorkerLiveLocation,
  getInitials,
  triggerEmergencySos,
  submitPlatformReport
} from '../utils/syncHub';
import { RazorpayPaymentModal } from '../components/RazorpayPaymentModal';
import { GPayIcon, PhonePeIcon, PaytmIcon, BhimIcon, VisaIcon, MastercardIcon, RazorpayBadge } from '../components/PaymentBrandIcons';

// Fixed GPS Coordinates for Real Geographic Anchoring in Ahmedabad
const DOORSTEP_COORDS = [23.0305, 72.5075]; // Flat 402, Shivalik Heights, S.G. Highway, Ahmedabad
const WORKER_START_COORDS = [23.0450, 72.5220]; // S.G. Highway node (~1.2 km away)

const LiveDispatchTracking = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 1. Session Auth Check
  const [currentUser, setCurrentUser] = useState(null);
  useEffect(() => {
    const userSession = sessionStorage.getItem('current_user');
    if (!userSession) {
      alert("Please sign in to track dispatch.");
      navigate('/login');
    } else {
      try {
        setCurrentUser(JSON.parse(userSession));
      } catch (e) {
        setCurrentUser({ fullName: 'Alex Guru', email: 'customer@rapidrepair.com' });
      }
    }
  }, [navigate]);

  // Read active booking from state or storage
  const [activeOrder, setActiveOrder] = useState(() => {
    const fromState = location.state?.booking;
    if (fromState) return fromState;
    const all = getActiveOrders();
    return all[0] || null;
  });

  // Chat & Real-Time Comms State
  const [chatMessages, setChatMessages] = useState(() => {
    const fromState = location.state?.booking;
    const id = fromState?.bookingId || getActiveOrders()[0]?.bookingId;
    return getChatMessagesForBooking(id);
  });
  const [chatInput, setChatInput] = useState('');
  const [showChatModal, setShowChatModal] = useState(false);
  const [unreadChatCount, setUnreadChatCount] = useState(() => {
    const fromState = location.state?.booking;
    const id = fromState?.bookingId || getActiveOrders()[0]?.bookingId;
    return getUnreadChatCountForBooking(id, 'user');
  });

  const handleOpenChatModal = () => {
    setShowChatModal(true);
    setUnreadChatCount(0);
    const id = latestOrder?.bookingId || activeOrder?.bookingId;
    if (id) {
      markChatAsReadForBooking(id, 'user');
    }
  };

  // SOS Emergency Modal State
  const [showSosModal, setShowSosModal] = useState(false);
  const [sosTriggered, setSosTriggered] = useState(false);
  const [sosConfirmed, setSosConfirmed] = useState(false);

  // Report Issue / Dispute Modal State
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportCategory, setReportCategory] = useState('Pricing Dispute / Unexpected Cost');
  const [reportSeverity, setReportSeverity] = useState('MEDIUM');
  const [reportDescription, setReportDescription] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  // Keep activeOrder synced with live updates
  useEffect(() => {
    const checkOrder = () => {
      if (currentUser) {
        const found = getActiveRequestForUser(currentUser.email) || activeOrder;
        if (found) {
          setActiveOrder(found);
        }
      }
    };

    checkOrder();

    const unsubscribe = subscribeToSyncEvents((event) => {
      const orders = getActiveOrders();
      if (activeOrder) {
        const matched = orders.find(o => o.bookingId === activeOrder.bookingId);
        if (matched) {
          setActiveOrder(matched);
        }
      } else if (orders.length > 0) {
        setActiveOrder(orders[0]);
      }

      if (event.type === 'CHAT_MESSAGE_SENT' && activeOrder && event.payload?.bookingId === activeOrder.bookingId) {
        const updatedMsgs = getChatMessagesForBooking(activeOrder.bookingId);
        setChatMessages(updatedMsgs);
        if (event.payload.message?.sender === 'worker') {
          if (!showChatModal) {
            setUnreadChatCount(prev => prev + 1);
          } else {
            markChatAsReadForBooking(activeOrder.bookingId, 'user');
          }
        }
      } else if (event.type === 'CHAT_READ_RECEIPT' && activeOrder && event.payload?.bookingId === activeOrder.bookingId && event.payload?.role === 'user') {
        setUnreadChatCount(0);
      } else if (event.type === 'WORKER_LOCATION_UPDATED' && activeOrder && event.payload?.bookingId === activeOrder.bookingId) {
        if (event.payload.coords) {
          setWorkerCoords(event.payload.coords);
          if (event.payload.speed !== undefined) setTransitSpeed(event.payload.speed);
        }
      }
    });

    const interval = setInterval(checkOrder, 2000);
    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [currentUser, activeOrder, showChatModal]);

  const latestOrder = activeOrder || {
    bookingId: 'RR-REQ-7842',
    category: 'Electrical Repair',
    categoryId: 'electrical',
    categoryIcon: '⚡',
    urgency: 'EMERGENCY',
    slot: 'Immediate (< 15 mins)',
    otp: '7978',
    problemStatement: 'Main MCB trip switch sparked and smoke coming from distribution box.',
    tags: ['MCB Breaker Spark', 'Emergency Short Circuit'],
    photos: [],
    address: 'Flat 402, Shivalik Heights, S.G. Highway, Ahmedabad, Gujarat',
    contact: '+91 98765 43210',
    baseCharge: 450,
    convenienceFee: 50,
    partsCharge: 0,
    extraParts: [],
    totalCharge: 500,
    status: 'PENDING_DISPATCH',
    pricing: { estMin: 450, estMax: 750, visitingFee: 129 },
    assignedWorker: {
      name: 'Kirtan Mehta',
      phone: '+91 96123 45678',
      rating: 5.0,
      reviews: 12,
      dist: '1.2 km away',
      eta: '8 mins',
      tier: 'Certified Specialist',
      avatar: ''
    }
  };

  // Determine current lifecycle stage
  const getStageFromStatus = (status, trackingStage) => {
    if (status === 'COMPLETED') return 'COMPLETED';
    if (status === 'PAYMENT_PENDING') return 'PAYMENT_PENDING';
    if (status === 'IN_PROGRESS') return 'IN_PROGRESS';
    if (status === 'ARRIVED') return 'ARRIVED';
    if (status === 'EN_ROUTE' || trackingStage === 'EN_ROUTE_TRACKING') return 'EN_ROUTE_TRACKING';
    if (status === 'MATCHED' || trackingStage === 'WORKER_MATCHED') return 'WORKER_MATCHED';
    return 'SEARCHING_RADAR';
  };

  const stage = getStageFromStatus(latestOrder.status, latestOrder.trackingStage);
  const assignedWorkerName = latestOrder.assignedWorker?.name || (latestOrder.workerEmail?.includes('kirtan') ? 'Kirtan Mehta' : 'Specialist');

  const [radarLogs, setRadarLogs] = useState([
    '🛰️ Initializing GPS Sector Scan (Ahmedabad 5.0 km radius)...',
    '📡 Broadcasting emergency ticket to nearby verified specialists...',
    '⚡ Waiting for specialist acceptance...'
  ]);

  const [etaMinutes, setEtaMinutes] = useState(8);
  const [workerCoords, setWorkerCoords] = useState(
    stage === 'ARRIVED' || stage === 'IN_PROGRESS' || stage === 'PAYMENT_PENDING' || stage === 'COMPLETED'
      ? DOORSTEP_COORDS
      : WORKER_START_COORDS
  );

  const [mapTheme, setMapTheme] = useState('dark');
  const [transitSpeed, setTransitSpeed] = useState(stage === 'EN_ROUTE_TRACKING' ? 32 : 0);

  // In-Progress Timer (Stopwatch)
  const [inProgressSeconds, setInProgressSeconds] = useState(0);
  useEffect(() => {
    let timer = null;
    if (stage === 'IN_PROGRESS') {
      timer = setInterval(() => {
        setInProgressSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [stage]);

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'cash'
  const [showRazorpayModal, setShowRazorpayModal] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [generatedReceipt, setGeneratedReceipt] = useState(null);

  // Review & Rating Modal states
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedRating, setSelectedRating] = useState(5);
  const [selectedCompliments, setSelectedCompliments] = useState(['Lightning Fast', 'Clean Work', 'Polite & Professional']);
  const [reviewComment, setReviewComment] = useState('Arrived in 8 minutes flat, diagnosed the issue immediately, and safely serviced the system.');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Leaflet Map Refs
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const doorstepMarkerRef = useRef(null);
  const workerMarkerRef = useRef(null);
  const polylineRef = useRef(null);
  const radarCircleLayerRef = useRef(null);

  // Refresh chat messages whenever active order changes
  useEffect(() => {
    if (latestOrder?.bookingId) {
      setChatMessages(getChatMessagesForBooking(latestOrder.bookingId));
    }
  }, [latestOrder?.bookingId]);

  // Helper to create tile layer based on theme
  const getTileLayerForTheme = (theme) => {
    if (theme === 'satellite') {
      return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: '© Esri World Imagery Satellite'
      });
    }
    return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: '© Esri StreetMap'
    });
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!leafletMapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: DOORSTEP_COORDS,
        zoom: 15,
        zoomControl: false,
        attributionControl: false
      });

      leafletMapRef.current = map;

      tileLayerRef.current = getTileLayerForTheme(mapTheme).addTo(map);

      // Staggered size invalidation to ensure full, seamless render without grey borders
      const t1 = setTimeout(() => { if (map) map.invalidateSize(); }, 50);
      const t2 = setTimeout(() => { if (map) map.invalidateSize(); }, 150);
      const t3 = setTimeout(() => { if (map) map.invalidateSize(); }, 400);
      const t4 = setTimeout(() => { if (map) map.invalidateSize(); }, 1000);

      // ResizeObserver for automatic resize handling
      let resizeObserver = null;
      if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
        resizeObserver = new ResizeObserver(() => {
          if (leafletMapRef.current) {
            leafletMapRef.current.invalidateSize();
          }
        });
        resizeObserver.observe(mapContainerRef.current);
      }

      // Add Fixed Doorstep Marker
      const doorstepHtml = `
        <div style="display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%);">
          <div style="position: relative;">
            <span style="position: absolute; inset: -8px; border-radius: 9999px; background: rgba(59, 130, 246, 0.45); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>
            <div style="width: 42px; height: 42px; border-radius: 14px; background: rgba(23, 37, 84, 0.9); border: 2px solid #60a5fa; display: flex; align-items: center; justify-content: center; font-size: 18px; box-shadow: 0 10px 25px rgba(0,0,0,0.9);">
              🏠
            </div>
          </div>
          <div style="background: rgba(8, 8, 12, 0.95); border: 1.5px solid rgba(96, 165, 250, 0.8); padding: 3px 10px; border-radius: 9999px; margin-top: 4px; box-shadow: 0 10px 25px rgba(0,0,0,0.9); white-space: nowrap; text-align: center;">
            <p style="font-size: 10px; font-weight: 800; color: #93c5fd; margin: 0; line-height: 1.2;">Your Doorstep</p>
            <p style="font-size: 8px; color: #cbd5e1; margin: 0; font-family: monospace;">Flat 402, Shivalik</p>
          </div>
        </div>
      `;

      doorstepMarkerRef.current = L.marker(DOORSTEP_COORDS, {
        icon: L.divIcon({ className: 'leaflet-doorstep-pin', html: doorstepHtml, iconSize: [0, 0] })
      }).addTo(map);

      radarCircleLayerRef.current = L.layerGroup().addTo(map);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
        if (resizeObserver) resizeObserver.disconnect();
      };
    }
  }, []);

  // Theme Switcher Effect: dynamically swap tile layer when mapTheme changes
  useEffect(() => {
    if (!leafletMapRef.current) return;
    const map = leafletMapRef.current;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    tileLayerRef.current = getTileLayerForTheme(mapTheme).addTo(map);
    map.invalidateSize();
  }, [mapTheme]);

  // Update Map Markers & Polyline based on stage & worker movement
  useEffect(() => {
    if (!leafletMapRef.current) return;
    const map = leafletMapRef.current;

    if (stage === 'SEARCHING_RADAR') {
      if (radarCircleLayerRef.current) radarCircleLayerRef.current.clearLayers();
      L.circle(DOORSTEP_COORDS, { radius: 1000, color: '#e50914', weight: 1.5, fillOpacity: 0.05, dashArray: '4,4' }).addTo(radarCircleLayerRef.current);
      L.circle(DOORSTEP_COORDS, { radius: 2500, color: '#e50914', weight: 1, fillOpacity: 0.03, dashArray: '4,4' }).addTo(radarCircleLayerRef.current);

      if (workerMarkerRef.current) {
        map.removeLayer(workerMarkerRef.current);
        workerMarkerRef.current = null;
      }
      if (polylineRef.current) {
        map.removeLayer(polylineRef.current);
        polylineRef.current = null;
      }
    } else {
      if (radarCircleLayerRef.current) radarCircleLayerRef.current.clearLayers();

      const workerAvatar = latestOrder.assignedWorker?.avatar || latestOrder.assignedWorker?.avatarUrl || '';
      const workerName = assignedWorkerName;
      const initials = getInitials(workerName);

      const avatarMarkup = workerAvatar ? `
        <img src="${workerAvatar}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none'; this.nextSibling.style.display='flex';" />
        <div style="display:none; width: 100%; height: 100%; background: #18181b; color: #ff4d5a; font-weight: 900; font-size: 15px; align-items: center; justify-content: center;">${initials}</div>
      ` : `
        <div style="width: 100%; height: 100%; background: linear-gradient(135deg, #18181b, #09090b); color: #ff4d5a; font-weight: 900; font-size: 15px; display: flex; align-items: center; justify-content: center;">${initials}</div>
      `;

      const workerHtml = `
        <div style="display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%);">
          <div style="position: relative;">
            <span style="position: absolute; inset: -8px; border-radius: 9999px; background: rgba(229, 9, 20, 0.45); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>
            <div style="width: 48px; height: 48px; border-radius: 16px; overflow: hidden; border: 2.5px solid #e50914; box-shadow: 0 0 20px rgba(229,9,20,0.7); background: black; display: flex; align-items: center; justify-content: center;">
              ${avatarMarkup}
            </div>
          </div>
          <div style="background: rgba(8, 8, 12, 0.95); border: 1.5px solid #e50914; padding: 4px 12px; border-radius: 9999px; margin-top: 4px; box-shadow: 0 10px 25px rgba(0,0,0,0.9); white-space: nowrap; text-align: center;">
            <p style="font-size: 10px; font-weight: 800; color: #ff4d5a; margin: 0;">
              🛠️ ${workerName.split(' ')[0]}
            </p>
            <p style="font-size: 8px; color: #4ade80; font-family: monospace; font-weight: 800; margin: 0;">
              ${stage === 'ARRIVED' ? '📍 AT DOORSTEP' : stage === 'IN_PROGRESS' ? '⏱️ REPAIR IN PROGRESS' : `En Route (${etaMinutes}m)`}
            </p>
          </div>
        </div>
      `;

      if (!workerMarkerRef.current) {
        workerMarkerRef.current = L.marker(workerCoords, {
          icon: L.divIcon({ className: 'worker-live-pin', html: workerHtml, iconSize: [0, 0] })
        }).addTo(map);
      } else {
        workerMarkerRef.current.setLatLng(workerCoords);
        workerMarkerRef.current.setIcon(L.divIcon({ className: 'worker-live-pin', html: workerHtml, iconSize: [0, 0] }));
      }

      if (stage === 'EN_ROUTE_TRACKING') {
        if (!polylineRef.current) {
          polylineRef.current = L.polyline([workerCoords, DOORSTEP_COORDS], {
            color: '#ff4d5a',
            weight: 3.5,
            dashArray: '8, 8',
            opacity: 0.95
          }).addTo(map);
        } else {
          polylineRef.current.setLatLngs([workerCoords, DOORSTEP_COORDS]);
        }
      }
    }
  }, [stage, workerCoords, etaMinutes, latestOrder, assignedWorkerName]);

  // Simulated GPS Movement during En Route
  useEffect(() => {
    if (stage === 'EN_ROUTE_TRACKING') {
      const interval = setInterval(() => {
        setWorkerCoords(prev => {
          const latDiff = (DOORSTEP_COORDS[0] - prev[0]) * 0.25;
          const lngDiff = (DOORSTEP_COORDS[1] - prev[1]) * 0.25;
          const nextLat = prev[0] + latDiff;
          const nextLng = prev[1] + lngDiff;

          if (Math.abs(DOORSTEP_COORDS[0] - nextLat) < 0.0005 && Math.abs(DOORSTEP_COORDS[1] - nextLng) < 0.0005) {
            updateServiceBookingStatus(latestOrder.bookingId, 'ARRIVED');
            return DOORSTEP_COORDS;
          }
          return [nextLat, nextLng];
        });
        setEtaMinutes(prev => Math.max(1, prev - 1));
      }, 3500);

      return () => clearInterval(interval);
    }
  }, [stage, latestOrder.bookingId]);

  // Fast-Forward / Demo Simulator Action (Useful for single tab testing)
  const handleFastForwardDemoAccept = () => {
    updateServiceBookingStatus(latestOrder.bookingId, 'EN_ROUTE', {
      assignedWorker: {
        name: 'Kirtan Mehta',
        email: 'kirtanmehta33@gmail.com',
        phone: '+91 96123 45678',
        rating: 5.0,
        reviews: 12,
        dist: '1.2 km away',
        eta: '8 mins',
        tier: 'Certified Specialist',
        avatar: ''
      },
      workerEmail: 'kirtanmehta33@gmail.com'
    });
  };

  const handleFastForwardArrived = () => {
    updateServiceBookingStatus(latestOrder.bookingId, 'ARRIVED');
    setWorkerCoords(DOORSTEP_COORDS);
  };

  const handleFastForwardStartWork = () => {
    updateServiceBookingStatus(latestOrder.bookingId, 'IN_PROGRESS');
  };

  const handleFastForwardCompleteJob = () => {
    updateServiceBookingStatus(latestOrder.bookingId, 'PAYMENT_PENDING', {
      partsCharge: 350,
      extraParts: [{ id: 1, name: 'Heavy Duty 32A MCB Breaker', price: 350 }],
      totalCharge: (latestOrder.baseCharge || 450) + 50 + 350
    });
  };

  // Payment Execution & Razorpay Integration
  const handleOpenRazorpay = () => {
    setShowRazorpayModal(true);
  };

  const handleRazorpayPaymentSuccess = (paymentModeLabel) => {
    setShowRazorpayModal(false);
    setIsProcessingPayment(true);
    const totalAmount = totalCalculated;

    setTimeout(() => {
      const result = completeServicePayment(latestOrder.bookingId, {
        totalAmount,
        paymentMode: paymentModeLabel || 'Razorpay Multi-Channel (GPay/UPI)'
      });
      setIsProcessingPayment(false);
      if (result?.receipt) {
        setGeneratedReceipt(result.receipt);
      }
      setShowReviewModal(true);
    }, 800);
  };

  const handlePayNow = () => {
    if (paymentMethod === 'cash') {
      handleRazorpayPaymentSuccess('Cash to Technician (Verified Handover)');
    } else {
      setShowRazorpayModal(true);
    }
  };

  // Trigger Emergency SOS Beacon
  const handleTriggerEmergencySosBeacon = () => {
    setSosTriggered(true);
    triggerEmergencySos({
      bookingId: latestOrder.bookingId,
      triggeredBy: currentUser?.fullName || 'Karan Sharma',
      role: 'CUSTOMER',
      email: currentUser?.email || 'customer@rapidrepair.com',
      counterpartyName: assignedWorkerName,
      coords: DOORSTEP_COORDS,
      address: latestOrder.address || 'Flat 402, Shivalik Heights, S.G. Highway, Ahmedabad, Gujarat',
      details: `Customer distress beacon activated for booking ${latestOrder.bookingId}. Technician assigned: ${assignedWorkerName}.`
    });

    setTimeout(() => {
      setSosConfirmed(true);
    }, 600);
  };

  // Submit Issue / Dispute Report
  const handleSubmitIssueReport = (e) => {
    e.preventDefault();
    if (!reportDescription.trim()) {
      alert("Please provide details of the issue you are facing.");
      return;
    }

    submitPlatformReport({
      bookingId: latestOrder.bookingId,
      reporterRole: 'CUSTOMER',
      reporterName: currentUser?.fullName || 'Customer',
      reporterEmail: currentUser?.email || '',
      counterpartyName: assignedWorkerName,
      category: reportCategory,
      severity: reportSeverity,
      description: reportDescription.trim()
    });

    setReportSubmitted(true);
    setTimeout(() => {
      setReportSubmitted(false);
      setShowReportModal(false);
      setReportDescription('');
    }, 1800);
  };

  // Submit Review
  const handleSubmitReview = (e) => {
    e.preventDefault();
    submitServiceReview(latestOrder.bookingId, {
      customerName: currentUser?.fullName || 'Alex Guru',
      rating: selectedRating,
      category: latestOrder.category,
      tags: selectedCompliments,
      feedback: reviewComment
    });
    setReviewSubmitted(true);
    setTimeout(() => {
      setShowReviewModal(false);
    }, 1500);
  };

  // Send Chat Message (Live Cross-Tab Relay)
  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || !latestOrder?.bookingId) return;

    const userMsg = { 
      sender: 'user', 
      senderName: currentUser?.fullName || 'Customer',
      text: chatInput.trim(), 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    };
    sendChatMessageForBooking(latestOrder.bookingId, userMsg);
    setChatMessages(getChatMessagesForBooking(latestOrder.bookingId));
    setChatInput('');
  };

  const handleSendQuickChip = (chipText) => {
    if (!latestOrder?.bookingId || !chipText) return;
    const userMsg = {
      sender: 'user',
      senderName: currentUser?.fullName || 'Customer',
      text: chipText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    sendChatMessageForBooking(latestOrder.bookingId, userMsg);
    setChatMessages(getChatMessagesForBooking(latestOrder.bookingId));
  };

  const totalCalculated = (latestOrder.baseCharge || 450) + (latestOrder.convenienceFee || 50) + (latestOrder.partsCharge || 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-obsidian to-black text-white font-body selection:bg-crimson selection:text-white pb-16">
      
      {/* TOP HEADER */}
      <header className="sticky top-0 z-40 bg-black/85 backdrop-blur-md border-b border-zinc-900 px-4 md:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={() => {
              navigate('/dashboard');
              window.location.hash = '#/dashboard';
            }}
            className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:border-crimson transition duration-200 cursor-pointer"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <div>
            <h1 className="text-xs md:text-sm font-black font-header tracking-tight text-white flex items-center gap-1.5">
              Live Dispatch Command <span className="text-[10px] px-2 py-0.5 rounded bg-crimson/20 border border-crimson/40 text-crimson-light font-mono font-bold">{latestOrder.bookingId}</span>
            </h1>
            <p className="text-[9px] text-zinc-500">Real-Time GPS Tracking & Milestone Synchronization</p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          {/* Stage badge */}
          <span className="text-[10px] px-3 py-1.5 rounded-full font-mono font-bold bg-zinc-900 border border-zinc-800 text-zinc-300 hidden sm:inline-block">
            {stage === 'SEARCHING_RADAR' && '📡 Radar Scanning'}
            {stage === 'EN_ROUTE_TRACKING' && '⚡ Specialist En-Route'}
            {stage === 'ARRIVED' && '📍 Arrived at Doorstep'}
            {stage === 'IN_PROGRESS' && '⏱️ Work In Progress'}
            {stage === 'PAYMENT_PENDING' && '💳 Payment Required'}
            {stage === 'COMPLETED' && '✓ Job Completed'}
          </span>

          {/* Emergency SOS Button (Single Prominent) */}
          <button
            type="button"
            onClick={() => setShowSosModal(true)}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-950 to-crimson-dark border border-crimson text-white font-bold text-xs transition flex items-center gap-1.5 shadow-crimson-glow animate-pulse cursor-pointer hover:scale-105"
            title="Emergency SOS Helpdesk"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-red-300" />
            <span className="font-black">SOS</span>
          </button>

          {/* Report Issue Button (Single Prominent) */}
          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-amber-500/40 text-amber-300 hover:text-amber-200 font-bold text-xs transition flex items-center gap-1.5 cursor-pointer"
            title="Report Problem / Dispute"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Report</span>
          </button>

          {/* Dashboard Back Button */}
          <button 
            type="button"
            onClick={() => {
              navigate('/dashboard');
              window.location.hash = '#/dashboard';
            }}
            className="text-xs text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3.5 py-1.5 rounded-xl transition cursor-pointer font-bold"
          >
            Dashboard
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-6 flex flex-col gap-6">

        {/* ---------------------------------------------------- */}
        {/* LEAFLET LIVE GPS MAP HERO VIEWPORT */}
        {/* ---------------------------------------------------- */}
        <div className="relative w-full h-[320px] md:h-[400px] rounded-3xl overflow-hidden border border-zinc-850 shadow-2xl bg-black">
          <div ref={mapContainerRef} className="w-full h-full z-0" style={{ minHeight: '100%', minWidth: '100%' }} />

          {/* Map Overlay Controls */}
          <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
            <div className="flex bg-black/85 backdrop-blur-md p-1 rounded-xl border border-zinc-800 text-[10px] shadow-lg">
              <button 
                type="button"
                onClick={() => setMapTheme('dark')}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${mapTheme === 'dark' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:text-white'}`}
              >
                Roadmap
              </button>
              <button 
                type="button"
                onClick={() => setMapTheme('satellite')}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${mapTheme === 'satellite' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:text-white'}`}
              >
                Satellite
              </button>
            </div>
          </div>

          {/* Speed & Traffic Badge */}
          <div className="absolute bottom-4 left-4 z-10 bg-black/85 backdrop-blur-md border border-zinc-800 px-3.5 py-1.5 rounded-2xl flex items-center gap-3 text-xs shadow-lg">
            <div className="flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-crimson-light animate-pulse" />
              <span className="font-mono font-bold text-white">{transitSpeed} km/h</span>
            </div>
            <span className="w-1 h-1 rounded-full bg-zinc-700"></span>
            <span className="text-[10px] text-green-400 font-bold">🟢 S.G. Highway Route Clear</span>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* STAGE 1: SEARCHING / RADAR SCANNING */}
        {/* ---------------------------------------------------- */}
        {stage === 'SEARCHING_RADAR' && (
          <div className="bg-charcoal/80 border border-zinc-850 rounded-3xl p-6 flex flex-col gap-5 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-crimson-dark/40 border border-crimson/50 flex items-center justify-center text-crimson-light shadow-crimson-glow">
                  <Radio className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-header font-black text-sm text-white">Broadcast Active: Awaiting Nearby Worker Acceptance</h3>
                  <p className="text-[10px] text-zinc-400">Your ticket for <strong>{latestOrder.category}</strong> is visible on nearby online worker screens.</p>
                </div>
              </div>

              {/* Fast Forward Demo Helper */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleFastForwardDemoAccept}
                  className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-750 text-zinc-300 hover:text-white font-bold text-[11px] transition flex items-center gap-1.5 shadow cursor-pointer"
                  title="Accept immediately as demo technician"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Simulate Worker Accept (Demo)</span>
                </button>
              </div>
            </div>

            {/* Radar Activity Feed */}
            <div className="bg-black/60 rounded-2xl p-4 border border-zinc-900 font-mono text-[10px] flex flex-col gap-1.5">
              <span className="text-zinc-500 font-bold uppercase tracking-wider mb-1">Live Dispatch Radar Logs:</span>
              {radarLogs.map((log, i) => (
                <p key={i} className="text-zinc-300 flex items-center gap-2">
                  <span className="text-crimson">›</span> {log}
                </p>
              ))}
            </div>

            <div className="flex justify-between items-center text-xs text-zinc-500 border-t border-zinc-900 pt-3">
              <span>Security OTP: <strong className="text-crimson-light font-mono">{latestOrder.otp}</strong> (Provide only when technician arrives)</span>
              <button
                onClick={() => {
                  if (window.confirm("Cancel this service request?")) {
                    cancelServiceBooking(latestOrder.bookingId, "Cancelled by customer", "CUSTOMER");
                    navigate('/dashboard');
                  }
                }}
                className="text-red-400 hover:text-red-300 text-xs font-bold cursor-pointer"
              >
                Cancel Request
              </button>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* STAGE 2: EN ROUTE (WORKER HEADING TO DOORSTEP) */}
        {/* ---------------------------------------------------- */}
        {stage === 'EN_ROUTE_TRACKING' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left: Security OTP & Worker Card */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              
              {/* Security OTP Card */}
              <div className="bg-gradient-to-r from-red-950/40 via-charcoal to-black border-2 border-crimson rounded-3xl p-6 flex flex-col items-center gap-1.5 text-center shadow-crimson-glow">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold">
                  Your Security Doorstep OTP
                </span>
                <div className="text-4xl md:text-5xl font-header font-black text-transparent bg-clip-text bg-gradient-to-r from-crimson to-red-400 tracking-widest font-mono">
                  {latestOrder.otp}
                </div>
                <p className="text-[9px] text-zinc-400 max-w-xs mt-1">
                  Share this 4-digit code in person with <strong className="text-white">{assignedWorkerName}</strong> when he arrives outside.
                </p>
              </div>

              {/* Worker Profile Card */}
              <div className="bg-charcoal/80 border border-zinc-850 rounded-3xl p-5 flex flex-col gap-4 shadow-lg">
                <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                  <div className="flex items-center gap-3">
                    {latestOrder.assignedWorker?.avatar ? (
                      <img 
                        src={latestOrder.assignedWorker.avatar} 
                        alt="Worker" 
                        className="w-12 h-12 rounded-2xl object-cover border border-crimson/50 shadow-crimson-glow"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-crimson/50 shadow-crimson-glow flex items-center justify-center font-bold text-sm text-crimson-light">
                        {getInitials(assignedWorkerName)}
                      </div>
                    )}
                    <div>
                      <h4 className="text-xs font-bold text-white">{assignedWorkerName}</h4>
                      <p className="text-[10px] text-zinc-400">{latestOrder.assignedWorker?.tier || 'Certified Specialist'}</p>
                      <p className="text-[9px] text-green-400 font-mono">📍 ETA: {etaMinutes} mins • {latestOrder.assignedWorker?.dist || '1.2 km away'}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[9px] text-zinc-500">Rating</span>
                    <p className="text-xs font-bold text-yellow-400 flex items-center gap-1 justify-end">
                      <Star className="w-3.5 h-3.5 fill-yellow-400" /> {latestOrder.assignedWorker?.rating || 5.0}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={`tel:${latestOrder.assignedWorker?.phone || '+919612345678'}`}
                    className="bg-zinc-900 hover:bg-zinc-800 text-white p-3 rounded-2xl border border-zinc-800 flex items-center justify-center gap-2 text-xs font-bold transition hover:border-zinc-700"
                  >
                    <Phone className="w-4 h-4 text-green-400" />
                    <span>Call Worker</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleFastForwardArrived}
                    className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white p-3 rounded-2xl border border-zinc-800 flex items-center justify-center gap-1.5 text-xs font-bold transition cursor-pointer"
                    title="Simulate immediate arrival"
                  >
                    <MapPin className="w-4 h-4 text-crimson-light" />
                    <span>Fast Arrive (Demo)</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Right: Live Telemetry & Protection Details */}
            <div className="lg:col-span-6 bg-charcoal/80 border border-zinc-850 rounded-3xl p-6 flex flex-col justify-between shadow-lg">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-ping"></span>
                  <span className="text-xs font-bold text-white">Live GPS Telemetry & Rapid Dispatch</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">Encrypted Link Active</span>
              </div>

              <div className="grid grid-cols-2 gap-3 my-4">
                <div className="bg-black/60 border border-zinc-850 p-3.5 rounded-2xl">
                  <span className="text-[9px] text-zinc-500 uppercase font-mono font-bold block">Transit Speed</span>
                  <span className="text-lg font-black font-mono text-white">{transitSpeed} km/h</span>
                </div>
                <div className="bg-black/60 border border-zinc-850 p-3.5 rounded-2xl">
                  <span className="text-[9px] text-zinc-500 uppercase font-mono font-bold block">Estimated Arrival</span>
                  <span className="text-lg font-black font-mono text-green-400">{etaMinutes} mins</span>
                </div>
                <div className="bg-black/60 border border-zinc-850 p-3.5 rounded-2xl">
                  <span className="text-[9px] text-zinc-500 uppercase font-mono font-bold block">Protection Escrow</span>
                  <span className="text-xs font-bold text-white mt-1 block">RBI 100% Guaranteed</span>
                </div>
                <div className="bg-black/60 border border-zinc-850 p-3.5 rounded-2xl">
                  <span className="text-[9px] text-zinc-500 uppercase font-mono font-bold block">Direct Comms</span>
                  <span className="text-xs font-bold text-crimson-light mt-1 block">End-to-End Relay</span>
                </div>
              </div>

              <div className="bg-black/40 border border-zinc-850/70 p-3 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="text-[11px] text-zinc-300">Need to tell technician about parking or directions?</span>
                </div>
                <button
                  type="button"
                  onClick={handleOpenChatModal}
                  className="bg-zinc-900 hover:bg-zinc-800 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold border border-zinc-750 transition flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <span>Open Message</span>
                  {unreadChatCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-crimson text-white text-[9px] font-black flex items-center justify-center">
                      {unreadChatCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* STAGE 3: ARRIVED AT DOORSTEP (WAITING FOR OTP) */}
        {/* ---------------------------------------------------- */}
        {stage === 'ARRIVED' && (
          <div className="bg-charcoal/80 border-2 border-green-500/50 rounded-3xl p-6 flex flex-col items-center text-center gap-5 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
            <div className="w-14 h-14 rounded-full bg-green-950/60 border border-green-500 flex items-center justify-center text-green-400 text-2xl animate-bounce">
              📍
            </div>
            <div>
              <h2 className="text-xl font-black text-white font-header">Technician Has Arrived Outside!</h2>
              <p className="text-xs text-zinc-400 mt-1 max-w-md">
                <strong>{assignedWorkerName}</strong> is at your building door. Share your 4-digit OTP below with the technician to authorize and begin work.
              </p>
            </div>

            <div className="bg-black/80 border-2 border-green-400 px-8 py-4 rounded-2xl flex flex-col items-center gap-1 shadow-lg">
              <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase">Provide This OTP Code</span>
              <span className="text-4xl md:text-5xl font-black font-mono tracking-widest text-green-400">{latestOrder.otp}</span>
            </div>

            {/* Quick Action Bar during Arrival */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={handleFastForwardStartWork}
                className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-750 text-zinc-300 hover:text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer"
              >
                <span>Simulate OTP Verified on Worker Terminal (Demo) →</span>
              </button>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* STAGE 4: IN PROGRESS (WORK TIMER & LIVE PARTS QUOTE) */}
        {/* ---------------------------------------------------- */}
        {stage === 'IN_PROGRESS' && (
          <div className="bg-charcoal/80 border border-zinc-850 rounded-3xl p-6 flex flex-col gap-6 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-950/40 border border-amber-500/40 flex items-center justify-center text-amber-400 text-xl font-mono font-bold animate-pulse">
                  ⏱️
                </div>
                <div>
                  <h3 className="text-base font-black text-white font-header">Diagnostic & Repair in Progress</h3>
                  <p className="text-xs text-zinc-400">Technician <strong className="text-white">{assignedWorkerName}</strong> is actively servicing your unit. Watch live quote update below.</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-black/60 border border-zinc-800 px-4 py-2 rounded-xl text-center">
                  <span className="text-[9px] text-zinc-500 block uppercase font-mono">Job Duration</span>
                  <span className="text-base font-mono font-black text-amber-400">{formatTimer(inProgressSeconds)}</span>
                </div>
                <button
                  onClick={handleFastForwardCompleteJob}
                  className="px-4 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white font-bold text-xs transition shadow-crimson-glow cursor-pointer"
                >
                  Simulate Worker Finish Job (Demo) →
                </button>
              </div>
            </div>

            {/* Live Transparent Cost Ledger */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-black/40 border border-zinc-900 rounded-2xl p-4 flex flex-col gap-2.5">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Itemized Breakdown</span>
                <div className="flex justify-between text-zinc-400">
                  <span>Base Diagnostic & Service Charge:</span>
                  <span className="text-white font-mono">₹{latestOrder.baseCharge || 450}.00</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Safety & Sanitation Fee:</span>
                  <span className="text-white font-mono">₹{latestOrder.convenienceFee || 50}.00</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Replacement Parts Added by Tech:</span>
                  <span className="text-amber-400 font-mono font-bold">+₹{latestOrder.partsCharge || 0}.00</span>
                </div>
                <div className="border-t border-zinc-900 pt-2 flex justify-between font-black text-sm text-white">
                  <span>Current Running Total:</span>
                  <span className="text-crimson-light font-mono">₹{totalCalculated}.00</span>
                </div>
              </div>

              <div className="bg-black/40 border border-zinc-900 rounded-2xl p-4 flex flex-col gap-2">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Replacement Parts Ledger</span>
                {Array.isArray(latestOrder.extraParts) && latestOrder.extraParts.length > 0 ? (
                  latestOrder.extraParts.map((part, pIdx) => (
                    <div key={pIdx} className="flex justify-between items-center text-xs py-1 border-b border-zinc-900/60">
                      <span className="text-zinc-300">✓ {part.name}</span>
                      <span className="text-white font-mono">₹{part.price}.00</span>
                    </div>
                  ))
                ) : (
                  <p className="text-[11px] text-zinc-500 italic py-2">No additional replacement parts added yet. If technician needs parts, they will show up here transparently.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* STAGE 5: PAYMENT REQUIRED / INVOICE SETTLEMENT */}
        {/* ---------------------------------------------------- */}
        {(stage === 'PAYMENT_PENDING' || (stage === 'COMPLETED' && !reviewSubmitted)) && (
          <div className="bg-charcoal/80 border-2 border-crimson rounded-3xl p-6 md:p-8 flex flex-col gap-6 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-900 pb-4">
              <div>
                <div className="flex items-center gap-2 text-green-400 text-xs font-bold uppercase mb-1">
                  <CheckCircle2 className="w-4 h-4" /> Diagnostic & Repair Finished Successfully
                </div>
                <h2 className="text-xl font-black text-white font-header">Digital Invoice & Online Settle</h2>
                <p className="text-xs text-zinc-400 mt-0.5">Assigned Specialist: <strong className="text-white">{assignedWorkerName}</strong></p>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[10px] text-zinc-500 block">Total Settlement Due</span>
                <span className="text-3xl font-black font-mono text-emerald-400">₹{totalCalculated}.00</span>
              </div>
            </div>

            {/* Quick Multi-App Launch Bar */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-zinc-300">Choose Online Payment App:</label>
                <RazorpayBadge />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                
                {/* Google Pay */}
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('upi');
                    setShowRazorpayModal(true);
                  }}
                  className="p-3.5 bg-black/50 hover:bg-zinc-800 border border-zinc-800 hover:border-blue-500/50 rounded-2xl flex flex-col items-center gap-2 transition cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-sm">
                    <GPayIcon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-white group-hover:text-blue-400 transition">Google Pay</span>
                </button>

                {/* PhonePe */}
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('upi');
                    setShowRazorpayModal(true);
                  }}
                  className="p-3.5 bg-black/50 hover:bg-zinc-800 border border-zinc-800 hover:border-purple-500/50 rounded-2xl flex flex-col items-center gap-2 transition cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-xl bg-purple-900 flex items-center justify-center shadow-sm">
                    <PhonePeIcon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-white group-hover:text-purple-400 transition">PhonePe</span>
                </button>

                {/* Paytm */}
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('upi');
                    setShowRazorpayModal(true);
                  }}
                  className="p-3.5 bg-black/50 hover:bg-zinc-800 border border-zinc-800 hover:border-cyan-500/50 rounded-2xl flex flex-col items-center gap-2 transition cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#002970] flex items-center justify-center shadow-sm">
                    <PaytmIcon className="w-6 h-5" />
                  </div>
                  <span className="text-xs font-bold text-white group-hover:text-cyan-400 transition">Paytm UPI</span>
                </button>

                {/* Cards & Netbanking */}
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('card');
                    setShowRazorpayModal(true);
                  }}
                  className="p-3.5 bg-black/50 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-500/50 rounded-2xl flex flex-col items-center gap-2 transition cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-950 flex items-center justify-center shadow-sm text-emerald-400">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-white group-hover:text-emerald-400 transition">Cards / Netbanking</span>
                </button>

              </div>
            </div>

            {/* Main Razorpay Gateway Launcher Button */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRazorpayModal(true)}
                className="flex-1 bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white py-4 rounded-2xl font-header font-black text-sm uppercase tracking-wider transition shadow-[0_0_30px_rgba(37,99,235,0.4)] hover:scale-[1.01] active:scale-98 cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Open Razorpay Multi-App Gateway (₹{totalCalculated}.00) →</span>
              </button>

              <button
                type="button"
                onClick={() => handleRazorpayPaymentSuccess('Cash to Technician (Verified Handover)')}
                disabled={isProcessingPayment}
                className="px-6 py-4 bg-black/50 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white rounded-2xl text-xs font-bold transition cursor-pointer"
              >
                Pay Cash to Specialist
              </button>
            </div>

          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* STAGE 6: COMPLETED & RECEIPT DOWNLOAD */}
        {/* ---------------------------------------------------- */}
        {stage === 'COMPLETED' && reviewSubmitted && (
          <div className="bg-charcoal/80 border border-green-500/40 rounded-3xl p-6 md:p-8 flex flex-col items-center text-center gap-5 shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-green-500/20 border border-green-500 flex items-center justify-center text-green-400 text-3xl">
              ✓
            </div>
            <div>
              <h2 className="text-2xl font-black text-white font-header">Service Settled & Completed!</h2>
              <p className="text-xs text-zinc-400 mt-1 max-w-md">
                Thank you for using Rapid Repair. Your official digital receipt and warranty certificate are saved below.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
              <button
                onClick={() => navigate('/book-service')}
                className="px-6 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-xs font-bold transition shadow-crimson-glow flex items-center gap-2 cursor-pointer"
              >
                <Wrench className="w-4 h-4" /> Book Another Service
              </button>
            </div>
          </div>
        )}

      </main>

      {/* ---------------------------------------------------- */}
      {/* FLOATING ACTION CHAT BUTTON (Bottom Right) */}
      {/* ---------------------------------------------------- */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={handleOpenChatModal}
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

      {/* ---------------------------------------------------- */}
      {/* LIVE CHAT DRAWER / MODAL */}
      {/* ---------------------------------------------------- */}
      {showChatModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center md:justify-end p-4 md:p-6">
          <div className="bg-charcoal border border-zinc-800 rounded-3xl w-full max-w-lg h-[540px] shadow-2xl flex flex-col overflow-hidden animate-scale-up">
            
            {/* Header */}
            <div className="bg-black/90 p-4 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-crimson/40 flex items-center justify-center font-bold text-sm text-crimson-light">
                  {getInitials(assignedWorkerName)}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    {assignedWorkerName}
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  </h3>
                  <p className="text-[9px] text-zinc-400">Assigned Technician • Job #{latestOrder.bookingId}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowChatModal(false)}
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
                  onClick={() => handleSendQuickChip(chip)}
                  className="px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 hover:border-crimson text-zinc-300 hover:text-white whitespace-nowrap transition cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5 text-xs bg-black/30">
              {chatMessages.length === 0 && (
                <div className="my-auto text-center text-zinc-500 text-[11px] py-6">
                  <MessageSquare className="w-8 h-8 mx-auto text-zinc-700 mb-2 opacity-50" />
                  <p>Encrypted live comms active with {assignedWorkerName}.</p>
                  <p className="text-[9px] text-zinc-600 mt-0.5">Send a message below or pick a quick suggestion chip.</p>
                </div>
              )}
              {chatMessages.map((msg, idx) => (
                <div 
                  key={msg.id || idx}
                  className={`flex flex-col max-w-[80%] rounded-2xl p-3 ${
                    msg.sender === 'user' 
                      ? 'ml-auto bg-crimson text-white rounded-br-none shadow-md' 
                      : 'mr-auto bg-zinc-900/95 border border-zinc-800 text-zinc-200 rounded-bl-none'
                  }`}
                >
                  <span className={`text-[8px] font-bold mb-0.5 ${msg.sender === 'user' ? 'text-red-200' : 'text-zinc-400'}`}>
                    {msg.senderName || (msg.sender === 'user' ? 'You' : assignedWorkerName)}
                  </span>
                  <p className="text-[11px] leading-relaxed">{msg.text}</p>
                  <span className={`text-[7px] mt-1 ${msg.sender === 'user' ? 'text-red-200 text-right' : 'text-zinc-500 text-left'}`}>
                    {msg.time}
                  </span>
                </div>
              ))}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 bg-black/90 border-t border-zinc-800 flex gap-2">
              <input 
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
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

      {/* ---------------------------------------------------- */}
      {/* SOS EMERGENCY MODAL */}
      {/* ---------------------------------------------------- */}
      {showSosModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-charcoal border-2 border-crimson rounded-3xl p-6 max-w-lg w-full shadow-2xl flex flex-col gap-4 animate-scale-up">
            
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2 text-red-400">
                <ShieldAlert className="w-6 h-6 animate-pulse" />
                <h3 className="text-base font-black text-white font-header uppercase tracking-wider">Rapid Repair Safety & SOS Cell</h3>
              </div>
              <button
                onClick={() => {
                  setShowSosModal(false);
                  setSosTriggered(false);
                  setSosConfirmed(false);
                }}
                className="text-zinc-500 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-300">
              If you feel unsafe, face physical hazard, or require immediate emergency assistance during this service dispatch, choose an option below:
            </p>

            {sosConfirmed ? (
              <div className="bg-red-950/60 border border-red-500 p-4 rounded-2xl flex flex-col gap-2 text-center animate-bounce">
                <p className="text-xs font-bold text-red-200">🚨 EMERGENCY DISTRESS BEACON ACTIVE</p>
                <p className="text-[11px] text-zinc-300 font-mono">
                  Your live GPS coordinates (23.0305, 72.5075) and doorstep address have been transmitted with Highest Priority to the Rapid Repair Admin Safety Desk.
                </p>
                <p className="text-[10px] text-green-400 font-bold mt-1">✓ Admin incident log created • Local response unit notified</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <a
                  href="tel:112"
                  className="p-3 bg-red-950/40 hover:bg-red-900/60 border border-red-500/60 rounded-2xl flex flex-col items-center text-center gap-1.5 transition text-red-200 hover:text-white"
                >
                  <Phone className="w-5 h-5 text-red-400" />
                  <span className="text-xs font-black">Call 112</span>
                  <span className="text-[9px] text-zinc-400">National Police / Emergency</span>
                </a>

                <a
                  href="tel:108"
                  className="p-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-2xl flex flex-col items-center text-center gap-1.5 transition text-zinc-200 hover:text-white"
                >
                  <LifeBuoy className="w-5 h-5 text-amber-400" />
                  <span className="text-xs font-black">Call 108</span>
                  <span className="text-[9px] text-zinc-400">Medical / Ambulance</span>
                </a>

                <a
                  href="tel:18002007878"
                  className="p-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-2xl flex flex-col items-center text-center gap-1.5 transition text-zinc-200 hover:text-white"
                >
                  <Headphones className="w-5 h-5 text-blue-400" />
                  <span className="text-xs font-black">24x7 Safety Desk</span>
                  <span className="text-[9px] text-zinc-400">Rapid Repair Helpline</span>
                </a>
              </div>
            )}

            {!sosConfirmed && (
              <button
                type="button"
                onClick={handleTriggerEmergencySosBeacon}
                disabled={sosTriggered}
                className="w-full bg-crimson hover:bg-crimson-dark text-white py-3.5 rounded-2xl font-header font-black text-xs uppercase tracking-wider transition shadow-crimson-glow flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01]"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>{sosTriggered ? 'Broadcasting Emergency Coordinates...' : '🚨 Broadcast Live Emergency GPS Beacon to Admin'}</span>
              </button>
            )}

            <div className="text-[10px] text-zinc-500 text-center border-t border-zinc-900 pt-2 font-mono">
              Doorstep: Flat 402, Shivalik Heights, S.G. Highway • Tech: {assignedWorkerName}
            </div>

          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* REPORT ISSUE / DISPUTE MODAL */}
      {/* ---------------------------------------------------- */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-charcoal border border-zinc-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl flex flex-col gap-4 animate-scale-up">
            
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2 text-amber-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-sm font-black text-white font-header uppercase tracking-wider">Report Problem or Dispute</h3>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-zinc-500 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {reportSubmitted ? (
              <div className="bg-green-950/40 border border-green-500/40 p-6 rounded-2xl flex flex-col items-center text-center gap-2">
                <CheckCircle2 className="w-10 h-10 text-green-400 animate-bounce" />
                <h4 className="text-sm font-bold text-white">Report Logged Successfully</h4>
                <p className="text-xs text-zinc-300">
                  Your dispute report has been sent directly to the Rapid Repair Admin & Grievance Control Room. A mediator will review and intervene immediately.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitIssueReport} className="flex flex-col gap-3.5 text-xs">
                
                <div className="flex flex-col gap-1">
                  <label className="text-zinc-400 font-bold text-[11px]">Issue Category:</label>
                  <select
                    value={reportCategory}
                    onChange={(e) => setReportCategory(e.target.value)}
                    className="bg-black/60 border border-zinc-800 rounded-xl p-2.5 text-white text-xs focus:outline-none focus:border-crimson"
                  >
                    <option value="Pricing Dispute / Unexpected Cost">Pricing Dispute / Unexpected Cost</option>
                    <option value="Technician Delay / Unprofessional Behavior">Technician Delay / Unprofessional Behavior</option>
                    <option value="Property Damage / Work Quality">Property Damage / Work Quality Concern</option>
                    <option value="Payment or UPI Transaction Glitch">Payment or UPI Transaction Glitch</option>
                    <option value="Safety & Violation Issue">Safety & Policy Violation</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-zinc-400 font-bold text-[11px]">Severity Level:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['LOW', 'MEDIUM', 'CRITICAL'].map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setReportSeverity(sev)}
                        className={`py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                          reportSeverity === sev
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
                  <label className="text-zinc-400 font-bold text-[11px]">Describe the Issue:</label>
                  <textarea
                    rows={4}
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    placeholder="Provide details of the problem (e.g. Technician asked for unauthorized extra cash, delayed without notice, damaged an item)..."
                    className="bg-black/60 border border-zinc-800 rounded-xl p-3 text-white text-xs focus:outline-none focus:border-crimson"
                    required
                  />
                </div>

                <div className="bg-black/40 p-2.5 rounded-xl border border-zinc-900 text-[10px] text-zinc-400 flex items-center justify-between">
                  <span>Target Booking: <strong className="text-white">{latestOrder.bookingId}</strong></span>
                  <span>Tech: <strong className="text-white">{assignedWorkerName}</strong></span>
                </div>

                <button
                  type="submit"
                  className="w-full bg-crimson hover:bg-crimson-dark text-white py-3 rounded-xl font-bold text-xs transition shadow-crimson-glow flex items-center justify-center gap-2 cursor-pointer mt-1"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Report to Admin Control Room</span>
                </button>

              </form>
            )}

          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* RAZORPAY MULTI-APP PAYMENT GATEWAY MODAL */}
      {/* ---------------------------------------------------- */}
      <RazorpayPaymentModal
        isOpen={showRazorpayModal}
        onClose={() => setShowRazorpayModal(false)}
        totalAmount={totalCalculated}
        orderData={latestOrder}
        customerPhone={currentUser?.phone || latestOrder?.customerPhone || '+91 87990 71304'}
        onPaymentSuccess={handleRazorpayPaymentSuccess}
      />

      {/* ---------------------------------------------------- */}
      {/* 5-STAR RATING & REVIEW MODAL */}
      {/* ---------------------------------------------------- */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-charcoal border border-zinc-800 rounded-3xl p-6 max-w-md w-full shadow-2xl flex flex-col gap-4 animate-scale-up">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-yellow-400/20 border border-yellow-400/40 mx-auto flex items-center justify-center text-yellow-400 mb-2">
                <Star className="w-6 h-6 fill-yellow-400" />
              </div>
              <h3 className="text-lg font-black text-white font-header">Rate {assignedWorkerName}</h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">Your review rewards technician XP and helps improve service quality.</p>
            </div>

            {/* Stars */}
            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSelectedRating(star)}
                  className="p-1 hover:scale-125 transition cursor-pointer"
                >
                  <Star className={`w-8 h-8 ${star <= selectedRating ? 'text-yellow-400 fill-yellow-400' : 'text-zinc-700'}`} />
                </button>
              ))}
            </div>

            {/* Compliment Tags */}
            <div className="flex flex-wrap gap-1.5 justify-center">
              {['Lightning Fast', 'Clean Work', 'Polite & Professional', 'Fair Price', 'Zero Hazard'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSelectedCompliments(prev => 
                      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
                    );
                  }}
                  className={`text-[10px] px-3 py-1 rounded-full border transition font-bold cursor-pointer ${
                    selectedCompliments.includes(tag) ? 'bg-crimson/30 border-crimson text-crimson-light' : 'bg-black/40 border-zinc-800 text-zinc-500'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Feedback textarea */}
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Write feedback about your experience..."
              className="w-full bg-black/60 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-crimson"
            />

            <button
              onClick={handleSubmitReview}
              className="w-full bg-crimson hover:bg-crimson-dark text-white py-3 rounded-xl font-bold text-xs transition shadow-crimson-glow flex items-center justify-center gap-2 cursor-pointer"
            >
              <ThumbsUp className="w-4 h-4" />
              <span>Submit Review & Award Technician XP</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default LiveDispatchTracking;
