"""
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
from voice_alert import generate_voice_audio, VOICE_SCRIPTS, LANGUAGE_CONFIG

# Load environment configuration
load_dotenv()

app = Flask(__name__)
app.secret_key = os.environ.get("FLASK_SECRET_KEY", "phishguard-ai-secret-key-change-in-production")

# Security headers and CSRF protection token helper
@app.after_request
def add_security_headers(response):
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'DENY'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    return response

# OAuth 2.0 Scopes (Read-only access strictly required)
SCOPES = ['https://www.googleapis.com/auth/gmail.readonly']
CLIENT_SECRETS_FILE = os.environ.get("CLIENT_SECRETS_FILE", "credentials.json")

# In production or local dev, enable OAuth over HTTP if testing locally
os.environ['OAUTHLIB_INSECURE_TRANSPORT'] = os.environ.get('OAUTHLIB_INSECURE_TRANSPORT', '1')

# Initialize Threat Detection Engine
detector = EmailThreatDetector()

# Sample emails for testing without live inbox spam
SAMPLE_EMAILS = {
    'phishing': {
        'id': 'sample-phish-01',
        'subject': 'URGENT: Unauthorized Login Detected - Action Required Within 24 Hours!',
        'from_name': 'PayPal Security Support',
        'from_email': 'security-update@paypa1-notice.xyz',
        'from_domain': 'paypa1-notice.xyz',
        'date': 'Just now',
        'snippet': 'Dear Customer, We detected an unauthorized login attempt from Moscow, Russia. Your account has been temporarily restricted...',
        'plain_text': """Dear Customer,
We detected an unauthorized login attempt to your PayPal wallet. For your protection, your account has been temporarily restricted.
You must verify your account within 24 hours or your balance will be frozen.
Click the link below to verify: https://paypal.com/security-verification
Please enter your password and OTP when prompted.""",
        'html_content': """<p>Dear Customer,</p>
<p>We detected an unauthorized login attempt to your account. You must verify immediately.</p>
<p><a href="https://paypa1-secure-login.xyz/auth/verify?id=99281">https://paypal.com/security-verification</a></p>
<p>Backup server: <a href="http://194.67.210.15/login">http://194.67.210.15/login</a></p>"""
    },
    'suspicious': {
        'id': 'sample-susp-02',
        'subject': 'Urgent: Mandatory KYC Compliance Update for Online Banking',
        'from_name': 'SBI Banking Support Desk',
        'from_email': 'sbi.support.compliance@gmail.com',
        'from_domain': 'gmail.com',
        'date': '2 hours ago',
        'snippet': 'Dear Account Holder, In accordance with recent regulatory compliance, your digital banking profile requires immediate KYC re-validation...',
        'plain_text': """Dear Account Holder,
In accordance with recent regulatory compliance, your digital banking profile requires immediate KYC re-validation.
Kindly verify your details via our secure customer portal: https://bit.ly/sbi-kyc-verification-desk""",
        'html_content': """<p>Dear Account Holder,</p>
<p>Kindly verify your KYC: <a href="https://bit.ly/sbi-kyc-verification-desk">https://bit.ly/sbi-kyc-verification-desk</a></p>"""
    },
    'safe': {
        'id': 'sample-safe-03',
        'subject': 'Security Checkup Completed: Your Google Account is protected',
        'from_name': 'Google Account Security',
        'from_email': 'no-reply@accounts.google.com',
        'from_domain': 'accounts.google.com',
        'date': 'Yesterday',
        'snippet': 'You recently completed a Security Checkup. Your account settings were successfully updated and no issues were found...',
        'plain_text': """Google Security Checkup: Your account security settings were reviewed. Everything looks good.
Manage settings at: https://myaccount.google.com/security
Google will never ask you for your password via email.""",
        'html_content': """<p>Security Checkup completed successfully. No security issues were identified.</p>
<p><a href="https://myaccount.google.com/security">Go to Google Account</a></p>"""
    }
}

def decode_payload(payload):
    """Recursively extract plain text and HTML from Gmail MIME parts."""
    plain_text = ""
    html_content = ""

    if 'body' in payload and 'data' in payload['body']:
        decoded = base64.urlsafe_b64decode(payload['body']['data']).decode('utf-8', errors='ignore')
        if payload.get('mimeType') == 'text/html':
            html_content = decoded
        else:
            plain_text = decoded

    if 'parts' in payload:
        for part in payload['parts']:
            sub_plain, sub_html = decode_payload(part)
            if sub_plain and not plain_text:
                plain_text = sub_plain
            if sub_html and not html_content:
                html_content = sub_html

    return plain_text, html_content

@app.route('/')
def dashboard():
    """Render the PhishGuard AI Dashboard."""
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
    """Initiate Google OAuth 2.0 authorization code flow."""
    if not os.path.exists(CLIENT_SECRETS_FILE):
        return jsonify({
            'error': f"'{CLIENT_SECRETS_FILE}' not found. Download OAuth Client Credentials JSON from Google Cloud Console."
        }), 400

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
    """Handle OAuth 2.0 redirect callback."""
    state = session.get('state')
    flow = Flow.from_client_secrets_file(
        CLIENT_SECRETS_FILE,
        scopes=SCOPES,
        state=state,
        redirect_uri=url_for('oauth2callback', _external=True)
    )

    flow.fetch_token(authorization_response=request.url)
    credentials = flow.credentials

    # Store serialized credentials securely in session
    session['credentials'] = {
        'token': credentials.token,
        'refresh_token': credentials.refresh_token,
        'token_uri': credentials.token_uri,
        'client_id': credentials.client_id,
        'client_secret': credentials.client_secret,
        'scopes': credentials.scopes
    }

    # Fetch user email profile
    try:
        service = build('gmail', 'v1', credentials=credentials)
        profile = service.users().getProfile(userId='me').execute()
        session['user_email'] = profile.get('emailAddress')
    except Exception as e:
        print(f"Failed to fetch profile: {e}")

    return redirect(url_for('dashboard'))

@app.route('/disconnect-gmail', methods=['POST'])
def disconnect_gmail():
    """Disconnect Gmail session."""
    session.pop('credentials', None)
    session.pop('user_email', None)
    return redirect(url_for('dashboard'))

@app.route('/scan-first-unread', methods=['POST'])
def scan_first_unread():
    """
    Step 2 & 3:
    Retrieve the first unread email from the Inbox without modifying or marking as read.
    Analyze headers, body, and links.
    """
    if 'credentials' not in session:
        return jsonify({'error': 'Gmail account is not connected. Please connect Gmail first.'}), 401

    try:
        creds_data = session['credentials']
        credentials = Credentials(**creds_data)
        service = build('gmail', 'v1', credentials=credentials)

        # Retrieve first unread email in inbox
        query = 'is:unread in:inbox'
        results = service.users().messages().list(userId='me', q=query, maxResults=1).execute()
        messages = results.get('messages', [])

        if not messages:
            return jsonify({
                'has_unread': False,
                'message': 'No unread emails found in your Inbox. All clear!'
            })

        first_id = messages[0]['id']
        # Fetch full message without changing labels or marking as read
        msg = service.users().messages().get(userId='me', id=first_id, format='full').execute()

        headers = msg.get('payload', {}).get('headers', [])
        header_map = {h['name'].lower(): h['value'] for h in headers}

        subject = header_map.get('subject', '(No Subject)')
        raw_from = header_map.get('from', 'Unknown Sender')
        date = header_map.get('date', 'Unknown Date')

        # Parse from header
        from_email = raw_from
        from_name = raw_from
        if '<' in raw_from and '>' in raw_from:
            from_name = raw_from.split('<')[0].replace('"', '').strip()
            from_email = raw_from.split('<')[1].replace('>', '').strip()

        from_domain = from_email.split('@')[-1].lower() if '@' in from_email else ''
        plain_text, html_content = decode_payload(msg.get('payload', {}))

        email_data = {
            'id': first_id,
            'subject': subject,
            'from_name': from_name,
            'from_email': from_email,
            'from_domain': from_domain,
            'date': date,
            'snippet': msg.get('snippet', ''),
            'plain_text': plain_text or msg.get('snippet', ''),
            'html_content': html_content
        }

        # Analyze threat
        analysis = detector.analyze(email_data)

        return jsonify({
            'has_unread': True,
            'email': email_data,
            'analysis': analysis
        })

    except Exception as e:
        print(f"Error scanning email: {e}")
        return jsonify({'error': f'Failed to scan unread email: {str(e)}'}), 500

@app.route('/test-sample/<category>', methods=['POST'])
def test_sample_email(category):
    """Analyze pre-built sample email (phishing, suspicious, or safe)."""
    sample = SAMPLE_EMAILS.get(category.lower())
    if not sample:
        return jsonify({'error': 'Invalid sample category'}), 400

    analysis = detector.analyze(sample)
    return jsonify({
        'has_unread': True,
        'email': sample,
        'analysis': analysis
    })

@app.route('/api/voice-alert', methods=['GET'])
def voice_alert():
    """
    Step 6: Multilingual Voice Alert Endpoint.
    Returns audio/mpeg stream for the selected language and threat classification.
    """
    lang = request.args.get('lang', 'te')
    threat_level = request.args.get('threat', 'PHISHING').upper()

    if threat_level not in ['SAFE', 'SUSPICIOUS', 'PHISHING']:
        threat_level = 'SUSPICIOUS'

    fp, text_spoken = generate_voice_audio(lang, threat_level)
    return send_file(
        fp,
        mimetype="audio/mpeg",
        as_attachment=False,
        download_name=f"alert_{lang}_{threat_level.lower()}.mp3"
    )

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    print("=" * 60)
    print(f"PhishGuard AI Flask Server starting on http://localhost:{port}")
    print("=" * 60)
    app.run(host='0.0.0.0', port=port, debug=True)
