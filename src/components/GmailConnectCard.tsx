import React from 'react';
import { Mail, CheckCircle2, Shield, Lock, AlertCircle, RefreshCw } from 'lucide-react';

interface GmailConnectCardProps {
  isConnected: boolean;
  userEmail: string | null;
  isLoading: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  unreadCount?: number;
}

export const GmailConnectCard: React.FC<GmailConnectCardProps> = ({
  isConnected,
  userEmail,
  isLoading,
  onConnect,
  onDisconnect,
  unreadCount,
}) => {
  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 relative overflow-hidden backdrop-blur-sm shadow-xl">
      {/* Background glow accent */}
      <div className="absolute -top-12 -right-12 w-36 h-36 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">
            Step 1 • Authentication
          </span>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Lock className="w-3 h-3 text-slate-500" /> OAuth 2.0
          </span>
        </div>
        {isConnected ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/50 border border-emerald-500/30 px-2.5 py-1 rounded-full font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" /> Connected
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-amber-400 bg-amber-950/40 border border-amber-500/30 px-2.5 py-1 rounded-full">
            <AlertCircle className="w-3.5 h-3.5" /> Ready to Connect
          </span>
        )}
      </div>

      <h2 className="text-xl font-bold text-white mb-2 tracking-tight">Connect Gmail Account</h2>
      <p className="text-sm text-slate-400 mb-6 leading-relaxed">
        PhishGuard AI connects to your inbox via official Google OAuth 2.0 with minimal read-only permissions
        (<code className="text-indigo-300 text-xs font-mono">gmail.readonly</code>). Emails are analyzed
        in-memory and are never stored or modified.
      </p>

      {!isConnected ? (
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
          <span>{isLoading ? 'Authorizing with Google...' : 'Connect Gmail Account'}</span>
        </button>
      ) : (
        <div className="space-y-3">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-mono">Connected Mailbox</p>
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
            <span className="flex items-center gap-1.5 text-emerald-400">
              <Shield className="w-3.5 h-3.5" /> Read-only mode active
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
