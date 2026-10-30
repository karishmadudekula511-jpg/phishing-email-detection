import React from 'react';
import { Shield, CheckCircle2, AlertOctagon, HelpCircle } from 'lucide-react';
import { ThreatLevel } from '../lib/types';

interface SafetyRecommendationsProps {
  threatLevel: ThreatLevel;
  recommendations: string[];
}

export const SafetyRecommendations: React.FC<SafetyRecommendationsProps> = ({
  threatLevel,
  recommendations,
}) => {
  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 bg-slate-950 px-2.5 py-0.5 rounded-full border border-slate-800">
            Actionable Security Checklist
          </span>
        </div>
        <span className="text-xs text-indigo-400 font-mono">Immediate Countermeasures</span>
      </div>

      <div className="space-y-3">
        {recommendations.map((rec, idx) => (
          <div
            key={idx}
            className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80"
          >
            {threatLevel === 'PHISHING' ? (
              <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            ) : threatLevel === 'SUSPICIOUS' ? (
              <Shield className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            )}
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{rec}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
