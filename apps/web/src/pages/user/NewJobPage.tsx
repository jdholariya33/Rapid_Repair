import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapPin, X } from 'lucide-react';
import toast from 'react-hot-toast';
import AppShell from '../../components/layout/AppShell';
import { jobsApi } from '../../lib/api';
import { getSocket } from '../../lib/socket';

const CATEGORIES = [
  { id: 'PLUMBING', icon: '🔧', label: 'Plumbing' },
  { id: 'ELECTRICAL', icon: '⚡', label: 'Electrical' },
  { id: 'HOUSE_CLEANING', icon: '🏠', label: 'House Cleaning' },
  { id: 'AC_CLEANING', icon: '❄️', label: 'AC Repair' },
  { id: 'SOFA_CLEANING', icon: '🛋️', label: 'Sofa Cleaning' },
  { id: 'GARDEN_CLEANING', icon: '🌿', label: 'Garden Cleaning' },
  { id: 'GENERAL_REPAIR', icon: '🔨', label: 'General Repair' },
  { id: 'OTHER', icon: '❓', label: 'Other' },
];

const schema = z.object({
  category: z.string().min(1, 'Select a category'),
  customCategory: z.string().optional(),
  title: z.string().min(5, 'Describe the issue briefly'),
  description: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

type SearchStatus = 'idle' | 'searching' | 'accepted' | 'failed';

export default function NewJobPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultCategory = searchParams.get('category') || '';

  const [step, setStep] = useState(1);
  const [searchStatus, setSearchStatus] = useState<SearchStatus>('idle');
  const [searchRadius, setSearchRadius] = useState(2);
  const [assignedWorker, setAssignedWorker] = useState<any>(null);
  const [jobId, setJobId] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState('');

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { category: defaultCategory },
  });

  const selectedCategory = watch('category');

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setLocationError('Location access denied. Please enable it in browser settings.')
      );
    }
  }, []);

  // Socket listeners for job matching updates
  useEffect(() => {
    if (searchStatus !== 'searching') return;
    const socket = getSocket();

    socket.on('search:radius_updated', ({ radiusKm }: { radiusKm: number }) => {
      setSearchRadius(radiusKm);
    });

    socket.on('job:worker_assigned', (worker: any) => {
      setAssignedWorker(worker);
      setSearchStatus('accepted');
    });

    socket.on('job:no_workers_found', () => {
      setSearchStatus('failed');
    });

    return () => {
      socket.off('search:radius_updated');
      socket.off('job:worker_assigned');
      socket.off('job:no_workers_found');
    };
  }, [searchStatus]);

  async function onSubmit(data: FormData) {
    if (!location) {
      toast.error('Location required to find nearby workers');
      return;
    }
    try {
      const res = await jobsApi.create({
        ...data,
        userLat: location.lat,
        userLng: location.lng,
        address: 'Current Location',
      });
      setJobId(res.data.jobId);
      setSearchStatus('searching');
      setStep(2);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create job request');
    }
  }

  async function cancelJob() {
    if (jobId) await jobsApi.cancel(jobId).catch(() => {});
    navigate('/dashboard');
  }

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto pb-24 md:pb-8">
        <AnimatePresence mode="wait">

          {/* ── STEP 1: Fill form ── */}
          {step === 1 && (
            <motion.div key="form"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="flex items-center gap-3 mb-8">
                <button onClick={() => navigate('/dashboard')} className="p-2 glass rounded-xl hover:border-brand-500/40">
                  <X size={18} />
                </button>
                <div>
                  <h1 className="text-2xl font-bold">New Job Request</h1>
                  <p className="text-gray-400 text-sm">Broadcast to nearby workers instantly</p>
                </div>
              </div>

              {/* Location status */}
              <div className={`flex items-center gap-3 p-4 rounded-xl mb-6 ${
                location ? 'bg-green-500/10 border border-green-500/20' :
                locationError ? 'bg-red-500/10 border border-red-500/20' :
                'bg-yellow-500/10 border border-yellow-500/20'}`}>
                <MapPin size={18} className={location ? 'text-green-400' : locationError ? 'text-red-400' : 'text-yellow-400'} />
                <span className="text-sm">
                  {location ? '📍 Location detected — workers will be matched nearby' :
                   locationError ? locationError :
                   'Detecting your location...'}
                </span>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">Service Category</label>
                  <div className="grid grid-cols-4 gap-3">
                    {CATEGORIES.map(cat => (
                      <button key={cat.id} type="button"
                        onClick={() => setValue('category', cat.id)}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all
                          ${selectedCategory === cat.id
                            ? 'bg-brand-600/30 border-brand-500 text-white'
                            : 'glass border-border text-gray-400 hover:border-brand-500/40 hover:text-white'}`}>
                        <span className="text-2xl">{cat.icon}</span>
                        <span className="text-xs text-center leading-tight">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                  {errors.category && <p className="text-red-400 text-sm mt-2">{errors.category.message}</p>}
                </div>

                {selectedCategory === 'OTHER' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Describe the service needed</label>
                    <input {...register('customCategory')} placeholder="e.g. Water heater installation" className="input-field" />
                  </div>
                )}

                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Issue Summary</label>
                  <input {...register('title')} placeholder="e.g. Kitchen sink is leaking under cabinet" className="input-field" />
                  {errors.title && <p className="text-red-400 text-sm mt-1">{errors.title.message}</p>}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Details <span className="text-gray-500">(optional)</span>
                  </label>
                  <textarea {...register('description')}
                    rows={3}
                    placeholder="Any extra details that help the worker prepare..."
                    className="input-field resize-none" />
                </div>

                <button type="submit" disabled={isSubmitting || !location} className="btn-primary w-full py-4 text-base">
                  {isSubmitting ? 'Submitting...' : '📡 Broadcast to Nearby Workers'}
                </button>
              </form>
            </motion.div>
          )}

          {/* ── STEP 2: Searching ── */}
          {step === 2 && searchStatus === 'searching' && (
            <motion.div key="searching"
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center min-h-[70vh] text-center gap-8">

              {/* Radar animation */}
              <div className="relative w-48 h-48 flex items-center justify-center">
                {[1, 2, 3].map(i => (
                  <motion.div key={i}
                    className="absolute rounded-full border border-brand-500/40"
                    animate={{ scale: [1, 2.5], opacity: [0.6, 0] }}
                    transition={{ repeat: Infinity, duration: 2.5, delay: i * 0.8, ease: 'easeOut' }}
                    style={{ width: 60, height: 60 }}
                  />
                ))}
                <div className="w-16 h-16 bg-brand-600/30 border-2 border-brand-500 rounded-full
                                flex items-center justify-center text-3xl z-10">
                  📡
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-2">Finding Workers...</h2>
                <p className="text-gray-400">Searching within <span className="text-brand-400 font-bold">{searchRadius} km</span> of your location</p>
                <p className="text-gray-500 text-sm mt-1">Radius expands automatically if needed</p>
              </div>

              {/* Radius stages indicator */}
              <div className="flex gap-3">
                {[2, 5, 10, 20].map(r => (
                  <div key={r} className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                    searchRadius >= r ? 'bg-brand-600 text-white' : 'glass text-gray-500'}`}>
                    {r}km
                  </div>
                ))}
              </div>

              <button onClick={cancelJob} className="btn-secondary px-8 py-3">
                Cancel Request
              </button>
            </motion.div>
          )}

          {/* ── STEP 2: Worker Accepted ── */}
          {step === 2 && searchStatus === 'accepted' && assignedWorker && (
            <motion.div key="accepted"
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center min-h-[70vh] text-center gap-6">

              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: 3, duration: 0.4 }}
                className="w-24 h-24 bg-green-500/20 border-2 border-green-500 rounded-full
                           flex items-center justify-center text-5xl">
                ✅
              </motion.div>

              <div>
                <h2 className="text-2xl font-bold text-green-400 mb-2">Worker Found!</h2>
                <p className="text-gray-300 text-lg font-semibold">{assignedWorker.workerName}</p>
                <div className="flex items-center justify-center gap-1 mt-1">
                  {[1,2,3,4,5].map(s => (
                    <span key={s} className={s <= Math.round(assignedWorker.workerRating) ? 'text-yellow-400' : 'text-gray-600'}>★</span>
                  ))}
                  <span className="text-gray-400 text-sm ml-1">{assignedWorker.workerRating}</span>
                </div>
              </div>

              <div className="glass rounded-2xl p-5 w-full max-w-sm">
                <p className="text-gray-400 text-sm mb-1">Estimated arrival</p>
                <p className="text-2xl font-bold text-brand-300">{assignedWorker.estimatedArrival || '~15 mins'}</p>
              </div>

              <button onClick={() => navigate('/dashboard')} className="btn-primary px-10 py-4">
                Go to Dashboard
              </button>
            </motion.div>
          )}

          {/* ── STEP 2: Failed ── */}
          {step === 2 && searchStatus === 'failed' && (
            <motion.div key="failed"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center min-h-[70vh] text-center gap-6">
              <div className="text-6xl">😔</div>
              <h2 className="text-2xl font-bold">No Workers Found</h2>
              <p className="text-gray-400 max-w-sm">
                No available workers in your area right now. Try again shortly or check our self-help guides.
              </p>
              <div className="flex gap-4">
                <button onClick={() => { setStep(1); setSearchStatus('idle'); setSearchRadius(2); }}
                  className="btn-primary px-8 py-3">Try Again</button>
                <button onClick={() => navigate('/self-help')} className="btn-secondary px-8 py-3">Self-Help Guides</button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </AppShell>
  );
}
