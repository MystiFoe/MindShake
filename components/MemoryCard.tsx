import React from 'react';
import { MemoryRecord } from '../types';
import { Icons } from '../constants';

interface MemoryCardProps {
  memory: MemoryRecord;
  onDelete: (id: string) => void;
}

const MemoryCard: React.FC<MemoryCardProps> = ({ memory, onDelete }) => {
  const getRankStyle = (score: number) => {
    if (score >= 8) return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
    if (score >= 5) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-dim bg-white/5 border-vault';
  };

  return (
    <div className="glass-panel group relative flex flex-col rounded-[24px] p-6 transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_10px_40px_rgba(0,0,0,0.1)] hover:border-indigo-500/30">
      <div className="flex items-center justify-between mb-5">
        <div className="flex gap-2">
          <div className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest border ${getRankStyle(memory.importance)}`}>
            Rank {memory.importance}
          </div>
          <div className="px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest bg-white/5 text-dim border border-vault">
            {memory.category}
          </div>
        </div>
        <button 
          onClick={() => onDelete(memory.id)}
          className="w-8 h-8 flex items-center justify-center rounded-full text-dim hover:text-rose-500 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all duration-300"
        >
          <Icons.Delete />
        </button>
      </div>

      <h3 className="text-base font-bold text-main mb-3 group-hover:text-indigo-500 transition-colors leading-tight">
        {memory.title}
      </h3>
      
      <p className="text-sm text-dim leading-relaxed mb-6 line-clamp-3 font-normal opacity-80">
        {memory.summary}
      </p>

      {memory.imageUrl && (
        <div className="mb-6 rounded-2xl overflow-hidden aspect-video relative group/img border border-vault">
          <div className="absolute inset-0 bg-slate-900/40 group-hover/img:bg-transparent transition-colors z-10"></div>
          <img src={memory.imageUrl} alt="Memory Snapshot" className="w-full h-full object-cover" />
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 mb-6">
        {memory.entities.slice(0, 3).map((entity, i) => (
          <span key={i} className="px-2 py-1 rounded-md bg-indigo-500/5 text-indigo-500/70 border border-indigo-500/10 text-[9px] font-bold uppercase tracking-tight">
            {entity.name}
          </span>
        ))}
        {memory.entities.length > 3 && (
          <span className="px-2 py-1 text-[9px] text-dim font-bold uppercase">+{memory.entities.length - 3}</span>
        )}
      </div>

      <div className="mt-auto pt-5 border-t border-vault flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] font-bold text-dim uppercase tracking-tighter">
          <div className="p-1 rounded bg-emerald-500/10 text-emerald-500">
             <Icons.Shield />
          </div>
          <span className="opacity-60">MigSak Vault Guard</span>
        </div>
        <span className="text-[10px] text-dim font-mono">
          {new Date(memory.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      </div>

      {memory.privacyAlerts && memory.privacyAlerts.length > 0 && (
        <div className="absolute top-4 right-4">
          <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.6)] animate-pulse" />
        </div>
      )}
    </div>
  );
};

export default MemoryCard;