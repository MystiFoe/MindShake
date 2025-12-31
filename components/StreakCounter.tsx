
import React from 'react';
import { Icons } from '../constants';

interface StreakCounterProps {
  currentStreak: number;
  longestStreak: number;
  lastMemoryDate: string; // YYYY-MM-DD
}

const StreakCounter: React.FC<StreakCounterProps> = ({ currentStreak, longestStreak, lastMemoryDate }) => {
  const today = new Date().toISOString().split('T')[0];
  const isBroken = lastMemoryDate !== today && 
                   lastMemoryDate !== new Date(Date.now() - 86400000).toISOString().split('T')[0] &&
                   currentStreak === 0;

  const isActive = currentStreak > 0;

  return (
    <div className="mx-6 mb-8 glass-panel rounded-3xl p-5 border-vault relative overflow-hidden group cursor-pointer hover:border-indigo-500/30 transition-all">
      {/* Background Glow */}
      {isActive && (
        <div className="absolute -right-4 -top-4 w-16 h-16 bg-orange-500/10 blur-2xl rounded-full animate-pulse" />
      )}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl transition-all ${isActive ? 'bg-gradient-to-tr from-orange-500 to-amber-400 text-white shadow-lg shadow-orange-500/20 animate-bounce' : 'bg-slate-800 text-dim'}`}>
            {isActive ? <Icons.Fire /> : <Icons.Heart />}
          </div>
          <div>
            <p className="text-[10px] font-black text-dim uppercase tracking-[0.2em] opacity-60">Daily Synapse</p>
            <h4 className={`text-sm font-black tracking-tight transition-colors ${isActive ? 'text-orange-400' : 'text-main'}`}>
              {isActive ? `${currentStreak} Day Streak` : 'Link Broken'}
            </h4>
          </div>
        </div>
        
        <div className="px-2 py-1 rounded-lg bg-white/5 border border-vault flex items-center gap-2">
           <Icons.Calendar />
           <span className="text-[9px] font-black text-dim uppercase">{longestStreak} MAX</span>
        </div>
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-vault">
        <span className="text-[9px] font-bold text-dim/40 uppercase tracking-widest italic">
          {isActive ? 'Neural Link Active' : 'Start a new streak'}
        </span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(i => (
            <div 
              key={i} 
              className={`w-1 h-3 rounded-full transition-all ${i <= currentStreak % 5 || (currentStreak > 0 && i === 5) ? 'bg-orange-500' : 'bg-slate-800'}`} 
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default StreakCounter;
