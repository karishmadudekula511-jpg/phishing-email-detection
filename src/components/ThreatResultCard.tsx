import React from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert, AlertCircle, Info } from 'lucide-react';
import { ThreatAnalysisResult } from '../lib/types';

interface ThreatResultCardProps {
  analysis: ThreatAnalysisResult;
}

export const ThreatResultCard: React.FC<ThreatResultCardProps> = ({ analysis }) => {
  const { threatLevel, riskScore, summary } = analysis;

  let theme = {
    bg: 'bg-emerald-950/30 border-emerald-500/40 shadow-emerald-950/40',
    titleColor: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    label: 'SAFE EMAIL',
    icon: <ShieldCheck className="w-8 h-8 text-emerald-400" />,
    description:
      'No significant phishing indicators or malicious signatures detected. Headers, sender domains, and visible hyperlinks align with legitimate patterns.',
  };

  if (threatLevel === 'PHISHING') {
    theme = {
      bg: 'bg-rose-950/40 border-rose-500/50 shadow-rose-950/50 ring-1 ring-rose-500/30',
      titleColor: 'text-rose-400',
      badgeBg: 'bg-rose-500/20 text-rose-200 border-rose-500/50 animate-pulse',
      label: 'FAKE / PHISHING EMAIL',
      icon: <ShieldAlert className="w-8 h-8 text-rose-400" />,
      description:
        'Strong phishing and social engineering indicators detected! High probability of credential harvesting, brand impersonation, or deceptive destination links.',
    };
  } else if (threatLevel === 'SUSPICIOUS') {
    theme = {
      bg: 'bg-amber-950/35 border-amber-500/45 shadow-amber-950/40',
      titleColor: 'text-amber-400',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      label: 'SUSPICIOUS EMAIL',
      icon: <AlertTriangle className="w-8 h-8 text-amber-400" />,
      description:
        'Potentially risky indicators detected. The sender or link parameters show anomalies that warrant secondary verification before taking any action.',
    };
  }

  return (
    <div className={`rounded-2xl p-6 border transition-all duration-500 shadow-2xl flex flex-col justify-between ${theme.bg}`}>
      <div>
        {/* Header Badge */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 bg-slate-900/80 px-2.5 py-0.5 rounded-full border border-slate-800">
              Step 4 • Threat Classification
            </span>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider border ${theme.badgeBg}`}>
            {theme.label}
          </span>
        </div>

        {/* Status Title & Icon */}
        <div className="flex items-start gap-4 mb-3">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-white/10 shrink-0">
            {theme.icon}
          </div>
          <div>
            <h3 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${theme.titleColor}`}>
              {theme.label}
            </h3>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              Confidence Index: {analysis.confidence}% • Analyzed at {analysis.analyzedAt}
            </p>
          </div>
        </div>

        {/* Narrative Summary */}
        <p className="text-sm text-slate-200 leading-relaxed mt-2 bg-slate-950/50 p-3.5 rounded-xl border border-white/5">
          {summary || theme.description}
        </p>
      </div>

      {/* Mandatory Safety Disclaimer (Step 4 Requirement) */}
      <div className="mt-5 pt-3 border-t border-white/10 flex items-start gap-2.5 text-xs text-slate-400">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span className="leading-tight">
          <strong>Crucial Safety Disclaimer:</strong> Never assume an email is 100% safe solely because an automated model
          classifies it as safe. Zero-day attacks and targeted social engineering can bypass filters. Always verify sensitive requests independently.
        </span>
      </div>
    </div>
  );
};
