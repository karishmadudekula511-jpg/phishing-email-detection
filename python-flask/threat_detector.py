"""
PhishGuard AI - Threat Detection Engine
Analyzes email headers, body content, and hyperlinks for phishing, spoofing, and credential harvesting indicators.
"""

import os
import re
from urllib.parse import urlparse
import joblib

# Suspicious Top-Level Domains (TLDs) frequently exploited by cybercriminals
SUSPICIOUS_TLDS = {
    'xyz', 'top', 'click', 'ru', 'country', 'tk', 'loan', 'work',
    'buzz', 'cfd', 'gdn', 'icu', 'monster', 'rest', 'cam', 'sbs', 'quest'
}

# Target brands often impersonated
TARGET_BRANDS = [
    {'name': 'PayPal', 'domain': 'paypal.com', 'aliases': ['paypal', 'pay-pal', 'paypa1']},
    {'name': 'Google', 'domain': 'google.com', 'aliases': ['google', 'gmail', 'g00gle']},
    {'name': 'Microsoft', 'domain': 'microsoft.com', 'aliases': ['microsoft', 'office365', 'outlook', 'micros0ft']},
    {'name': 'Apple', 'domain': 'apple.com', 'aliases': ['apple', 'icloud', 'app1e']},
    {'name': 'Amazon', 'domain': 'amazon.com', 'aliases': ['amazon', 'prime', 'arnazon']},
    {'name': 'Netflix', 'domain': 'netflix.com', 'aliases': ['netflix', 'netfllix']},
    {'name': 'State Bank of India', 'domain': 'sbi.co.in', 'aliases': ['onlinesbi', 'sbi']},
    {'name': 'HDFC Bank', 'domain': 'hdfcbank.com', 'aliases': ['hdfc', 'hdfcbank']},
    {'name': 'ICICI Bank', 'domain': 'icicibank.com', 'aliases': ['icici', 'icicibank']},
]

FREE_WEBMAIL_PROVIDERS = {
    'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com', 'protonmail.com', 'zoho.com'
}

URL_SHORTENERS = {
    'bit.ly', 'tinyurl.com', 'is.gd', 'buff.ly', 'ow.ly', 't.co', 'rb.gy', 'cutt.ly'
}

class EmailThreatDetector:
    def __init__(self, model_path='phishing_model.joblib'):
        self.model = None
        self.vectorizer = None
        if os.path.exists(model_path):
            try:
                bundle = joblib.load(model_path)
                self.model = bundle.get('model')
                self.vectorizer = bundle.get('vectorizer')
                print(f"[ThreatDetector] Loaded trained ML model from {model_path}")
            except Exception as e:
                print(f"[ThreatDetector] Warning: Could not load ML model: {e}")

    def extract_urls(self, text, html_content=None):
        """Extract URLs safely with heuristic threat tags without opening any links."""
        extracted = []
        seen_urls = set()

        # 1. HTML link analysis (if HTML is supplied)
        if html_content:
            # Match <a ... href="URL" ...>Display Text</a>
            a_tags = re.findall(r'<a\s+[^>]*href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', html_content, re.IGNORECASE | re.DOTALL)
            for href, display in a_tags:
                href = href.strip()
                if not href.startswith('http://') and not href.startswith('https://'):
                    continue
                if href in seen_urls:
                    continue
                seen_urls.add(href)

                clean_display = re.sub(r'<[^>]+>', '', display).strip()
                item = self._analyze_single_url(href, clean_display)
                extracted.append(item)

        # 2. Plain text regex extraction
        raw_urls = re.findall(r'(https?://[^\s<>"\']+|www\.[^\s<>"\']+)', text or '')
        for url in raw_urls:
            clean_url = re.sub(r'[.,;:!?)]+$', '', url)
            if not clean_url.startswith('http://') and not clean_url.startswith('https://'):
                clean_url = 'https://' + clean_url
            if clean_url in seen_urls:
                continue
            seen_urls.add(clean_url)
            extracted.append(self._analyze_single_url(clean_url, clean_url))

        return extracted

    def _analyze_single_url(self, url, display_text):
        parsed = urlparse(url)
        hostname = (parsed.hostname or '').lower()
        threat_flags = []
        is_mismatched = False
        is_ip = False
        is_shortener = False
        suspicious_tld = False

        # Check for IP address host
        if re.match(r'^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$', hostname):
            is_ip = True
            threat_flags.append("Direct IP address used as URL host (circumvents domain filters)")

        # Check for URL shortener
        if hostname in URL_SHORTENERS:
            is_shortener = True
            threat_flags.append(f"URL shortener ({hostname}) masks final landing page destination")

        # Check for deceptive display mismatch
        if display_text and ('http://' in display_text or 'https://' in display_text or '.com' in display_text):
            disp_parsed = urlparse(display_text if display_text.startswith('http') else 'https://' + display_text)
            disp_host = (disp_parsed.hostname or '').lower()
            if disp_host and hostname and disp_host != hostname and not hostname.endswith('.' + disp_host):
                is_mismatched = True
                threat_flags.append(f"Deceptive link text displays '{disp_host}' but points to '{hostname}'")

        # Check TLD
        tld = hostname.split('.')[-1] if '.' in hostname else ''
        if tld in SUSPICIOUS_TLDS:
            suspicious_tld = True
            threat_flags.append(f"Suspicious top-level domain (. {tld}) with elevated fraud frequency")

        # Subdomain count
        if len(hostname.split('.')) > 4:
            threat_flags.append("Excessive subdomains (common subdomain obfuscation pattern)")

        return {
            'url': url,
            'display_text': display_text or url,
            'domain': hostname,
            'is_mismatched': is_mismatched,
            'is_ip_address': is_ip,
            'is_shortener': is_shortener,
            'suspicious_tld': suspicious_tld,
            'threat_flags': threat_flags
        }

    def analyze(self, email_data):
        """
        Calculates risk score (0-100) and classifies email into:
        - SAFE EMAIL (0-29)
        - SUSPICIOUS EMAIL (30-59)
        - FAKE / PHISHING EMAIL (60-100)
        """
        indicators = []
        subject = email_data.get('subject', '')
        from_name = email_data.get('from_name', '')
        from_email = email_data.get('from_email', '').lower()
        from_domain = email_data.get('from_domain', '').lower()
        plain_text = email_data.get('plain_text', '')
        html_content = email_data.get('html_content', '')

        full_text = f"{subject}\n{plain_text}".lower()
        extracted_urls = self.extract_urls(plain_text, html_content)

        # 1. SENDER ANALYSIS
        sender_impersonation = False
        user_part = from_email.split('@')[0] if '@' in from_email else from_email
        for brand in TARGET_BRANDS:
            if any(alias in from_name.lower() or alias in user_part for alias in brand['aliases']):
                valid_domains = [brand['domain']]
                if brand['name'] == 'Google':
                    valid_domains.extend(['gmail.com', 'googlemail.com'])
                if not any(from_domain.endswith(vd) for vd in valid_domains) and from_domain not in FREE_WEBMAIL_PROVIDERS:
                    sender_impersonation = True
                    indicators.append({
                        'category': 'sender',
                        'title': f"Brand Impersonation ({brand['name']})",
                        'description': f"Sender details claim affiliation with {brand['name']}, but sending domain is '{from_domain}' rather than official '{brand['domain']}'.",
                        'severity': 'high',
                        'impact': 35
                    })
                    break

        if from_domain in FREE_WEBMAIL_PROVIDERS:
            corp_words = ['support', 'security', 'billing', 'verification', 'official', 'admin', 'bank']
            if any(w in from_email or w in from_name.lower() for w in corp_words):
                indicators.append({
                    'category': 'sender',
                    'title': 'Free Webmail Service Impersonating Corporate Security',
                    'description': f"Official institutions never communicate confidential compliance matters from free webmail hosts like @{from_domain}.",
                    'severity': 'high',
                    'impact': 25
                })

        sender_tld = from_domain.split('.')[-1] if '.' in from_domain else ''
        if sender_tld in SUSPICIOUS_TLDS:
            indicators.append({
                'category': 'sender',
                'title': f"Suspicious Sender TLD (.{sender_tld})",
                'description': f"Sender domain ends in '.{sender_tld}', a registry domain heavily associated with disposable malicious mailers.",
                'severity': 'medium',
                'impact': 20
            })

        # 2. SUBJECT URGENCY & THREATS
        urgent_patterns = [
            (r'urgent|action required|immediate attention', 'Urgent Call to Action', 15),
            (r'account (suspended|restricted|blocked|locked|terminated)', 'Account Restriction Threat', 20),
            (r'unauthorized login|security alert|fraud detected', 'Security Alarmism', 15),
            (r'within 24 hours|deadline|final notice', 'Artificial Time Constraint', 12)
        ]
        for pattern, label, weight in urgent_patterns:
            if re.search(pattern, subject, re.IGNORECASE):
                indicators.append({
                    'category': 'subject',
                    'title': f"Subject Flag: {label}",
                    'description': f"The subject uses psychological pressure to create panic and rushed compliance.",
                    'severity': 'medium',
                    'impact': weight
                })
                break

        # 3. BODY & CREDENTIAL HARVESTING
        cred_phrases = [
            'verify your account', 'confirm your password', 'enter your pin', 'verify credentials',
            'enter otp', 'update payment details', 'confirm your identity', 'social security number'
        ]
        matched_creds = [p for p in cred_phrases if p in full_text]
        if matched_creds:
            indicators.append({
                'category': 'body',
                'title': 'Credential Harvesting Patterns Detected',
                'description': f"Body text asks the recipient to submit authentication secrets or sensitive credentials ({', '.join(matched_creds[:2])}).",
                'severity': 'high',
                'impact': 30
            })

        # Generic greeting
        if any(g in full_text for g in ['dear customer', 'dear client', 'dear account holder', 'dear user']):
            indicators.append({
                'category': 'body',
                'title': 'Generic Impersonal Salutation',
                'description': "Legitimate providers typically personalize communications with your actual account name.",
                'severity': 'low',
                'impact': 8
            })

        # 4. LINK THREAT INSPECTION
        has_mismatch = any(u['is_mismatched'] for u in extracted_urls)
        has_ip = any(u['is_ip_address'] for u in extracted_urls)
        has_short = any(u['is_shortener'] for u in extracted_urls)

        if has_mismatch:
            indicators.append({
                'category': 'links',
                'title': 'Critical Deceptive Link Mismatch',
                'description': "Hyperlink text displays a trustworthy address while routing to an entirely different web destination.",
                'severity': 'high',
                'impact': 40
            })

        if has_ip:
            indicators.append({
                'category': 'links',
                'title': 'Direct IP Address Hyperlink',
                'description': "Links point directly to numerical server IP addresses rather than legitimate verified domain names.",
                'severity': 'high',
                'impact': 30
            })

        if has_short:
            indicators.append({
                'category': 'links',
                'title': 'Obfuscated Short URL Detected',
                'description': "Uses URL shortening services to mask the destination page from inspection.",
                'severity': 'medium',
                'impact': 15
            })

        # 5. ML PREDICTION (if model loaded)
        ml_score = None
        if self.model and self.vectorizer:
            try:
                features = self.vectorizer.transform([f"{subject} {plain_text}"])
                proba = self.model.predict_proba(features)[0]
                # Assuming index 1 corresponds to phishing class
                ml_score = int(proba[1] * 100)
            except Exception as e:
                print(f"[ThreatDetector] ML scoring exception: {e}")

        # 6. RISK SCORE CALCULATION WITH SAFE BOUNDS
        category_caps = {'sender': 45, 'subject': 25, 'body': 35, 'links': 45}
        cat_sums = {'sender': 0, 'subject': 0, 'body': 0, 'links': 0}

        for ind in indicators:
            cat = ind['category']
            cat_sums[cat] = cat_sums.get(cat, 0) + ind['impact']

        total_score = sum(min(cat_sums[c], category_caps[c]) for c in category_caps)

        if sender_impersonation and has_mismatch:
            total_score += 15

        if ml_score is not None:
            # Weighted hybrid blend: 70% rule-based indicators, 30% ML model
            total_score = int(0.7 * total_score + 0.3 * ml_score)

        if not indicators:
            final_score = 5
        else:
            final_score = min(max(total_score, 0), 100)

        # Classification
        if final_score >= 60:
            classification = "FAKE / PHISHING EMAIL"
            level_code = "PHISHING"
        elif final_score >= 30:
            classification = "SUSPICIOUS EMAIL"
            level_code = "SUSPICIOUS"
        else:
            classification = "SAFE EMAIL"
            level_code = "SAFE"

        return {
            'classification': classification,
            'level_code': level_code,
            'risk_score': final_score,
            'indicators': indicators,
            'extracted_urls': extracted_urls,
            'ml_prediction': ml_score
        }
