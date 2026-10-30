import React from 'react';
import { Activity, HelpCircle, Layers } from 'lucide-react';
import { ThreatAnalysisResult } from '../lib/types';

interface RiskMeterProps {
  analysis: ThreatAnalysisResult;
}

export const RiskMeter: React.FC<RiskMeterProps> = ({ analysis }) => {
  const { riskScore, threatLevel, indicators } = analysis;

  // Breakdown by category
  const categoryScores = {
    sender: 0,
    links: 0,
    body: 0,
    subject: 0,
  };

  indicators.forEach((ind) => {
    if (ind.category in categoryScores) {
      categoryScores[ind.category as keyof typeof categoryScores] += ind.scoreImpact;
    }
  });

  let meterColor = 'from-emerald-500 to-teal-400';
  let badgeText = 'Likely Safe (0–29)';
  let badgeColor = 'text-emerald-400 bg-emerald-950/60 border-emerald-500/30';

  if (riskScore >= 60) {
    meterColor = 'from-rose-600 to-red-500';
    badgeText = 'Likely Phishing (60–100)';
    badgeColor = 'text-rose-400 bg-rose-950/60 border-rose-500/30';
  } else if (riskScore >= 30) {
    meterColor = 'from-amber-500 to-yellow-400';
    badgeText = 'Suspicious (30–59)';
    badgeColor = 'text-amber-400 bg-amber-950/60 border-amber-500/30';
  }

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 bg-slate-950 px-2.5 py-0.5 rounded-full border border-slate-800">
              Step 5 • Estimated Risk Score
            </span>
          </div>
          <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${badgeColor}`}>
            {badgeText}
          </span>
        </div>

        {/* Big Number & Status */}
        <div className="flex items-baseline justify-between mt-3 mb-2">
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-black font-mono tracking-tight text-white">{riskScore}</span>
            <span className="text-xl font-mono text-slate-500">/100</span>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 font-mono block">Threat Level</span>
            <span
              className={`text-sm font-bold font-mono ${
                threatLevel === 'PHISHING'
                  ? 'text-rose-400'
                  : threatLevel === 'SUSPICIOUS'
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              {threatLevel}
            </span>
          </div>
        </div>

        {/* Progress Bar Meter */}
        <div className="w-full bg-slate-950 rounded-full h-3.5 p-0.5 border border-slate-800 overflow-hidden mt-2">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r ${meterColor}`}
            style={{ width: `${Math.min(riskScore, 100)}%` }}
          />
        </div>

        {/* Threshold Markers */}
        <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-2 px-0.5">
          <span className="text-emerald-400 font-semibold">0 (Safe)</span>
          <span className="text-amber-400 font-semibold">30 (Suspicious)</span>
          <span className="text-rose-400 font-semibold">60 (Phishing)</span>
          <span>100</span>
        </div>

        {/* Category Contribution Bars */}
        <div className="mt-5 space-y-2 pt-4 border-t border-slate-800/80">
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
            <Layers className="w-3.5 h-3.5 text-indigo-400" /> Indicator Breakdown (Capped Contributions):
          </span>

          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span>Sender & Domain Spoofing</span>
              <span className="font-mono text-slate-400">+{Math.min(categoryScores.sender, 45)} pts (cap 45)</span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${(Math.min(categoryScores.sender, 45) / 45) * 100}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-slate-300 pt-1">
              <span>Deceptive Hyperlinks & URLs</span>
              <span className="font-mono text-slate-400">+{Math.min(categoryScores.links, 45)} pts (cap 45)</span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-sky-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${(Math.min(categoryScores.links, 45) / 45) * 100}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-slate-300 pt-1">
              <span>Credential Harvesting Phrases</span>
              <span className="font-mono text-slate-400">+{Math.min(categoryScores.body, 35)} pts (cap 35)</span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-purple-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${(Math.min(categoryScores.body, 35) / 35) * 100}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-slate-300 pt-1">
              <span>Subject Pressure / Scare Tactics</span>
              <span className="font-mono text-slate-400">+{Math.min(categoryScores.subject, 25)} pts (cap 25)</span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${(Math.min(categoryScores.subject, 25) / 25) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Methodology Note */}
      <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-start gap-1.5">
        <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
        <span>
          <strong>Methodology Note:</strong> This score represents an estimated heuristic risk score derived from multi-factor threat indicators, not a statistically calibrated probability.
        </span>
      </div>
    </div>
  );
};
