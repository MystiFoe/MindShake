
import React, { useState, useEffect } from 'react';
import { Icons } from '../constants';
import { apiClient } from '../services/api_client';
import { trackEvent } from '../services/analytics';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCount: number;
}

const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose, currentCount }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      trackEvent('upgrade_modal_viewed', { 
        current_memory_count: currentCount,
        source: 'manual_trigger'
      });
    }
  }, [isOpen, currentCount]);

  if (!isOpen) return null;

  const handleUpgrade = async () => {
    setLoading(true);
    trackEvent('upgrade_initiated', { billing_cycle: billingCycle });
    try {
      const priceId = billingCycle === 'monthly' ? 'price_monthly_id' : 'price_yearly_id';
      const { checkout_url } = await apiClient.createCheckout(priceId);
      trackEvent('upgrade_completed', { billing_cycle: billingCycle });
      window.location.href = checkout_url;
    } catch (err) {
      console.error("Checkout redirection failed", err);
      trackEvent('upgrade_failed', { billing_cycle: billingCycle });
      alert("Billing gateway unreachable. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleCycleToggle = (cycle: 'monthly' | 'yearly') => {
    setBillingCycle(cycle);
    trackEvent('upgrade_cycle_toggled', { cycle });
  };

  const features = [
    "Unlimited memories",
    "Multi-device sync",
    "Advanced AI search",
    "Priority support",
    "Export all formats",
    "API access"
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-vault/80 backdrop-blur-md">
      <div className="absolute inset-0" onClick={onClose}></div>
      
      <div className="w-full max-w-4xl glass-panel rounded-[40px] overflow-hidden relative z-10 shadow-2xl border-vault animate-in fade-in zoom-in duration-300">
        <button 
          onClick={onClose}
          className="absolute top-8 right-8 w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-dim hover:text-white transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>

        <div className="flex flex-col md:flex-row h-full">
          <div className="flex-1 p-12 bg-white/[0.02]">
            <div className="mb-10">
              <div className="p-3 w-fit rounded-2xl bg-indigo-600/20 text-indigo-400 mb-6">
                <Icons.Pulse />
              </div>
              <h2 className="text-3xl font-black tracking-tighter text-main mb-4">Elevate your <span className="text-indigo-500">Neural Link</span></h2>
              <p className="text-dim text-sm leading-relaxed font-medium">
                You've archived <span className="text-indigo-400 font-bold">{currentCount}</span> clusters. 
                Upgrade to the <span className="text-main font-bold">Pro Tier</span> for unrestricted archival and priority reasoning.
              </p>
            </div>

            <div className="space-y-4">
              {features.map((f, i) => (
                <div key={i} className="flex items-center gap-4 group">
                  <div className="w-6 h-6 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500 border border-indigo-500/20 transition-transform group-hover:scale-110">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                  <span className="text-[13px] font-bold text-dim group-hover:text-main transition-colors">{f}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 p-12 bg-indigo-600/5 flex flex-col items-center justify-center">
            <div className="flex bg-vault p-1 rounded-2xl mb-10 border border-white/5 shadow-inner">
              <button 
                onClick={() => handleCycleToggle('monthly')}
                className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${billingCycle === 'monthly' ? 'bg-indigo-600 text-white shadow-lg' : 'text-dim hover:text-main'}`}
              >
                Monthly
              </button>
              <button 
                onClick={() => handleCycleToggle('yearly')}
                className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all relative ${billingCycle === 'yearly' ? 'bg-indigo-600 text-white shadow-lg' : 'text-dim hover:text-main'}`}
              >
                Yearly
                <span className="absolute -top-3 -right-3 bg-emerald-500 text-white text-[8px] font-black px-2 py-1 rounded-full animate-bounce shadow-lg">SAVE $24</span>
              </button>
            </div>

            <div className="w-full text-center space-y-8">
              <div>
                <span className="text-5xl font-black text-main tracking-tighter">
                  {billingCycle === 'monthly' ? '$12' : '$120'}
                </span>
                <span className="text-dim text-sm font-bold ml-2 tracking-widest uppercase opacity-40">
                  / {billingCycle === 'monthly' ? 'mo' : 'yr'}
                </span>
              </div>

              <div className="space-y-4">
                <button 
                  onClick={handleUpgrade}
                  disabled={loading}
                  className="w-full h-16 bg-gradient-to-r from-indigo-600 to-violet-600 hover:scale-[1.02] active:scale-[0.98] text-white font-black text-sm uppercase tracking-[0.2em] rounded-2xl transition-all shadow-2xl shadow-indigo-600/30 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : (
                    <>
                      Upgrade to Pro
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
                    </>
                  )}
                </button>
                <p className="text-[10px] text-dim font-black uppercase tracking-widest opacity-30">Secure payment via Stripe Intelligence</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpgradeModal;
