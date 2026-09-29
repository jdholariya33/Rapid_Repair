import React, { useState } from 'react';
import { 
  User, Mail, Phone, MapPin, Briefcase, Award, CheckCircle2, 
  HelpCircle, Zap, Star, Shield, Edit3, X, Sparkles, TrendingUp, 
  TrendingDown, ArrowUpRight, ArrowDownRight, Clock, ChevronRight,
  ShieldCheck, RefreshCw, Check, Camera, Upload, Save, Info, BookOpen
} from 'lucide-react';
import { calculateLevelInfo, LEVEL_TIERS, XP_RULES } from './workerProgressionConfig';
import { getInitials, isHoneyAccount } from '../utils/syncHub';

export const WorkerProfileModal = ({
  isOpen,
  onClose,
  workerProfile,
  workerXp,
  xpLedger = [],
  onSaveProfile,
  onModifyXp,
  onResetXp
}) => {
  if (!isOpen) return null;

  const [activeViewMode, setActiveViewMode] = useState('profile'); // 'profile' | 'edit_profile' | 'help_rules'
  const levelInfo = calculateLevelInfo(workerXp);

  // Edit profile form state
  const [formData, setFormData] = useState({
    fullName: workerProfile?.fullName || 'Worker Specialist',
    email: workerProfile?.email || 'worker@rapidrepair.in',
    phone: workerProfile?.phone || '+91 98765 43210',
    avatar: workerProfile?.avatar || (isHoneyAccount(workerProfile?.email) ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80' : ''),
    serviceCategory: workerProfile?.serviceCategory || 'Electrical Specialist (Mains, Switches, Circuits)',
    workshopAddress: workerProfile?.workshopAddress || 'Ahmedabad Central Pro Hub, Gujarat',
    yearsExperience: workerProfile?.yearsExperience || '3',
    bio: workerProfile?.bio || 'Certified specialist with extensive experience in emergency home breakdown and repair responses.',
    licenseNumber: workerProfile?.licenseNumber || 'GJ-ELEC-2026-9981'
  });

  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Help/Rules sub-tab inside help window
  const [helpSubTab, setHelpSubTab] = useState('rules'); // 'rules' | 'roadmap' | 'simulator'

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSaveProfile(formData);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      setActiveViewMode('profile');
    }, 1200);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result }));
        setShowAvatarPicker(false);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-6 animate-fade-in">
      <div className="bg-charcoal border border-zinc-800 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] relative">
        
        {/* Modal Top Header */}
        <div className="p-5 md:p-6 border-b border-zinc-850 flex items-center justify-between bg-black/40 shrink-0">
          <div className="flex items-center gap-2.5">
            {activeViewMode !== 'profile' && (
              <button
                onClick={() => setActiveViewMode('profile')}
                className="text-xs font-bold text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 px-2.5 py-1.5 rounded-lg transition mr-1 flex items-center gap-1"
              >
                ← Back
              </button>
            )}
            <h2 className="font-header font-black text-lg text-white tracking-tight flex items-center gap-2">
              {activeViewMode === 'profile' && 'Technician Profile & Progression'}
              {activeViewMode === 'edit_profile' && 'Edit Profile Information'}
              {activeViewMode === 'help_rules' && 'Level & XP Help & Instruction Handbook'}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-black/60 border border-zinc-800 hover:border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body (Scrollable) */}
        <div className="p-5 md:p-6 overflow-y-auto flex flex-col gap-6 flex-1">

          {/* ------------------------------------------------------------- */}
          {/* VIEW 1: PROFILE & LEVEL OVERVIEW WINDOW */}
          {/* ------------------------------------------------------------- */}
          {activeViewMode === 'profile' && (
            <div className="flex flex-col gap-5 animate-slide-up-fade">
              
              {/* Profile Card Header */}
              <div className="p-5 bg-black/50 border border-zinc-850 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    {workerProfile.avatar ? (
                      <img
                        src={workerProfile.avatar}
                        alt={workerProfile.fullName}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-crimson shadow-crimson-glow"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-crimson to-zinc-900 border-2 border-crimson shadow-crimson-glow flex items-center justify-center font-header font-black text-xl text-white">
                        {getInitials(workerProfile.fullName || 'Worker')}
                      </div>
                    )}
                    <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-charcoal rounded-full"></span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-header font-black text-lg text-white">{workerProfile.fullName || 'Honey Singh'}</h3>
                      <span className="bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Verified Pro
                      </span>
                    </div>
                    <p className="text-xs text-crimson-light font-bold mt-0.5">{workerProfile.serviceCategory}</p>
                    <p className="text-[11px] text-zinc-400 font-mono mt-0.5">{workerProfile.email} • {workerProfile.phone}</p>
                  </div>
                </div>

                <button
                  onClick={() => setActiveViewMode('edit_profile')}
                  className="bg-black/60 hover:bg-black border border-zinc-800 hover:border-zinc-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5 text-crimson-light" /> Edit Profile Details
                </button>
              </div>

              {/* LEVEL & XP STATUS CARD */}
              <div className="crimson-glass-card p-5 md:p-6 rounded-2xl border border-zinc-800 flex flex-col gap-4 relative overflow-hidden shadow-lg">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  
                  {/* Badge & Title */}
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-black via-zinc-900 to-black border border-crimson flex flex-col items-center justify-center text-2xl shadow-crimson-glow shrink-0">
                      <span>{levelInfo.icon}</span>
                      <span className="text-[8px] font-mono font-black text-crimson-light -mt-1">LV.{levelInfo.level}</span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Current Level</span>
                        <span className="text-[9px] font-bold px-2 py-0.2 rounded-full border border-orange-500/40 bg-orange-950/30 text-orange-400">
                          {levelInfo.tier} TIER
                        </span>
                      </div>
                      <h4 className="font-header font-black text-xl text-white mt-0.5">{levelInfo.title}</h4>
                    </div>
                  </div>

                  {/* XP Balance */}
                  <div className="flex flex-col items-start sm:items-end">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold">Total Accumulated XP</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-2xl font-black font-header text-crimson-light font-mono">{workerXp.toLocaleString()}</span>
                      <span className="text-xs font-bold text-zinc-400">XP</span>
                    </div>
                  </div>

                </div>

                {/* Progress Bar */}
                <div className="flex flex-col gap-1.5 pt-2 border-t border-zinc-900">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-zinc-400">Progress to {levelInfo.nextLevelTitle}</span>
                    <span className="font-mono font-bold text-crimson-light">{levelInfo.progressPercent}%</span>
                  </div>

                  <div className="w-full h-3 bg-black/80 rounded-full p-0.5 border border-zinc-800 overflow-hidden shadow-inner">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-crimson to-amber-400 transition-all duration-500"
                      style={{ width: `${Math.max(5, levelInfo.progressPercent)}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-zinc-500">
                    <span>{levelInfo.currentXp} XP</span>
                    <span>{levelInfo.isMaxLevel ? 'Max Rank' : `${levelInfo.xpToNextLevel} XP needed for Level ${levelInfo.nextLevelNumber}`}</span>
                  </div>
                </div>

                {/* Current Active Perks */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-900 text-center text-[11px]">
                  <div className="p-2.5 bg-black/40 border border-zinc-850 rounded-xl flex flex-col">
                    <span className="text-[9px] text-zinc-500 uppercase font-bold">Payout Split</span>
                    <span className="font-bold text-emerald-400 font-mono mt-0.5">{levelInfo.commissionSplit}</span>
                  </div>
                  <div className="p-2.5 bg-black/40 border border-zinc-850 rounded-xl flex flex-col">
                    <span className="text-[9px] text-zinc-500 uppercase font-bold">Bonus Multiplier</span>
                    <span className="font-bold text-white font-mono mt-0.5">{levelInfo.multiplier}</span>
                  </div>
                  <div className="p-2.5 bg-black/40 border border-zinc-850 rounded-xl flex flex-col">
                    <span className="text-[9px] text-zinc-500 uppercase font-bold">Radar Boost</span>
                    <span className="font-bold text-crimson-light font-mono mt-0.5">{levelInfo.radarBonus}</span>
                  </div>
                </div>

                {/* PROMINENT HELP & XP RULES BUTTON (The exact workflow requested) */}
                <div className="pt-2">
                  <button
                    onClick={() => setActiveViewMode('help_rules')}
                    className="w-full bg-crimson hover:bg-crimson-light text-white text-xs font-bold py-3 rounded-xl transition shadow-crimson-glow flex items-center justify-center gap-2 group"
                  >
                    <BookOpen className="w-4 h-4 text-white group-hover:scale-110 transition" />
                    <span>Help & XP Rules Guide (How Levels & XP Work)</span>
                    <ChevronRight className="w-4 h-4 text-white/80" />
                  </button>
                </div>

              </div>

              {/* Profile Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-black/40 border border-zinc-850 rounded-xl flex flex-col gap-1">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-crimson-light" /> Workshop / Operating Base
                  </span>
                  <p className="text-zinc-300 font-medium">{workerProfile.workshopAddress || 'SG Highway, Ahmedabad'}</p>
                </div>

                <div className="p-3.5 bg-black/40 border border-zinc-850 rounded-xl flex flex-col gap-1">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold flex items-center gap-1">
                    <Award className="w-3 h-3 text-amber-400" /> Field Experience
                  </span>
                  <p className="text-zinc-300 font-medium">{workerProfile.yearsExperience || '6'} Years Master Technician</p>
                </div>
              </div>

              {/* Recent XP Activity Snapshot */}
              <div className="p-4 bg-black/40 border border-zinc-850 rounded-2xl flex flex-col gap-2.5">
                <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-crimson-light" /> Recent XP Activity History
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">Last {Math.min(3, xpLedger.length)} events</span>
                </div>

                <div className="flex flex-col gap-2 text-xs">
                  {xpLedger.slice(0, 3).map(item => (
                    <div key={item.id} className="flex justify-between items-center p-2 rounded-lg bg-black/50 border border-zinc-900">
                      <div className="flex items-center gap-2 truncate pr-2">
                        <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded ${item.delta > 0 ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30' : 'bg-red-950/60 text-red-400 border border-red-500/30'}`}>
                          {item.delta > 0 ? `+${item.delta}` : item.delta} XP
                        </span>
                        <span className="text-zinc-300 text-[11px] truncate">{item.reason}</span>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-mono shrink-0">{item.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* VIEW 2: EDIT PROFILE WINDOW */}
          {/* ------------------------------------------------------------- */}
          {activeViewMode === 'edit_profile' && (
            <form onSubmit={handleSave} className="flex flex-col gap-5 animate-slide-up-fade">
              
              {/* Avatar Selector */}
              <div className="p-4 bg-black/50 border border-zinc-850 rounded-2xl flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-crimson-light" /> Profile Picture & Headshot
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {formData.avatar ? 'Custom Photo Active' : 'Default Initials Badge Active'}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  {formData.avatar ? (
                    <img src={formData.avatar} alt="Avatar" className="w-14 h-14 rounded-2xl object-cover border-2 border-crimson shadow-crimson-glow shrink-0" />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-crimson to-zinc-900 border-2 border-crimson shadow-crimson-glow flex items-center justify-center font-header font-black text-base text-white shrink-0">
                      {getInitials(formData.fullName || 'Worker')}
                    </div>
                  )}
                  <div className="flex-1 text-xs flex flex-col sm:flex-row gap-2">
                    <label className="flex-1 bg-black/60 border border-dashed border-zinc-800 hover:border-crimson/50 rounded-xl p-2.5 flex items-center justify-center gap-2 cursor-pointer text-zinc-400 hover:text-white transition">
                      <Upload className="w-3.5 h-3.5 text-crimson-light" />
                      <span className="text-[11px] font-bold">Upload Custom Headshot</span>
                      <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    </label>
                    {formData.avatar && (
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, avatar: '' }))}
                        className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white px-3 py-2 rounded-xl text-[10px] font-bold transition whitespace-nowrap"
                        title="Remove photo and use 2-letter initials avatar"
                      >
                        Use Initials Badge
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Profile Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-300">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleFormChange}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-300">Primary Trade Specialty</label>
                  <select
                    name="serviceCategory"
                    value={formData.serviceCategory}
                    onChange={handleFormChange}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson cursor-pointer"
                  >
                    <option value="Electrical Specialist (Mains, Switches, Circuits)">Electrical Specialist</option>
                    <option value="AC Repair & Cooling Unit Maintenance">AC Repair & Maintenance</option>
                    <option value="Plumbing & Pipe Rupture Inspection">Plumbing & Water Systems</option>
                    <option value="Deep Cleaning & Sanitization Service">Deep Cleaning & Sanitization</option>
                    <option value="Sofa & Upholstery Steam Cleaning">Sofa & Upholstery Cleaning</option>
                    <option value="Gardening & Landscaping">Gardening & Landscaping</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-300">Mobile Contact Number</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleFormChange}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-300">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleFormChange}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-300">Workshop / Base Address</label>
                  <input
                    type="text"
                    name="workshopAddress"
                    value={formData.workshopAddress}
                    onChange={handleFormChange}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-300">Field Experience (Years)</label>
                  <input
                    type="number"
                    name="yearsExperience"
                    min={1}
                    max={40}
                    value={formData.yearsExperience}
                    onChange={handleFormChange}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson font-mono"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-300">Professional Bio & Introduction</label>
                  <textarea
                    rows={2}
                    name="bio"
                    value={formData.bio}
                    onChange={handleFormChange}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson resize-none"
                  />
                </div>

              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-3 border-t border-zinc-900">
                {saveSuccess && (
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-bounce">
                    <CheckCircle2 className="w-4 h-4" /> Profile Updated!
                  </span>
                )}
                {!saveSuccess && <span></span>}

                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveViewMode('profile')}
                    className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-crimson hover:bg-crimson-light text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-crimson-glow transition flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Changes
                  </button>
                </div>
              </div>

            </form>
          )}

          {/* ------------------------------------------------------------- */}
          {/* VIEW 3: HELP & INSTRUCTION WINDOW (RULES & HOW XP WORKS) */}
          {/* ------------------------------------------------------------- */}
          {activeViewMode === 'help_rules' && (
            <div className="flex flex-col gap-5 animate-slide-up-fade">
              
              {/* Help Sub Tabs */}
              <div className="flex items-center gap-2 bg-black/60 p-1 rounded-xl border border-zinc-850 text-xs">
                <button
                  onClick={() => setHelpSubTab('rules')}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition text-center ${helpSubTab === 'rules' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:text-white'}`}
                >
                  ⚡ XP Rules Matrix
                </button>
                <button
                  onClick={() => setHelpSubTab('roadmap')}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition text-center ${helpSubTab === 'roadmap' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:text-white'}`}
                >
                  🗺️ Level Roadmap (1-6)
                </button>
                <button
                  onClick={() => setHelpSubTab('simulator')}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition text-center ${helpSubTab === 'simulator' ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-400 hover:text-white'}`}
                >
                  🧪 Test Simulator
                </button>
              </div>

              {/* SUB-VIEW A: XP RULES MATRIX */}
              {helpSubTab === 'rules' && (
                <div className="flex flex-col gap-4">
                  <div className="p-3.5 bg-black/40 border border-zinc-850 rounded-xl text-xs text-zinc-300 leading-relaxed">
                    <p>
                      <strong>How the Progression Engine Works:</strong> As a technician on Rapid Repair, your reputation, commission split, and dispatch radius are governed by your Level & XP score. Complete tasks and earn 5-star ratings to rank up. Cancellations and poor customer feedback incur automatic penalties.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* HOW YOU GAIN XP */}
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-zinc-900">
                        <TrendingUp className="w-3.5 h-3.5" /> How You Gain XP (+Boosts)
                      </span>

                      <div className="flex flex-col gap-2">
                        {XP_RULES.filter(r => r.type === 'GAIN').map(rule => (
                          <div key={rule.id} className="p-3 bg-black/40 border border-zinc-850 rounded-xl flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5">
                              <span className="text-base">{rule.icon}</span>
                              <div>
                                <p className="font-bold text-white text-[11px]">{rule.title}</p>
                                <p className="text-[9px] text-zinc-400 leading-tight">{rule.desc}</p>
                              </div>
                            </div>
                            <span className="font-mono font-bold text-emerald-400 text-xs px-2 py-0.5 rounded bg-emerald-950/50 border border-emerald-500/30 shrink-0 ml-2">
                              {rule.xp}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* HOW YOU LOSE XP */}
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-zinc-900">
                        <TrendingDown className="w-3.5 h-3.5" /> How You Lose XP (-Penalties)
                      </span>

                      <div className="flex flex-col gap-2">
                        {XP_RULES.filter(r => r.type === 'LOSS').map(rule => (
                          <div key={rule.id} className="p-3 bg-black/40 border border-zinc-850 rounded-xl flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5">
                              <span className="text-base">{rule.icon}</span>
                              <div>
                                <p className="font-bold text-white text-[11px]">{rule.title}</p>
                                <p className="text-[9px] text-zinc-400 leading-tight">{rule.desc}</p>
                              </div>
                            </div>
                            <span className="font-mono font-bold text-red-400 text-xs px-2 py-0.5 rounded bg-red-950/50 border border-red-500/30 shrink-0 ml-2">
                              {rule.xp}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* SUB-VIEW B: LEVEL ROADMAP */}
              {helpSubTab === 'roadmap' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {LEVEL_TIERS.map(tier => {
                    const isCurrent = tier.level === levelInfo.level;
                    return (
                      <div
                        key={tier.level}
                        className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-2 ${isCurrent ? 'border-crimson bg-crimson/15 shadow-crimson-glow' : 'bg-black/40 border-zinc-850'}`}
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{tier.icon}</span>
                            <div>
                              <p className="font-bold text-white text-xs">{tier.title}</p>
                              <span className="text-[9px] text-zinc-400 font-mono">Level {tier.level} • {tier.tier}</span>
                            </div>
                          </div>
                          <span className="font-mono font-bold text-crimson-light text-[10px] bg-black/60 px-2 py-0.5 rounded border border-zinc-800">
                            {tier.minXp}+ XP
                          </span>
                        </div>

                        <div className="pt-2 border-t border-zinc-900 flex justify-between text-[10px]">
                          <span className="text-zinc-400">Commission Share: <strong className="text-emerald-400">{tier.commissionSplit}</strong></span>
                          <span className="text-zinc-400">Bonus: <strong className="text-white">{tier.multiplier}</strong></span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SUB-VIEW C: INTERACTIVE SIMULATOR */}
              {helpSubTab === 'simulator' && (
                <div className="flex flex-col gap-3 text-xs">
                  <p className="text-[11px] text-zinc-400">
                    Click buttons below to test live XP gains and deductions. Watch your level and XP balance update instantly:
                  </p>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={() => onModifyXp(100, 'Completed User Task #RR-9042', 'TASK_COMPLETE')}
                      className="p-3 rounded-xl bg-black/50 border border-emerald-500/30 hover:bg-emerald-950/30 text-left transition"
                    >
                      <span className="font-bold text-emerald-400 text-xs">+100 XP</span>
                      <p className="text-[10px] text-white mt-0.5">Complete User Task</p>
                    </button>

                    <button
                      onClick={() => onModifyXp(50, '5-Star Customer Review Received', 'REVIEW_5STAR')}
                      className="p-3 rounded-xl bg-black/50 border border-amber-500/30 hover:bg-amber-950/30 text-left transition"
                    >
                      <span className="font-bold text-amber-400 text-xs">+50 XP</span>
                      <p className="text-[10px] text-white mt-0.5">5-Star Customer Review</p>
                    </button>

                    <button
                      onClick={() => onModifyXp(-60, '1-Star Review Penalty', 'BAD_REVIEW')}
                      className="p-3 rounded-xl bg-black/50 border border-red-500/30 hover:bg-red-950/30 text-left transition"
                    >
                      <span className="font-bold text-red-400 text-xs">-60 XP</span>
                      <p className="text-[10px] text-white mt-0.5">1-Star Bad Review</p>
                    </button>

                    <button
                      onClick={() => onModifyXp(-75, 'Cancellation En Route Penalty', 'CANCEL_ENROUTE')}
                      className="p-3 rounded-xl bg-black/50 border border-red-600/40 hover:bg-red-950/40 text-left transition"
                    >
                      <span className="font-bold text-red-500 text-xs">-75 XP</span>
                      <p className="text-[10px] text-white mt-0.5">Cancel Request En Route</p>
                    </button>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={onResetXp}
                      className="text-[10px] font-bold text-zinc-400 hover:text-white bg-black/60 border border-zinc-800 px-3 py-1.5 rounded-lg flex items-center gap-1 transition"
                    >
                      <RefreshCw className="w-3 h-3" /> Reset XP (3,450 XP)
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-zinc-900 flex justify-end">
                <button
                  onClick={() => setActiveViewMode('profile')}
                  className="bg-crimson hover:bg-crimson-light text-white text-xs font-bold px-5 py-2.5 rounded-xl transition shadow-crimson-glow"
                >
                  Return to Profile Overview
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
