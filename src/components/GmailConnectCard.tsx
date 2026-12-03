import React, { useState } from 'react';
import { Mail, CheckCircle2, Shield, Lock, AlertCircle, RefreshCw, Sparkles, Key, Zap } from 'lucide-react';

interface GmailConnectCardProps {
  isConnected: boolean;
  userEmail: string | null;
  isLoading: boolean;
  isDemo?: boolean;
  onConnect: () => void;
  onConnectDemo: () => void;
  onConnectCustomToken: (token: string, email?: string) => void;
  onDisconnect: () => void;
  unreadCount?: number;
}

export const GmailConnectCard: React.FC<GmailConnectCardProps> = ({
  isConnected,
  userEmail,
  isLoading,
  isDemo = false,
  onConnect,
  onConnectDemo,
  onConnectCustomToken,
  onDisconnect,
  unreadCount,
}) => {
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [customToken, setCustomToken] = useState('');
  const [customEmail, setCustomEmail] = useState('');

  const handleCustomTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customToken.trim()) {
      onConnectCustomToken(customToken.trim(), customEmail.trim() || undefined);
      setShowTokenInput(false);
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 relative overflow-hidden backdrop-blur-sm shadow-xl flex flex-col justify-between">
      {/* Background glow accent */}
      <div className="absolute -top-12 -right-12 w-36 h-36 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">
              Step 1 • Authentication
            </span>
            <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
              <Lock className="w-3 h-3 text-slate-500" /> OAuth 2.0
            </span>
          </div>
          {isConnected ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/50 border border-emerald-500/30 px-2.5 py-1 rounded-full font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> {isDemo ? 'Demo Mailbox Connected' : 'Gmail Connected'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs text-amber-400 bg-amber-950/40 border border-amber-500/30 px-2.5 py-1 rounded-full">
              <AlertCircle className="w-3.5 h-3.5" /> Ready to Connect
            </span>
          )}
        </div>

        <h2 className="text-xl font-bold text-white mb-2 tracking-tight">Connect Gmail Account</h2>
        <p className="text-sm text-slate-400 mb-6 leading-relaxed">
          Connect your Google account with read-only permissions (<code className="text-indigo-300 text-xs font-mono">gmail.readonly</code>), or click <strong>Quick Connect Demo</strong> to test live unread inbox scanning and voice alerts immediately.
        </p>
      </div>

      {!isConnected ? (
        <div className="space-y-3">
          {/* Main Google Sign-In Button */}
          <button
            onClick={onConnect}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm transition-all shadow-md shadow-white/5 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-slate-700" />
            ) : (
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>{isLoading ? 'Authorizing with Google...' : 'Connect Gmail Account (Google OAuth)'}</span>
          </button>

          {/* Divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-800" />
            <span className="flex-shrink mx-3 text-[11px] font-mono text-slate-500 uppercase tracking-wider">
              Or Test Instantly Without GCP Setup
            </span>
            <div className="flex-grow border-t border-slate-800" />
          </div>

          {/* Quick Demo Connect Button */}
          <button
            onClick={onConnectDemo}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm transition-all shadow-lg shadow-emerald-900/30 active:scale-[0.99] cursor-pointer"
          >
            <Zap className="w-4 h-4 text-emerald-200 fill-emerald-200" />
            <span>⚡ 1-Click Connect Demo Mailbox (4 Unread Messages)</span>
          </button>

          {/* Manual Token Trigger */}
          <div className="pt-1 text-center">
            <button
              onClick={() => setShowTokenInput(!showTokenInput)}
              className="text-[11px] text-slate-400 hover:text-indigo-300 font-mono transition-colors flex items-center justify-center gap-1 mx-auto cursor-pointer"
            >
              <Key className="w-3 h-3" />
              <span>{showTokenInput ? 'Hide Custom Token Field' : 'Have a Google OAuth Access Token? Enter Manually'}</span>
            </button>
          </div>

          {/* Custom Token Input Form */}
          {showTokenInput && (
            <form onSubmit={handleCustomTokenSubmit} className="mt-3 p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2.5 animate-fade-in">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Google OAuth Bearer Token (from GCP / OAuth Playground):
                </label>
                <input
                  type="password"
                  placeholder="ya29.a0Ac..."
                  value={customToken}
                  onChange={(e) => setCustomToken(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-indigo-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Email Address (optional):
                </label>
                <input
                  type="email"
                  placeholder="youremail@gmail.com"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-indigo-500 outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Connect with Custom Token
              </button>
            </form>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-xs text-slate-400 font-mono">Connected Mailbox</p>
                  {isDemo && (
                    <span className="text-[10px] font-mono px-1.5 py-0.2 bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded">
                      Simulated Test Inbox
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-white">{userEmail}</p>
              </div>
            </div>

            {unreadCount !== undefined && (
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Inbox Unread</span>
                <p className="text-xs font-mono font-bold text-indigo-400">
                  {unreadCount} {unreadCount === 1 ? 'message' : 'messages'}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span className="flex items-center gap-1.5 text-emerald-400 font-mono">
              <Shield className="w-3.5 h-3.5" /> Read-only mode active (gmail.readonly)
            </span>
            <button
              onClick={onDisconnect}
              className="text-slate-400 hover:text-rose-400 transition-colors underline cursor-pointer"
            >
              Disconnect
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
