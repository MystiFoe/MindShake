
import React, { useState, useEffect, useRef } from 'react';
import { auth, googleProvider } from '../firebase-config';
import { 
  signInWithPopup, 
  onAuthStateChanged, 
  User, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult
} from 'firebase/auth';
import { apiClient, setAuthToken, getAuthToken } from '../services/api_client';
import { Icons } from '../constants';

interface AuthGateProps {
  children: React.ReactNode;
}

type AuthMode = 'google' | 'email' | 'phone';

const AuthGate: React.FC<AuthGateProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  
  // Multi-mode states
  const [mode, setMode] = useState<AuthMode>('google');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Phone states
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        if (getAuthToken()) {
          setUser(firebaseUser);
          setLoading(false);
        } else {
          try {
            const idToken = await firebaseUser.getIdToken();
            const { token } = await apiClient.verifyFirebaseToken(idToken);
            setAuthToken(token);
            setUser(firebaseUser);
          } catch (err) {
            console.error("Token verification failed", err);
            setAuthError("Session synchronization failed. Please try again.");
            await auth.signOut();
          } finally {
            setLoading(false);
          }
        }
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setAuthError(err.message || "Failed to authenticate with Google.");
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSigningIn(true);
    setAuthError(null);
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setAuthError(err.message || "Email authentication failed.");
    } finally {
      setIsSigningIn(false);
    }
  };

  const setupRecaptcha = () => {
    if (!(window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': () => {}
      });
    }
  };

  const handlePhoneSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSigningIn(true);
    setAuthError(null);
    try {
      setupRecaptcha();
      const appVerifier = (window as any).recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      setConfirmationResult(result);
    } catch (err: any) {
      setAuthError(err.message || "SMS request failed.");
      if ((window as any).recaptchaVerifier) {
        (window as any).recaptchaVerifier.clear();
        (window as any).recaptchaVerifier = null;
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult) return;
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await confirmationResult.confirm(verificationCode);
    } catch (err: any) {
      setAuthError("Invalid verification code.");
    } finally {
      setIsSigningIn(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full bg-vault flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] animate-pulse">Syncing Neural Link...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-full bg-vault flex items-center justify-center p-6 relative overflow-hidden">
        <div id="recaptcha-container"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.05),transparent_70%)] pointer-events-none"></div>
        
        <div className="w-full max-w-md glass-panel rounded-[40px] p-10 relative z-10 border-vault shadow-2xl">
          <div className="flex justify-center mb-8">
            <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-2xl shadow-indigo-500/40">
              <Icons.Shield />
            </div>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-xl font-black tracking-tighter text-main mb-2">MINDSHAKE <span className="text-indigo-500">VAULT</span></h1>
            <p className="text-[9px] font-black text-dim uppercase tracking-[0.3em] opacity-40">Identity Clearance v2.1</p>
          </div>

          {/* Auth Mode Tabs */}
          <div className="flex bg-white/5 p-1 rounded-2xl mb-8 border border-white/5">
            {[
              { id: 'google', icon: <Icons.Pulse />, label: 'Google' },
              { id: 'email', icon: <Icons.Terminal />, label: 'Email' },
              { id: 'phone', icon: <Icons.Lock />, label: 'Mobile' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setMode(tab.id as AuthMode); setAuthError(null); setConfirmationResult(null); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${mode === tab.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-dim hover:text-main'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="space-y-5">
            {mode === 'google' && (
              <button
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="w-full h-14 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-white font-bold text-sm uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-4 disabled:opacity-50"
              >
                {isSigningIn ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : (
                  <>
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Neural Link
                  </>
                )}
              </button>
            )}

            {mode === 'email' && (
              <form onSubmit={handleEmailAuth} className="space-y-4">
                <input
                  type="email"
                  placeholder="IDENTITY@MIGSAK.AI"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/10 rounded-xl py-4 px-5 text-sm text-main outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-dim/30 font-bold"
                  required
                />
                <input
                  type="password"
                  placeholder="SECURE_PASSPHRASE"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/10 rounded-xl py-4 px-5 text-sm text-main outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-dim/30 font-bold"
                  required
                />
                <button
                  type="submit"
                  disabled={isSigningIn}
                  className="w-full h-14 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                >
                  {isSigningIn ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto" /> : (isRegistering ? 'Initialize Identity' : 'Authorize Access')}
                </button>
                <button
                  type="button"
                  onClick={() => setIsRegistering(!isRegistering)}
                  className="w-full text-[10px] font-black text-dim uppercase tracking-widest hover:text-indigo-400 transition-colors"
                >
                  {isRegistering ? 'Already have a vault? Authorize' : 'No neural node? Initialize New'}
                </button>
              </form>
            )}

            {mode === 'phone' && (
              <div className="space-y-4">
                {!confirmationResult ? (
                  <form onSubmit={handlePhoneSignIn} className="space-y-4">
                    <input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl py-4 px-5 text-sm text-main outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-dim/30 font-bold"
                      required
                    />
                    <button
                      type="submit"
                      disabled={isSigningIn}
                      className="w-full h-14 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                    >
                      {isSigningIn ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto" /> : 'Request Mobile OTP'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div className="text-center mb-4">
                      <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">OTP Sent to {phoneNumber}</p>
                    </div>
                    <input
                      type="text"
                      placeholder="6-DIGIT CODE"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl py-4 px-5 text-center text-xl tracking-[0.5em] text-main outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-dim/30 font-black"
                      maxLength={6}
                      required
                    />
                    <button
                      type="submit"
                      disabled={isSigningIn}
                      className="w-full h-14 bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50"
                    >
                      {isSigningIn ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto" /> : 'Confirm Code'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmationResult(null)}
                      className="w-full text-[10px] font-black text-dim uppercase tracking-widest hover:text-rose-400 transition-colors"
                    >
                      Change Number
                    </button>
                  </form>
                )}
              </div>
            )}

            {authError && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-3 text-rose-500 text-[10px] font-bold">
                <Icons.Danger />
                {authError}
              </div>
            )}
          </div>

          <div className="mt-10 pt-8 border-t border-vault space-y-4">
            <div className="flex items-center justify-center gap-2 text-[8px] font-black text-dim uppercase tracking-[0.2em] opacity-40">
              <Icons.Lock />
              MIGSAK SECURITY CLEARANCE REQUIRED
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthGate;
