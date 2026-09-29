// Rapid Repair Platform Synchronization & State Management Hub
// Provides real-time cross-tab, cross-role communication & persistent storage

export const DEFAULT_USERS = [
  {
    fullName: "Alex Guru",
    email: "customer@rapidrepair.com",
    phone: "+91 98765 43210",
    password: "User@123",
    role: "CUSTOMER",
    homeAddress: "Flat 402, Shivalik Heights, S.G. Highway, Ahmedabad, Gujarat",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    loyaltyXp: 450,
    loyaltyTier: "Gold Member",
    walletBalance: 2500.00
  },
  {
    fullName: "Alex Guru",
    email: "user@rapidrepair.com",
    phone: "+91 98765 43210",
    password: "User@123",
    role: "CUSTOMER",
    homeAddress: "Flat 402, Shivalik Heights, S.G. Highway, Ahmedabad, Gujarat",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    loyaltyXp: 450,
    loyaltyTier: "Gold Member",
    walletBalance: 2500.00
  },
  {
    fullName: "Karan Sharma",
    email: "karansharma321@gmail.com",
    phone: "+91 97234 56789",
    password: "Karan@321",
    role: "CUSTOMER",
    homeAddress: "Flat 201, Green Acres, Satellite, Ahmedabad, Gujarat",
    avatarUrl: "",
    loyaltyXp: 0,
    loyaltyTier: "Bronze Member",
    walletBalance: 0.00
  },
  {
    fullName: "Honey Singh",
    email: "worker@rapidrepair.com",
    phone: "+91 98234 10928",
    password: "Worker@123",
    role: "WORKER",
    workerStatus: "APPROVED",
    isVerified: true,
    serviceCategory: "Electrical & AC Specialist",
    homeAddress: "Bodakdev Dispatch Center, Ahmedabad, Gujarat",
    avatarUrl: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150&auto=format&fit=crop&q=80",
    level: 4,
    xp: 3450,
    rating: 4.94,
    reviewsCount: 142,
    completedJobs: 384,
    tier: "Master Tech"
  },
  {
    fullName: "Honey Singh",
    email: "mechanic@rapidrepair.com",
    phone: "+91 98234 10928",
    password: "Worker@123",
    role: "WORKER",
    workerStatus: "APPROVED",
    isVerified: true,
    serviceCategory: "Electrical & AC Specialist",
    homeAddress: "Bodakdev Dispatch Center, Ahmedabad, Gujarat",
    avatarUrl: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150&auto=format&fit=crop&q=80",
    level: 4,
    xp: 3450,
    rating: 4.94,
    reviewsCount: 142,
    completedJobs: 384,
    tier: "Master Tech"
  },
  {
    fullName: "Kirtan Mehta",
    email: "kirtanmehta33@gmail.com",
    phone: "+91 96123 45678",
    password: "Kirtanmehta@33",
    role: "WORKER",
    workerStatus: "APPROVED",
    isVerified: true,
    serviceCategory: "Electrical & AC Specialist",
    homeAddress: "Navrangpura Tech Hub, Ahmedabad, Gujarat",
    avatarUrl: "",
    level: 1,
    xp: 0,
    rating: 0,
    reviewsCount: 0,
    completedJobs: 0,
    tier: "Rookie Tech"
  },
  {
    fullName: "System Administrator",
    email: "admin@rapidrepair.com",
    phone: "+91 90000 00000",
    password: "Admin@123",
    role: "ADMIN"
  },
  {
    fullName: "Admin Operator",
    email: "admin@rapidrepair.in",
    phone: "+91 90000 00000",
    password: "AdminPass123!",
    role: "ADMIN"
  }
];

// Helper to extract 1 or 2 letter uppercase initials from name
export const getInitials = (name) => {
  if (!name || typeof name !== 'string') return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return 'U';
};

// Helper to check if an account is the faculty demo customer (Alex Guru)
export const isAlexAccount = (email) => {
  if (!email) return false;
  const clean = email.toLowerCase().trim();
  return (
    clean === 'customer@rapidrepair.com' ||
    clean === 'user@rapidrepair.com' ||
    clean === 'alex@rapidrepair.com' ||
    clean === 'alex@gmail.com' ||
    clean === 'alexguru@gmail.com' ||
    clean.includes('alex')
  );
};

// Helper to check if an account is the faculty demo worker (Honey Singh)
export const isHoneyAccount = (email) => {
  if (!email) return false;
  const clean = email.toLowerCase().trim();
  return (
    clean === 'worker@rapidrepair.com' ||
    clean === 'mechanic@rapidrepair.com' ||
    clean === 'honey@rapidrepair.com' ||
    clean === 'honeysingh@gmail.com' ||
    clean.includes('honey')
  );
};

// Helper to check if credentials match Admin
export const isAdminAccount = (email, password) => {
  if (!email) return false;
  const cleanEmail = email.toLowerCase().trim();
  const cleanPass = (password || '').trim();

  const isAdminEmail = cleanEmail === 'admin@rapidrepair.com' || cleanEmail === 'admin@rapidrepair.in';
  const isAdminPass = cleanPass === 'Admin@123' || cleanPass === 'AdminPass123!' || cleanPass === 'Admin@321';
  return isAdminEmail && isAdminPass;
};

// Helper to check if an account is a registered worker
export const isWorkerAccount = (email) => {
  if (!email) return false;
  const clean = email.toLowerCase().trim();
  return (
    clean === 'kirtanmehta33@gmail.com' ||
    clean === 'worker@rapidrepair.com' ||
    clean === 'mechanic@rapidrepair.com' ||
    clean === 'honey@rapidrepair.com' ||
    clean === 'honeysingh@gmail.com' ||
    clean.includes('kirtan') ||
    clean.includes('worker') ||
    clean.includes('mechanic')
  );
};

// Broadcast Channel for Instant Multi-Tab Messaging
const syncChannel = typeof window !== 'undefined' && 'BroadcastChannel' in window 
  ? new BroadcastChannel('rapid_repair_sync_hub') 
  : null;

// Ensure Default Database & Storage Initialization
export const initializeSyncStorage = () => {
  if (typeof window === 'undefined') return;

  try {
    const existingUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
    let updated = false;

    DEFAULT_USERS.forEach(defUser => {
      const idx = existingUsers.findIndex(u => u.email.toLowerCase() === defUser.email.toLowerCase());
      if (idx === -1) {
        existingUsers.push(defUser);
        updated = true;
      } else {
        // Enforce role and verified status for pre-seeded accounts
        if (defUser.role === 'WORKER') {
          existingUsers[idx].role = 'WORKER';
          existingUsers[idx].workerStatus = 'APPROVED';
          existingUsers[idx].isVerified = true;
        } else if (defUser.role === 'CUSTOMER') {
          existingUsers[idx].role = 'CUSTOMER';
        }
      }
    });

    // Ensure non-demo accounts (all users except Honey Singh and Alex Guru) have clean empty avatarUrl for dynamic initials badge
    existingUsers.forEach(u => {
      if (!isHoneyAccount(u.email) && !isAlexAccount(u.email) && u.avatarUrl?.includes('unsplash.com')) {
        u.avatarUrl = '';
        updated = true;
      }
    });

    // Clean up stored worker profile if legacy unsplash photo exists for non-honey accounts
    const savedProfileStr = localStorage.getItem('rapid_repair_worker_profile');
    if (savedProfileStr) {
      try {
        const p = JSON.parse(savedProfileStr);
        if (!isHoneyAccount(p.email) && p.avatar?.includes('unsplash.com')) {
          p.avatar = '';
          localStorage.setItem('rapid_repair_worker_profile', JSON.stringify(p));
        }
      } catch (e) {}
    }

    // Clean up active session user if legacy unsplash photo is present
    const sessionStr = sessionStorage.getItem('current_user');
    if (sessionStr) {
      try {
        const s = JSON.parse(sessionStr);
        if (!isHoneyAccount(s.email) && !isAlexAccount(s.email)) {
          let sChanged = false;
          if (s.avatar?.includes('unsplash.com')) { s.avatar = ''; sChanged = true; }
          if (s.avatarUrl?.includes('unsplash.com')) { s.avatarUrl = ''; sChanged = true; }
          if (sChanged) {
            sessionStorage.setItem('current_user', JSON.stringify(s));
          }
        }
      } catch (e) {}
    }

    if (updated || existingUsers.length === 0) {
      localStorage.setItem('rapid_repair_users', JSON.stringify(existingUsers));
    }

    if (!localStorage.getItem('rapid_repair_receipts')) {
      const initialReceipts = [
        {
          id: 'REC-2026-8921',
          bookingId: 'RR-REQ-8921',
          customer: 'Alex Guru',
          customerEmail: 'customer@rapidrepair.com',
          technician: 'Honey Singh',
          service: 'Electrical Short Circuit & MCB Fix',
          date: new Date().toLocaleDateString('en-GB'),
          time: '10:45 AM',
          baseFee: 450,
          partsFee: 770,
          convenienceFee: 50,
          discount: 50,
          total: 1220,
          mode: 'UPI Instant (GPay)',
          status: 'PAID & SETTLED',
          workerNet: 1166
        }
      ];
      localStorage.setItem('rapid_repair_receipts', JSON.stringify(initialReceipts));
    }
  } catch (e) {
    console.error('Failed to initialize sync storage', e);
  }
};

// Dispatch Event across Tabs & Local Listeners
export const broadcastEvent = (eventType, payload) => {
  const message = { type: eventType, payload, timestamp: Date.now() };

  if (syncChannel) {
    syncChannel.postMessage(message);
  }

  // Also dispatch window custom event for same-tab reactive listeners
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('rapid_repair_event', { detail: message }));
  }
};

// Subscribe to Live Sync Events
export const subscribeToSyncEvents = (callback) => {
  if (typeof window === 'undefined') return () => {};

  const handleBroadcast = (e) => {
    if (e.data) callback(e.data);
  };

  const handleCustomEvent = (e) => {
    if (e.detail) callback(e.detail);
  };

  const handleStorageEvent = (e) => {
    if (e.key === 'rapid_repair_active_orders' || e.key === 'rapid_repair_receipts') {
      callback({ type: 'STORAGE_CHANGE', key: e.key, newValue: e.newValue });
    }
  };

  if (syncChannel) {
    syncChannel.addEventListener('message', handleBroadcast);
  }
  window.addEventListener('rapid_repair_event', handleCustomEvent);
  window.addEventListener('storage', handleStorageEvent);

  return () => {
    if (syncChannel) {
      syncChannel.removeEventListener('message', handleBroadcast);
    }
    window.removeEventListener('rapid_repair_event', handleCustomEvent);
    window.removeEventListener('storage', handleStorageEvent);
  };
};

// Read Active Orders
export const getActiveOrders = () => {
  try {
    return JSON.parse(localStorage.getItem('rapid_repair_active_orders') || '[]');
  } catch (e) {
    return [];
  }
};

// Save Active Orders
export const saveActiveOrders = (orders) => {
  try {
    localStorage.setItem('rapid_repair_active_orders', JSON.stringify(orders));
    broadcastEvent('ACTIVE_ORDERS_UPDATED', { orders });
  } catch (e) {
    console.error('Failed saving active orders', e);
  }
};

// Check if Customer Has an Active (Incomplete) Request
export const getActiveRequestForUser = (userEmail) => {
  const orders = getActiveOrders();
  const cleanEmail = (userEmail || '').trim().toLowerCase();
  
  return orders.find(o => {
    const isMatchingUser = !cleanEmail || !o.customerEmail || o.customerEmail.toLowerCase() === cleanEmail;
    const isIncomplete = o.status !== 'COMPLETED' && o.status !== 'CANCELLED';
    return isMatchingUser && isIncomplete;
  });
};

// Check if Worker Has an Active (Incomplete) Job
export const getActiveJobForWorker = (workerEmail, workerName = null) => {
  const orders = getActiveOrders();
  const cleanEmail = (workerEmail || '').trim().toLowerCase();
  const cleanName = (workerName || '').trim().toLowerCase();

  return orders.find(o => {
    const isMatchingEmail = cleanEmail && (
      o.workerEmail?.toLowerCase() === cleanEmail ||
      o.assignedWorker?.email?.toLowerCase() === cleanEmail
    );
    const isMatchingName = cleanName && (
      o.assignedWorker?.name?.toLowerCase() === cleanName ||
      o.technician?.toLowerCase() === cleanName
    );
    const isGenericActive = !cleanEmail && o.status !== 'PENDING_DISPATCH' && o.assignedWorker;
    const isAssigned = isMatchingEmail || isMatchingName || isGenericActive;
    const isIncomplete = o.status !== 'COMPLETED' && o.status !== 'CANCELLED';
    return isAssigned && isIncomplete;
  });
};

// Normalize category IDs across frontend variations
export const normalizeCategoryId = (catId, catName = '') => {
  const c = ((catId || '') + ' ' + (catName || '')).toLowerCase();
  if (c.includes('ac') || c.includes('cooling') || c.includes('acrepair')) return 'ac_repair';
  if (c.includes('plumb') || c.includes('water') || c.includes('pipe')) return 'plumbing';
  if (c.includes('electr') || c.includes('wire') || c.includes('mcb') || c.includes('circuit')) return 'electrical';
  if (c.includes('appliance') || c.includes('fridge') || c.includes('tv') || c.includes('washing') || c.includes('microwave') || c.includes('ro purifier')) return 'appliance';
  if (c.includes('carpent') || c.includes('furniture') || c.includes('wood') || c.includes('bed') || c.includes('drawer') || c.includes('hinge') || c.includes('lock')) return 'carpentry';
  if (c.includes('sofa') || c.includes('upholstery')) return 'sofa_clean';
  if (c.includes('clean') || c.includes('sanit')) return 'cleaning';
  if (c.includes('garden') || c.includes('lawn') || c.includes('plant') || c.includes('tree')) return 'gardening';
  return catId || 'electrical';
};

// Get Pending Dispatch Requests for Nearby Online Workers with trade & radius filtering
export const getPendingRequestsForRadar = (workerConfig = null) => {
  const orders = getActiveOrders();
  const pending = orders.filter(o => o.status === 'PENDING_DISPATCH');
  if (!workerConfig) return pending;

  const { servicesOffered, serviceRadius } = workerConfig;
  return pending.filter(req => {
    // 1. Check if worker offers this specific service category
    if (servicesOffered) {
      const normId = normalizeCategoryId(req.categoryId, req.category);
      // Map variations for backwards compatibility
      const isOffered = servicesOffered[normId] === true || 
        (normId === 'ac_repair' && servicesOffered['acRepair'] === true) ||
        (normId === 'sofa_clean' && servicesOffered['sofaClean'] === true);
      
      if (!isOffered) {
        return false;
      }
    }

    // 2. Check if request distance is within worker's operational radius
    const reqDistanceKm = parseFloat(req.distanceKm) || 1.8;
    const maxRadius = parseFloat(serviceRadius) || 15;
    if (reqDistanceKm > maxRadius) {
      return false;
    }

    return true;
  });
};

// Create a New Service Booking Request with dynamic random 4-digit OTP
export const createServiceBooking = (orderData) => {
  const orders = getActiveOrders();
  
  // Generate genuine dynamic 4-digit OTP for this session
  const dynamicOtp = orderData.otp || Math.floor(1000 + Math.random() * 9000).toString();
  const calculatedDistance = orderData.distanceKm || 1.8;

  const newOrder = {
    bookingId: orderData.bookingId || ('RR-REQ-' + Math.floor(1000 + Math.random() * 9000)),
    customerName: orderData.customerName || 'Alex Guru',
    customerEmail: orderData.customerEmail || 'customer@rapidrepair.com',
    customerPhone: orderData.customerPhone || '+91 98765 43210',
    category: orderData.category || 'Electrical Repair',
    categoryId: orderData.categoryId || 'electrical',
    categoryIcon: orderData.categoryIcon || '⚡',
    urgency: orderData.urgency || 'EMERGENCY',
    slot: orderData.slot || 'Immediate (< 15 mins)',
    problemStatement: orderData.problemStatement || 'Urgent repair required',
    tags: orderData.tags || [],
    photos: orderData.photos || [],
    address: orderData.address || 'Flat 402, Shivalik Heights, S.G. Highway, Ahmedabad, Gujarat',
    landmark: orderData.landmark || '',
    contact: orderData.contact || orderData.customerPhone || '+91 98765 43210',
    distanceKm: calculatedDistance,
    pricing: orderData.pricing || {
      visitingFee: 129,
      urgencyFee: 50,
      safetyFee: 30,
      discount: 0,
      estMin: 350,
      estMax: 650,
      isEstimate: true
    },
    baseCharge: orderData.pricing?.estMin || orderData.baseCharge || 450,
    convenienceFee: 50,
    partsCharge: 0,
    extraParts: [],
    otp: dynamicOtp,
    status: 'PENDING_DISPATCH', // 'PENDING_DISPATCH' | 'EN_ROUTE' | 'ARRIVED' | 'IN_PROGRESS' | 'PAYMENT_PENDING' | 'COMPLETED' | 'CANCELLED'
    trackingStage: 'SEARCHING_RADAR',
    assignedWorker: null,
    workerEmail: null,
    createdAt: new Date().toISOString(),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  // Prepend new order
  orders.unshift(newOrder);
  saveActiveOrders(orders);

  broadcastEvent('NEW_DISPATCH_REQUEST', { order: newOrder });
  return newOrder;
};

// Cross-Tab Live Chat Hub (Strict Deduplication & Unread Tracking)
export const getChatMessagesForBooking = (bookingId) => {
  if (!bookingId) return [];
  try {
    const raw = JSON.parse(localStorage.getItem(`rapid_repair_chat_${bookingId}`) || '[]');
    const seen = new Set();
    const deduplicated = [];
    for (const m of raw) {
      if (!m) continue;
      const key = m.id || `${m.sender}_${m.text}_${m.time || ''}`;
      if (!seen.has(key)) {
        seen.add(key);
        deduplicated.push(m);
      }
    }
    return deduplicated;
  } catch (e) {
    return [];
  }
};

export const sendChatMessageForBooking = (bookingId, message) => {
  if (!bookingId || !message || !message.text?.trim()) return null;
  try {
    const existing = getChatMessagesForBooking(bookingId);
    const newMsg = {
      id: message.id || ('msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6)),
      sender: message.sender, // 'user' | 'worker' | 'system'
      senderName: message.senderName || (message.sender === 'user' ? 'Customer' : 'Specialist'),
      text: message.text.trim(),
      time: message.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now()
    };
    
    // Avoid double push if exact same message exists within 1 second
    const isDuplicate = existing.some(m => 
      m.id === newMsg.id || 
      (m.text === newMsg.text && m.sender === newMsg.sender && Math.abs((m.timestamp || 0) - newMsg.timestamp) < 1500)
    );

    if (!isDuplicate) {
      existing.push(newMsg);
      localStorage.setItem(`rapid_repair_chat_${bookingId}`, JSON.stringify(existing));
    }

    broadcastEvent('CHAT_MESSAGE_SENT', { bookingId, message: newMsg });
    return newMsg;
  } catch (e) {
    console.error('Failed to send chat message', e);
    return null;
  }
};

export const getUnreadChatCountForBooking = (bookingId, forRole = 'user') => {
  if (!bookingId) return 0;
  try {
    const lastReadTime = parseInt(localStorage.getItem(`rapid_repair_chat_last_read_${forRole}_${bookingId}`) || '0', 10);
    const msgs = getChatMessagesForBooking(bookingId);
    const otherRole = forRole === 'user' ? 'worker' : 'user';
    return msgs.filter(m => m.sender === otherRole && (m.timestamp || 0) > lastReadTime).length;
  } catch (e) {
    return 0;
  }
};

export const markChatAsReadForBooking = (bookingId, forRole = 'user') => {
  if (!bookingId) return;
  try {
    localStorage.setItem(`rapid_repair_chat_last_read_${forRole}_${bookingId}`, Date.now().toString());
    broadcastEvent('CHAT_READ_RECEIPT', { bookingId, role: forRole });
  } catch (e) {}
};

// Real-Time GPS Location Synchronization
export const updateWorkerLiveLocation = (bookingId, coords, speed = 32) => {
  if (!bookingId || !coords) return;
  try {
    const payload = { bookingId, coords, speed, timestamp: Date.now() };
    localStorage.setItem(`rapid_repair_gps_${bookingId}`, JSON.stringify(payload));
    broadcastEvent('WORKER_LOCATION_UPDATED', payload);
  } catch (e) {}
};

export const getWorkerLiveLocation = (bookingId) => {
  if (!bookingId) return null;
  try {
    const saved = localStorage.getItem(`rapid_repair_gps_${bookingId}`);
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    return null;
  }
};

// Worker Accepts Request
export const acceptServiceBooking = (bookingId, workerProfile) => {
  const orders = getActiveOrders();
  const index = orders.findIndex(o => o.bookingId === bookingId);

  if (index === -1) return null;

  const isHoney = isHoneyAccount(workerProfile?.email);
  const workerName = workerProfile?.fullName || (isHoney ? 'Honey Singh' : 'Kirtan Mehta');
  const workerEmail = workerProfile?.email || (isHoney ? 'worker@rapidrepair.com' : 'kirtanmehta33@gmail.com');
  const workerPhone = workerProfile?.phone || (isHoney ? '+91 98234 10928' : '+91 96123 45678');
  const workerRating = workerProfile?.rating || (isHoney ? 4.94 : 5.0);
  const workerReviews = workerProfile?.reviewsCount || (isHoney ? 142 : 12);
  const workerTier = workerProfile?.tier || (isHoney ? 'Master Tech' : 'Certified Specialist');
  const workerAvatar = workerProfile?.avatarUrl || workerProfile?.avatar || (isHoney ? 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150&auto=format&fit=crop&q=80' : '');

  const assignedWorker = {
    name: workerName,
    email: workerEmail,
    phone: workerPhone,
    rating: workerRating,
    reviews: workerReviews,
    tier: workerTier,
    avatar: workerAvatar,
    dist: '1.2 km away',
    eta: '8-12 mins'
  };

  orders[index] = {
    ...orders[index],
    status: 'EN_ROUTE',
    trackingStage: 'EN_ROUTE_TRACKING',
    assignedWorker,
    workerEmail,
    acceptedAt: new Date().toISOString()
  };

  saveActiveOrders(orders);
  broadcastEvent('JOB_ACCEPTED', { order: orders[index] });
  return orders[index];
};

// Update Request Status (En-Route -> Arrived -> In Progress -> Payment Pending -> Completed)
export const updateServiceBookingStatus = (bookingId, newStatus, extraFields = {}) => {
  const orders = getActiveOrders();
  const index = orders.findIndex(o => o.bookingId === bookingId);

  if (index === -1) return null;

  const stageMap = {
    'EN_ROUTE': 'EN_ROUTE_TRACKING',
    'ARRIVED': 'ARRIVED',
    'IN_PROGRESS': 'IN_PROGRESS',
    'PAYMENT_PENDING': 'PAYMENT_PENDING',
    'COMPLETED': 'COMPLETED',
    'CANCELLED': 'CANCELLED'
  };

  orders[index] = {
    ...orders[index],
    status: newStatus,
    trackingStage: stageMap[newStatus] || orders[index].trackingStage,
    ...extraFields
  };

  saveActiveOrders(orders);
  broadcastEvent('JOB_STATUS_CHANGED', { order: orders[index], status: newStatus });
  return orders[index];
};

// Add / Update Replacement Parts
export const updateOrderExtraParts = (bookingId, extraParts) => {
  const orders = getActiveOrders();
  const index = orders.findIndex(o => o.bookingId === bookingId);

  if (index === -1) return null;

  const partsCharge = extraParts.reduce((sum, p) => sum + (parseFloat(p.price) || 0), 0);
  const baseCharge = orders[index].baseCharge || orders[index].pricing?.estMin || 450;
  const convenienceFee = orders[index].convenienceFee || 50;
  const totalCharge = baseCharge + convenienceFee + partsCharge;

  orders[index] = {
    ...orders[index],
    extraParts,
    partsCharge,
    totalCharge
  };

  saveActiveOrders(orders);
  broadcastEvent('JOB_PARTS_UPDATED', { order: orders[index], extraParts, partsCharge, totalCharge });
  return orders[index];
};

// Complete Service Request & Record Official Receipt
export const completeServicePayment = (bookingId, paymentData) => {
  const orders = getActiveOrders();
  const index = orders.findIndex(o => o.bookingId === bookingId);

  if (index === -1) return null;

  const order = orders[index];
  const totalAmount = paymentData.totalAmount || order.totalCharge || 850;
  const baseFee = order.baseCharge || 450;
  const partsFee = order.partsCharge || 0;
  const convenienceFee = order.convenienceFee || 50;
  const discount = paymentData.discount || 0;
  const workerNet = totalAmount - (baseFee * 0.12); // 12% platform fee on base

  const receipt = {
    id: `REC-${Date.now().toString().slice(-6)}`,
    bookingId: order.bookingId,
    customer: order.customerName,
    customerEmail: order.customerEmail,
    technician: order.assignedWorker?.name || (order.workerEmail?.includes('kirtan') ? 'Kirtan Mehta' : 'Specialist'),
    technicianEmail: order.workerEmail || order.assignedWorker?.email || 'kirtanmehta33@gmail.com',
    service: order.category,
    date: new Date().toLocaleDateString('en-GB'),
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    baseFee,
    partsFee,
    convenienceFee,
    discount,
    total: totalAmount,
    mode: paymentData.paymentMode || 'Instant UPI QR',
    status: 'PAID & SETTLED',
    workerNet
  };

  // Save to receipts
  try {
    const receipts = JSON.parse(localStorage.getItem('rapid_repair_receipts') || '[]');
    receipts.unshift(receipt);
    localStorage.setItem('rapid_repair_receipts', JSON.stringify(receipts));
  } catch (e) {}

  // Update order status to COMPLETED
  orders[index] = {
    ...order,
    status: 'COMPLETED',
    trackingStage: 'COMPLETED',
    receiptId: receipt.id,
    paymentSettled: true,
    paymentMode: receipt.mode,
    completedAt: new Date().toISOString()
  };

  saveActiveOrders(orders);
  broadcastEvent('JOB_COMPLETED_PAID', { order: orders[index], receipt });
  return { order: orders[index], receipt };
};

// Submit Customer Rating & Review
export const submitServiceReview = (bookingId, reviewData) => {
  const orders = getActiveOrders();
  const index = orders.findIndex(o => o.bookingId === bookingId);

  const reviewRecord = {
    id: Date.now(),
    bookingId,
    customerName: reviewData.customerName || 'Alex Guru',
    rating: reviewData.rating || 5,
    category: reviewData.category || 'Electrical',
    badgeCategory: reviewData.rating === 5 ? '5STAR' : 'SPEED',
    text: reviewData.feedback || 'Excellent and professional service!',
    tags: reviewData.tags || ['Super Fast', 'Clean Work'],
    date: 'Just now'
  };

  if (index !== -1) {
    orders[index] = {
      ...orders[index],
      review: reviewRecord
    };
    saveActiveOrders(orders);
  }

  // Update Worker's reviews in localStorage
  try {
    const workerReviews = JSON.parse(localStorage.getItem('rapid_repair_worker_reviews') || '[]');
    workerReviews.unshift(reviewRecord);
    localStorage.setItem('rapid_repair_worker_reviews', JSON.stringify(workerReviews));
  } catch (e) {}

  broadcastEvent('REVIEW_SUBMITTED', { bookingId, review: reviewRecord });
  return reviewRecord;
};

// Cancel Service Request
export const cancelServiceBooking = (bookingId, reason, cancelledBy = 'CUSTOMER') => {
  const orders = getActiveOrders();
  const index = orders.findIndex(o => o.bookingId === bookingId);

  if (index === -1) return null;

  orders[index] = {
    ...orders[index],
    status: 'CANCELLED',
    trackingStage: 'CANCELLED',
    cancellationReason: reason || 'Cancelled by user',
    cancelledBy,
    cancelledAt: new Date().toISOString()
  };

  saveActiveOrders(orders);
  broadcastEvent('JOB_CANCELLED', { order: orders[index], reason, cancelledBy });
  return orders[index];
};

// Get List of All Verified Workers with Live Status & Performance Metrics
export const getVerifiedWorkersList = () => {
  if (typeof window === 'undefined') return [];
  try {
    const users = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
    const activeOrders = getActiveOrders();
    const receipts = JSON.parse(localStorage.getItem('rapid_repair_receipts') || '[]');
    const suspendedList = JSON.parse(localStorage.getItem('rapid_repair_suspended_workers') || '[]');

    const verifiedWorkers = users.filter(u => 
      u.role === 'WORKER' && (u.isVerified === true || u.workerStatus === 'APPROVED')
    );

    return verifiedWorkers.map(w => {
      const email = (w.email || '').trim().toLowerCase();
      const emailKey = email.replace(/[^a-z0-9]/g, '_');
      const isHoney = isHoneyAccount(email);
      const isSuspended = suspendedList.includes(email);

      // Check if currently working on a live job
      const liveJob = activeOrders.find(o => 
        (o.workerEmail?.toLowerCase() === email || o.assignedWorker?.email?.toLowerCase() === email || o.assignedWorker?.name?.toLowerCase() === w.fullName?.toLowerCase()) &&
        o.status !== 'COMPLETED' && o.status !== 'CANCELLED' && o.status !== 'PENDING_DISPATCH'
      );

      // Duty status from worker setting
      const manualStatus = localStorage.getItem(`rapid_repair_worker_duty_${emailKey}`) || 'ONLINE';
      let regularStatus = 'OFFLINE';
      if (isSuspended) {
        regularStatus = 'SUSPENDED';
      } else if (liveJob) {
        regularStatus = 'ON_DUTY';
      } else if (manualStatus === 'ONLINE') {
        regularStatus = 'ONLINE';
      } else {
        regularStatus = 'OFFLINE';
      }

      // Calculate completed jobs and receipts
      const workerReceipts = receipts.filter(r => 
        r.technicianEmail?.toLowerCase() === email ||
        r.technician?.toLowerCase() === w.fullName?.toLowerCase()
      );

      const dynamicCompletedCount = workerReceipts.length;
      const completedJobs = isHoney ? (384 + dynamicCompletedCount) : dynamicCompletedCount;

      // Calculate Acceptance Rate
      let acceptanceRate = '0.0';
      if (isHoney) {
        acceptanceRate = '98.5';
      } else {
        const totalAssignedOrCompleted = activeOrders.filter(o => 
          o.workerEmail?.toLowerCase() === email || o.assignedWorker?.email?.toLowerCase() === email
        ).length;
        if (totalAssignedOrCompleted > 0 || dynamicCompletedCount > 0) {
          acceptanceRate = '100.0';
        } else {
          acceptanceRate = '0.0';
        }
      }

      // Calculate rating
      let rating = 'New';
      if (isHoney) {
        rating = '4.94';
      } else if (w.rating && w.rating > 0) {
        rating = Number(w.rating).toFixed(1);
      } else if (dynamicCompletedCount > 0) {
        rating = '5.0';
      }

      // Total earnings
      const totalEarned = workerReceipts.reduce((sum, r) => sum + (parseFloat(r.workerNet) || parseFloat(r.total) || 0), 0);
      const displayEarnings = isHoney ? (48920.00 + totalEarned) : totalEarned;

      return {
        ...w,
        avatarUrl: w.avatarUrl || '',
        initials: getInitials(w.fullName),
        regularStatus,
        isSuspended,
        liveJobBookingId: liveJob?.bookingId || null,
        liveJobService: liveJob?.category || null,
        completedJobs,
        acceptanceRate,
        rating,
        displayEarnings,
        phone: w.phone || '+91 98000 00000',
        homeAddress: w.homeAddress || 'Ahmedabad Central Hub, Gujarat',
        serviceCategory: w.serviceCategory || 'Electrical & Multi-Trade Specialist',
        licenseNumber: w.licenseNumber || `LIC-RR-${(w.fullName || 'TECH').replace(/\s+/g, '').toUpperCase().slice(0, 4)}-2026`,
        verifiedSince: w.verifiedSince || 'Aug 2026'
      };
    });
  } catch (e) {
    console.error('Failed getting verified workers list', e);
    return [];
  }
};

// Toggle Suspension of a Worker
export const toggleWorkerSuspensionStatus = (workerEmail) => {
  if (typeof window === 'undefined' || !workerEmail) return false;
  try {
    const email = workerEmail.trim().toLowerCase();
    const suspendedList = JSON.parse(localStorage.getItem('rapid_repair_suspended_workers') || '[]');
    let isNowSuspended = false;
    
    if (suspendedList.includes(email)) {
      const updated = suspendedList.filter(e => e !== email);
      localStorage.setItem('rapid_repair_suspended_workers', JSON.stringify(updated));
      isNowSuspended = false;
    } else {
      suspendedList.push(email);
      localStorage.setItem('rapid_repair_suspended_workers', JSON.stringify(suspendedList));
      isNowSuspended = true;
    }

    broadcastEvent('WORKER_SUSPENSION_CHANGED', { workerEmail: email, isSuspended: isNowSuspended });
    return isNowSuspended;
  } catch (e) {
    return false;
  }
};

// ====================================================
// PLATFORM DISPUTE & INCIDENT REPORT SYSTEM
// ====================================================

export const getPlatformReports = () => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('rapid_repair_reports');
    if (raw) return JSON.parse(raw);
    const initialReports = [
      {
        id: 'DIS-9912',
        bookingId: 'RR-REQ-8921',
        reporterRole: 'CUSTOMER',
        reporterName: 'Alex Guru',
        reporterEmail: 'customer@rapidrepair.com',
        counterpartyName: 'Honey Singh',
        category: 'Pricing Dispute',
        severity: 'MEDIUM',
        description: 'Need invoice verification for the replacement capacitor unit.',
        status: 'OPEN',
        createdAt: new Date().toISOString(),
        date: 'Today'
      },
      {
        id: 'DIS-8802',
        bookingId: 'RR-REQ-8891',
        reporterRole: 'WORKER',
        reporterName: 'Kirtan Mehta',
        reporterEmail: 'kirtanmehta33@gmail.com',
        counterpartyName: 'Karan Sharma',
        category: 'Access Issue',
        severity: 'LOW',
        description: 'Building lift out of service, walked up 4 floors for high voltage check.',
        status: 'OPEN',
        createdAt: new Date().toISOString(),
        date: 'Today'
      }
    ];
    localStorage.setItem('rapid_repair_reports', JSON.stringify(initialReports));
    return initialReports;
  } catch (e) {
    return [];
  }
};

export const submitPlatformReport = (reportData) => {
  try {
    const reports = getPlatformReports();
    const newReport = {
      id: 'REP-' + Math.floor(1000 + Math.random() * 9000),
      bookingId: reportData.bookingId || 'RR-GENERAL',
      reporterRole: reportData.reporterRole || 'CUSTOMER',
      reporterName: reportData.reporterName || 'User',
      reporterEmail: reportData.reporterEmail || '',
      counterpartyName: reportData.counterpartyName || 'Specialist',
      category: reportData.category || 'General Concern',
      severity: reportData.severity || 'MEDIUM',
      description: reportData.description || '',
      photos: reportData.photos || [],
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      date: 'Just now'
    };
    reports.unshift(newReport);
    localStorage.setItem('rapid_repair_reports', JSON.stringify(reports));
    broadcastEvent('NEW_REPORT_SUBMITTED', { report: newReport });
    return newReport;
  } catch (e) {
    console.error('Failed to submit report', e);
    return null;
  }
};

export const updatePlatformReportStatus = (reportId, newStatus, adminNote = '') => {
  try {
    const reports = getPlatformReports();
    const idx = reports.findIndex(r => r.id === reportId);
    if (idx !== -1) {
      reports[idx].status = newStatus;
      if (adminNote) reports[idx].adminNote = adminNote;
      reports[idx].resolvedAt = new Date().toISOString();
      localStorage.setItem('rapid_repair_reports', JSON.stringify(reports));
      broadcastEvent('REPORT_STATUS_UPDATED', { report: reports[idx] });
      return reports[idx];
    }
    return null;
  } catch (e) {
    return null;
  }
};

// ====================================================
// EMERGENCY SOS DISPATCH SYSTEM
// ====================================================

export const triggerEmergencySos = (sosData) => {
  try {
    const sosRecord = {
      id: 'SOS-' + Date.now().toString().slice(-4),
      bookingId: sosData.bookingId || 'RR-EMERGENCY',
      triggeredBy: sosData.triggeredBy || 'User',
      role: sosData.role || 'CUSTOMER',
      coords: sosData.coords || [23.0305, 72.5075],
      address: sosData.address || 'Ahmedabad, Gujarat',
      details: sosData.details || 'Emergency Distress Beacon Activated',
      timestamp: new Date().toISOString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'ACTIVE_EMERGENCY'
    };

    // Auto log high priority SOS incident in reports for Admin Centre
    const reports = getPlatformReports();
    const sosIncident = {
      id: `DIS-${Math.floor(1000 + Math.random() * 9000)}`,
      bookingId: sosRecord.bookingId,
      reporterRole: sosRecord.role,
      reporterName: sosRecord.triggeredBy,
      reporterEmail: sosData.email || '',
      counterpartyName: sosData.counterpartyName || 'Counterparty',
      category: 'Level 1 Safety SOS',
      type: 'Level 1 Safety SOS',
      typeColor: 'text-crimson-light font-black animate-pulse',
      border: 'border-crimson shadow-[0_0_15px_rgba(213,0,0,0.3)]',
      worker: sosRecord.role === 'WORKER' ? sosRecord.triggeredBy : (sosData.counterpartyName || 'Assigned Worker'),
      customer: sosRecord.role === 'CUSTOMER' ? sosRecord.triggeredBy : (sosData.counterpartyName || 'Customer'),
      severity: 'CRITICAL',
      description: `🚨 SOS EMERGENCY DISTRESS SIGNAL TRIGGERED: Location coords: [${sosRecord.coords.join(', ')}] at ${sosRecord.address}. Incident Details: ${sosRecord.details}`,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      date: 'Today'
    };

    reports.unshift(sosIncident);
    localStorage.setItem('rapid_repair_reports', JSON.stringify(reports));

    broadcastEvent('EMERGENCY_SOS_TRIGGERED', { sos: sosRecord, incident: sosIncident });
    broadcastEvent('NEW_REPORT_SUBMITTED', { report: sosIncident });
    return sosRecord;
  } catch (e) {
    console.error('Failed to trigger emergency SOS', e);
    return null;
  }
};

// ====================================================
// DATE & EARNINGS UTILITIES
// ====================================================

export const isDateToday = (dateInput) => {
  if (!dateInput) return true;
  if (typeof dateInput === 'string') {
    const trimmed = dateInput.trim().toLowerCase();
    if (trimmed === 'today' || trimmed === 'just now' || trimmed.includes('min') || trimmed.includes('hour') || trimmed.includes('am') || trimmed.includes('pm')) {
      return true;
    }
    // Handle DD/MM/YYYY or DD/MM/YY
    const slashParts = trimmed.split('/');
    if (slashParts.length === 3) {
      const day = parseInt(slashParts[0], 10);
      const month = parseInt(slashParts[1], 10) - 1;
      let year = parseInt(slashParts[2], 10);
      if (year < 100) year += 2000;
      const now = new Date();
      return day === now.getDate() && month === now.getMonth() && year === now.getFullYear();
    }
    // Handle ISO / standard date string
    const d = new Date(dateInput);
    if (!isNaN(d.getTime())) {
      const now = new Date();
      return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
  } else if (typeof dateInput === 'number') {
    const d = new Date(dateInput);
    const now = new Date();
    return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }
  return true;
};

export const isDateThisMonth = (dateInput) => {
  if (!dateInput) return true;
  if (typeof dateInput === 'string') {
    const trimmed = dateInput.trim().toLowerCase();
    if (trimmed === 'today' || trimmed === 'yesterday' || trimmed === 'just now') return true;
    const slashParts = trimmed.split('/');
    if (slashParts.length === 3) {
      const month = parseInt(slashParts[1], 10) - 1;
      let year = parseInt(slashParts[2], 10);
      if (year < 100) year += 2000;
      const now = new Date();
      return month === now.getMonth() && year === now.getFullYear();
    }
    const d = new Date(dateInput);
    if (!isNaN(d.getTime())) {
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
  }
  return true;
};

// ====================================================
// WORKER WITHDRAWAL & WALLET MANAGEMENT
// ====================================================

export const getWorkerWithdrawals = (workerEmail) => {
  if (!workerEmail) return [];
  const key = `rapid_repair_worker_withdrawals_${workerEmail.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch (e) {
    return [];
  }
};

export const recordWorkerWithdrawal = (workerEmail, withdrawalData) => {
  if (!workerEmail) return null;
  const key = `rapid_repair_worker_withdrawals_${workerEmail.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
  try {
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    const newWithdrawal = {
      id: withdrawalData.id || `WD-${Date.now().toString().slice(-6)}`,
      amount: parseFloat(withdrawalData.amount) || 0,
      method: withdrawalData.method || 'UPI', // 'UPI' | 'BANK' | 'CARD'
      app: withdrawalData.app || 'Google Pay',
      destination: withdrawalData.destination || 'worker@okaxis',
      status: 'SETTLED',
      date: new Date().toLocaleDateString('en-GB'),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now(),
      referenceId: withdrawalData.referenceId || `IMPS-${Math.floor(100000000000 + Math.random() * 900000000000)}`
    };
    existing.unshift(newWithdrawal);
    localStorage.setItem(key, JSON.stringify(existing));
    broadcastEvent('WORKER_WITHDRAWAL_SETTLED', { workerEmail, withdrawal: newWithdrawal });
    return newWithdrawal;
  } catch (e) {
    console.error('Failed to record withdrawal', e);
    return null;
  }
};

// Calculate Complete Financial Breakdown for Worker
export const getWorkerFinancials = (workerEmail, workerName = '') => {
  try {
    const cleanEmail = (workerEmail || '').trim().toLowerCase();
    const cleanName = (workerName || '').trim().toLowerCase();
    const firstName = cleanName ? cleanName.split(' ')[0] : '';

    // 1. Get official receipts
    let allReceipts = [];
    try {
      allReceipts = JSON.parse(localStorage.getItem('rapid_repair_receipts') || '[]');
      if (!Array.isArray(allReceipts)) allReceipts = [];
    } catch (e) {
      allReceipts = [];
    }

    let workerReceipts = allReceipts.filter(r => {
      if (!r) return false;
      const rEmail = (r.technicianEmail || '').toLowerCase();
      const rTech = (r.technician || '').toLowerCase();
      const mEmail = cleanEmail && (rEmail === cleanEmail || (firstName && rEmail.includes(firstName)));
      const mName = cleanName && rTech === cleanName;
      return Boolean(mEmail || mName);
    });

    // 2. Check completed active orders to synthesize any missing receipts
    try {
      const allOrders = JSON.parse(localStorage.getItem('rapid_repair_active_orders') || '[]');
      if (Array.isArray(allOrders)) {
        const completedOrders = allOrders.filter(o => {
          if (!o) return false;
          const isCompleted = o.status === 'COMPLETED' || Boolean(o.paymentSettled);
          const oEmail = (o.workerEmail || o.assignedWorker?.email || '').toLowerCase();
          const oName = (o.assignedWorker?.name || o.technician || '').toLowerCase();
          const mEmail = cleanEmail && oEmail === cleanEmail;
          const mName = cleanName && oName === cleanName;
          return isCompleted && (mEmail || mName);
        });

        completedOrders.forEach(o => {
          const alreadyHasReceipt = workerReceipts.some(r => r && r.bookingId === o.bookingId);
          if (!alreadyHasReceipt) {
            const baseFee = parseFloat(o.baseCharge) || 450;
            const partsFee = parseFloat(o.partsCharge) || 0;
            const convenienceFee = parseFloat(o.convenienceFee) || 50;
            const total = parseFloat(o.totalCharge) || (baseFee + partsFee + convenienceFee);
            const workerNet = parseFloat((total - (baseFee * 0.12)).toFixed(2));
            const synthReceipt = {
              id: o.receiptId || `REC-${o.bookingId?.replace(/[^0-9]/g, '') || Date.now().toString().slice(-6)}`,
              bookingId: o.bookingId,
              customer: o.customerName || 'Customer',
              customerEmail: o.customerEmail || 'customer@rapidrepair.com',
              technician: workerName || o.assignedWorker?.name || 'Technician',
              technicianEmail: workerEmail || 'worker@rapidrepair.com',
              service: o.category || 'Repair Service',
              date: o.completedAt ? new Date(o.completedAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'),
              time: o.completedAt ? new Date(o.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Today',
              baseFee,
              partsFee,
              convenienceFee,
              discount: 0,
              total,
              mode: o.paymentMode || 'Instant UPI',
              status: 'PAID & SETTLED',
              workerNet,
              timestamp: o.completedAt ? new Date(o.completedAt).getTime() : Date.now()
            };
            workerReceipts.unshift(synthReceipt);
          }
        });
      }
    } catch (e) {}

    // 3. Compute Earnings Breakdown
    let dynamicEarnedAllTime = 0;
    let dynamicTodayEarned = 0;
    let dynamicThisMonthEarned = 0;

    workerReceipts.forEach(r => {
      if (!r) return;
      const net = parseFloat(r.workerNet || r.total || 0) || 0;
      dynamicEarnedAllTime += net;
      if (isDateToday(r.date || r.timestamp || r.completedAt)) {
        dynamicTodayEarned += net;
      }
      if (isDateThisMonth(r.date || r.timestamp || r.completedAt)) {
        dynamicThisMonthEarned += net;
      }
    });

    // 4. Get Withdrawals
    const withdrawals = getWorkerWithdrawals(workerEmail);
    const totalWithdrawn = (Array.isArray(withdrawals) ? withdrawals : []).reduce((sum, w) => sum + (parseFloat(w?.amount) || 0), 0);
    const availableBalance = Math.max(0, dynamicEarnedAllTime - totalWithdrawn);

    // 5. Build Unified Ledger
    const creditEntries = workerReceipts.map(r => ({
      id: r?.id || `TX-${Math.floor(1000 + Math.random() * 9000)}`,
      desc: `${r?.service || 'Diagnostic & Repair'} Job Payout`,
      amount: `+ ₹${(parseFloat(r?.workerNet || r?.total || 450)).toFixed(2)}`,
      status: 'SETTLED',
      time: r?.date || 'Today',
      rawTime: r?.timestamp || Date.now(),
      type: 'credit'
    }));

    const debitEntries = (Array.isArray(withdrawals) ? withdrawals : []).map(w => ({
      id: w?.id || `TX-${Math.floor(1000 + Math.random() * 9000)}`,
      desc: `Instant ${w?.method || 'UPI'} Payout to ${w?.app || 'Bank Account'} (${w?.destination || 'UPI'})`,
      amount: `- ₹${(parseFloat(w?.amount || 0)).toFixed(2)}`,
      status: 'SETTLED',
      time: `${w?.date || 'Today'} • ${w?.time || 'Just now'}`,
      rawTime: w?.timestamp || Date.now(),
      type: 'debit'
    }));

    const unifiedLedger = [...creditEntries, ...debitEntries].sort((a, b) => (b.rawTime || 0) - (a.rawTime || 0));

    return {
      receipts: workerReceipts,
      withdrawals: Array.isArray(withdrawals) ? withdrawals : [],
      totalEarnedAllTime: dynamicEarnedAllTime,
      todayEarned: dynamicTodayEarned,
      thisMonthEarned: dynamicThisMonthEarned,
      availableBalance,
      ledger: unifiedLedger
    };
  } catch (err) {
    console.error('Error calculating worker financials:', err);
    return {
      receipts: [],
      withdrawals: [],
      totalEarnedAllTime: 0,
      todayEarned: 0,
      thisMonthEarned: 0,
      availableBalance: 0,
      ledger: []
    };
  }
};

// Run initialization on file load
initializeSyncStorage();
