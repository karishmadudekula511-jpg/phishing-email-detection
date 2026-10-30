import { SupportedLanguage, ThreatLevel, VoiceLanguageOption } from './types';

export const SUPPORTED_LANGUAGES: VoiceLanguageOption[] = [
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', locale: 'te-IN', flag: '🇮🇳' },
  { code: 'en', name: 'English', nativeName: 'English', locale: 'en-US', flag: '🌐' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', locale: 'hi-IN', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', locale: 'ta-IN', flag: '🇮🇳' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', locale: 'kn-IN', flag: '🇮🇳' },
];

export interface VoiceAlertScript {
  text: string;
  transliteration: string;
  translation: string;
  categoryLabel: string;
}

export const VOICE_ALERTS: Record<SupportedLanguage, Record<ThreatLevel, VoiceAlertScript>> = {
  te: {
    SAFE: {
      text: 'ఈ ఇమెయిల్ సురక్షితంగా కనిపిస్తోంది. అయినప్పటికీ జాగ్రత్తగా ఉండండి.',
      transliteration: 'Ee email surakshitanga kanipistondi. Aayinatpatiki jaagrattaga undandi.',
      translation: 'This email appears safe. However, remain cautious.',
      categoryLabel: 'సురక్షితమైన ఇమెయిల్ (Safe)',
    },
    SUSPICIOUS: {
      text: 'హెచ్చరిక! ఈ ఇమెయిల్లో అనుమానాస్పద అంశాలు ఉన్నాయి. జాగ్రత్తగా పరిశీలించండి.',
      transliteration: 'Heccharika! Ee emaillo anumaanaspada amshaalu unnaayi. Jaagrattaga parisheelinchandi.',
      translation: 'Warning! This email has suspicious elements. Examine carefully.',
      categoryLabel: 'అనుమానాస్పద ఇమెయిల్ (Suspicious)',
    },
    PHISHING: {
      text: 'ప్రమాద హెచ్చరిక! ఈ ఇమెయిల్ ఫిషింగ్ అయి ఉండవచ్చు. లింకులను క్లిక్ చేయవద్దు.',
      transliteration: 'Pramaada heccharika! Ee email phishing ayi undavacchu. Linkulanu click cheyavaddhu.',
      translation: 'Danger alert! This email may be phishing. Do not click links.',
      categoryLabel: 'ప్రమాదకరమైన ఫిషింగ్ ఇమెయిల్ (Phishing)',
    },
  },
  en: {
    SAFE: {
      text: 'This email appears safe. However, always remain cautious.',
      transliteration: 'This email appears safe. However, always remain cautious.',
      translation: 'This email appears safe. However, always remain cautious.',
      categoryLabel: 'Safe Email',
    },
    SUSPICIOUS: {
      text: 'Warning! This email contains suspicious indicators. Further verification is required.',
      transliteration: 'Warning! This email contains suspicious indicators. Further verification is required.',
      translation: 'Warning! This email contains suspicious indicators. Further verification is required.',
      categoryLabel: 'Suspicious Email',
    },
    PHISHING: {
      text: 'Danger alert! This email is likely phishing. Do not click any links or share sensitive data.',
      transliteration: 'Danger alert! This email is likely phishing. Do not click any links or share sensitive data.',
      translation: 'Danger alert! This email is likely phishing. Do not click any links or share sensitive data.',
      categoryLabel: 'Fake / Phishing Email',
    },
  },
  hi: {
    SAFE: {
      text: 'यह ईमेल सुरक्षित प्रतीत होता है। फिर भी सतर्क रहें।',
      transliteration: 'Yeh email surakshit prateet hota hai. Phir bhi satark rahein.',
      translation: 'This email appears safe. However, remain vigilant.',
      categoryLabel: 'सुरक्षित ईमेल (Safe)',
    },
    SUSPICIOUS: {
      text: 'चेतावनी! इस ईमेल में संदिग्ध तत्व पाए गए हैं। ध्यान से जांच करें।',
      transliteration: 'Chetaavni! Is email mein sandigdh tatva paaye gaye hain. Dhyan se jaanch karein.',
      translation: 'Warning! Suspicious elements found in this email. Verify carefully.',
      categoryLabel: 'संदिग्ध ईमेल (Suspicious)',
    },
    PHISHING: {
      text: 'खतरे की चेतावनी! यह ईमेल फ़िशिंग हो सकता है। किसी भी लिंक पर क्लिक न करें।',
      transliteration: 'Khatre ki chetaavni! Yeh email phishing ho sakta hai. Kisi bhi link par click na karein.',
      translation: 'Danger warning! This email may be phishing. Do not click any links.',
      categoryLabel: 'फ़िशिंग ईमेल (Phishing)',
    },
  },
  ta: {
    SAFE: {
      text: 'இந்த மின்னஞ்சல் பாதுகாப்பாகத் தெரிகிறது. இருப்பினும் எச்சரிக்கையாக இருங்கள்.',
      transliteration: 'Indha minnanjal paadhukaappaagath therigiradhu. Irundhaalum eccharikkaiyaaga irungal.',
      translation: 'This email appears safe. However, remain watchful.',
      categoryLabel: 'பாதுகாப்பான மின்னஞ்சல் (Safe)',
    },
    SUSPICIOUS: {
      text: 'எச்சரிக்கை! இந்த மின்னஞ்சலில் சந்தேகத்திற்குரிய கூறுகள் உள்ளன. கவனமாக சரிபார்க்கவும்.',
      transliteration: 'Eccharikkai! Indha minnanjalil sandhegathirkuuriya koorugal ullana. Kavanamaaga saripaarkkavum.',
      translation: 'Warning! Suspicious elements exist in this email. Verify attentively.',
      categoryLabel: 'சந்தேகத்திற்குரிய மின்னஞ்சல் (Suspicious)',
    },
    PHISHING: {
      text: 'அபாய எச்சரிக்கை! இந்த மின்னஞ்சல் ஃபிஷிங் ஆக இருக்கலாம். இணைப்புகளை கிளிக் செய்ய வேண்டாம்.',
      transliteration: 'Abaaya eccharikkai! Indha minnanjal phishing aaga irukkalaam. Inaippugalai click seiya vendaam.',
      translation: 'Danger alert! This email could be phishing. Do not click any links.',
      categoryLabel: 'ஃபிஷிங் மின்னஞ்சல் (Phishing)',
    },
  },
  kn: {
    SAFE: {
      text: 'ಈ ಇಮೇಲ್ ಸುರಕ್ಷಿತವಾಗಿ ಕಾಣುತ್ತದೆ. ಆದರೂ ಜಾಗರೂಕರಾಗಿರಿ.',
      transliteration: 'Ee email surakshitavaagi kaanuttade. Aadaroo jaagrookaraagiri.',
      translation: 'This email looks safe. However, stay cautious.',
      categoryLabel: 'ಸುರಕ್ಷಿತ ಇಮೇಲ್ (Safe)',
    },
    SUSPICIOUS: {
      text: 'ಎಚ್ಚರಿಕೆ! ಈ ಇಮೇಲ್‌ನಲ್ಲಿ ಅನುಮಾನಾಸ್ಪದ ಅಂಶಗಳಿವೆ. ಎಚ್ಚರಿಕೆಯಿಂದ ಪರಿಶೀಲಿಸಿ.',
      transliteration: 'Eccharike! Ee emailnalli anumaanaspada amshagalive. Eccharikeyinda parisheelisi.',
      translation: 'Warning! There are suspicious elements in this email. Check carefully.',
      categoryLabel: 'ಅನುಮಾನಾಸ್ಪದ ಇಮೇಲ್ (Suspicious)',
    },
    PHISHING: {
      text: 'ಅಪಾಯದ ಎಚ್ಚರಿಕೆ! ಈ ಇಮೇಲ್ ಫಿಶಿಂಗ್ ಆಗಿರಬಹುದು. ಲಿಂಕ್‌ಗಳನ್ನು ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ.',
      transliteration: 'Apaayada eccharike! Ee email phishing aagirabahudu. Linkgalannu click maadabedi.',
      translation: 'Danger alert! This email may be phishing. Do not click links.',
      categoryLabel: 'ಫಿಶಿಂಗ್ ಇಮೇಲ್ (Phishing)',
    },
  },
};

// Play an alert tone using Web Audio API before voice synthesis
export function playCyberTone(threatLevel: ThreatLevel) {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    if (threatLevel === 'PHISHING') {
      // 2 sharp warning beeps (880Hz then 660Hz)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(880, ctx.currentTime);
      gain1.gain.setValueAtTime(0.15, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.2);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(440, ctx.currentTime + 0.25);
      gain2.gain.setValueAtTime(0.15, ctx.currentTime + 0.25);
      gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(ctx.currentTime + 0.25);
      osc2.stop(ctx.currentTime + 0.5);
    } else if (threatLevel === 'SUSPICIOUS') {
      // Amber caution tone (550Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(550, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else {
      // Friendly safe double chime (440Hz -> 880Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    }
  } catch (e) {
    console.warn('AudioContext tone play note:', e);
  }
}

// Speak the voice alert using SpeechSynthesis
export function speakAlert(
  lang: SupportedLanguage,
  threatLevel: ThreatLevel,
  options?: {
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (err: any) => void;
  }
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) {
      const err = new Error('Web Speech API is not supported in this browser.');
      options?.onError?.(err);
      reject(err);
      return;
    }

    // First cancel any ongoing speech
    window.speechSynthesis.cancel();

    // Play cyber alert tone
    playCyberTone(threatLevel);

    const script = VOICE_ALERTS[lang][threatLevel];
    const textToSpeak = script.text;
    const targetLocale = SUPPORTED_LANGUAGES.find((l) => l.code === lang)?.locale || 'en-US';

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = targetLocale;
    utterance.rate = options?.rate || 0.95;
    utterance.pitch = options?.pitch || (threatLevel === 'PHISHING' ? 1.05 : 1.0);

    // Try finding the most fitting voice for the language
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find(
      (v) => v.lang.toLowerCase() === targetLocale.toLowerCase() || v.lang.toLowerCase().startsWith(lang)
    );

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      options?.onStart?.();
    };

    utterance.onend = () => {
      options?.onEnd?.();
      resolve();
    };

    utterance.onerror = (event) => {
      console.warn('SpeechSynthesis error:', event);
      // In case of synth error or missing voice, we don't crash
      options?.onError?.(event);
      resolve(); // graceful resolution so UI doesn't hang
    };

    // Small delay to let the initial audio tone sound clear
    setTimeout(() => {
      window.speechSynthesis.speak(utterance);
    }, 280);
  });
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
