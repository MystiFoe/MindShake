
import React, { ErrorInfo, ReactNode } from 'react';
import { captureError } from '../services/sentry';
import { Icons } from '../constants';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Standard React Error Boundary component.
 */
// Fix: Use React.Component explicitly to ensure this.props and this.state are correctly recognized by the TypeScript compiler.
class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    captureError(error, errorInfo);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="h-screen w-full bg-vault flex items-center justify-center p-6">
          <div className="w-full max-w-md glass-panel rounded-[40px] p-12 text-center border-rose-500/20 shadow-2xl animate-in fade-in zoom-in duration-500">
            <div className="w-20 h-20 mx-auto mb-8 rounded-3xl bg-rose-500/10 flex items-center justify-center text-rose-500 shadow-inner">
              <Icons.Danger />
            </div>
            
            <h2 className="text-2xl font-black tracking-tighter text-main mb-4 uppercase italic">Neural Desync Detected</h2>
            <p className="text-dim text-sm font-medium leading-relaxed mb-10 opacity-60">
              Protocol 404: The neural rendering engine encountered a critical fault. Your vault remains secure, but the session needs a cold restart.
            </p>

            <button
              onClick={() => window.location.reload()}
              className="w-full h-14 bg-white text-vault font-black text-xs uppercase tracking-widest rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-xl"
            >
              Restart Protocol
            </button>
            
            <p className="mt-6 text-[10px] font-black text-dim/30 uppercase tracking-[0.3em]">MigSak Resilience Engine v2.1</p>
          </div>
        </div>
      );
    }

    // Fix: Correctly access children through this.props inherited from React.Component
    return this.props.children;
  }
}

export default ErrorBoundary;
