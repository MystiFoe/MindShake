
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Icons } from '../constants';
import { MemoryRecord } from '../types';
import { useSearchHistory } from '../hooks/useSearchHistory';
import { trackEvent } from '../services/analytics';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  memories: MemoryRecord[];
  onSelect: (memory: MemoryRecord) => void;
}

const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, memories, onSelect }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { history, addToHistory, removeFromHistory } = useSearchHistory();
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => [
    "Strategy roadmap for 2025",
    "Notes from last board meeting",
    "Technical debt and core engine",
    "Brainstormed ideas for viral growth"
  ], []);

  const filteredMemories = useMemo(() => {
    if (!query.trim()) return [];
    return memories.filter(m => 
      m.title.toLowerCase().includes(query.toLowerCase()) || 
      m.summary.toLowerCase().includes(query.toLowerCase()) ||
      m.category.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 12);
  }, [query, memories]);

  const resultsCount = query.trim() ? filteredMemories.length : history.length + suggestions.length;

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % resultsCount);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + resultsCount) % resultsCount);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (query.trim() && filteredMemories[selectedIndex]) {
          const selected = filteredMemories[selectedIndex];
          addToHistory(query);
          onSelect(selected);
          onClose();
        } else if (!query.trim()) {
          const combined = [...history, ...suggestions];
          const selectedQuery = combined[selectedIndex];
          if (selectedQuery) setQuery(selectedQuery);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, resultsCount, selectedIndex, query, filteredMemories, history, suggestions, addToHistory, onSelect, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center pt-[12vh] px-6 bg-vault/60 backdrop-blur-3xl animate-in fade-in duration-300">
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="w-full max-w-2xl glass-panel rounded-[32px] overflow-hidden shadow-2xl border-vault animate-in slide-in-from-top-12 duration-500 flex flex-col max-h-[75vh]">
        <div className="relative border-b border-vault flex items-center p-7">
          <div className="text-indigo-500 mr-5">
            <Icons.Search />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search neural archive..."
            className="w-full bg-transparent border-none focus:ring-0 text-xl font-black uppercase tracking-widest text-main placeholder:text-dim/20 outline-none"
          />
          <kbd className="px-2 py-1 bg-white/5 border border-vault rounded-md text-[9px] font-black text-dim ml-4">ESC</kbd>
        </div>

        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {!query.trim() ? (
            <div className="space-y-8 p-2">
              {history.length > 0 && (
                <div>
                  <p className="text-[10px] font-black text-dim uppercase tracking-[0.3em] mb-4 ml-2 opacity-50">Recent Intelligence</p>
                  <div className="space-y-1.5">
                    {history.map((item, i) => (
                      <button
                        key={item}
                        onClick={() => setQuery(item)}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${selectedIndex === i ? 'bg-indigo-600 text-white shadow-lg' : 'text-main hover:bg-white/5'}`}
                      >
                        <div className="flex items-center gap-4">
                          <Icons.Pulse />
                          <span className="text-sm font-bold">{item}</span>
                        </div>
                        <span onClick={(e) => { e.stopPropagation(); removeFromHistory(item); }} className="p-2 hover:text-rose-400 opacity-40 hover:opacity-100 transition-all">
                          <Icons.Delete />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              <div>
                <p className="text-[10px] font-black text-dim uppercase tracking-[0.3em] mb-4 ml-2 opacity-50">Suggested Protocols</p>
                <div className="space-y-1.5">
                  {suggestions.map((item, i) => {
                    const idx = history.length + i;
                    return (
                      <button
                        key={item}
                        onClick={() => setQuery(item)}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${selectedIndex === idx ? 'bg-indigo-600 text-white shadow-lg' : 'text-main hover:bg-white/5'}`}
                      >
                        <Icons.Terminal />
                        <span className="text-sm font-bold">{item}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : filteredMemories.length > 0 ? (
            <div className="space-y-1.5 p-2">
              {filteredMemories.map((memory, i) => (
                <button
                  key={memory.id}
                  onClick={() => {
                    addToHistory(query);
                    onSelect(memory);
                    onClose();
                  }}
                  className={`w-full flex items-center gap-5 p-5 rounded-2xl transition-all text-left ${selectedIndex === i ? 'bg-indigo-600 text-white shadow-lg' : 'text-main hover:bg-white/5'}`}
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${selectedIndex === i ? 'bg-white/20' : 'bg-indigo-500/10 text-indigo-400'}`}>
                    {memory.category === 'Strategy' ? <Icons.Shield /> : <Icons.Pulse />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-black tracking-tight truncate">{memory.title}</p>
                    <p className={`text-xs truncate opacity-60 font-medium ${selectedIndex === i ? 'text-white' : 'text-dim'}`}>
                      {memory.summary}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="py-24 text-center">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8 text-dim/20 border border-vault animate-pulse">
                <Icons.Search />
              </div>
              <h4 className="text-main font-black uppercase tracking-widest text-lg">No matches found</h4>
              <p className="text-xs text-dim mt-3 uppercase tracking-[0.2em] opacity-40">Adjust parameters or expand temporal search</p>
            </div>
          )}
        </div>

        <div className="p-5 bg-white/[0.02] border-t border-vault flex items-center justify-between text-[10px] font-black uppercase tracking-[0.3em] text-dim/50">
           <div className="flex gap-6">
             <span className="flex items-center gap-2"><kbd className="px-2 py-1 bg-white/5 rounded border border-vault text-[8px]">↵</kbd> Select</span>
             <span className="flex items-center gap-2"><kbd className="px-2 py-1 bg-white/5 rounded border border-vault text-[8px]">↑↓</kbd> Navigate</span>
           </div>
           <div className="flex items-center gap-2">
             <Icons.Lock />
             SECURE_RETRIEVAL_ACTIVE
           </div>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
