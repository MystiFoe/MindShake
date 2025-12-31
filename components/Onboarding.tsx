
import React, { useState, useEffect } from 'react';
import { Icons } from '../constants';
import { apiClient } from '../services/api_client';
import { MemoryRecord } from '../types';
import { trackEvent } from '../services/analytics';

interface OnboardingProps {
  onComplete: (initialMemories: MemoryRecord[]) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [demoText] = useState("Had coffee with Sarah to discuss AI trends in productivity apps");
  const [isProcessing, setIsProcessing] = useState(false);
  const [demoResult, setDemoResult] = useState<MemoryRecord | null>(null);

  useEffect(() => {
    trackEvent('onboarding_started');
  }, []);

  const handleDemoCapture = async () => {
    setIsProcessing(true);
    trackEvent('onboarding_demo_captured');
    try {
      const result = await apiClient.createMemory(demoText);
      setDemoResult(result);
      setTimeout(() => setStep(3), 2500); 
    } catch (err) {
      console.error("Demo capture failed", err);
      setStep(3);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFinish = async () => {
    const initialRecords: MemoryRecord[] = [];
    if (demoResult) initialRecords.push(demoResult);
    onComplete(initialRecords);
  };

  const handleSkip = () => {
    trackEvent('onboarding_skipped', { step_reached: step });
    onComplete([]);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-vault p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.1),transparent_70%)] pointer-events-none"></div>
      
      <div className="w-full max-w-2xl glass-panel rounded-[40px] p-12 relative overflow-hidden shadow-2xl border-vault animate-in fade-in zoom-in duration-500">
        
        <div className="absolute top-10 left-0 right-0 flex justify-center gap-2">
          {[1, 2, 3].map(i => (
            <div 
              key={i} 
              className={`h-1 rounded-full transition-all duration-500 ${step === i ? 'w-8 bg-indigo-500' : 'w-2 bg-white/10'}`} 
            />
          ))}
        </div>

        {step === 1 && (
          <div className="text-center py-10 animate-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-center mb-10">
              <div className="w-24 h-24 rounded-[32px] bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-2xl shadow-indigo-500/40 flex items-center justify-center text-white animate-pulse">
                <Icons.Pulse />
              </div>
            </div>
            <h1 className="text-4xl font-black tracking-tighter text-main mb-4">Welcome to <span className="text-indigo-500">MindShake</span></h1>
            <p className="text-dim text-lg font-medium opacity-60 mb-12">Your AI-powered memory vault</p>
            <button 
              onClick={() => { setStep(2); trackEvent('onboarding_step_2'); }}
              className="px-10 h-16 bg-white text-vault font-black text-sm uppercase tracking-[0.2em] rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-xl"
            >
              Get Started
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in slide-in-from-right-4 duration-500">
            <div className="mb-8">
              <h2 className="text-2xl font-black tracking-tighter text-main mb-2">Neural Capture Demo</h2>
              <p className="text-dim text-sm font-medium">Watch how MindShake structures your thoughts.</p>
            </div>

            <div className="glass-panel rounded-3xl p-6 mb-8 border-indigo-500/20 bg-indigo-500/5">
              <p className="text-main font-bold italic mb-6 leading-relaxed">"{demoText}"</p>
              
              {!demoResult ? (
                <button 
                  onClick={handleDemoCapture}
                  disabled={isProcessing}
                  className="w-full h-14 bg-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Analyzing Neural Clusters...
                    </>
                  ) : 'Capture This Memory'}
                </button>
              ) : (
                <div className="animate-in zoom-in-95 duration-500 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-4">
                  <div className="text-emerald-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                  <div>
                    <p className="text-xs font-black text-emerald-400 uppercase tracking-widest">Memory Vaulted</p>
                    <p className="text-[11px] text-dim font-medium">See? Now you'll never forget this.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center">
               <span className="text-[10px] font-black text-dim uppercase tracking-widest opacity-40">30 Second Induction</span>
               <button 
                disabled={!demoResult}
                onClick={() => { setStep(3); trackEvent('onboarding_step_3'); }}
                className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.2em] hover:text-white transition-colors disabled:opacity-20"
               >
                 Next Protocol
               </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in slide-in-from-right-4 duration-500">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-black tracking-tighter text-main mb-2">Make it a habit</h2>
              <p className="text-dim text-sm font-medium">Your second brain requires consistency.</p>
            </div>

            <div className="space-y-4 mb-10">
              <label className="flex items-center gap-5 p-6 glass-panel rounded-3xl border-vault cursor-pointer hover:bg-white/[0.02] transition-colors">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-vault bg-vault text-indigo-600 focus:ring-indigo-500" />
                <div className="text-left">
                  <p className="text-[13px] font-bold text-main">Daily Synapse Check</p>
                  <p className="text-[11px] text-dim">Reminder at 9:00 PM to log your day.</p>
                </div>
              </label>

              <div className="p-6 glass-panel rounded-3xl border-vault flex items-center justify-between">
                <div className="text-left">
                  <p className="text-[13px] font-bold text-main">Mobile Protocol</p>
                  <p className="text-[11px] text-dim">Install on iOS/Android for on-the-go capture.</p>
                </div>
                <button 
                  onClick={() => trackEvent('onboarding_get_mobile_link_clicked')}
                  className="text-[10px] font-black text-indigo-400 border border-indigo-500/20 px-4 py-2 rounded-xl"
                >
                  GET LINK
                </button>
              </div>
            </div>

            <button 
              onClick={handleFinish}
              className="w-full h-16 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black text-sm uppercase tracking-[0.2em] rounded-2xl transition-all shadow-2xl shadow-indigo-600/30"
            >
              Enter Vault
            </button>
          </div>
        )}

        <button 
          onClick={handleSkip}
          className="absolute bottom-10 right-10 text-[10px] font-black text-dim/40 hover:text-main uppercase tracking-widest transition-colors"
        >
          Skip Induction
        </button>
      </div>
    </div>
  );
};

export default Onboarding;
