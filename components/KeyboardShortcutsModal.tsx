
import React from 'react';
import { Icons } from '../constants';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const groups = [
    {
      title: 'Global Actions',
      items: [
        { keys: ['⌘', 'K'], label: 'Global Semantic Search' },
        { keys: ['⌘', 'N'], label: 'New Neural Capture' },
        { keys: ['⌘', '/'], label: 'Show/Hide Shortcuts' },
        { keys: ['ESC'], label: 'Close Active Layer' },
      ]
    },
    {
      title: 'Navigation',
      items: [
        { keys: ['↑', '↓'], label: 'Navigate Search results' },
        { keys: ['↵'], label: 'Select / Vault Cluster' },
        { keys: ['/'], label: 'Focus Filter' },
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-6 bg-vault/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="absolute inset-0" onClick={onClose}></div>
      <div className="w-full max-w-lg glass-panel rounded-[32px] p-10 border-vault shadow-2xl relative overflow-hidden">
        <div className="flex items-center gap-4 mb-8">
           <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-500">
             <Icons.Terminal />
           </div>
           <div>
             <h2 className="text-xl font-black tracking-tighter text-main uppercase italic">Shortcut Protocol</h2>
             <p className="text-[10px] font-bold text-dim uppercase tracking-widest opacity-40">Command Interface v1.0</p>
           </div>
        </div>

        <div className="space-y-8">
          {groups.map((group, idx) => (
            <div key={idx}>
              <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-4">{group.title}</h3>
              <div className="space-y-3">
                {group.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between group">
                    <span className="text-sm font-medium text-dim group-hover:text-main transition-colors">{item.label}</span>
                    <div className="flex gap-1.5">
                      {item.keys.map(k => (
                        <kbd key={k} className="min-w-[24px] h-6 px-1.5 flex items-center justify-center bg-white/5 border border-vault rounded-md text-[10px] font-black text-main shadow-inner uppercase">
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-vault flex items-center justify-between">
           <span className="text-[9px] font-black text-dim/30 uppercase tracking-[0.3em]">MigSak Neural Command</span>
           <button onClick={onClose} className="text-[10px] font-black text-indigo-400 hover:text-white transition-colors uppercase tracking-widest">Acknowledge</button>
        </div>
      </div>
    </div>
  );
};

export default KeyboardShortcutsModal;
