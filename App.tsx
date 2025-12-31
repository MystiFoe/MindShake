import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Icons } from './constants';
import { MemoryRecord, MemoryCategory, IngestionStep } from './types';
import { maskPII } from './services/privacy_guard';
import { processMemory, getEmbedding } from './services/gemini_client';
import { useSemanticSearch } from './hooks/useSearch';
import SmartInput from './components/SmartInput';
import MemoryCard from './components/MemoryCard';
import IntelligenceBlock from './components/IntelligenceBlock';

const App: React.FC = () => {
  const [memories, setMemories] = useState<MemoryRecord[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ingestionStep, setIngestionStep] = useState<IngestionStep>('IDLE');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  const semanticResults = useSemanticSearch(searchQuery, memories);

  useEffect(() => {
    const saved = localStorage.getItem('mindshake_records');
    if (saved) setMemories(JSON.parse(saved));
    
    const savedTheme = localStorage.getItem('mindshake_theme') as 'light' | 'dark';
    if (savedTheme) {
        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('mindshake_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const handleProcessMemory = async (text: string, image?: string) => {
    setIsProcessing(true);
    try {
      setIngestionStep('MASKING');
      const maskedText = maskPII(text);
      setIngestionStep('ANALYSIS');
      const analysis = await processMemory(maskedText, image);
      setIngestionStep('EMBEDDING');
      const embedding = await getEmbedding(`${analysis.title} ${analysis.summary}`, false);

      const newRecord: MemoryRecord = {
        id: crypto.randomUUID(),
        originalText: text, 
        maskedText,
        title: analysis.title,
        summary: analysis.summary,
        importance: analysis.importance,
        category: analysis.category,
        entities: analysis.entities,
        imageUrl: image ? `data:image/jpeg;base64,${image}` : undefined,
        timestamp: Date.now(),
        privacyAlerts: analysis.privacyRisks,
        embedding
      };

      const updated = [newRecord, ...memories];
      setMemories(updated);
      localStorage.setItem('mindshake_records', JSON.stringify(updated));
    } catch (err) {
      console.error(err);
      alert("Pipeline failure. Check intelligence parameters.");
    } finally {
      setIsProcessing(false);
      setIngestionStep('IDLE');
    }
  };

  const handleDeleteMemory = (id: string) => {
    const updated = memories.filter(m => m.id !== id);
    setMemories(updated);
    localStorage.setItem('mindshake_records', JSON.stringify(updated));
  };

  const displayMemories = searchQuery.trim() 
    ? semanticResults.sources 
    : memories.filter(m => activeCategory === 'All' || m.category === activeCategory);

  const sidebarItems = ['All', ...Object.values(MemoryCategory)];

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar Branding - Now with overflow-y-auto to allow scrolling of the navigation area */}
      <aside className="w-72 border-r border-vault flex-shrink-0 flex flex-col z-30 bg-vault overflow-y-auto custom-scrollbar">
        <div className="p-8 flex-1">
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-2 opacity-80">
                <Icons.MigSakLogo className="h-4 text-dim" />
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-xl shadow-indigo-500/10 ring-1 ring-white/10">
                <Icons.Sparkle />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-main">MindShake</h1>
            </div>
          </div>

          <nav className="space-y-1.5">
            <p className="text-[10px] text-dim font-black uppercase tracking-[0.2em] mb-4 ml-4">Workspace Filters</p>
            {sidebarItems.map(item => (
              <button
                key={item}
                onClick={() => setActiveCategory(item)}
                className={`w-full text-left px-4 py-3 rounded-2xl text-[13px] font-bold transition-all duration-300 relative group
                  ${activeCategory === item 
                    ? 'bg-white/5 text-indigo-400 border border-white/5 shadow-lg' 
                    : 'text-dim hover:text-main hover:bg-white/[0.02]'}`}
              >
                {item}
                {activeCategory === item && (
                  <div className="absolute left-0 top-3 bottom-3 w-1 bg-indigo-500 rounded-full"></div>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-8 space-y-6 mt-auto">
          <div className="glass-panel rounded-3xl p-5 border-vault">
            <p className="text-[10px] text-dim font-black uppercase tracking-widest mb-4">Vault Health</p>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-dim uppercase tracking-tighter">Capacity</span>
                <span className="text-main text-xs font-mono">{memories.length}/1000</span>
              </div>
              <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 transition-all duration-1000" style={{ width: `${Math.min((memories.length/1000)*100, 100)}%` }}></div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="text-[10px] font-bold text-dim uppercase tracking-widest">Network Secure</span>
            </div>
            <span className="text-[10px] font-mono text-dim/50">v4.0.2</span>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 overflow-y-auto relative pb-48 pt-10 bg-vault custom-scrollbar">
        <div className="max-w-5xl mx-auto px-10">
          <header className="mb-12 flex items-center justify-between sticky top-0 bg-vault/80 backdrop-blur-md z-40 py-4 -mt-4 border-b border-transparent">
            <div className="relative w-full max-w-lg">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-dim">
                <Icons.Search />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find intel in the vault..."
                className="w-full bg-white/[0.03] border border-vault rounded-2xl py-3.5 pl-12 pr-6 text-sm focus:bg-white/[0.06] focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none text-main font-medium"
              />
            </div>
            
            <div className="flex items-center gap-6">
              <button 
                onClick={toggleTheme}
                className="p-2.5 rounded-xl border border-vault text-dim hover:text-main hover:bg-white/[0.05] transition-all"
                title="Toggle Appearance"
              >
                {theme === 'light' ? <Icons.Moon /> : <Icons.Sun />}
              </button>
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-end hidden sm:flex">
                  <span className="text-[10px] font-bold text-dim uppercase tracking-widest">MigSak Protocol</span>
                  <span className="text-xs font-bold text-emerald-500">Secure Node</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 border border-vault shadow-inner"></div>
              </div>
            </div>
          </header>

          <IntelligenceBlock 
            answer={semanticResults.answer} 
            isThinking={semanticResults.isThinking} 
            confidence={semanticResults.confidence}
            hasSources={semanticResults.sources.length > 0}
            onShowSources={() => resultsContainerRef.current?.scrollIntoView({ behavior: 'smooth' })}
          />

          <div ref={resultsContainerRef} className="flex items-center justify-between mb-8 border-b border-vault pb-6">
            <div className="flex items-baseline gap-4">
                <Icons.MindShakeLogo className="h-6 text-main" />
                <span className="text-dim text-[10px] font-bold uppercase tracking-widest hidden sm:inline">Archive Retrieval</span>
            </div>
            <div className="text-[10px] font-bold text-dim uppercase tracking-widest">
              Live Feed: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          {displayMemories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-center rounded-[40px] border border-vault bg-white/[0.01]">
              <div className="w-16 h-16 bg-white/[0.03] rounded-full flex items-center justify-center mb-6 text-slate-700">
                <Icons.Shield />
              </div>
              <h3 className="text-xl font-bold text-dim">No Clusters Identified</h3>
              <p className="text-sm text-dim max-w-xs mt-3 leading-relaxed opacity-60">Your MindShake vault is empty or currently filtered out of scope.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {displayMemories.map(memory => (
                <MemoryCard 
                  key={memory.id} 
                  memory={memory} 
                  onDelete={handleDeleteMemory} 
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <SmartInput 
        onProcess={handleProcessMemory} 
        isProcessing={isProcessing} 
        ingestionStep={ingestionStep} 
      />
    </div>
  );
};

export default App;