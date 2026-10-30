import React from 'react';
import { ShieldCheck, ShieldAlert, Shield, Mail, Terminal, BookOpen, LogOut } from 'lucide-react';
import { ThreatLevel } from '../lib/types';

interface NavbarProps {
  userEmail: string | null;
  threatLevel: ThreatLevel | null;
  activeTab: 'scanner' | 'python' | 'training';
  setActiveTab: (tab: 'scanner' | 'python' | 'training') => void;
  onDisconnect: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  userEmail,
  threatLevel,
  activeTab,
  setActiveTab,
  onDisconnect,
}) => {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-1 ring-white/20">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-white">PhishGuard</span>
              <span className="text-xs px-2 py-0.5 rounded-full font-mono bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-semibold">
                AI Threat Guard
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Intelligent Email Security & Multilingual Voice Alerts
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('scanner')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'scanner'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Threat Scanner</span>
          </button>

          <button
            onClick={() => setActiveTab('python')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'python'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Python Flask Code</span>
          </button>

          <button
            onClick={() => setActiveTab('training')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'training'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Setup & Testing Guide</span>
          </button>
        </div>

        {/* User Status / Disconnect */}
        <div className="flex items-center gap-3">
          {threatLevel && (
            <div className="hidden md:flex items-center gap-1.5">
              {threatLevel === 'PHISHING' && (
                <span className="flex items-center gap-1 text-xs font-mono font-bold text-rose-400 bg-rose-950/60 border border-rose-500/30 px-2.5 py-1 rounded-full animate-pulse">
                  <ShieldAlert className="w-3.5 h-3.5" /> FAKE / PHISHING
                </span>
              )}
              {threatLevel === 'SUSPICIOUS' && (
                <span className="flex items-center gap-1 text-xs font-mono font-bold text-amber-400 bg-amber-950/60 border border-amber-500/30 px-2.5 py-1 rounded-full">
                  <ShieldAlert className="w-3.5 h-3.5" /> SUSPICIOUS
                </span>
              )}
              {threatLevel === 'SAFE' && (
                <span className="flex items-center gap-1 text-xs font-mono font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" /> SAFE EMAIL
                </span>
              )}
            </div>
          )}

          {userEmail ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-slate-200 max-w-[140px] sm:max-w-[180px] truncate font-medium">
                  {userEmail}
                </span>
              </div>
              <button
                onClick={onDisconnect}
                title="Disconnect Gmail"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>Gmail Disconnected</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
