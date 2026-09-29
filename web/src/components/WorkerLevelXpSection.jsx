import React, { useState } from 'react';
import { 
  Award, Zap, Star, TrendingUp, TrendingDown, ShieldAlert, Sparkles, 
  CheckCircle2, AlertTriangle, ArrowUpRight, ArrowDownRight, RefreshCw, 
  Flame, Check, Search, Filter, Layers, Clock, ShieldCheck, ChevronRight
} from 'lucide-react';
import { LEVEL_TIERS, XP_RULES, calculateLevelInfo } from './workerProgressionConfig';

export const WorkerLevelXpSection = ({
  workerXp,
  xpLedger = [],
  onModifyXp,
  onResetXp
}) => {
  const levelInfo = calculateLevelInfo(workerXp);
  const [activeSubTab, setActiveSubTab] = useState('overview'); // 'overview' | 'rules' | 'roadmap' | 'ledger' | 'simulator'
  const [ledgerFilter, setLedgerFilter] = useState('ALL'); // 'ALL' | 'GAINS' | 'LOSSES'
  const [ledgerSearch, setLedgerSearch] = useState('');

  // Filtered ledger entries
  const filteredLedger = xpLedger.filter(entry => {
    const matchesSearch = 
      entry.reason.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
      (entry.customer && entry.customer.toLowerCase().includes(ledgerSearch.toLowerCase())) ||
      entry.type.toLowerCase().includes(ledgerSearch.toLowerCase());

    if (!matchesSearch) return false;
    if (ledgerFilter === 'GAINS') return entry.delta > 0;
    if (ledgerFilter === 'LOSSES') return entry.delta < 0;
    return true;
  });

  // Calculate totals
  const totalGains = xpLedger.filter(e => e.delta > 0).reduce((sum, e) => sum + e.delta, 0);
  const totalLosses = Math.abs(xpLedger.filter(e => e.delta < 0).reduce((sum, e) => sum + e.delta, 0));

  return (
    <div className="flex flex-col gap-6">

      {/* ------------------------------------------------------------------ */}
      {/* 1. HERO LEVEL & XP PROGRESSION BANNER */}
      {/* ------------------------------------------------------------------ */}
      <div className="crimson-glass-card p-6 md:p-8 rounded-3xl relative overflow-hidden border-2 border-zinc-800 shadow-2xl flex flex-col gap-6">
        
        {/* Background glow effects */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-crimson/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 z-10">
          
          {/* Level Badge & Rank */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-black via-zinc-900 to-black border-2 border-crimson flex flex-col items-center justify-center text-3xl shadow-[0_0_30px_rgba(213,0,0,0.5)]">
                <span>{levelInfo.icon}</span>
                <span className="text-[10px] font-mono font-black text-crimson-light -mt-1">LV.{levelInfo.level}</span>
              </div>
              <div className="absolute -bottom-2 -right-2 bg-crimson text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-crimson-glow">
                {levelInfo.tier}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Active Technician Rank</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              </div>
              <h2 className="font-header font-black text-2xl md:text-3xl text-white tracking-tight flex items-center gap-2 mt-0.5">
                {levelInfo.title}
              </h2>
              <p className="text-xs text-zinc-400 mt-1 flex items-center gap-2">
                <span className="text-emerald-400 font-bold">{levelInfo.commissionSplit} Payout Split</span>
                <span>•</span>
                <span className="text-crimson-light font-bold">{levelInfo.multiplier} Multiplier Active</span>
                <span>•</span>
                <span>{levelInfo.radarBonus} Radar Range</span>
              </p>
            </div>
          </div>

          {/* Current XP Display */}
          <div className="bg-black/60 border border-zinc-850 p-4 rounded-2xl flex flex-col items-end min-w-[200px] shadow-inner">
            <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Accumulated XP Points</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <h3 className="text-3xl font-black font-header text-crimson-light font-mono tracking-tight">
                {levelInfo.currentXp.toLocaleString()}
              </h3>
              <span className="text-xs font-bold text-zinc-500">XP</span>
            </div>
            <span className="text-[10px] text-zinc-400 mt-1 font-mono">
              {levelInfo.isMaxLevel ? '👑 Maximum Rank Reached' : `${levelInfo.xpToNextLevel.toLocaleString()} XP to Level ${levelInfo.nextLevelNumber}`}
            </span>
          </div>

        </div>

        {/* Dynamic XP Progress Bar */}
        <div className="flex flex-col gap-2 z-10 pt-2 border-t border-zinc-900">
          <div className="flex justify-between items-center text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white font-mono">Level {levelInfo.level} ({levelInfo.minXp} XP)</span>
              <span className="text-zinc-500 font-mono">→</span>
              <span className="text-zinc-400 font-mono">{levelInfo.nextLevelTitle} ({levelInfo.nextLevelMinXp} XP)</span>
            </div>
            <span className="font-mono font-bold text-crimson-light bg-crimson/10 border border-crimson/30 px-2.5 py-0.5 rounded-full text-[11px]">
              {levelInfo.progressPercent}% Completed
            </span>
          </div>

          {/* Progress Bar Track */}
          <div className="w-full h-4 bg-black/80 rounded-full p-0.5 border border-zinc-800 relative overflow-hidden shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-crimson-dark via-crimson to-amber-500 transition-all duration-700 relative shadow-crimson-glow"
              style={{ width: `${Math.max(4, levelInfo.progressPercent)}%` }}
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
            </div>
          </div>

          <div className="flex justify-between items-center text-[10px] text-zinc-500">
            <span>{levelInfo.xpInCurrentLevel} XP earned in current tier</span>
            <span>{levelInfo.isMaxLevel ? 'Legendary Status' : `${levelInfo.xpToNextLevel} XP needed for promotion`}</span>
          </div>
        </div>

        {/* 4 Active Tier Perks Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 z-10 pt-2">
          {levelInfo.perks.map((perk, idx) => (
            <div key={idx} className="p-3 bg-black/40 border border-zinc-850 rounded-xl flex items-start gap-2.5 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="text-zinc-300 text-[11px] leading-tight font-medium">{perk}</span>
            </div>
          ))}
          <div className="p-3 bg-black/40 border border-zinc-850 rounded-xl flex items-start gap-2.5 text-xs">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span className="text-zinc-300 text-[11px] leading-tight font-medium">Ranked on User Search Radar</span>
          </div>
        </div>

      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 2. SUB-NAVIGATION TABS */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-900 pb-3">
        {[
          { id: 'overview', label: '📊 Progression Overview', desc: 'KPIs & Rules Matrix' },
          { id: 'roadmap', label: '🗺️ Level Hierarchy Roadmap', desc: 'Tiers 1 to 6 Breakdown' },
          { id: 'ledger', label: '📜 XP Audit Ledger', desc: `History (${xpLedger.length})` },
          { id: 'simulator', label: '⚡ Interactive XP Simulator', desc: 'Live Testing Sandbox' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeSubTab === tab.id
                ? 'bg-crimson text-white shadow-crimson-glow'
                : 'bg-black/40 border border-zinc-850 text-zinc-400 hover:text-white hover:border-zinc-700'
            }`}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* TAB 1: OVERVIEW & XP RULES MATRIX */}
      {/* ------------------------------------------------------------------ */}
      {activeSubTab === 'overview' && (
        <div className="flex flex-col gap-6 animate-slide-up-fade">
          
          {/* Lifetime Statistics KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="crimson-glass-card p-4 rounded-2xl flex flex-col justify-between gap-2">
              <span className="text-[10px] text-zinc-500 uppercase font-bold">Total XP Incurred</span>
              <div className="flex items-baseline gap-1 text-emerald-400 font-mono font-bold text-2xl">
                <span>+{totalGains.toLocaleString()}</span>
                <span className="text-xs text-zinc-500">XP</span>
              </div>
              <span className="text-[10px] text-zinc-550">Across completed jobs & 5★ ratings</span>
            </div>

            <div className="crimson-glass-card p-4 rounded-2xl flex flex-col justify-between gap-2">
              <span className="text-[10px] text-zinc-500 uppercase font-bold">Reputation Penalties</span>
              <div className="flex items-baseline gap-1 text-red-400 font-mono font-bold text-2xl">
                <span>-{totalLosses.toLocaleString()}</span>
                <span className="text-xs text-zinc-500">XP</span>
              </div>
              <span className="text-[10px] text-zinc-550">Due to bad reviews & cancellations</span>
            </div>

            <div className="crimson-glass-card p-4 rounded-2xl flex flex-col justify-between gap-2">
              <span className="text-[10px] text-zinc-500 uppercase font-bold">Reputation Health</span>
              <div className="flex items-baseline gap-1 text-white font-mono font-bold text-2xl">
                <span>{totalGains + totalLosses > 0 ? ((totalGains / (totalGains + totalLosses)) * 100).toFixed(1) : 98.5}%</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold">Excellent Reliability Index</span>
            </div>

            <div className="crimson-glass-card p-4 rounded-2xl flex flex-col justify-between gap-2">
              <span className="text-[10px] text-zinc-500 uppercase font-bold">Current Multiplier</span>
              <div className="flex items-baseline gap-1 text-purple-400 font-mono font-bold text-2xl">
                <span>{levelInfo.multiplier}</span>
              </div>
              <span className="text-[10px] text-zinc-550">Level {levelInfo.level} bonus applied</span>
            </div>

          </div>

          {/* XP RULES MATRIX TABLE */}
          <div className="crimson-glass-card p-6 rounded-3xl flex flex-col gap-5">
            <div className="border-b border-zinc-900 pb-3 flex justify-between items-center">
              <div>
                <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider flex items-center gap-2">
                  <Zap className="w-4 h-4 text-crimson-light" /> Transparent XP Gamification Rule Engine
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  XP points determine your worker rank, commission share, and dispatch queue position. Understand how XP is earned and deducted.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* HOW YOU GAIN XP */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-900">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4" /> How to Gain XP (Reputation Boosters)
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">Positive Actions</span>
                </div>

                <div className="flex flex-col gap-2.5">
                  {XP_RULES.filter(r => r.type === 'GAIN').map(rule => (
                    <div key={rule.id} className="p-3.5 bg-black/40 border border-zinc-850 rounded-2xl flex items-center justify-between gap-3 text-xs hover:border-emerald-500/30 transition">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center text-base shrink-0">
                          {rule.icon}
                        </div>
                        <div>
                          <p className="font-bold text-white text-xs">{rule.title}</p>
                          <p className="text-[10px] text-zinc-400 leading-tight mt-0.5">{rule.desc}</p>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-emerald-400 text-xs px-2.5 py-1 rounded-lg bg-emerald-950/50 border border-emerald-500/30 shrink-0">
                        {rule.xp}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* HOW YOU LOSE XP */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-900">
                  <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingDown className="w-4 h-4" /> How You Lose XP (Penalties & Violations)
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">Deductions</span>
                </div>

                <div className="flex flex-col gap-2.5">
                  {XP_RULES.filter(r => r.type === 'LOSS').map(rule => (
                    <div key={rule.id} className="p-3.5 bg-black/40 border border-zinc-850 rounded-2xl flex items-center justify-between gap-3 text-xs hover:border-red-500/30 transition">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-red-950/40 border border-red-500/30 flex items-center justify-center text-base shrink-0">
                          {rule.icon}
                        </div>
                        <div>
                          <p className="font-bold text-white text-xs">{rule.title}</p>
                          <p className="text-[10px] text-zinc-400 leading-tight mt-0.5">{rule.desc}</p>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-red-400 text-xs px-2.5 py-1 rounded-lg bg-red-950/50 border border-red-500/30 shrink-0">
                        {rule.xp}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* TAB 2: LEVEL HIERARCHY ROADMAP */}
      {/* ------------------------------------------------------------------ */}
      {activeSubTab === 'roadmap' && (
        <div className="crimson-glass-card p-6 md:p-8 rounded-3xl flex flex-col gap-6 animate-slide-up-fade">
          
          <div className="border-b border-zinc-900 pb-3 flex justify-between items-center">
            <div>
              <h3 className="font-header font-black text-base text-white tracking-tight flex items-center gap-2">
                <Award className="w-5 h-5 text-crimson-light" /> Rapid Repair Level Hierarchy & Roadmap
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Climb the ranks from Level 1 Rookie to Level 6 Grandmaster Legend to unlock higher payout splits and VIP dispatches.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {LEVEL_TIERS.map((tier) => {
              const isCurrent = tier.level === levelInfo.level;
              const isUnlocked = levelInfo.currentXp >= tier.minXp;

              return (
                <div
                  key={tier.level}
                  className={`p-5 rounded-3xl flex flex-col justify-between gap-4 border transition-all duration-300 relative ${
                    isCurrent 
                      ? 'border-2 border-crimson bg-crimson/10 shadow-[0_0_30px_rgba(213,0,0,0.4)] scale-102' 
                      : isUnlocked 
                      ? 'bg-black/50 border-zinc-800 hover:border-zinc-700' 
                      : 'bg-black/30 border-zinc-900 opacity-60'
                  }`}
                >
                  {isCurrent && (
                    <span className="absolute -top-2.5 right-4 bg-crimson text-white text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-crimson-glow">
                      ★ Current Rank
                    </span>
                  )}

                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">{tier.icon}</span>
                        <div>
                          <span className="text-[10px] text-zinc-500 uppercase font-mono font-bold">Level {tier.level} • {tier.tier}</span>
                          <h4 className="font-header font-black text-sm text-white">{tier.title}</h4>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-crimson-light bg-black/50 px-2 py-0.5 rounded-lg border border-zinc-850">
                        {tier.minXp}+ XP
                      </span>
                    </div>

                    <div className="mt-3 pt-3 border-t border-zinc-850 flex justify-between text-[11px]">
                      <span className="text-zinc-400">Payout Split</span>
                      <span className="font-bold text-emerald-400 font-mono">{tier.commissionSplit}</span>
                    </div>
                    <div className="flex justify-between text-[11px] mt-1">
                      <span className="text-zinc-400">Multiplier</span>
                      <span className="font-bold text-white font-mono">{tier.multiplier}</span>
                    </div>
                    <div className="flex justify-between text-[11px] mt-1">
                      <span className="text-zinc-400">Radar Radius</span>
                      <span className="font-bold text-crimson-light font-mono">{tier.radarBonus}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 pt-2 border-t border-zinc-850">
                    <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider">Perks & Privileges</span>
                    {tier.perks.map((perk, pIdx) => (
                      <div key={pIdx} className="flex items-start gap-1.5 text-[10px] text-zinc-300">
                        <Check className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </div>
                    ))}
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* TAB 3: XP AUDIT LEDGER */}
      {/* ------------------------------------------------------------------ */}
      {activeSubTab === 'ledger' && (
        <div className="crimson-glass-card p-6 md:p-8 rounded-3xl flex flex-col gap-6 animate-slide-up-fade">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-900 pb-4">
            <div>
              <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-crimson-light" /> XP Transaction & Audit Ledger
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">Chronological record of all XP additions, customer review bonuses, and penalty deductions</p>
            </div>

            {/* Filter Pill Buttons */}
            <div className="flex items-center gap-2 bg-black/60 p-1 rounded-xl border border-zinc-850 text-xs">
              {['ALL', 'GAINS', 'LOSSES'].map((f) => (
                <button
                  key={f}
                  onClick={() => setLedgerFilter(f)}
                  className={`px-3 py-1 rounded-lg font-bold text-[11px] transition ${
                    ledgerFilter === f
                      ? 'bg-crimson text-white shadow-crimson-glow'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {f === 'ALL' ? 'All Events' : f === 'GAINS' ? 'Gains (+XP)' : 'Penalties (-XP)'}
                </button>
              ))}
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search ledger by ticket #, reason, customer name, or action..."
              value={ledgerSearch}
              onChange={(e) => setLedgerSearch(e.target.value)}
              className="w-full bg-black/50 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-crimson"
            />
          </div>

          {/* Entries List */}
          <div className="flex flex-col gap-2.5 max-h-[500px] overflow-y-auto">
            {filteredLedger.length === 0 ? (
              <div className="text-center py-10 text-zinc-500 text-xs">
                No ledger entries match the selected filter.
              </div>
            ) : (
              filteredLedger.map((entry) => {
                const isGain = entry.delta > 0;

                return (
                  <div
                    key={entry.id}
                    className="p-4 bg-black/40 border border-zinc-850 hover:border-zinc-700 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-xs transition"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm shrink-0 ${
                        isGain ? 'bg-emerald-950/50 border border-emerald-500/30 text-emerald-400' : 'bg-red-950/50 border border-red-500/30 text-red-400'
                      }`}>
                        {isGain ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-xs">{entry.reason}</span>
                          {entry.customer && (
                            <span className="text-[10px] bg-zinc-900 text-zinc-400 px-2 py-0.2 rounded font-medium">
                              {entry.customer}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-zinc-500 font-mono mt-0.5">{entry.timestamp}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 justify-between sm:justify-end">
                      <span className={`font-mono font-bold text-sm px-3 py-1 rounded-xl ${
                        isGain ? 'text-emerald-400 bg-emerald-950/40 border border-emerald-500/30' : 'text-red-400 bg-red-950/40 border border-red-500/30'
                      }`}>
                        {isGain ? `+${entry.delta}` : `${entry.delta}`} XP
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500">
                        Balance: {entry.resultingXp} XP
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* TAB 4: INTERACTIVE XP SIMULATOR & SANDBOX */}
      {/* ------------------------------------------------------------------ */}
      {activeSubTab === 'simulator' && (
        <div className="crimson-glass-card p-6 md:p-8 rounded-3xl flex flex-col gap-6 animate-slide-up-fade">
          
          <div className="border-b border-zinc-900 pb-3 flex justify-between items-center">
            <div>
              <h3 className="font-header font-black text-base text-white tracking-tight flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-crimson-light" /> Live XP Engine Simulator & Testing Sandbox
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Simulate real-time task completions, 5-star reviews, bad customer feedback, and cancellations to test level increases and deductions.
              </p>
            </div>
            <button
              onClick={onResetXp}
              className="bg-black/60 hover:bg-black border border-zinc-800 text-zinc-400 hover:text-white text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reset Default (3,450 XP)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Positive Triggers */}
            <div className="flex flex-col gap-3">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" /> Simulate Positive Actions (+XP Gains)
              </span>

              <button
                onClick={() => onModifyXp(100, 'Completed Emergency Task #RR-9042 (Short Circuit Repair)', 'TASK_COMPLETE')}
                className="p-4 bg-black/50 border border-emerald-500/30 hover:bg-emerald-950/30 rounded-2xl flex items-center justify-between text-left transition group"
              >
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-emerald-400 transition">🛠️ Complete User Task Ticket</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Simulate successful OTP verification and job completion</p>
                </div>
                <span className="font-mono font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-3 py-1 rounded-xl text-xs">
                  +100 XP
                </span>
              </button>

              <button
                onClick={() => onModifyXp(50, '5-Star Rating Received: "Fast & clean job, highly professional"', 'REVIEW_5STAR')}
                className="p-4 bg-black/50 border border-amber-500/30 hover:bg-amber-950/30 rounded-2xl flex items-center justify-between text-left transition group"
              >
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-amber-400 transition">⭐ Receive 5-Star Customer Review</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Top-tier satisfaction rating bonus</p>
                </div>
                <span className="font-mono font-bold text-amber-400 bg-amber-950/60 border border-amber-500/40 px-3 py-1 rounded-xl text-xs">
                  +50 XP
                </span>
              </button>

              <button
                onClick={() => onModifyXp(25, 'Punctuality Bonus: Arrived in 7 minutes flat', 'SPEED_ARRIVAL')}
                className="p-4 bg-black/50 border border-orange-500/30 hover:bg-orange-950/30 rounded-2xl flex items-center justify-between text-left transition group"
              >
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-orange-400 transition">⚡ Rapid Arrival (&lt; 10 min bonus)</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Punctuality threshold validated via GPS</p>
                </div>
                <span className="font-mono font-bold text-orange-400 bg-orange-950/60 border border-orange-500/40 px-3 py-1 rounded-xl text-xs">
                  +25 XP
                </span>
              </button>
            </div>

            {/* Negative Triggers */}
            <div className="flex flex-col gap-3">
              <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4" /> Simulate Penalties & Negative Reviews (-XP Losses)
              </span>

              <button
                onClick={() => onModifyXp(-60, '1-Star Customer Review: Substandard wiring cleanup', 'BAD_REVIEW')}
                className="p-4 bg-black/50 border border-red-500/30 hover:bg-red-950/30 rounded-2xl flex items-center justify-between text-left transition group"
              >
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-red-400 transition">👎 1-Star Bad Customer Review</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Dissatisfied customer feedback penalty</p>
                </div>
                <span className="font-mono font-bold text-red-400 bg-red-950/60 border border-red-500/40 px-3 py-1 rounded-xl text-xs">
                  -60 XP
                </span>
              </button>

              <button
                onClick={() => onModifyXp(-75, 'Cancellation Penalty: Cancelled request en route to customer', 'CANCEL_ENROUTE')}
                className="p-4 bg-black/50 border border-red-600/40 hover:bg-red-950/40 rounded-2xl flex items-center justify-between text-left transition group"
              >
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-red-400 transition">🚫 Cancel Request En Route</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Technician abandoned job after accepting</p>
                </div>
                <span className="font-mono font-bold text-red-500 bg-red-950/60 border border-red-600/40 px-3 py-1 rounded-xl text-xs">
                  -75 XP
                </span>
              </button>

              <button
                onClick={() => onModifyXp(-120, 'Severe Violation: Did not arrive at customer site (No-Show)', 'NO_SHOW')}
                className="p-4 bg-black/50 border border-rose-600/40 hover:bg-rose-950/40 rounded-2xl flex items-center justify-between text-left transition group"
              >
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-red-400 transition">🚷 No-Show / Did Not Arrive</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Severe reliability penalty & dispatch timeout</p>
                </div>
                <span className="font-mono font-bold text-red-600 bg-red-950/60 border border-rose-600/40 px-3 py-1 rounded-xl text-xs">
                  -120 XP
                </span>
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
