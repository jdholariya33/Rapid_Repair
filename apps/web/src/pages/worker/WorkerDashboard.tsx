import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Power, MapPin, Star, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import AppShell from '../../components/layout/AppShell';
import { workersApi } from '../../lib/api';
import { getSocket } from '../../lib/socket';
import { useAuthStore } from '../../store/authStore';

interface IncomingOffer {
  jobId: string;
  category: string;
  description: string;
  approximateArea: string;
  estimatedDistance: string;
  expiresIn: number;
}

export default function WorkerDashboard() {
  const { user } = useAuthStore();
  const [isOnline, setIsOnline] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [incomingOffer, setIncomingOffer] = useState<IncomingOffer | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [todayEarnings, setTodayEarnings] = useState(0);
  const [todayJobs, setTodayJobs] = useState(0);
  const [activeJobAddress, setActiveJobAddress] = useState('');

  // Location tracking
  const sendLocation = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      workersApi.updateLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        .catch(() => {});
    });
  }, []);

  // Send location every 30s when online
  useEffect(() => {
    if (!isOnline) return;
    sendLocation();
    const interval = setInterval(sendLocation, 30000);
    return () => clearInterval(interval);
  }, [isOnline, sendLocation]);

  // Socket listeners
  useEffect(() => {
    const socket = getSocket();

    socket.on('job:new_offer', (offer: IncomingOffer) => {
      setIncomingOffer(offer);
      setCountdown(offer.expiresIn);
    });

    socket.on('job:address_revealed', ({ address }: { address: string }) => {
      setActiveJobAddress(address);
      setIncomingOffer(null);
      toast.success('Job accepted! Address revealed.');
    });

    return () => {
      socket.off('job:new_offer');
      socket.off('job:address_revealed');
    };
  }, []);

  // Countdown timer for offer
  useEffect(() => {
    if (!incomingOffer || countdown <= 0) return;
    if (countdown === 0) { setIncomingOffer(null); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, incomingOffer]);

  async function toggleOnline() {
    setTogglingStatus(true);
    const newStatus = isOnline ? 'OFFLINE' : 'ONLINE';
    try {
      await workersApi.updateStatus({ status: newStatus });
      setIsOnline(!isOnline);
      toast.success(newStatus === 'ONLINE' ? '🟢 You are now online' : '⚫ You are now offline');
      if (newStatus === 'ONLINE') sendLocation();
    } catch {
      toast.error('Failed to update status');
    } finally {
      setTogglingStatus(false);
    }
  }

  async function respondToOffer(response: 'ACCEPTED' | 'DECLINED') {
    if (!incomingOffer) return;
    try {
      await workersApi.respondToOffer({ jobId: incomingOffer.jobId, response });
      if (response === 'DECLINED') {
        setIncomingOffer(null);
        toast('Job declined');
      }
    } catch {
      toast.error('Failed to respond. Please try again.');
    }
  }

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto pb-24 md:pb-8 space-y-6">

        {/* Greeting + Online Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              Hi, <span className="text-gradient">{user?.fullName?.split(' ')[0]}</span> 👋
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              {isOnline ? 'You are visible to customers' : 'Go online to receive job requests'}
            </p>
          </div>

          {/* Online/Offline toggle */}
          <motion.button
            onClick={toggleOnline}
            disabled={togglingStatus}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-3 px-5 py-3 rounded-2xl font-bold text-sm transition-all
              ${isOnline
                ? 'bg-green-500/20 border border-green-500/50 text-green-400 hover:bg-green-500/30'
                : 'glass border-border text-gray-400 hover:border-brand-500/40'}`}
          >
            <Power size={18} />
            {togglingStatus ? '...' : isOnline ? 'ONLINE' : 'OFFLINE'}
            <div className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-green-400 animate-pulse' : 'bg-gray-600'}`} />
          </motion.button>
        </div>

        {/* Earnings summary */}
        <div className="grid grid-cols-2 gap-4">
          <div className="card">
            <p className="text-gray-400 text-sm mb-1">Today's Earnings</p>
            <motion.p
              className="text-3xl font-bold text-brand-300"
              key={todayEarnings}
              animate={{ scale: [1.1, 1] }}
            >
              RM {todayEarnings.toFixed(2)}
            </motion.p>
          </div>
          <div className="card">
            <p className="text-gray-400 text-sm mb-1">Jobs Today</p>
            <p className="text-3xl font-bold">{todayJobs}</p>
          </div>
        </div>

        {/* Active job address revealed */}
        <AnimatePresence>
          {activeJobAddress && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="p-5 bg-green-500/10 border border-green-500/30 rounded-2xl"
            >
              <div className="flex items-center gap-3 mb-2">
                <MapPin size={18} className="text-green-400" />
                <span className="font-semibold text-green-400">Customer Address Revealed</span>
              </div>
              <p className="text-white font-medium">{activeJobAddress}</p>
              <button className="btn-primary mt-4 w-full py-3 text-sm">
                🗺️ Open Navigation
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Incoming offer */}
        <AnimatePresence>
          {incomingOffer && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative overflow-hidden rounded-2xl border-2 border-brand-500/60
                         bg-gradient-to-br from-brand-900/40 to-card p-6"
            >
              {/* Pulsing border */}
              <motion.div
                className="absolute inset-0 rounded-2xl border-2 border-brand-400/30"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              />

              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <span className="text-xs font-bold text-brand-400 uppercase tracking-wider">
                      📡 New Job Request
                    </span>
                    <h3 className="text-xl font-bold mt-1">
                      {incomingOffer.category.replace(/_/g,' ')}
                    </h3>
                  </div>
                  {/* Countdown */}
                  <div className={`flex flex-col items-center px-4 py-2 rounded-xl
                    ${countdown <= 10 ? 'bg-red-500/20 border border-red-500/40' : 'glass'}`}>
                    <Clock size={14} className={countdown <= 10 ? 'text-red-400' : 'text-gray-400'} />
                    <span className={`text-2xl font-black ${countdown <= 10 ? 'text-red-400' : 'text-white'}`}>
                      {countdown}s
                    </span>
                  </div>
                </div>

                <p className="text-gray-300 text-sm mb-3">
                  {incomingOffer.description || 'No additional details provided.'}
                </p>

                <div className="flex items-center gap-4 mb-5 text-sm">
                  <div className="flex items-center gap-1.5 text-gray-400">
                    <MapPin size={14} />
                    <span>{incomingOffer.approximateArea}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-brand-400 font-medium">
                    <span>📍 {incomingOffer.estimatedDistance}</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-700/50 rounded-full h-1.5 mb-5">
                  <motion.div
                    className="h-1.5 rounded-full bg-brand-500"
                    initial={{ width: '100%' }}
                    animate={{ width: '0%' }}
                    transition={{ duration: incomingOffer.expiresIn, ease: 'linear' }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => respondToOffer('DECLINED')}
                    className="btn-secondary py-4 text-base"
                  >
                    ✗ Decline
                  </button>
                  <button
                    onClick={() => respondToOffer('ACCEPTED')}
                    className="btn-primary py-4 text-base"
                  >
                    ✓ Accept
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Idle state when online */}
        {isOnline && !incomingOffer && !activeJobAddress && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-16 gap-4 text-center"
          >
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-green-500/10 border border-green-500/30
                              flex items-center justify-center text-4xl">
                📡
              </div>
              {[1,2,3].map(i => (
                <motion.div key={i}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                             rounded-full border border-green-500/20"
                  animate={{ scale: [1, 2.5], opacity: [0.4, 0] }}
                  transition={{ repeat: Infinity, duration: 3, delay: i * 1 }}
                  style={{ width: 80, height: 80 }}
                />
              ))}
            </div>
            <p className="text-gray-400 font-medium">Waiting for job requests...</p>
            <p className="text-gray-600 text-sm">You'll get a notification when a customer needs you</p>
          </motion.div>
        )}

        {/* Offline prompt */}
        {!isOnline && (
          <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
            <div className="w-20 h-20 rounded-full glass border-border flex items-center justify-center text-4xl">
              😴
            </div>
            <p className="text-gray-400 font-medium">You are currently offline</p>
            <p className="text-gray-600 text-sm">Tap the OFFLINE button above to start receiving jobs</p>
          </div>
        )}

        {/* Rating summary */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Your Rating</p>
              <div className="flex items-center gap-2 mt-1">
                <Star size={20} className="text-yellow-400 fill-yellow-400" />
                <span className="text-2xl font-bold">4.8</span>
                <span className="text-gray-500 text-sm">(24 reviews)</span>
              </div>
            </div>
            <div className="text-4xl">⭐</div>
          </div>
        </div>

      </div>
    </AppShell>
  );
}
