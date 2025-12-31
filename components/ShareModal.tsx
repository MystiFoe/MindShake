
import React, { useRef, useState, useEffect } from 'react';
import { Icons } from '../constants';
import { MemoryRecord } from '../types';
import { generateShareCard, shareToTwitter, shareToLinkedIn, copyShareLink } from '../utils/shareCard';
import { trackEvent } from '../services/analytics';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  memory: MemoryRecord;
}

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, memory }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardRefId = `share-card-${memory.id}`;

  useEffect(() => {
    if (isOpen) {
      trackEvent('share_modal_opened', { category: memory.category });
    }
  }, [isOpen, memory.category]);

  if (!isOpen) return null;

  const handleDownload = async () => {
    setIsGenerating(true);
    trackEvent('share_clicked', { type: 'download_png', category: memory.category });
    const dataUrl = await generateShareCard(cardRefId);
    if (dataUrl) {
      const link = document.createElement('a');
      link.download = `mindshake-memory-${memory.id}.png`;
      link.href = dataUrl;
      link.click();
    }
    setIsGenerating(false);
  };

  const handleCopyLink = () => {
    copyShareLink(memory.id);
    setCopied(true);
    trackEvent('share_clicked', { type: 'copy_link', category: memory.category });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTwitter = () => {
    trackEvent('share_clicked', { type: 'twitter', category: memory.category });
    shareToTwitter(memory);
  };

  const handleLinkedIn = () => {
    trackEvent('share_clicked', { type: 'linkedin', category: memory.category });
    shareToLinkedIn(memory);
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-vault/90 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="absolute inset-0" onClick={onClose}></div>
      
      <div className="w-full max-w-5xl glass-panel rounded-[40px] p-8 md:p-12 relative z-10 border-vault shadow-2xl overflow-hidden flex flex-col md:flex-row gap-12 animate-in slide-in-from-bottom-8">
        
        <div className="flex-1 flex flex-col items-center gap-6">
          <div className="w-full flex justify-between items-center px-2">
            <span className="text-[10px] font-black text-dim uppercase tracking-[0.3em]">Neural Preview</span>
            <div className="flex gap-2">
              <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
              <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
            </div>
          </div>

          <div className="w-full aspect-[1200/630] rounded-[32px] overflow-hidden shadow-2xl relative border border-white/10" id={cardRefId}>
             <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-violet-700 to-fuchsia-800"></div>
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.1),transparent)]"></div>
             
             <div className="relative h-full p-12 flex flex-col justify-between text-white">
                <div className="flex justify-between items-start">
                   <div className="space-y-2">
                     <div className="px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md w-fit text-[11px] font-black uppercase tracking-widest">
                       {memory.category}
                     </div>
                     <h2 className="text-4xl font-black tracking-tighter leading-tight max-w-[80%] drop-shadow-xl mt-4">
                       {memory.title}
                     </h2>
                   </div>
                   <div className="w-24 h-24 bg-white/5 backdrop-blur-xl border border-white/20 rounded-3xl p-4 flex items-center justify-center">
                      <div className="w-full h-full bg-white rounded-lg p-1 opacity-80">
                         <div className="w-full h-full border-2 border-slate-900 border-dashed"></div>
                      </div>
                   </div>
                </div>

                <p className="text-lg font-medium opacity-80 leading-relaxed max-w-2xl line-clamp-3 italic">
                  "{memory.maskedText || memory.summary}"
                </p>

                <div className="flex items-center justify-between pt-8 border-t border-white/10">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-lg border border-white/20 shadow-inner">
                         <Icons.Pulse />
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Vault Intelligence</p>
                        <p className="text-sm font-black tracking-tighter">mindshake.ai/arch</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mb-1">Captured with</p>
                      <Icons.MindShakeLogo className="h-5" />
                   </div>
                </div>
             </div>
          </div>
          <p className="text-[9px] text-dim font-black uppercase tracking-widest opacity-30">1200x630 Neural Export • Security Tier 1</p>
        </div>

        <div className="w-full md:w-80 flex flex-col gap-8">
           <div>
              <h3 className="text-xl font-black tracking-tighter text-main mb-2">Spread the <span className="text-indigo-500">Signal</span></h3>
              <p className="text-dim text-xs font-medium leading-relaxed">Broadcast your archived intelligence to the network. PII has been automatically redacted.</p>
           </div>

           <div className="space-y-3">
              <button 
                onClick={handleDownload}
                disabled={isGenerating}
                className="w-full h-14 bg-white text-vault rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl disabled:opacity-50"
              >
                {isGenerating ? <div className="w-4 h-4 border-2 border-vault/20 border-t-vault rounded-full animate-spin"></div> : <Icons.Download />}
                Download Image
              </button>
              
              <button 
                onClick={handleCopyLink}
                className="w-full h-14 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 text-main transition-all"
              >
                {copied ? 'Link Copied!' : 'Copy Private Link'}
              </button>
           </div>

           <div className="pt-8 border-t border-vault">
              <p className="text-[9px] font-black text-dim uppercase tracking-[0.3em] mb-4 ml-1">Network Protocols</p>
              <div className="grid grid-cols-2 gap-4">
                 <button 
                    onClick={handleTwitter}
                    className="h-12 flex items-center justify-center gap-2 rounded-xl bg-slate-900 border border-white/5 hover:bg-slate-800 transition-all text-[10px] font-black uppercase tracking-widest text-dim hover:text-white"
                 >
                    Twitter
                 </button>
                 <button 
                    onClick={handleLinkedIn}
                    className="h-12 flex items-center justify-center gap-2 rounded-xl bg-slate-900 border border-white/5 hover:bg-slate-800 transition-all text-[10px] font-black uppercase tracking-widest text-dim hover:text-white"
                 >
                    LinkedIn
                 </button>
              </div>
           </div>

           <div className="mt-auto">
             <div className="flex items-center gap-3 p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10">
                <Icons.Lock />
                <p className="text-[9px] font-bold text-indigo-400 leading-tight uppercase tracking-widest">
                  Neural assets are encrypted. Only the public preview will be visible to external nodes.
                </p>
             </div>
           </div>
        </div>

        <button 
          onClick={onClose}
          className="absolute top-8 right-8 w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-dim hover:text-white transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
    </div>
  );
};

export default ShareModal;
