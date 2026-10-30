import React from 'react';
import { AlertCircle, AlertTriangle, ShieldCheck, Flag, CheckCircle2 } from 'lucide-react';
import { ThreatIndicator } from '../lib/types';

interface IndicatorsCardProps {
  indicators: ThreatIndicator[];
}

export const IndicatorsCard: React.FC<IndicatorsCardProps> = ({ indicators }) => {
  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 bg-slate-950 px-2.5 py-0.5 rounded-full border border-slate-800">
              Step 3 • Detected Warning Indicators
            </span>
          </div>
          <span
            className={`text-xs font-mono px-2 py-0.5 rounded font-bold ${
              indicators.length > 0
                ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
            }`}
          >
            {indicators.length} {indicators.length === 1 ? 'Indicator' : 'Indicators'}
          </span>
        </div>

        {indicators.length === 0 ? (
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-8 text-center my-4">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2 opacity-80" />
            <h5 className="text-sm font-semibold text-white">Clean Security Baseline</h5>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              No known phishing keywords, deceptive domain spoofing, URL mismatches, or suspicious TLD patterns were detected in this message.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {indicators.map((ind) => {
              let badgeColor = 'bg-amber-500/10 text-amber-300 border-amber-500/30';
              let icon = <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />;

              if (ind.severity === 'high') {
                badgeColor = 'bg-rose-500/15 text-rose-300 border-rose-500/40';
                icon = <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />;
              } else if (ind.severity === 'low') {
                badgeColor = 'bg-blue-500/10 text-blue-300 border-blue-500/30';
                icon = <Flag className="w-4 h-4 text-blue-400 shrink-0" />;
              }

              return (
                <div
                  key={ind.id}
                  className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 transition-colors hover:border-slate-700"
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      {icon}
                      <span className="text-xs font-bold text-white leading-snug">{ind.title}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border font-semibold ${badgeColor}`}>
                        {ind.severity}
                      </span>
                      <span className="text-[10px] font-mono font-bold bg-slate-900 border border-slate-800 text-indigo-400 px-1.5 py-0.5 rounded">
                        +{ind.scoreImpact} pts
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed pl-6">{ind.description}</p>

                  {ind.detectedValue && (
                    <div className="mt-2 ml-6 text-[11px] font-mono bg-slate-900/90 border border-slate-800/80 px-2.5 py-1 rounded text-slate-300 truncate">
                      <span className="text-slate-500">Trigger:</span> {ind.detectedValue}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
        Each detected indicator contributes weighted points to the 0–100 risk score, capped by category to prevent unfair inflation.
      </div>
    </div>
  );
};
