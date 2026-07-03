import { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Float } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import FloatingCity from '../components/3d/FloatingCity';
import * as THREE from 'three';

function RotatingScene() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });
  return (
    <group ref={groupRef}>
      <FloatingCity />
    </group>
  );
}

// ── Rotating taglines (replaces "Like Uber" sentence) ──────────────────────
const TAGLINES = [
  'Tap once. A skilled professional is on their way.',
  'Real-time matching — pros reach you in minutes.',
  'Verified experts for every corner of your home.',
  'No waiting, no scheduling — get help right now.',
  'Your home emergency handled, fast and reliably.',
  'Browse nearby pros or let our system find the best match.',
];

function RotatingTagline() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % TAGLINES.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-14 flex items-center overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.p
          key={index}
          className="text-gray-300 text-lg lg:text-xl leading-relaxed"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        >
          {TAGLINES[index]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

const SERVICES = [
  { icon: '🔧', label: 'Plumbing' },
  { icon: '⚡', label: 'Electrical' },
  { icon: '🏠', label: 'Cleaning' },
  { icon: '❄️', label: 'AC Repair' },
  { icon: '🛋️', label: 'Sofa Clean' },
  { icon: '🌿', label: 'Gardening' },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface overflow-hidden">

      {/* ── Hero Section ── */}
      <section className="relative h-screen flex items-center">

        {/* 3D Canvas — boosted lights for visibility */}
        <div className="absolute inset-0 z-0">
          <Canvas
            camera={{ position: [0, 3, 7], fov: 50 }}
            gl={{ antialias: true, alpha: true }}
            shadows
          >
            <Suspense fallback={null}>
              {/* More ambient so buildings are clearly visible */}
              <ambientLight intensity={1.2} />
              <directionalLight position={[5, 10, 5]} intensity={2.5} castShadow />
              {/* Brighter accent lights */}
              <pointLight position={[-5, 5, -5]} color="#6366f1" intensity={8} />
              <pointLight position={[5, 2, 5]} color="#818cf8" intensity={6} />
              <pointLight position={[0, 6, 0]} color="#ffffff" intensity={3} />
              {/* More stars, higher factor for visibility */}
              <Stars radius={80} depth={40} count={6000} factor={7} saturation={0.5} fade />
              <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
                <RotatingScene />
              </Float>
              <OrbitControls
                enableZoom={false}
                enablePan={false}
                autoRotate
                autoRotateSpeed={0.4}
                maxPolarAngle={Math.PI / 2.2}
                minPolarAngle={Math.PI / 4}
              />
            </Suspense>
          </Canvas>
          {/* Slightly softer overlay so 3D is more visible */}
          <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/60 to-transparent" />
        </div>

        {/* Hero Text */}
        <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-12 w-full">
          <div className="max-w-xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <span className="inline-block glass text-brand-400 text-sm font-semibold px-4 py-2 rounded-full mb-6 border border-brand-500/30">
                ⚡ Real-Time Home Services
              </span>
            </motion.div>

            <motion.h1
              className="text-5xl lg:text-7xl font-extrabold leading-tight mb-6"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Fix It <span className="text-gradient">Fast.</span>
              <br />
              Find a Pro
              <br />
              <span className="text-gradient">Instantly.</span>
            </motion.h1>

            {/* Rotating taglines — no competitor names */}
            <motion.div
              className="mb-10"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <RotatingTagline />
            </motion.div>

            <motion.div
              className="flex flex-col sm:flex-row gap-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              <button
                onClick={() => navigate('/register')}
                className="btn-primary text-lg px-8 py-4"
              >
                🏠 Get Help Now
              </button>
              <button
                onClick={() => navigate('/register?role=WORKER')}
                className="btn-secondary text-lg px-8 py-4"
              >
                🔧 Join as a Worker
              </button>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-500 text-sm"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <span>Scroll to explore</span>
          <div className="w-px h-8 bg-gradient-to-b from-gray-500 to-transparent" />
        </motion.div>
      </section>

      {/* ── Services Section ── */}
      <section className="py-24 px-6 max-w-6xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl font-bold mb-4">All Your Home Needs</h2>
          <p className="text-gray-400 text-lg">From a leaky tap to a full electrical rewire — we've got you covered.</p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {SERVICES.map((s, i) => (
            <motion.div
              key={s.label}
              className="card text-center cursor-pointer group"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.05, y: -4 }}
              onClick={() => navigate('/register')}
            >
              <div className="text-4xl mb-3">{s.icon}</div>
              <p className="text-sm font-medium text-gray-300 group-hover:text-white">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-24 px-6 bg-card/30">
        <div className="max-w-6xl mx-auto">
          <motion.h2
            className="text-4xl font-bold text-center mb-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            How It Works
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Describe Your Problem', desc: 'Select a service category and describe the issue. Add photos if needed.', icon: '📝' },
              { step: '02', title: 'Workers Notified Instantly', desc: 'Nearby professionals receive your request in real-time and compete to assist you.', icon: '📡' },
              { step: '03', title: 'Pro Arrives & Fixes It', desc: 'Your matched worker gets directions to you. Pay only on completion.', icon: '✅' },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                className="card relative overflow-hidden"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
              >
                <div className="absolute top-4 right-4 text-6xl font-black text-brand-900/50">{item.step}</div>
                <div className="text-5xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-gray-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto"
        >
          <h2 className="text-4xl font-bold mb-6">Ready to get started?</h2>
          <p className="text-gray-400 mb-10 text-lg">Join thousands of homeowners and skilled workers on Rapid Repair.</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <button onClick={() => navigate('/register')} className="btn-primary text-lg px-10 py-4">
              Sign Up Free
            </button>
            <button onClick={() => navigate('/login')} className="btn-secondary text-lg px-10 py-4">
              I have an account
            </button>
          </div>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border py-8 px-6 text-center text-gray-500 text-sm">
        <p>© 2026 Rapid Repair. Built for speed, built for trust.</p>
      </footer>
    </div>
  );
}
