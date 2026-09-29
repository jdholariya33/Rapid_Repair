import React from 'react';
import { Trophy, Sparkles, X, ShieldAlert, CheckCircle2, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const LevelCelebrationModal = ({ celebration, onClose }) => {
  if (!celebration || !celebration.show) return null;

  const isLevelUp = celebration.type === 'LEVEL_UP';

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-fade-in">
      <div className={`w-full max-w-md rounded-3xl p-6 md:p-8 flex flex-col items-center text-center gap-5 relative shadow-2xl border-2 ${
        isLevelUp 
          ? 'bg-charcoal border-crimson shadow-[0_0_60px_rgba(213,0,0,0.7)]' 
          : 'bg-charcoal border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.5)]'
      }`}>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-lg bg-black/40 border border-zinc-800"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Icon & Glow */}
        <div className="relative mt-2">
          <div className={`w-20 h-20 rounded-3xl flex items-center justify-center text-4xl shadow-inner border ${
            isLevelUp 
              ? 'bg-crimson/20 border-crimson/60 text-crimson-light animate-bounce' 
              : 'bg-red-950/40 border-red-500/50 text-red-400 animate-pulse'
          }`}>
            {isLevelUp ? '🏆' : '⚠️'}
          </div>
          {isLevelUp && (
            <Sparkles className="w-6 h-6 text-yellow-400 absolute -top-2 -right-2 animate-spin" style={{ animationDuration: '4s' }} />
          )}
        </div>

        {/* Title */}
        <div>
          <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider ${
            isLevelUp 
              ? 'bg-crimson text-white shadow-crimson-glow' 
              : 'bg-red-950 text-red-400 border border-red-500/30'
          }`}>
            {isLevelUp ? '🎉 PROMOTION ACHIEVED!' : 'REPUTATION ALERT'}
          </span>
          <h2 className="font-header font-black text-2xl text-white mt-2">
            {celebration.title || (isLevelUp ? 'Level Up Promotion!' : 'Reputation Level Updated')}
          </h2>
          <p className="text-xs text-zinc-300 mt-1 max-w-sm leading-relaxed">
            {celebration.message}
          </p>
        </div>

        {/* Details Card */}
        <div className="w-full p-4 rounded-2xl bg-black/60 border border-zinc-850 flex flex-col gap-2.5 text-xs text-left">
          <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
            <span className="text-zinc-400">Current Level</span>
            <span className="font-bold text-white font-mono">{celebration.levelTitle || `Level ${celebration.level}`}</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
            <span className="text-zinc-400">Current XP Balance</span>
            <span className="font-bold font-mono text-crimson-light">{celebration.xp} XP</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">{isLevelUp ? 'Unlocked Perk' : 'Status'}</span>
            <span className="font-bold text-emerald-400 text-[11px]">{celebration.perk || 'Tier benefits active'}</span>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={onClose}
          className={`w-full py-3.5 rounded-xl font-bold text-xs transition shadow-lg flex items-center justify-center gap-2 ${
            isLevelUp 
              ? 'bg-crimson hover:bg-crimson-light text-white shadow-crimson-glow hover:scale-105 active:scale-95' 
              : 'bg-zinc-800 hover:bg-zinc-700 text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {isLevelUp ? 'Claim Bonus & Continue' : 'Acknowledge & Continue'}
        </button>

      </div>
    </div>
  );
};

export const XpToast = ({ toast, onClose }) => {
  if (!toast || !toast.show) return null;

  const isGain = toast.type === 'gain' || toast.amount > 0;

  return (
    <div className="fixed top-20 right-6 z-50 animate-slide-in-right">
      <div className={`p-4 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center gap-3.5 min-w-[280px] max-w-sm ${
        isGain 
          ? 'bg-charcoal/95 border-emerald-500/50 text-white shadow-[0_0_25px_rgba(16,185,129,0.3)]' 
          : 'bg-charcoal/95 border-red-500/50 text-white shadow-[0_0_25px_rgba(239,68,68,0.3)]'
      }`}>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
          isGain ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-400' : 'bg-red-950/60 border border-red-500/40 text-red-400'
        }`}>
          {isGain ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={`text-xs font-mono font-black ${isGain ? 'text-emerald-400' : 'text-red-400'}`}>
              {isGain ? `+${toast.amount}` : `${toast.amount}`} XP
            </span>
            <span className="text-[10px] text-zinc-500">• {isGain ? 'Reputation Gain' : 'Penalty Incurred'}</span>
          </div>
          <p className="text-[11px] text-zinc-200 truncate mt-0.5">{toast.message}</p>
        </div>

        <button onClick={onClose} className="text-zinc-500 hover:text-white p-1">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
