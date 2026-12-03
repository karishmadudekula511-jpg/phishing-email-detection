import React, { useState } from 'react';
import { Search, Sparkles, Inbox, RefreshCw, AlertTriangle, ShieldAlert, CheckCircle2, FileText, Zap } from 'lucide-react';
import { SAMPLE_EMAILS } from '../lib/sampleEmails';
import { EmailScanData } from '../lib/types';

interface ScanActionCardProps {
  isConnected: boolean;
  isScanning: boolean;
  onScanUnread: () => void;
  onLoadSample: (email: EmailScanData) => void;
  onAnalyzeCustom: (customEmail: EmailScanData) => void;
}

export const ScanActionCard: React.FC<ScanActionCardProps> = ({
  isConnected,
  isScanning,
  onScanUnread,
  onLoadSample,
  onAnalyzeCustom,
}) => {
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customSubject, setCustomSubject] = useState('Immediate Account Verification Required');
  const [customFrom, setCustomFrom] = useState('Security Team <security@bank-alert-desk.xyz>');
  const [customBody, setCustomBody] = useState(
    'Dear Customer,\n\nYour account has been restricted due to suspicious activity. Verify your password and OTP within 24 hours:\nhttps://bank-portal.xyz/login\n\nThank you.'
  );

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fromDomain = customFrom.includes('@') ? customFrom.split('@')[1].replace(/[>]/g, '').trim() : '';
    const email: EmailScanData = {
      id: 'custom-' + Date.now(),
      subject: customSubject,
      fromName: customFrom.split('<')[0].trim() || 'Custom Sender',
      fromEmail: customFrom.includes('<') ? customFrom.split('<')[1].replace('>', '').trim() : customFrom,
      fromDomain,
      date: new Date().toUTCString(),
      snippet: customBody.slice(0, 100),
      plainText: customBody,
      isUnread: true,
      isSample: true,
    };
    onAnalyzeCustom(email);
    setShowCustomModal(false);
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 relative overflow-hidden backdrop-blur-sm shadow-xl flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2.5 py-0.5 rounded-full">
              Step 2 • Inbox Inspection
            </span>
            <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
              <Inbox className="w-3.5 h-3.5 text-slate-500" /> Live Gmail API &amp; Sandbox
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono">Status: Preserved Unread</span>
        </div>

        <h2 className="text-xl font-bold text-white mb-2 tracking-tight">Scan First Unread Email</h2>
        <p className="text-sm text-slate-400 mb-6 leading-relaxed">
          Queries your Gmail Inbox for the most recent unread email using the filter{' '}
          <code className="text-sky-300 text-xs font-mono bg-sky-950/60 px-1.5 py-0.5 rounded border border-sky-800/50">
            is:unread in:inbox
          </code>
          . Scans sender domains, deceptive links, and urgency keywords without modifying read states.
        </p>
      </div>

      <div className="space-y-4">
        {/* Main Scan Trigger */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            onClick={onScanUnread}
            disabled={isScanning}
            className="flex-1 flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-600/25 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isScanning ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Fetching & Analyzing Unread Email...</span>
              </>
            ) : !isConnected ? (
              <>
                <Search className="w-4 h-4" />
                <span>Scan First Unread Email (Auto-Connect)</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Scan First Unread Email</span>
              </>
            )}
          </button>

          <button
            onClick={() => setShowCustomModal(true)}
            className="px-4 py-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>Custom Text Test</span>
          </button>
        </div>

        {/* Instant Sample Selectors */}
        <div className="pt-3 border-t border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" /> Instant Sample Demonstrators:
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              onClick={() => onLoadSample(SAMPLE_EMAILS.phishing)}
              className="px-3 py-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/30 text-rose-300 text-xs font-medium transition-all text-left flex items-center gap-2 group cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 group-hover:scale-110 transition-transform" />
              <div className="truncate">
                <span className="font-semibold block truncate">1. Phishing Attack</span>
                <span className="text-[10px] text-rose-400/80 font-mono">PayPal Spoof + Mismatch</span>
              </div>
            </button>

            <button
              onClick={() => onLoadSample(SAMPLE_EMAILS.suspicious)}
              className="px-3 py-2 rounded-lg bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/30 text-amber-300 text-xs font-medium transition-all text-left flex items-center gap-2 group cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 group-hover:scale-110 transition-transform" />
              <div className="truncate">
                <span className="font-semibold block truncate">2. Suspicious Email</span>
                <span className="text-[10px] text-amber-400/80 font-mono">Webmail + Shortener</span>
              </div>
            </button>

            <button
              onClick={() => onLoadSample(SAMPLE_EMAILS.safe)}
              className="px-3 py-2 rounded-lg bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/30 text-emerald-300 text-xs font-medium transition-all text-left flex items-center gap-2 group cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 group-hover:scale-110 transition-transform" />
              <div className="truncate">
                <span className="font-semibold block truncate">3. Safe Email</span>
                <span className="text-[10px] text-emerald-400/80 font-mono">Google Security Check</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Custom Email Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Test Custom Email Content</h3>
            <p className="text-xs text-slate-400 mb-4">
              Paste email headers or suspicious phishing text to analyze its indicators and generate voice alerts.
            </p>

            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">Subject:</label>
                <input
                  type="text"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">From Header:</label>
                <input
                  type="text"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">Message Body:</label>
                <textarea
                  rows={4}
                  value={customBody}
                  onChange={(e) => setCustomBody(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-xs font-medium text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md shadow-indigo-600/30 cursor-pointer"
                >
                  Run Threat Analysis
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
