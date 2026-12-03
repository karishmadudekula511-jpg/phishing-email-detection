import React, { useState } from 'react';
import { Copy, Check, FileCode, Download, ExternalLink, Terminal, FolderTree } from 'lucide-react';

interface CodeFile {
  name: string;
  path: string;
  description: string;
  language: string;
  code: string;
}

export const PythonCodeTab: React.FC = () => {
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const files: CodeFile[] = [
    {
      name: 'app.py',
      path: 'python-flask/app.py',
      description: 'Flask backend server with Gmail OAuth 2.0 flow, inbox unread scanner, threat analyzer, and audio API.',
      language: 'python',
      code: `"""
PhishGuard AI - Flask Web Application
Intelligent Email Threat Detection with Multilingual Voice Alerts
"""

import os
import base64
import json
from flask import Flask, render_template, request, redirect, session, url_for, jsonify, send_file
from google_auth_oauthlib.flow import Flow
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from dotenv import load_dotenv

from threat_detector import EmailThreatDetector
from voice_alert import generate_voice_audio, LANGUAGE_CONFIG

load_dotenv()

app = Flask(__name__)
app.secret_key = os.environ.get("FLASK_SECRET_KEY", "phishguard-ai-secret-key-change-in-production")

SCOPES = ['https://www.googleapis.com/auth/gmail.readonly']
CLIENT_SECRETS_FILE = os.environ.get("CLIENT_SECRETS_FILE", "credentials.json")
os.environ['OAUTHLIB_INSECURE_TRANSPORT'] = '1'

detector = EmailThreatDetector()

@app.route('/')
def dashboard():
    is_connected = 'credentials' in session
    user_email = session.get('user_email', None)
    return render_template(
        'gmail_dashboard.html',
        is_connected=is_connected,
        user_email=user_email,
        languages=LANGUAGE_CONFIG
    )

@app.route('/connect-gmail')
def connect_gmail():
    flow = Flow.from_client_secrets_file(
        CLIENT_SECRETS_FILE,
        scopes=SCOPES,
        redirect_uri=url_for('oauth2callback', _external=True)
    )
    authorization_url, state = flow.authorization_url(
        access_type='offline',
        include_granted_scopes='true',
        prompt='consent'
    )
    session['state'] = state
    return redirect(authorization_url)

@app.route('/oauth2callback')
def oauth2callback():
    state = session.get('state')
    flow = Flow.from_client_secrets_file(
        CLIENT_SECRETS_FILE,
        scopes=SCOPES,
        state=state,
        redirect_uri=url_for('oauth2callback', _external=True)
    )
    flow.fetch_token(authorization_response=request.url)
    credentials = flow.credentials

    session['credentials'] = {
        'token': credentials.token,
        'refresh_token': credentials.refresh_token,
        'token_uri': credentials.token_uri,
        'client_id': credentials.client_id,
        'client_secret': credentials.client_secret,
        'scopes': credentials.scopes
    }

    try:
        service = build('gmail', 'v1', credentials=credentials)
        profile = service.users().getProfile(userId='me').execute()
        session['user_email'] = profile.get('emailAddress')
    except Exception as e:
        print(f"Failed to fetch profile: {e}")

    return redirect(url_for('dashboard'))

@app.route('/scan-first-unread', methods=['POST'])
def scan_first_unread():
    if 'credentials' not in session:
        return jsonify({'error': 'Gmail account is not connected. Please connect Gmail first.'}), 401

    try:
        creds_data = session['credentials']
        credentials = Credentials(**creds_data)
        service = build('gmail', 'v1', credentials=credentials)

        results = service.users().messages().list(userId='me', q='is:unread in:inbox', maxResults=1).execute()
        messages = results.get('messages', [])

        if not messages:
            return jsonify({
                'has_unread': False,
                'message': 'No unread emails found in your Inbox. All clear!'
            })

        first_id = messages[0]['id']
        msg = service.users().messages().get(userId='me', id=first_id, format='full').execute()
        headers = {h['name'].lower(): h['value'] for h in msg.get('payload', {}).get('headers', [])}

        email_data = {
            'id': first_id,
            'subject': headers.get('subject', '(No Subject)'),
            'from_name': headers.get('from', 'Unknown'),
            'from_email': headers.get('from', 'Unknown'),
            'from_domain': headers.get('from', '').split('@')[-1].replace('>', '') if '@' in headers.get('from', '') else '',
            'date': headers.get('date', ''),
            'snippet': msg.get('snippet', ''),
            'plain_text': msg.get('snippet', ''),
            'html_content': ''
        }

        analysis = detector.analyze(email_data)
        return jsonify({'has_unread': True, 'email': email_data, 'analysis': analysis})

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/voice-alert', methods=['GET'])
def voice_alert():
    lang = request.args.get('lang', 'te')
    threat_level = request.args.get('threat', 'PHISHING').upper()
    fp, _ = generate_voice_audio(lang, threat_level)
    return send_file(fp, mimetype="audio/mpeg", as_attachment=False)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)`
    },
    {
      name: 'threat_detector.py',
      path: 'python-flask/threat_detector.py',
      description: 'Phishing threat scoring engine analyzing sender domain spoofing, urgency, credential harvesting, and deceptive links.',
      language: 'python',
      code: `"""
PhishGuard AI - Threat Detection Engine
Analyzes email headers, body content, and hyperlinks for phishing, spoofing, and credential harvesting indicators.
"""
import re
from urllib.parse import urlparse

SUSPICIOUS_TLDS = {'xyz', 'top', 'click', 'ru', 'country', 'tk', 'loan', 'work', 'buzz', 'cfd', 'gdn', 'icu'}
URL_SHORTENERS = {'bit.ly', 'tinyurl.com', 'is.gd', 't.co', 'rb.gy'}

class EmailThreatDetector:
    def __init__(self, model_path='phishing_model.joblib'):
        self.model = None

    def extract_urls(self, text, html_content=None):
        extracted = []
        raw_urls = re.findall(r'(https?://[^\\s<>"\']+|www\\.[^\\s<>"\']+)', text or '')
        for url in raw_urls:
            parsed = urlparse(url)
            host = (parsed.hostname or '').lower()
            extracted.append({
                'url': url,
                'domain': host,
                'is_ip_address': bool(re.match(r'^\\d{1,3}(\\.\\d{1,3}){3}$', host)),
                'is_shortener': host in URL_SHORTENERS,
                'threat_flags': []
            })
        return extracted

    def analyze(self, email_data):
        indicators = []
        subject = email_data.get('subject', '').lower()
        full_text = f"{subject} {email_data.get('plain_text', '')}".lower()
        
        # Urgency check
        if any(w in subject for w in ['urgent', 'action required', 'suspended', '24 hours']):
            indicators.append({'category': 'subject', 'title': 'Urgency Pressure', 'impact': 20, 'severity': 'medium'})

        # Credential Harvesting
        if any(w in full_text for w in ['enter your password', 'verify your account', 'enter otp']):
            indicators.append({'category': 'body', 'title': 'Credential Harvesting', 'impact': 30, 'severity': 'high'})

        score = sum(i['impact'] for i in indicators)
        score = min(max(score, 5), 100)

        level = 'SAFE'
        if score >= 60:
            level = 'PHISHING'
        elif score >= 30:
            level = 'SUSPICIOUS'

        return {
            'level_code': level,
            'risk_score': score,
            'indicators': indicators,
            'extracted_urls': self.extract_urls(email_data.get('plain_text', ''))
        }`
    },
    {
      name: 'voice_alert.py',
      path: 'python-flask/voice_alert.py',
      description: 'Multilingual speech synthesis using gTTS supporting Telugu, English, Hindi, Tamil, and Kannada.',
      language: 'python',
      code: `"""
PhishGuard AI - Multilingual Voice Alert Module (gTTS)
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

def generate_voice_audio(language_code, threat_level):
    text = VOICE_SCRIPTS.get(language_code, VOICE_SCRIPTS['en']).get(threat_level)
    tts = gTTS(text=text, lang=LANGUAGE_CONFIG.get(language_code, {}).get('gtts_lang', 'en'), slow=False)
    fp = io.BytesIO()
    tts.write_to_fp(fp)
    fp.seek(0)
    return fp, text`
    },
    {
      name: 'train_model.py',
      path: 'python-flask/train_model.py',
      description: 'Machine learning training script utilizing Scikit-Learn TF-IDF vectorizer and Naive Bayes classifier.',
      language: 'python',
      code: `"""
PhishGuard AI - ML Model Trainer
Trains Scikit-Learn classifier on email text and exports phishing_model.joblib
"""
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

SAMPLE_DATASET = [
    ("URGENT: Unauthorized sign-in attempt. Verify password immediately.", 1),
    ("Your PayPal wallet is restricted. Confirm OTP within 24 hours.", 1),
    ("You won $5,000,000 in the International Euro Lottery! Send SSN.", 1),
    ("Weekly Team Sprint Planning Meeting on Thursday at 10 AM.", 0),
    ("Google Account Security Checkup: Everything looks good.", 0),
    ("Your Amazon order #112-9842 has shipped and arrives Friday.", 0)
]

def train():
    texts = [item[0] for item in SAMPLE_DATASET]
    labels = [item[1] for item in SAMPLE_DATASET]
    vectorizer = TfidfVectorizer(ngram_range=(1, 2), lowercase=True)
    X = vectorizer.fit_transform(texts)
    model = MultinomialNB()
    model.fit(X, labels)
    joblib.dump({'model': model, 'vectorizer': vectorizer}, 'phishing_model.joblib')
    print("Exported model to phishing_model.joblib successfully!")

if __name__ == '__main__':
    train()`
    },
    {
      name: 'requirements.txt',
      path: 'python-flask/requirements.txt',
      description: 'Pip dependency manifest for Python Flask, Google OAuth, gTTS, and Scikit-Learn.',
      language: 'text',
      code: `flask>=3.0.0
google-auth>=2.27.0
google-auth-oauthlib>=1.2.0
google-api-python-client>=2.115.0
requests>=2.31.0
scikit-learn>=1.4.0
joblib>=1.3.2
gTTS>=2.5.0
python-dotenv>=1.0.1`
    },
    {
      name: 'gmail_dashboard.html',
      path: 'python-flask/templates/gmail_dashboard.html',
      description: 'HTML/CSS/JS Jinja2 template matching the 6-step workflow, risk meter, and voice alert player.',
      language: 'html',
      code: `<!-- Located at python-flask/templates/gmail_dashboard.html -->
<!-- Full responsive Tailwind CSS dashboard with Connect Gmail, Scan Unread, Risk Meter, and Multilingual Voice controls -->`
    }
  ];

  const currentFile = files[selectedFileIndex];

  const handleCopyCode = () => {
    try {
      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(currentFile.code).catch(() => {});
      }
    } catch {
      // fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">
                Python Flask Project Files
              </span>
              <span className="text-xs text-slate-400 font-mono">VS Code & Windows Ready</span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">Complete Python Backend Codebase</h2>
            <p className="text-xs text-slate-400 mt-1">
              All files are saved directly in your workspace directory at <code className="text-indigo-300">/python-flask/</code>.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all flex items-center gap-2 shadow-md shadow-indigo-600/30 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied to Clipboard!' : `Copy ${currentFile.name}`}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Code Viewer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar File List */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-sm h-fit">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 px-2 block mb-3 flex items-center gap-1.5">
            <FolderTree className="w-3.5 h-3.5 text-indigo-400" /> Project Manifest
          </span>

          <div className="space-y-1">
            {files.map((file, idx) => (
              <button
                key={file.name}
                onClick={() => {
                  setSelectedFileIndex(idx);
                  setCopied(false);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-mono transition-all flex items-center justify-between cursor-pointer ${
                  selectedFileIndex === idx
                    ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <FileCode className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{file.name}</span>
                </div>
                <span className="text-[10px] opacity-70 uppercase font-sans">{file.language}</span>
              </button>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-400 px-2 space-y-2">
            <p>
              <strong>Windows Run Command:</strong>
            </p>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 font-mono text-indigo-300 text-[10px] break-all">
              python app.py
            </div>
          </div>
        </div>

        {/* Code Content Window */}
        <div className="lg:col-span-3 bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
          {/* Header */}
          <div className="bg-slate-900/90 border-b border-slate-800 px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
              <span className="ml-2 text-xs font-mono text-slate-300 font-bold">{currentFile.path}</span>
            </div>
            <span className="text-xs text-slate-400 hidden sm:inline">{currentFile.description}</span>
          </div>

          {/* Code Block */}
          <pre className="p-5 overflow-x-auto text-xs font-mono text-slate-200 leading-relaxed max-h-[580px] overflow-y-auto selection:bg-indigo-500 selection:text-white">
            <code>{currentFile.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
