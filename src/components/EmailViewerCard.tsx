import React, { useState } from 'react';
import { Mail, Calendar, User, Globe, Eye, Code, FileText, Check } from 'lucide-react';
import { EmailScanData } from '../lib/types';

interface EmailViewerCardProps {
  email: EmailScanData;
}

export const EmailViewerCard: React.FC<EmailViewerCardProps> = ({ email }) => {
  const [viewMode, setViewMode] = useState<'text' | 'html'>('text');
  const [copied, setCopied] = useState(false);

  const handleCopyText = () => {
    try {
      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(email.plainText).catch(() => {});
      }
    } catch {
      // fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 bg-slate-950 px-2.5 py-0.5 rounded-full border border-slate-800">
              Scanned Email Details
            </span>
            {email.isSample && (
              <span className="text-[10px] font-mono bg-purple-500/10 text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded">
                Sample Test Email
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setViewMode('text')}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-colors flex items-center gap-1 ${
                viewMode === 'text' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-3 h-3" /> Plain Text
            </button>
            {email.htmlContent && (
              <button
                onClick={() => setViewMode('html')}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-colors flex items-center gap-1 ${
                  viewMode === 'html' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Code className="w-3 h-3" /> HTML View
              </button>
            )}
          </div>
        </div>

        {/* Email Subject */}
        <h4 className="text-lg font-bold text-white mb-4 leading-snug break-words">
          {email.subject || '(No Subject)'}
        </h4>

        {/* Sender & Domain Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800 text-xs">
          <div>
            <span className="text-slate-400 font-mono block mb-0.5 flex items-center gap-1">
              <User className="w-3 h-3 text-slate-500" /> Sender Name:
            </span>
            <p className="font-semibold text-slate-200 truncate">{email.fromName || 'Unknown'}</p>
          </div>

          <div>
            <span className="text-slate-400 font-mono block mb-0.5 flex items-center gap-1">
              <Mail className="w-3 h-3 text-slate-500" /> From Address:
            </span>
            <p className="font-mono text-indigo-300 truncate">{email.fromEmail}</p>
          </div>

          <div>
            <span className="text-slate-400 font-mono block mb-0.5 flex items-center gap-1">
              <Globe className="w-3 h-3 text-slate-500" /> Sender Domain:
            </span>
            <p className="font-mono text-white font-medium truncate">{email.fromDomain || 'N/A'}</p>
          </div>

          <div>
            <span className="text-slate-400 font-mono block mb-0.5 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-500" /> Date:
            </span>
            <p className="text-slate-300 truncate">{email.date || 'Unknown'}</p>
          </div>
        </div>

        {/* Body Viewer */}
        <div className="relative">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1 font-mono">
            <span>Body Content Preview:</span>
            <button
              onClick={handleCopyText}
              className="text-[11px] text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Eye className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>
          </div>

          {viewMode === 'text' ? (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-300 max-h-56 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
              {email.plainText}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-4 max-h-56 overflow-y-auto text-slate-900 text-xs shadow-inner">
              <div
                dangerouslySetInnerHTML={{ __html: email.htmlContent || '' }}
                className="prose prose-sm max-w-none"
              />
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between font-mono">
        <span>Message ID: {email.id.slice(0, 16)}...</span>
        <span className="text-emerald-400 font-medium">Read Status: UNREAD (Unchanged)</span>
      </div>
    </div>
  );
};
