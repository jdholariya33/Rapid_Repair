import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, ChevronRight, Star, Clock, CheckCircle, Wrench, Zap, Wind, Sofa, Leaf, Hammer, HelpCircle, Sparkles } from 'lucide-react';
import AppShell from '../../components/layout/AppShell';
import { useAuthStore } from '../../store/authStore';

const SERVICES = [
  { id:'PLUMBING',        icon: Wrench,  emoji:'🔧', label:'Plumbing',      color:'bg-blue-500/15 border-blue-500/30 hover:border-blue-400/60',       glow:'group-hover:text-blue-400' },
  { id:'ELECTRICAL',      icon: Zap,     emoji:'⚡', label:'Electrical',    color:'bg-yellow-500/15 border-yellow-500/30 hover:border-yellow-400/60',   glow:'group-hover:text-yellow-400' },
  { id:'HOUSE_CLEANING',  icon: Sparkles,emoji:'🏠', label:'Home Cleaning', color:'bg-green-500/15 border-green-500/30 hover:border-green-400/60',      glow:'group-hover:text-green-400' },
  { id:'AC_CLEANING',     icon: Wind,    emoji:'❄️', label:'AC Repair',     color:'bg-cyan-500/15 border-cyan-500/30 hover:border-cyan-400/60',         glow:'group-hover:text-cyan-400' },
  { id:'SOFA_CLEANING',   icon: Sofa,    emoji:'🛋️', label:'Sofa Cleaning', color:'bg-purple-500/15 border-purple-500/30 hover:border-purple-400/60',   glow:'group-hover:text-purple-400' },
  { id:'GARDEN_CLEANING', icon: Leaf,    emoji:'🌿', label:'Gardening',     color:'bg-emerald-500/15 border-emerald-500/30 hover:border-emerald-400/60', glow:'group-hover:text-emerald-400' },
  { id:'GENERAL_REPAIR',  icon: Hammer,  emoji:'🔨', label:'General Repair',color:'bg-orange-500/15 border-orange-500/30 hover:border-orange-400/60',   glow:'group-hover:text-orange-400' },
  { id:'OTHER',           icon: HelpCircle,emoji:'❓',label:'Other',         color:'bg-gray-500/15 border-gray-500/30 hover:border-gray-400/60',          glow:'group-hover:text-gray-400' },
];

const QUICK_TIPS = [
  { emoji:'💡', title:'Replace a light bulb safely',      time:'2 min', difficulty:'Easy'   },
  { emoji:'🚿', title:'Unclog a slow drain',              time:'5 min', difficulty:'Easy'   },
  { emoji:'❄️', title:'AC not cooling — quick checks',    time:'3 min', difficulty:'Easy'   },
  { emoji:'🔌', title:'Reset a tripped circuit breaker',  time:'2 min', difficulty:'Easy'   },
];

const STATS = [
  { label:'Verified Workers', value:'2,400+', icon:'👷' },
  { label:'Jobs Completed',   value:'18,500+',icon:'✅' },
  { label:'Cities Covered',   value:'85+',    icon:'📍' },
  { label:'Avg Response',     value:'< 8 min',icon:'⚡' },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function UserDashboard() {
  const { user } = useAuthStore();
  const navigate  = useNavigate();
  const firstName = user?.fullName?.split(' ')[0] || 'there';

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-8 pb-28 md:pb-10">

        {/* ── Hero greeting ─────────────────────────────────────────── */}
        <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}}
          className="pt-2">
          <p className="text-gray-400 text-sm">{getGreeting()},</p>
          <h1 className="text-3xl md:text-4xl font-extrabold mt-1">
            <span className="text-gradient">{firstName}</span> 👋
          </h1>
          <p className="text-gray-400 mt-2">What home issue can we fix for you today?</p>
        </motion.div>

        {/* ── Main CTA card ─────────────────────────────────────────── */}
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.1}}>
          <button onClick={()=>navigate('/new-job')}
            className="w-full relative overflow-hidden rounded-3xl p-1 bg-gradient-to-r from-brand-600 via-purple-600 to-brand-500 group">
            <div className="relative bg-surface/80 backdrop-blur rounded-[22px] p-6 md:p-8 flex items-center justify-between gap-4">
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-brand-600/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-[22px]"/>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"/>
                  <span className="text-green-400 text-xs font-bold uppercase tracking-wider">Live matching active</span>
                </div>
                <h2 className="text-xl md:text-2xl font-bold text-white mb-1">Request a Service Now</h2>
                <p className="text-gray-400 text-sm">Nearby pros get notified instantly — usually responds within 8 minutes</p>
              </div>
              <div className="relative z-10 shrink-0 w-14 h-14 md:w-16 md:h-16 bg-brand-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-brand-600/40">
                <Plus size={28} className="text-white"/>
              </div>
            </div>
          </button>
        </motion.div>

        {/* ── Service grid ─────────────────────────────────────────── */}
        <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.2}}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Select a Service</h2>
          </div>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {SERVICES.map((s, i) => (
              <motion.button key={s.id}
                onClick={()=>navigate(`/new-job?category=${s.id}`)}
                className={`group flex flex-col items-center gap-2 p-3 md:p-4 rounded-2xl border transition-all duration-200 cursor-pointer ${s.color}`}
                initial={{opacity:0,scale:0.8}} animate={{opacity:1,scale:1}}
                transition={{delay:0.1+i*0.04}}
                whileHover={{y:-4,scale:1.04}}
                whileTap={{scale:0.96}}>
                <span className="text-2xl md:text-3xl">{s.emoji}</span>
                <span className={`text-xs font-medium text-gray-400 text-center leading-tight transition-colors ${s.glow}`}>{s.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* ── Two-column section ────────────────────────────────────── */}
        <div className="grid md:grid-cols-2 gap-6">

          {/* Recent activity */}
          <motion.div initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} transition={{delay:0.3}} className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-white">Recent Jobs</h2>
              <Clock size={16} className="text-gray-500"/>
            </div>
            {/* Empty state */}
            <div className="text-center py-8">
              <div className="w-14 h-14 bg-surface rounded-2xl flex items-center justify-center mx-auto mb-3 text-2xl">📋</div>
              <p className="text-gray-400 text-sm font-medium">No jobs yet</p>
              <p className="text-gray-600 text-xs mt-1">Your job history will appear here</p>
              <button onClick={()=>navigate('/new-job')}
                className="mt-4 text-brand-400 text-sm hover:underline flex items-center gap-1 mx-auto">
                Create your first request <ChevronRight size={14}/>
              </button>
            </div>
          </motion.div>

          {/* Top workers */}
          <motion.div initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} transition={{delay:0.35}} className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-white">Top Workers Nearby</h2>
              <Star size={16} className="text-yellow-400 fill-yellow-400"/>
            </div>
            <div className="space-y-3">
              {[
                {name:'Rajesh Kumar',  service:'Plumbing',    rating:4.9, jobs:142, online:true},
                {name:'Suresh Patel',  service:'Electrical',  rating:4.8, jobs:98,  online:true},
                {name:'Manoj Singh',   service:'AC Repair',   rating:4.9, jobs:203, online:false},
              ].map((w,i)=>(
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl glass hover:border-brand-500/20 transition-colors cursor-pointer" onClick={()=>navigate('/new-job')}>
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                      {w.name.charAt(0)}
                    </div>
                    {w.online&&<div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-surface"/>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{w.name}</p>
                    <p className="text-xs text-gray-400">{w.service} · {w.jobs} jobs</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-yellow-400">★ {w.rating}</p>
                    <p className={`text-xs ${w.online?'text-green-400':'text-gray-500'}`}>{w.online?'Online':'Offline'}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ── Self-help guides ─────────────────────────────────────── */}
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.4}}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold">💡 Quick Self-Help Guides</h2>
              <p className="text-gray-500 text-xs mt-0.5">Try fixing it yourself first</p>
            </div>
            <button onClick={()=>navigate('/self-help')} className="text-brand-400 text-sm hover:underline flex items-center gap-1">
              View all <ChevronRight size={14}/>
            </button>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {QUICK_TIPS.map((tip, i) => (
              <motion.button key={tip.title} onClick={()=>navigate('/self-help')}
                className="card text-left flex items-center gap-4 group hover:border-brand-500/30 active:scale-98"
                initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.45+i*0.05}}
                whileHover={{x:4}}>
                <span className="text-3xl shrink-0">{tip.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white group-hover:text-brand-300 transition-colors truncate">{tip.title}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-gray-500 flex items-center gap-1"><Clock size={10}/> {tip.time}</span>
                    <span className="text-xs text-green-400 flex items-center gap-1"><CheckCircle size={10}/> {tip.difficulty}</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-600 shrink-0 group-hover:text-brand-400 transition-colors"/>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* ── Stats banner ─────────────────────────────────────────── */}
        <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.5}}
          className="rounded-3xl p-6 bg-gradient-to-br from-brand-900/40 to-card border border-brand-500/20">
          <h3 className="text-center text-sm font-semibold text-gray-400 mb-5 uppercase tracking-wider">Rapid Repair at a glance</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {STATS.map((stat, i) => (
              <motion.div key={stat.label} className="text-center"
                initial={{opacity:0,scale:0.8}} animate={{opacity:1,scale:1}} transition={{delay:0.55+i*0.07}}>
                <div className="text-2xl mb-1">{stat.icon}</div>
                <p className="text-xl font-extrabold text-white">{stat.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </AppShell>
  );
}
