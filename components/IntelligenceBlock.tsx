
import React, { useState } from 'react';
import { Icons } from '../constants';

interface IntelligenceBlockProps {
  answer: string;
  isThinking: boolean;
  confidence: number;
  onShowSources: () => void;
  hasSources: boolean;
  thoughts?: string[];
}

const IntelligenceBlock: React.FC<IntelligenceBlockProps> = ({ 
  answer, 
  isThinking, 
  confidence, 
  onShowSources,
  hasSources,
  thoughts = []
}) => {
  const [showLogs, setShowLogs] = useState(false);

  if (isThinking) {
    return (
      <div className="w-full glass-panel rounded-[32px] p-10 mb-12 relative overflow-hidden border-indigo-500/20">
        <div className="absolute inset-0 bg-indigo-500/5 animate-pulse"></div>
        <div className="flex items-center gap-5 mb-8">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-2 border-indigo-500/30 border-t-indigo-500 animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></div>
            </div>
          </div>
          <div className="space-y-2">
            <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em]">Neural Reasoning</h4>
            <div className="flex gap-1">
              {[1, 2, 3].map(i => <div key={i} className="h-1 w-6 bg-indigo-500/20 rounded-full"></div>)}
            </div>
          </div>
        </div>
        <div className="space-y-4 font-mono text-[11px] text-dim opacity-40">
          <p>> Initializing hybrid search vector...</p>
          <p>> Expansion logic: Bridge semantic gap between intent and archive.</p>
          <p>> Ranking candidates via Gemini-3-Pro neural weights...</p>
        </div>
      </div>
    );
  }

  if (!answer) return null;

  return (
    <div className="w-full relative overflow-hidden glass-panel rounded-[32px] p-8 md:p-12 mb-12 border-vault group hover:border-indigo-500/30 transition-all duration-700 shadow-2xl">
      <div className="absolute -top-32 -left-32 w-80 h-80 bg-indigo-600/5 blur-[120px] rounded-full pointer-events-none"></div>
      
      <div className="flex items-start justify-between mb-10">
        <div className="flex items-center gap-5">
          <div className="p-3 rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-600/20 ring-1 ring-white/20">
            <Icons.Pulse />
          </div>
          <div>
            <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-1">Vault Synthesis Engine</h3>
            <div className="flex items-center gap-3">
               <span className="text-[9px] text-dim font-bold">TRUST_SCORE:</span>
               <div className="w-32 h-1 bg-slate-800/40 rounded-full overflow-hidden">
                 <div className="h-full bg-indigo-500" style={{ width: `${confidence * 100}%` }} />
               </div>
               <span className="text-[10px] text-indigo-400 font-mono">{(confidence * 100).toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <button 
          onClick={() => setShowLogs(!showLogs)}
          className="p-2 rounded-lg text-dim hover:text-indigo-400 transition-colors"
          title="System Logs"
        >
          <Icons.Terminal />
        </button>
      </div>

      <div className="text-xl md:text-2xl font-semibold text-main leading-relaxed mb-10 tracking-tight text-balance">
        {answer}
      </div>

      {showLogs && thoughts.length > 0 && (
        <div className="mb-8 p-5 bg-black/40 rounded-2xl border border-vault font-mono text-[11px] text-emerald-500/80 leading-loose">
          <div className="flex items-center gap-2 mb-3 text-[9px] text-dim font-bold uppercase tracking-widest border-b border-white/5 pb-2">
            <Icons.Terminal /> Trace Logs
          </div>
          {thoughts.map((t, i) => <p key={i}>[{new Date().toISOString()}] REASONING_STEP: {t}</p>)}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-10 border-t border-vault">
        <div className="flex items-center gap-4 text-[10px] text-dim font-bold uppercase tracking-widest">
          <span className="flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
             Security Tier 1
          </span>
          <span className="opacity-20">|</span>
          <span className="flex items-center gap-2">
             <Icons.Shield />
             End-to-End Encryption
          </span>
        </div>
        
        {hasSources && (
          <button 
            onClick={onShowSources}
            className="group/btn px-6 py-2.5 rounded-full text-[10px] font-black text-white bg-indigo-600 hover:bg-indigo-500 transition-all uppercase tracking-[0.2em] flex items-center gap-3 shadow-lg shadow-indigo-600/20"
          >
            Trace Integrity
            <div className="transition-transform group-hover/btn:translate-x-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
            </div>
          </button>
        )}
      </div>
    </div>
  );
};

export default IntelligenceBlock;
