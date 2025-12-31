
import React, { useState, lazy, Suspense } from 'react';
import { MemoryRecord } from '../types';
import { Icons } from '../constants';

const ShareModal = lazy(() => import('./ShareModal'));

interface MemoryCardProps {
  memory: MemoryRecord;
  onDelete: (id: string) => void;
}

const MemoryCard: React.FC<MemoryCardProps> = ({ memory, onDelete }) => {
  const [showShareModal, setShowShareModal] = useState(false);
  const isHighValue = memory.importance >= 8;

  return (
    <>
      <div className={`glass-panel group relative flex flex-col rounded-[28px] p-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl border-vault h-full ${isHighValue ? 'hover:border-rose-500/30' : 'hover:border-indigo-500/30'}`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2">
            <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${isHighValue ? 'text-rose-500 bg-rose-500/10 border-rose-500/20' : 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'}`}>
              Priority {memory.importance}
            </div>
          </div>
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
            <button 
              onClick={() => setShowShareModal(true)}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-dim hover:text-indigo-400"
            >
              <Icons.Share />
            </button>
            <button 
              onClick={() => onDelete(memory.id)}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-dim hover:text-rose-500"
            >
              <Icons.Delete />
            </button>
          </div>
        </div>

        <h3 className="text-lg font-bold text-main mb-3 leading-tight tracking-tight truncate">
          {memory.title}
        </h3>
        
        <p className="text-[13px] text-dim leading-relaxed mb-6 line-clamp-2 opacity-90 font-medium h-[40px]">
          {memory.summary}
        </p>

        {memory.imageUrl && (
          <div className="mb-6 rounded-2xl overflow-hidden aspect-video relative group/img border border-vault bg-slate-900">
            <img 
              loading="lazy" 
              src={memory.imageUrl} 
              alt="Neural Fragment" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-105" 
            />
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 mb-8 overflow-hidden h-6">
          {memory.entities.slice(0, 3).map((entity, i) => (
            <span key={i} className="px-2 py-1 rounded-md bg-white/5 text-dim border border-vault text-[8px] font-bold uppercase truncate max-w-[80px]">
              {entity.name}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-6 border-t border-vault flex items-center justify-between">
          <div className="flex items-center gap-3 text-[10px] font-black text-dim uppercase tracking-widest">
            <Icons.Lock />
            <span className="opacity-50">Vaulted</span>
          </div>
          <span className="text-[10px] text-dim font-mono">
            {new Date(memory.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>

      <Suspense fallback={null}>
        {showShareModal && (
          <ShareModal 
            isOpen={showShareModal} 
            onClose={() => setShowShareModal(false)} 
            memory={memory} 
          />
        )}
      </Suspense>
    </>
  );
};

export default MemoryCard;
