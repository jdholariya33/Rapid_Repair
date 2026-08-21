import React from 'react';

const TierBadge = ({ tier }) => {
  const getStyles = () => {
    switch (tier) {
      case 'PLATINUM':
      case 'ELITE':
        return 'border-crimson-light text-white shadow-[0_0_12px_rgba(255,30,39,0.5)] bg-crimson-dark/40';
      case 'GOLD':
        return 'border-yellow-600 text-yellow-400 shadow-[0_0_10px_rgba(202,138,4,0.3)] bg-yellow-950/30';
      case 'SILVER':
        return 'border-zinc-500 text-zinc-300 bg-zinc-900/30';
      case 'BRONZE':
      default:
        return 'border-orange-900 text-orange-600 bg-orange-950/20';
    }
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold border ${getStyles()} uppercase tracking-wider`}>
      {tier || 'BRONZE'}
    </span>
  );
};

export default TierBadge;
