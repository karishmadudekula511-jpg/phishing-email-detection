import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Globe, Play, Square, Sparkles, Check, AlertCircle } from 'lucide-react';
import { SupportedLanguage, ThreatLevel } from '../lib/types';
import {
  SUPPORTED_LANGUAGES,
  VOICE_ALERTS,
  speakAlert,
  stopSpeaking,
  playCyberTone,
} from '../lib/multilingualVoice';

interface MultilingualVoiceCardProps {
  threatLevel: ThreatLevel;
}

export const MultilingualVoiceCard: React.FC<MultilingualVoiceCardProps> = ({ threatLevel }) => {
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>('te');
  const [isPlaying, setIsPlaying] = useState(false);
  const [speechRate, setSpeechRate] = useState(0.95);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);

  const activeScript = VOICE_ALERTS[selectedLang][threatLevel];

  // Stop speaking on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const handlePlayVoice = async () => {
    try {
      setIsPlaying(true);
      setErrorMessage(null);

      await speakAlert(selectedLang, threatLevel, {
        rate: speechRate,
        onStart: () => setIsPlaying(true),
        onEnd: () => {
          setIsPlaying(false);
          setHasPlayedOnce(true);
        },
        onError: (err) => {
          console.warn('Speech error caught in UI:', err);
          setIsPlaying(false);
          // Only show error if speech wasn't cancelled intentionally
          if (err && err.error !== 'interrupted' && err.error !== 'canceled') {
            setErrorMessage('Browser speech synthesizer experienced an issue. Playing cyber audio tone.');
            playCyberTone(threatLevel);
          }
        },
      });
    } catch (e: any) {
      setIsPlaying(false);
      setErrorMessage(e.message || 'Speech synthesis failed to initialize.');
    }
  };

  const handleStopVoice = () => {
    stopSpeaking();
    setIsPlaying(false);
  };

  return (
    <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl relative overflow-hidden">
      {/* Decorative waveform effect when playing */}
      {isPlaying && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-sky-400 to-indigo-500 animate-pulse" />
      )}

      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">
              Step 6 • Multilingual Voice Alert
            </span>
            <span className="text-xs text-indigo-300 font-mono flex items-center gap-1">
              <Globe className="w-3 h-3" /> 5 Regional Languages
            </span>
          </div>
          <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            Spoken Security Voice Announcement
            {isPlaying && (
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
              </span>
            )}
          </h3>
        </div>

        {/* Language Selector Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/80 border border-slate-800 p-1.5 rounded-xl">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = selectedLang === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => {
                  stopSpeaking();
                  setIsPlaying(false);
                  setSelectedLang(lang.code);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 scale-[1.02]'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <span>{lang.flag}</span>
                <span>{lang.name}</span>
                <span className="text-[10px] opacity-75 font-normal hidden sm:inline">({lang.nativeName})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Spoken Alert Script Display Box */}
      <div className="bg-slate-950/90 border border-slate-800/90 rounded-xl p-5 mb-5 relative">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono text-indigo-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Spoken Script ({SUPPORTED_LANGUAGES.find((l) => l.code === selectedLang)?.name}):
          </span>
          <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            {activeScript.categoryLabel}
          </span>
        </div>

        {/* Native Script */}
        <p className="text-lg sm:text-xl font-bold text-white tracking-wide mb-2 leading-relaxed">
          "{activeScript.text}"
        </p>

        {/* Transliteration & English Meaning */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-800/70 text-xs">
          <div>
            <span className="font-mono text-slate-400 block mb-0.5">Phonetic Transliteration:</span>
            <p className="text-slate-300 italic font-sans">{activeScript.transliteration}</p>
          </div>
          <div>
            <span className="font-mono text-slate-400 block mb-0.5">English Translation:</span>
            <p className="text-slate-300 font-sans">{activeScript.translation}</p>
          </div>
        </div>
      </div>

      {/* Audio Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={isPlaying ? handleStopVoice : handlePlayVoice}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2.5 shadow-lg active:scale-[0.98] cursor-pointer ${
              isPlaying
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30 ring-2 ring-rose-400'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="w-4 h-4 fill-white" />
                <span>Stop Voice Alert</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Play Voice Alert</span>
              </>
            )}
          </button>

          <button
            onClick={() => playCyberTone(threatLevel)}
            className="px-3.5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors flex items-center gap-1.5 border border-slate-700 cursor-pointer"
            title="Play cyber alert chime"
          >
            <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Chime Only</span>
          </button>

          {/* Speech Speed Slider */}
          <div className="hidden sm:flex items-center gap-2 bg-slate-950/60 border border-slate-800 px-3 py-2 rounded-xl text-xs">
            <span className="text-slate-400 font-mono">Speed:</span>
            <input
              type="range"
              min="0.75"
              max="1.25"
              step="0.05"
              value={speechRate}
              onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
              className="w-16 accent-indigo-500 cursor-pointer"
            />
            <span className="text-indigo-300 font-mono w-8">{speechRate}x</span>
          </div>
        </div>

        {/* Status / Feedback */}
        <div className="flex items-center gap-2 text-xs">
          {isPlaying ? (
            <span className="text-indigo-400 font-medium flex items-center gap-1.5 animate-pulse">
              <Volume2 className="w-4 h-4" /> Speaking in {SUPPORTED_LANGUAGES.find((l) => l.code === selectedLang)?.name}...
            </span>
          ) : hasPlayedOnce ? (
            <span className="text-emerald-400 font-medium flex items-center gap-1.5">
              <Check className="w-4 h-4" /> Alert successfully announced
            </span>
          ) : (
            <span className="text-slate-400 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-slate-500" /> Click to hear spoken warning
            </span>
          )}
        </div>
      </div>

      {/* Error message if speech failed */}
      {errorMessage && (
        <div className="mt-3 p-3 bg-amber-950/50 border border-amber-500/30 rounded-xl text-xs text-amber-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
};
