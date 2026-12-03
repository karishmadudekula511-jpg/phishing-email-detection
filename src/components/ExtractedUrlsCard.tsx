import React, { useState } from 'react';
import { Link2, ShieldAlert, Check, Copy, AlertTriangle, ExternalLink } from 'lucide-react';
import { ExtractedUrl } from '../lib/types';

interface ExtractedUrlsCardProps {
  urls: ExtractedUrl[];
}

export const ExtractedUrlsCard: React.FC<ExtractedUrlsCardProps> = ({ urls }) => {
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const handleCopy = (url: string) => {
    try {
      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
    } catch {
      // fallback
    }
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 bg-slate-950 px-2.5 py-0.5 rounded-full border border-slate-800">
            Link & URL Security Inspector
          </span>
          <span className="text-xs text-amber-400 font-mono bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
            Non-Clickable Safe Preview
          </span>
        </div>
        <span className="text-xs font-mono text-slate-400">
          {urls.length} {urls.length === 1 ? 'URL Extracted' : 'URLs Extracted'}
        </span>
      </div>

      <p className="text-xs text-slate-400 mb-4 leading-relaxed">
        All embedded hyperlinks extracted from HTML anchor tags and plain-text regex are rendered as safe,
        non-clickable text. This prevents drive-by malware downloads or token credential leakage.
      </p>

      {urls.length === 0 ? (
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-6 text-center text-xs text-slate-400">
          No external hyperlinks found in this email.
        </div>
      ) : (
        <div className="space-y-3">
          {urls.map((item, idx) => {
            const hasThreats = item.threatFlags.length > 0;
            return (
              <div
                key={idx}
                className={`p-4 rounded-xl border transition-colors ${
                  hasThreats
                    ? 'bg-rose-950/30 border-rose-500/40'
                    : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    {hasThreats ? (
                      <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                    ) : (
                      <Link2 className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className="text-xs font-mono font-semibold text-white">
                      Host Domain: <span className="text-indigo-300">{item.domain || 'N/A'}</span>
                    </span>
                  </div>

                  <button
                    onClick={() => handleCopy(item.url)}
                    className="self-start sm:self-auto flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[11px] font-mono text-slate-300 transition-colors cursor-pointer"
                  >
                    {copiedUrl === item.url ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-slate-400" />
                        <span>Copy Link Safely</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Raw URL rendered as non-clickable string */}
                <div className="p-2.5 bg-slate-900/90 rounded-lg border border-slate-800/80 font-mono text-xs text-slate-300 break-all select-all">
                  {item.url}
                </div>

                {/* Visible Anchor Display Mismatch */}
                {item.displayText && item.displayText !== item.url && (
                  <div className="mt-2 text-[11px] font-mono text-slate-400">
                    <span className="text-slate-500">Visible Anchor Text in Email:</span>{' '}
                    <span className="text-amber-300 font-semibold">{item.displayText}</span>
                  </div>
                )}

                {/* Threat Tags */}
                {hasThreats && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {item.threatFlags.map((flag, fIdx) => (
                      <span
                        key={fIdx}
                        className="inline-flex items-center gap-1 text-[10px] font-mono bg-rose-500/15 border border-rose-500/30 text-rose-300 px-2 py-0.5 rounded-md"
                      >
                        <AlertTriangle className="w-3 h-3 text-rose-400" />
                        {flag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
