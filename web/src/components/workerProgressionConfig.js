// Configuration and rules engine for Worker Level, XP Progression, and Profile Management

export const LEVEL_TIERS = [
  {
    level: 1,
    title: 'Rookie Technician',
    tier: 'BRONZE',
    minXp: 0,
    maxXp: 499,
    badgeColor: 'border-orange-800 text-orange-400 bg-orange-950/40',
    icon: '🥉',
    commissionSplit: '88%',
    radarBonus: '+0 km',
    multiplier: '1.0x',
    perks: [
      'Standard dispatch matching',
      '88% payout share on all jobs',
      'Basic community safety coverage'
    ]
  },
  {
    level: 2,
    title: 'Certified Pro',
    tier: 'SILVER',
    minXp: 500,
    maxXp: 1199,
    badgeColor: 'border-zinc-500 text-zinc-300 bg-zinc-900/50',
    icon: '🥈',
    commissionSplit: '89%',
    radarBonus: '+2 km',
    multiplier: '1.05x',
    perks: [
      '+2 km Extended radar radius',
      '89% payout share',
      'Silver verified technician badge on customer map'
    ]
  },
  {
    level: 3,
    title: 'Advanced Specialist',
    tier: 'GOLD',
    minXp: 1200,
    maxXp: 2199,
    badgeColor: 'border-yellow-600 text-yellow-400 bg-yellow-950/40 shadow-[0_0_15px_rgba(202,138,4,0.25)]',
    icon: '🥇',
    commissionSplit: '91%',
    radarBonus: '+5 km',
    multiplier: '1.10x',
    perks: [
      'Priority dispatch matching queue',
      '91% payout share',
      '+5 km Radar extension & Tool warranty allowance'
    ]
  },
  {
    level: 4,
    title: 'Master Technician',
    tier: 'PLATINUM',
    minXp: 2200,
    maxXp: 3499,
    badgeColor: 'border-cyan-500 text-cyan-300 bg-cyan-950/40 shadow-[0_0_20px_rgba(6,182,212,0.3)]',
    icon: '💎',
    commissionSplit: '93%',
    radarBonus: '+8 km',
    multiplier: '1.15x',
    perks: [
      'Instant 0% fee UPI wallet settlement',
      '93% payout share',
      'Platinum Master Pro badge highlighted in search'
    ]
  },
  {
    level: 5,
    title: 'Elite Veteran Pro',
    tier: 'ELITE',
    minXp: 3500,
    maxXp: 4999,
    badgeColor: 'border-crimson-light text-white bg-crimson-dark/50 shadow-crimson-glow',
    icon: '⚡',
    commissionSplit: '95%',
    radarBonus: '+12 km',
    multiplier: '1.20x',
    perks: [
      'VIP Emergency dispatches assigned first',
      '95% payout share',
      '₹10 Lakh free accidental insurance coverage'
    ]
  },
  {
    level: 6,
    title: 'Grandmaster Legend',
    tier: 'LEGEND',
    minXp: 5000,
    maxXp: 99999,
    badgeColor: 'border-purple-500 text-purple-300 bg-purple-950/50 shadow-[0_0_25px_rgba(168,85,247,0.4)]',
    icon: '👑',
    commissionSplit: '98%',
    radarBonus: '+20 km',
    multiplier: '1.30x',
    perks: [
      'Maximum 98% payout split (2% platform commission only)',
      '0% platform commission on all tips & spare parts',
      'Rapid Repair Top 1% Hall of Fame recognition'
    ]
  }
];

export const XP_RULES = [
  // --- XP GAINS ---
  {
    id: 'gain_task_complete',
    type: 'GAIN',
    category: 'Job Performance',
    title: 'Complete User Task',
    desc: 'Successfully complete customer repair service with verified 4-digit OTP',
    xp: '+100 XP',
    amount: 100,
    icon: '🛠️',
    color: 'text-emerald-400',
    badge: 'bg-emerald-950/40 border-emerald-500/30'
  },
  {
    id: 'gain_review_5star',
    type: 'GAIN',
    category: 'User Reviews',
    title: '5-Star User Review',
    desc: 'Receive outstanding 5.0 rating & positive feedback from customer',
    xp: '+50 XP',
    amount: 50,
    icon: '⭐',
    color: 'text-amber-400',
    badge: 'bg-amber-950/40 border-amber-500/30'
  },
  {
    id: 'gain_review_4star',
    type: 'GAIN',
    category: 'User Reviews',
    title: '4-Star User Review',
    desc: 'Receive good 4.0 rating & satisfaction confirmation',
    xp: '+20 XP',
    amount: 20,
    icon: '👍',
    color: 'text-blue-400',
    badge: 'bg-blue-950/40 border-blue-500/30'
  },
  {
    id: 'gain_speed_arrival',
    type: 'GAIN',
    category: 'Punctuality',
    title: 'Rapid Arrival (<10 min)',
    desc: 'Arrive at customer premises under 10 minutes from acceptance',
    xp: '+25 XP',
    amount: 25,
    icon: '⚡',
    color: 'text-orange-400',
    badge: 'bg-orange-950/40 border-orange-500/30'
  },
  {
    id: 'gain_safety_checklist',
    type: 'GAIN',
    category: 'Safety Protocol',
    title: 'Zero-Incident Safety Check',
    desc: 'Adhere to all electrical/pipeline safety checklists without incident',
    xp: '+15 XP',
    amount: 15,
    icon: '🛡️',
    color: 'text-emerald-400',
    badge: 'bg-emerald-950/40 border-emerald-500/30'
  },

  // --- XP LOSSES / PENALTIES ---
  {
    id: 'loss_review_1star',
    type: 'LOSS',
    category: 'User Reviews',
    title: '1-Star Bad Review',
    desc: 'Customer left 1.0 rating due to poor fix, unprofessionalism, or messy workspace',
    xp: '-60 XP',
    amount: -60,
    icon: '👎',
    color: 'text-red-400',
    badge: 'bg-red-950/40 border-red-500/30'
  },
  {
    id: 'loss_review_2star',
    type: 'LOSS',
    category: 'User Reviews',
    title: '2-Star Poor Review',
    desc: 'Customer dissatisfaction with repair duration, attitude, or incomplete fix',
    xp: '-30 XP',
    amount: -30,
    icon: '⚠️',
    color: 'text-rose-400',
    badge: 'bg-rose-950/40 border-rose-500/30'
  },
  {
    id: 'loss_review_3star',
    type: 'LOSS',
    category: 'User Reviews',
    title: '3-Star Mediocre Review',
    desc: 'Average rating below platform excellence threshold',
    xp: '-10 XP',
    amount: -10,
    icon: '😐',
    color: 'text-zinc-400',
    badge: 'bg-zinc-900/60 border-zinc-700/30'
  },
  {
    id: 'loss_cancel_enroute',
    type: 'LOSS',
    category: 'Cancellation',
    title: 'Cancelled Request En Route',
    desc: 'Technician cancels assignment after accepting and moving towards the customer',
    xp: '-75 XP',
    amount: -75,
    icon: '🚫',
    color: 'text-red-500',
    badge: 'bg-red-950/50 border-red-600/40'
  },
  {
    id: 'loss_no_show',
    type: 'LOSS',
    category: 'Attendance & Reliability',
    title: 'Did Not Arrive / No-Show',
    desc: 'Technician failed to arrive at customer premises without prior notification',
    xp: '-120 XP',
    amount: -120,
    icon: '🚷',
    color: 'text-red-600',
    badge: 'bg-red-950/60 border-red-500/50'
  },
  {
    id: 'loss_customer_complaint',
    type: 'LOSS',
    category: 'Dispute & Quality',
    title: 'Customer Cancellation (Poor Job)',
    desc: 'Customer cancelled ticket due to long delay, incorrect tools, or safety concern',
    xp: '-80 XP',
    amount: -80,
    icon: '❌',
    color: 'text-orange-500',
    badge: 'bg-orange-950/50 border-orange-500/40'
  }
];

export const PRESET_AVATARS = [
  {
    id: 'av_honey',
    name: 'Honey Singh (Master Pro)',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80'
  },
  {
    id: 'av_alex',
    name: 'Alex Guru (Elite Tech)',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=80'
  },
  {
    id: 'av_rajesh',
    name: 'Rajesh Kumar (Specialist)',
    url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&h=200&q=80'
  },
  {
    id: 'av_priya',
    name: 'Priya Patel (HVAC Master)',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80'
  },
  {
    id: 'av_vikram',
    name: 'Vikram Star (Wireman)',
    url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&h=200&q=80'
  },
  {
    id: 'av_arjun',
    name: 'Arjun Master (Plumber)',
    url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&h=200&q=80'
  }
];

export const DEFAULT_WORKER_PROFILE = {
  fullName: 'Honey Singh',
  email: 'honeysingh@rapidrepair.in',
  phone: '+91 98765 43210',
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80',
  serviceCategory: 'Electrical Specialist (Mains, Switches, Circuits)',
  workshopAddress: 'Shop #12, Rapid Pro Hub, SG Highway, Ahmedabad',
  yearsExperience: '6',
  bio: 'Certified Master Electrician & HVAC specialist with 6+ years experience in heavy load circuits, distribution boxes, and emergency breakdown responses.',
  licenseNumber: 'GJ-ELEC-2024-9981'
};

export const INITIAL_XP_LEDGER = [
  {
    id: 'xpl_1',
    timestamp: 'Today, 10:45 AM',
    delta: 100,
    type: 'TASK_COMPLETE',
    reason: 'Completed User Task #RR-8891 (AC Gas Leak Repair)',
    resultingXp: 3450,
    customer: 'V. Raman'
  },
  {
    id: 'xpl_2',
    timestamp: 'Today, 10:48 AM',
    delta: 50,
    type: 'REVIEW_5STAR',
    reason: '5-Star Customer Review: "Fastest electrician dispatch I have experienced"',
    resultingXp: 3350,
    customer: 'V. Raman'
  },
  {
    id: 'xpl_3',
    timestamp: 'Today, 09:12 AM',
    delta: 25,
    type: 'SPEED_ARRIVAL',
    reason: 'Punctuality Bonus: Arrived on site in 6 mins (< 10 min threshold)',
    resultingXp: 3300,
    customer: 'V. Raman'
  },
  {
    id: 'xpl_4',
    timestamp: 'Yesterday, 02:45 PM',
    delta: 100,
    type: 'TASK_COMPLETE',
    reason: 'Completed User Task #RR-8892 (Main MCB Spark Replacement)',
    resultingXp: 3275,
    customer: 'S. Kulkarni'
  },
  {
    id: 'xpl_5',
    timestamp: 'Yesterday, 02:50 PM',
    delta: 50,
    type: 'REVIEW_5STAR',
    reason: '5-Star Customer Review: "Identified fault in 2 mins, highly recommended"',
    resultingXp: 3175,
    customer: 'S. Kulkarni'
  },
  {
    id: 'xpl_6',
    timestamp: '3 days ago',
    delta: -60,
    type: 'BAD_REVIEW',
    reason: '1-Star Review Penalty on ticket #RR-8410: Customer complained of wire scraps left behind',
    resultingXp: 3125,
    customer: 'K. Patel'
  },
  {
    id: 'xpl_7',
    timestamp: '5 days ago',
    delta: -75,
    type: 'CANCEL_ENROUTE',
    reason: 'Cancellation Penalty: Technician cancelled dispatch after moving towards user (Road Blockage)',
    resultingXp: 3185,
    customer: 'M. Sharma'
  },
  {
    id: 'xpl_8',
    timestamp: '1 week ago',
    delta: 100,
    type: 'TASK_COMPLETE',
    reason: 'Completed User Task #RR-8893 (Water Heater Short Circuit)',
    resultingXp: 3260,
    customer: 'A. Singhania'
  }
];

export const calculateLevelInfo = (xpInput) => {
  const currentXp = Math.max(0, parseInt(xpInput, 10) || 0);
  
  for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
    const tier = LEVEL_TIERS[i];
    if (currentXp >= tier.minXp) {
      const isMaxLevel = i === LEVEL_TIERS.length - 1;
      const nextTier = isMaxLevel ? null : LEVEL_TIERS[i + 1];
      
      const xpInCurrentLevel = currentXp - tier.minXp;
      const xpNeededForCurrentLevel = isMaxLevel ? 2000 : (tier.maxXp - tier.minXp + 1);
      const progressPercent = isMaxLevel 
        ? 100 
        : Math.min(100, Math.max(0, Math.round((xpInCurrentLevel / xpNeededForCurrentLevel) * 100)));
      
      const xpToNextLevel = isMaxLevel ? 0 : Math.max(0, (nextTier ? nextTier.minXp : tier.maxXp) - currentXp);
      
      return {
        ...tier,
        currentXp,
        progressPercent,
        xpInCurrentLevel,
        xpNeededForCurrentLevel,
        xpToNextLevel,
        nextLevelNumber: nextTier?.level || tier.level,
        nextLevelTitle: nextTier?.title || 'Grandmaster (Max Rank)',
        nextLevelMinXp: nextTier?.minXp || tier.maxXp,
        isMaxLevel
      };
    }
  }

  // Fallback to Level 1
  return {
    ...LEVEL_TIERS[0],
    currentXp: 0,
    progressPercent: 0,
    xpInCurrentLevel: 0,
    xpNeededForCurrentLevel: 500,
    xpToNextLevel: 500,
    nextLevelNumber: 2,
    nextLevelTitle: LEVEL_TIERS[1].title,
    nextLevelMinXp: 500,
    isMaxLevel: false
  };
};
