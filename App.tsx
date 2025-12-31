
import React, { useState, useEffect, useRef, lazy, Suspense, useMemo } from 'react';
import { Toaster } from 'react-hot-toast';
import { Icons } from './constants';
import { MemoryRecord, MemoryCategory, IngestionStatus } from './types';
import { apiClient } from './services/api_client';
import { useSemanticSearch } from './hooks/useSearch';
import { useOnboarding } from './hooks/useOnboarding';
import { useNotifications } from './hooks/useNotifications';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { trackEvent, identifyUser } from './services/analytics';
import { showError, showSuccess } from './services/toast';
import { captureError } from './services/sentry';
import SmartInput from './components/SmartInput';
import IntelligenceBlock from './components/IntelligenceBlock';
import PricingBadge from './components/PricingBadge';
import StreakCounter from './components/StreakCounter';
import ErrorBoundary from './components/ErrorBoundary';
import VirtualMemoryList from './components/VirtualMemoryList';
import { auth } from './firebase-config';

const Onboarding = lazy(() => import('./components/Onboarding'));
const SearchModal = lazy(() => import('./components/SearchModal'));
const UpgradeModal = lazy(() => import('./components/UpgradeModal'));
const KeyboardShortcutsModal = lazy(() => import('./components/KeyboardShortcutsModal'));

const LoadingSpinner = () => (
  <div className="fixed inset-0 z-[1000] bg-vault/50 backdrop-blur-md flex items-center justify-center">
    <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
  </div>
);

const App: React.FC = () => {
  const [memories, setMemories] = useState<MemoryRecord[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ingestionStep, setIngestionStep] = useState<IngestionStatus>('READY');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [subscription, setSubscription] = useState({ 
    tier: 'free', 
    status: 'none', 
    usage: 0,
    streak: { current: 0, longest: 0, last_date: '' }
  });
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const resultsContainerRef = useRef<HTMLDivElement>(null);
  const smartInputRef = useRef<{ focus: () => void } | null>(null);
  const [vaultDimensions, setVaultDimensions] = useState({ width: 0, height: 0 });

  const { hasSeenOnboarding, completeOnboarding, isInitializing } = useOnboarding();
  const semanticResults = useSemanticSearch(searchQuery, memories);
  useNotifications(hasSeenOnboarding);

  useKeyboardShortcuts({
    onSearch: () => setIsSearchOpen(true),
    onNewMemory: () => smartInputRef.current?.focus(),
    onShowShortcuts: () => setShowShortcutsModal(prev => !prev),
    onCloseModals: () => {
      setIsSearchOpen(false);
      setShowUpgradeModal(false);
      setShowShortcutsModal(false);
    }
  });

  const displayMemories = useMemo(() => 
    semanticResults.sources.filter(m => 
      activeCategory === 'All' || m.category === activeCategory
    ),
    [semanticResults.sources, activeCategory]
  );

  useEffect(() => {
    const handleResize = () => {
      if (resultsContainerRef.current) {
        setVaultDimensions({
          width: resultsContainerRef.current.clientWidth,
          height: Math.max(window.innerHeight - 400, 500)
        });
      }
    };
    
    setTimeout(handleResize, 100);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [hasSeenOnboarding]);

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      identifyUser(currentUser.uid, {
        email: currentUser.email,
        tier: subscription.tier,
        streak: subscription.streak.current
      });
    }
  }, [subscription.tier, subscription.streak.current]);

  useEffect(() => {
    const initVault = async () => {
      try {
        const [memoryData, subData] = await Promise.all([
          apiClient.getMemories(),
          apiClient.getSubscription()
        ]);
        setMemories(memoryData);
        setSubscription(subData);
      } catch (err) {
        const saved = localStorage.getItem('migsak_vault_v2');
        if (saved) setMemories(JSON.parse(saved));
        captureError(err, { source: 'initVault' });
      }
    };
    if (hasSeenOnboarding) initVault();
  }, [hasSeenOnboarding]);

  const handleProcessMemory = async (text: string, image?: string) => {
    if (subscription.tier === 'free' && memories.length >= 100) {
      setShowUpgradeModal(true);
      return;
    }
    
    setIsProcessing(true);
    setIngestionStep('ANALYSIS');
    try {
      const result = await apiClient.createMemory(text, image);
      setMemories(prev => [result, ...prev]);
      showSuccess("Intelligence Cluster vaulted.");
      if (result.streak_update) setSubscription(prev => ({ ...prev, streak: result.streak_update! }));
    } catch (err: any) {
      captureError(err, { source: 'processMemory' });
    } finally {
      setIsProcessing(false);
      setIngestionStep('READY');
    }
  };

  const renderEmptyState = () => {
    if (memories.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-20 animate-in fade-in slide-in-from-bottom-12 duration-1000">
          <div className="w-24 h-24 rounded-full bg-indigo-600/10 flex items-center justify-center text-indigo-500 mb-12 border border-indigo-500/20 shadow-inner">
            <Icons.Pulse />
          </div>
          <h2 className="text-4xl font-black text-main tracking-tighter mb-4 text-center leading-tight">Your mind palace awaits its first memory.</h2>
          <p className="text-dim text-xl mb-16 text-center opacity-60 font-medium">What will you remember today?</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl mb-16">
            {[
              { icon: <Icons.Fire />, title: "Ideas", color: "from-orange-500/10", label: "💡 Start Brainstorming" },
              { icon: <Icons.Shield />, title: "Knowledge", color: "from-indigo-500/10", label: "📚 Archive Facts" },
              { icon: <Icons.Terminal />, title: "Work", color: "from-emerald-500/10", label: "💼 Professional Intel" }
            ].map(card => (
              <button 
                key={card.title} 
                onClick={() => smartInputRef.current?.focus()}
                className={`glass-panel p-8 rounded-[32px] border-vault bg-gradient-to-br ${card.color} to-transparent text-center hover:scale-[1.02] transition-all group`}
              >
                <div className="flex justify-center mb-4 text-white/30 group-hover:text-white transition-colors">{card.icon}</div>
                <div className="space-y-1">
                  <span className="text-[11px] font-black uppercase tracking-widest text-dim group-hover:text-main">{card.title}</span>
                  <p className="text-[10px] text-dim/40 font-bold uppercase">{card.label}</p>
                </div>
              </button>
            ))}
          </div>

          <button 
            onClick={() => smartInputRef.current?.focus()}
            className="h-20 px-12 bg-indigo-600 text-white font-black text-sm uppercase tracking-[0.3em] rounded-3xl shadow-2xl shadow-indigo-600/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-4"
          >
            Capture Your First Memory
            <Icons.Terminal />
          </button>
        </div>
      );
    }

    if (displayMemories.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-40 animate-in fade-in duration-700">
           <div className="mb-8 p-6 rounded-3xl bg-white/5 border border-vault text-dim opacity-30"><Icons.Shield /></div>
           <h3 className="text-2xl font-black text-main tracking-tight mb-3">No {activeCategory} memories yet.</h3>
           <p className="text-sm text-dim uppercase tracking-widest font-bold opacity-40">Capture your first {activeCategory} memory to get started.</p>
           <button 
              onClick={() => smartInputRef.current?.focus()}
              className="mt-10 text-[11px] font-black text-indigo-400 hover:text-white transition-colors uppercase tracking-[0.2em]"
           >
             Initialize Sequence
           </button>
        </div>
      );
    }

    return null;
  };

  if (isInitializing) return <LoadingSpinner />;
  
  if (!hasSeenOnboarding) {
    return (
      <Suspense fallback={<LoadingSpinner />}>
        <Onboarding onComplete={(mems) => { setMemories(prev => [...mems, ...prev]); completeOnboarding(); }} />
      </Suspense>
    );
  }

  return (
    <ErrorBoundary>
      <Toaster />
      <div className="flex h-screen overflow-hidden bg-vault text-main">
        <aside className="w-80 border-r border-vault flex-shrink-0 flex flex-col z-30 bg-vault/50 backdrop-blur-3xl">
          <div className="p-10 flex-1 overflow-y-auto custom-scrollbar">
            <div className="mb-14">
              <div className="flex items-center gap-4 mb-3">
                <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500"><Icons.Pulse /></div>
                <h1 className="text-xl font-black tracking-tighter text-main italic">MINDSHAKE</h1>
              </div>
              <p className="text-[8px] font-black text-dim uppercase tracking-[0.5em] opacity-30 pl-1">Neural Archival System</p>
            </div>

            <StreakCounter 
              currentStreak={subscription.streak.current} 
              longestStreak={subscription.streak.longest} 
              lastMemoryDate={subscription.streak.last_date}
            />

            <nav className="space-y-1.5">
              {['All', ...Object.values(MemoryCategory)].map(item => (
                <button
                  key={item}
                  onClick={() => setActiveCategory(item)}
                  className={`w-full text-left px-5 py-3.5 rounded-2xl text-[12px] font-black uppercase tracking-widest transition-all ${activeCategory === item ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 shadow-inner' : 'text-dim hover:bg-white/[0.03]'}`}
                >
                  {item}
                </button>
              ))}
            </nav>
          </div>
          <div className="p-8 border-t border-vault">
            <PricingBadge subscription={subscription} currentCount={memories.length} onUpgrade={() => setShowUpgradeModal(true)} onPortal={() => {}} />
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto relative bg-vault custom-scrollbar">
          <div className="max-w-5xl mx-auto px-12 pt-10">
            <header className="mb-14 flex items-center justify-between sticky top-0 bg-vault/80 backdrop-blur-xl z-40 py-6 -mt-6">
              <button onClick={() => setIsSearchOpen(true)} className="relative w-full max-w-xl group text-left">
                <div className="w-full bg-white/[0.03] border border-vault rounded-[24px] py-4.5 pl-14 pr-6 text-[14px] text-dim/60 font-black uppercase tracking-widest shadow-inner group-hover:border-indigo-500/30 transition-all">
                  <span>Search encrypted clusters... (⌘K)</span>
                </div>
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-dim"><Icons.Search /></div>
              </button>
              <button 
                onClick={() => setShowShortcutsModal(true)}
                className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white/5 border border-vault text-dim hover:text-indigo-400 hover:border-indigo-500/30 transition-all ml-6"
                title="System Shortcuts (⌘/)"
              >
                <Icons.Terminal />
              </button>
            </header>

            <IntelligenceBlock 
              answer={semanticResults.answer} 
              isThinking={semanticResults.isThinking} 
              confidence={semanticResults.confidence}
              hasSources={semanticResults.sources.length > 0}
              onShowSources={() => resultsContainerRef.current?.scrollIntoView({ behavior: 'smooth' })}
            />

            <div ref={resultsContainerRef} className="pb-48 min-h-[600px]">
              {displayMemories.length === 0 ? renderEmptyState() : (
                <VirtualMemoryList 
                  memories={displayMemories} 
                  onDelete={async (id) => { await apiClient.deleteMemory(id); setMemories(prev => prev.filter(m => m.id !== id)); }}
                  width={vaultDimensions.width || 800}
                  height={vaultDimensions.height || 600}
                />
              )}
            </div>
          </div>
        </main>

        <SmartInput ref={smartInputRef} onProcess={handleProcessMemory} isProcessing={isProcessing} ingestionStep={ingestionStep} />

        <Suspense fallback={null}>
          <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} memories={memories} onSelect={(m) => { setIsSearchOpen(false); document.getElementById(`memory-card-${m.id}`)?.scrollIntoView({ behavior: 'smooth' }); }} />
          <UpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} currentCount={memories.length} />
          <KeyboardShortcutsModal isOpen={showShortcutsModal} onClose={() => setShowShortcutsModal(false)} />
        </Suspense>
      </div>
    </ErrorBoundary>
  );
};

export default App;
