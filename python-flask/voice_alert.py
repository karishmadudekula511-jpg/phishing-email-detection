"""
PhishGuard AI - Multilingual Voice Alert Module (Python / gTTS)
Generates spoken voice alerts in Telugu, English, Hindi, Tamil, and Kannada.
"""

import io
from gtts import gTTS

VOICE_SCRIPTS = {
    'te': {
        'SAFE': 'ఈ ఇమెయిల్ సురక్షితంగా కనిపిస్తోంది. అయినప్పటికీ జాగ్రత్తగా ఉండండి.',
        'SUSPICIOUS': 'హెచ్చరిక! ఈ ఇమెయిల్లో అనుమానాస్పద అంశాలు ఉన్నాయి. జాగ్రత్తగా పరిశీలించండి.',
        'PHISHING': 'ప్రమాద హెచ్చరిక! ఈ ఇమెయిల్ ఫిషింగ్ అయి ఉండవచ్చు. లింకులను క్లిక్ చేయవద్దు.'
    },
    'en': {
        'SAFE': 'This email appears safe. However, always exercise caution.',
        'SUSPICIOUS': 'Warning! This email contains suspicious indicators. Further verification is required.',
        'PHISHING': 'Danger Alert! This email may be phishing. Do not click any links.'
    },
    'hi': {
        'SAFE': 'यह ईमेल सुरक्षित प्रतीत होता है। फिर भी सतर्क रहें।',
        'SUSPICIOUS': 'चेतावनी! इस ईमेल में संदिग्ध तत्व पाए गए हैं। ध्यान से जांच करें।',
        'PHISHING': 'खतरे की चेतावनी! यह ईमेल फ़िशिंग हो सकता है। किसी भी लिंक पर क्लिक न करें।'
    },
    'ta': {
        'SAFE': 'இந்த மின்னஞ்சல் பாதுகாப்பாகத் தெரிகிறது. இருப்பினும் எச்சரிக்கையாக இருங்கள்.',
        'SUSPICIOUS': 'எச்சரிக்கை! இந்த மின்னஞ்சலில் சந்தேகத்திற்குரிய கூறுகள் உள்ளன. கவனமாக சரிபார்க்கவும்.',
        'PHISHING': 'அபாய எச்சரிக்கை! இந்த மின்னஞ்சல் ஃபிஷிங் ஆக இருக்கலாம். இணைப்புகளை கிளிக் செய்ய வேண்டாம்.'
    },
    'kn': {
        'SAFE': 'ಈ ಇಮೇಲ್ ಸುರಕ್ಷಿತವಾಗಿ ಕಾಣುತ್ತದೆ. ಆದರೂ ಜಾಗರೂಕರಾಗಿರಿ.',
        'SUSPICIOUS': 'ಎಚ್ಚರಿಕೆ! ಈ ಇಮೇಲ್‌ನಲ್ಲಿ ಅನುಮಾನಾಸ್ಪದ ಅಂಶಗಳಿವೆ. ಎಚ್ಚರಿಕೆಯಿಂದ ಪರಿಶೀಲಿಸಿ.',
        'PHISHING': 'ಅಪಾಯದ ಎಚ್ಚರಿಕೆ! ಈ ಇಮೇಲ್ ಫಿಶಿಂಗ್ ಆಗಿರಬಹುದು. ಲಿಂಕ್‌ಗಳನ್ನು ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ.'
    }
}

LANGUAGE_CONFIG = {
    'te': {'name': 'Telugu', 'native': 'తెలుగు', 'gtts_lang': 'te'},
    'en': {'name': 'English', 'native': 'English', 'gtts_lang': 'en'},
    'hi': {'name': 'Hindi', 'native': 'हिन्दी', 'gtts_lang': 'hi'},
    'ta': {'name': 'Tamil', 'native': 'தமிழ்', 'gtts_lang': 'ta'},
    'kn': {'name': 'Kannada', 'native': 'ಕನ್ನಡ', 'gtts_lang': 'kn'}
}

def get_alert_script(language_code, threat_level):
    lang_dict = VOICE_SCRIPTS.get(language_code, VOICE_SCRIPTS['en'])
    return lang_dict.get(threat_level, lang_dict['SUSPICIOUS'])

def generate_voice_audio(language_code, threat_level):
    """
    Synthesizes MP3 voice alert stream for the specified language and threat category.
    Returns BytesIO object containing MP3 audio.
    """
    text = get_alert_script(language_code, threat_level)
    gtts_code = LANGUAGE_CONFIG.get(language_code, {}).get('gtts_lang', 'en')

    try:
        tts = gTTS(text=text, lang=gtts_code, slow=False)
        fp = io.BytesIO()
        tts.write_to_fp(fp)
        fp.seek(0)
        return fp, text
    except Exception as e:
        print(f"[VoiceAlert] gTTS generation error for {language_code}: {e}")
        # Fallback to English TTS if language pack unavailable
        tts = gTTS(text=VOICE_SCRIPTS['en'][threat_level], lang='en', slow=False)
        fp = io.BytesIO()
        tts.write_to_fp(fp)
        fp.seek(0)
        return fp, VOICE_SCRIPTS['en'][threat_level]
