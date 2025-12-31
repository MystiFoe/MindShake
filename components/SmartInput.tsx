import React, { useState, useRef, useEffect } from 'react';
import { Icons } from '../constants';
import { IngestionStep } from '../types';

interface SmartInputProps {
  onProcess: (text: string, image?: string) => void;
  isProcessing: boolean;
  ingestionStep: IngestionStep;
}

const SmartInput: React.FC<SmartInputProps> = ({ onProcess, isProcessing, ingestionStep }) => {
  const [text, setText] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  }, [text]);

  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
      alert("MigSak audio drivers not detected.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onresult = (e: any) => setText(prev => prev + (prev ? ' ' : '') + e.results[0][0].transcript);
    recognition.start();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isProcessing || (!text.trim() && !image)) return;
    onProcess(text, image?.split(',')[1] || undefined);
    setText('');
    setImage(null);
  };

  const getStepLabel = () => {
    switch(ingestionStep) {
      case 'MASKING': return 'Obfuscating PII';
      case 'ANALYSIS': return 'MindShaking Context';
      case 'EMBEDDING': return 'Indexing Neural Node';
      default: return 'Active';
    }
  };

  return (
    <div className="fixed bottom-10 left-0 right-0 px-6 z-50 pointer-events-none">
      <div className="max-w-3xl mx-auto pointer-events-auto">
        <div className={`transition-all duration-500 overflow-hidden ${isProcessing ? 'h-10 opacity-100 mb-2' : 'h-0 opacity-0'}`}>
          <div className="bg-indigo-600 backdrop-blur-xl rounded-full px-4 h-full flex items-center justify-between border border-white/10 shadow-xl">
             <div className="flex items-center gap-3">
               <div className="w-2 h-2 rounded-full bg-white animate-ping"></div>
               <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">{getStepLabel()}</span>
             </div>
             <div className="w-32 h-1 bg-white/20 rounded-full overflow-hidden">
               <div className="h-full bg-white w-1/2 animate-[shimmer_2s_infinite]"></div>
             </div>
          </div>
        </div>

        <form 
          onSubmit={handleSubmit}
          className="glass-panel rounded-[28px] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] border-vault overflow-hidden transition-all"
        >
          {image && (
            <div className="p-4 flex gap-3 border-b border-vault bg-white/[0.02]">
              <div className="relative w-20 h-20 group">
                <img src={image} alt="Preview" className="w-full h-full object-cover rounded-xl border border-vault shadow-lg" />
                <button 
                  type="button" 
                  onClick={() => setImage(null)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-slate-900 text-white rounded-full flex items-center justify-center border border-white/20 hover:bg-rose-600 transition-all z-20"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
            </div>
          )}

          <div className="flex items-end gap-1 p-3 pl-5">
            <textarea
              ref={textareaRef}
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSubmit())}
              placeholder="Inject context into MindShake..."
              className="flex-1 bg-transparent border-none focus:ring-0 resize-none py-3 text-[15px] text-main placeholder-dim max-h-[180px] font-medium leading-relaxed"
              disabled={isProcessing}
            />

            <div className="flex items-center gap-1.5 pb-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-10 h-10 flex items-center justify-center text-dim hover:text-indigo-500 hover:bg-white/5 rounded-full transition-all"
              >
                <Icons.Image />
              </button>
              
              <button
                type="button"
                onClick={handleVoiceInput}
                className={`w-10 h-10 flex items-center justify-center rounded-full transition-all ${isRecording ? 'bg-rose-500/20 text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)]' : 'text-dim hover:text-indigo-500 hover:bg-white/5'}`}
              >
                <Icons.Mic />
              </button>
              
              <button
                type="submit"
                disabled={isProcessing || (!text.trim() && !image)}
                className={`ml-2 w-11 h-11 flex items-center justify-center rounded-2xl transition-all duration-300 ${isProcessing || (!text.trim() && !image) ? 'bg-slate-200 dark:bg-slate-800 text-dim' : 'bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-lg shadow-indigo-600/30 hover:scale-105 active:scale-95'}`}
              >
                {isProcessing ? (
                  <div className="w-5 h-5 border-[3px] border-white/20 border-t-white rounded-full animate-spin" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
                )}
              </button>
            </div>
          </div>
        </form>
        <p className="text-[10px] text-center text-dim mt-4 font-black uppercase tracking-[0.3em] opacity-30">
          MigSak Global Intelligence Tier
        </p>
        <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
      </div>
    </div>
  );
};

export default SmartInput;