import React from 'react';
import { Icons } from '../constants';

interface IntelligenceBlockProps {
  answer: string;
  isThinking: boolean;
  confidence: number;
  onShowSources: () => void;
  hasSources: boolean;
}

const IntelligenceBlock: React.FC<IntelligenceBlockProps> = ({ 
  answer, 
  isThinking, 
  confidence, 
  onShowSources,
  hasSources
}) => {
  if (isThinking) {
    return (
      <div className="w-full glass-panel rounded-[32px] p-8 mb-12 relative overflow-hidden">
        <div className="absolute inset-0 shimmer opacity-20"></div>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center animate-pulse">
            <div className="w-5 h-5 rounded-full bg-indigo-500/40"></div>
          </div>
          <div className="space-y-2">
            <div className="h-4 w-32 bg-slate-800 rounded-full opacity-20"></div>
            <div className="h-2 w-20 bg-slate-800/50 rounded-full opacity-20"></div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-4 w-full bg-slate-800/40 rounded-full opacity-10"></div>
          <div className="h-4 w-[85%] bg-slate-800/40 rounded-full opacity-10"></div>
        </div>
      </div>
    );
  }

  if (!answer) return null;

  return (
    <div className="w-full relative overflow-hidden glass-panel rounded-[32px] p-8 md:p-10 mb-12 shadow-[0_20px_60px_rgba(0,0,0,0.15)] border-vault group transition-all duration-700">
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/10 blur-[100px] rounded-full group-hover:bg-indigo-600/20 transition-all duration-700"></div>
      
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-indigo-600 to-pink-500 shadow-lg shadow-indigo-500/20 ring-1 ring-white/20">
            <Icons.Sparkle />
          </div>
          <div>
            <h3 className="text-xs font-bold text-indigo-500 uppercase tracking-[0.2em] mb-0.5">Neural Synthesis</h3>
            <div className="flex items-center gap-2">
               <span className="text-[10px] text-dim font-mono">TRUST_INDEX:</span>
               <div className="w-24 h-1 bg-slate-800/20 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-indigo-500 transition-all duration-1000 ease-out" 
                   style={{ width: `${confidence * 100}%` }}
                 />
               </div>
               <span className="text-[10px] text-indigo-500 font-bold">{(confidence * 100).toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="text-xl md:text-2xl font-medium text-main leading-[1.6] mb-10 tracking-tight">
        {answer}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-vault">
        <div className="flex items-center gap-3 text-[11px] text-dim font-medium">
          <span className="flex items-center gap-1">
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
             MindShake Pro v1.2
          </span>
          <span className="text-dim opacity-30">|</span>
          <span>MigSak Hybrid Retrieval</span>
        </div>
        
        {hasSources && (
          <button 
            onClick={onShowSources}
            className="px-5 py-2 rounded-full text-[11px] font-bold text-main bg-white/5 border border-vault hover:bg-white/10 transition-all uppercase tracking-wider flex items-center gap-2 shadow-sm"
          >
            Trace Integrity
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default IntelligenceBlock;