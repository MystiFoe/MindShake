
import React from 'react';
import { Icons } from '../constants';

interface PricingBadgeProps {
  subscription: {
    tier: string;
    status: string;
    usage: number;
  };
  currentCount: number;
  onUpgrade: () => void;
  onPortal: () => void;
}

const PricingBadge: React.FC<PricingBadgeProps> = ({ subscription, currentCount, onUpgrade, onPortal }) => {
  const isPro = subscription.tier === 'pro';
  const limit = isPro ? Infinity : 100;
  const percentage = isPro ? 100 : Math.min((currentCount / limit) * 100, 100);
  const isNearLimit = !isPro && currentCount >= 90;

  return (
    <div className="glass-panel rounded-3xl p-6 border-vault group hover:border-indigo-500/30 transition-all">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[9px] font-black text-dim uppercase tracking-[0.2em]">Usage Protocol</span>
        {isPro ? (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">UNLIMITED</span>
            <button 
              onClick={onPortal}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-dim hover:text-main transition-colors"
              title="Manage Billing"
            >
              <Icons.Terminal />
            </button>
          </div>
        ) : (
          <button 
            onClick={onUpgrade}
            className={`text-[9px] font-black px-2.5 py-1 rounded-full transition-all border ${
              isNearLimit 
              ? 'bg-rose-500 text-white border-rose-400 animate-pulse' 
              : 'text-indigo-400 border-indigo-500/30 hover:bg-indigo-500 hover:text-white'
            }`}
          >
            {isNearLimit ? 'LIMIT REACHED - UPGRADE' : 'UPGRADE'}
          </button>
        )}
      </div>

      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden mb-3">
        <div 
          className={`h-full transition-all duration-1000 ${isPro ? 'bg-indigo-500 shadow-[0_0_10px_#4f46e5]' : (isNearLimit ? 'bg-rose-500 shadow-[0_0_10px_#f43f5e]' : 'bg-indigo-500')}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-[10px] font-black text-dim uppercase tracking-widest">
          {currentCount} <span className="opacity-30">/</span> {isPro ? '∞' : '100'} Clusters
        </p>
        <span className="text-[8px] font-black text-dim/30 uppercase tracking-[0.2em]">{isPro ? 'Priority access' : 'Intel Tier'}</span>
      </div>
    </div>
  );
};

export default PricingBadge;
