# PhishGuard AI – Step-by-Step Setup & Testing Guide
**Intelligent Email Threat Detection with Multilingual Voice Alerts**

This guide provides instructions for setting up, configuring, and running the Python Flask backend and dashboard on **Windows 10/11** using **Visual Studio Code (VS Code)**.

---

## 1. Project Folder Structure

Verify or create the following directory structure in your project folder:

```
phishguard-ai/
│
├── app.py                      # Main Flask application & Gmail API endpoints
├── threat_detector.py          # Threat analysis heuristics & ML predictor
├── voice_alert.py              # Multilingual speech engine (Telugu, English, Hindi, Tamil, Kannada)
├── train_model.py              # ML training script (TF-IDF + Naive Bayes)
├── requirements.txt            # Python dependencies
├── credentials.json            # Google OAuth 2.0 client secret (downloaded from GCP)
├── .env                        # Environment variables (FLASK_SECRET_KEY, etc.)
│
└── templates/
    └── gmail_dashboard.html    # Modern cybersecurity web dashboard
```

---

## 2. Setting Up Python & Dependencies in VS Code (Windows)

### Step 2.1: Open the Project in VS Code
1. Open **Visual Studio Code**.
2. Click **File -> Open Folder...** and select your `phishguard-ai` folder.
3. Open a new terminal in VS Code: Press <kbd>Ctrl</kbd> + <kbd>`</kbd> (backtick) or select **Terminal -> New Terminal** (set default shell to **Command Prompt** or **PowerShell**).

### Step 2.2: Create and Activate a Python Virtual Environment
Run the following commands in the terminal:

```powershell
# Create a virtual environment named 'venv'
python -m venv venv

# Activate virtual environment on Windows (PowerShell)
.\venv\Scripts\Activate.ps1

# (If PowerShell displays an ExecutionPolicy error, run:
# Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass)

# OR activate using Command Prompt (cmd.exe):
.\venv\Scripts\activate.bat
```
*(You will see `(venv)` appear before your command prompt)*

### Step 2.3: Upgrade pip and Install Dependencies
```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

---

## 3. Configuring Google Cloud Console & Gmail OAuth 2.0

To allow the application to connect to your Gmail inbox securely:

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project (e.g., `PhishGuard-AI-Scanner`).
3. In the sidebar, navigate to **APIs & Services -> Library**.
4. Search for **Gmail API**, click on it, and click **Enable**.
5. Configure the **OAuth Consent Screen**:
   - User Type: **External**
   - App Name: `PhishGuard AI`
   - User Support Email: your personal email
   - Developer Contact Email: your personal email
   - Scopes: Click **Add or Remove Scopes**, filter for `Gmail API`, and select:
     `https://www.googleapis.com/auth/gmail.readonly`
   - Test Users: Add your personal Gmail address (`youremail@gmail.com`) under **Test Users**.
6. Create Credentials:
   - Navigate to **APIs & Services -> Credentials**.
   - Click **+ CREATE CREDENTIALS** -> **OAuth client ID**.
   - Application type: **Web application**.
   - Name: `PhishGuard Web Client`.
   - **Authorized redirect URIs**:
     Add: `http://localhost:5000/oauth2callback`
     Add: `http://127.0.0.1:5000/oauth2callback`
   - Click **Create**.
7. Download the credentials JSON:
   - Click the download icon next to your newly created Client ID.
   - Rename the downloaded file to `credentials.json`.
   - Move `credentials.json` directly into the `phishguard-ai` root folder.

---

## 4. (Optional) Train the Machine Learning Model

Before starting the server, you can train the Scikit-Learn TF-IDF classifier:

```bash
python train_model.py
```

Output:
```
PhishGuard AI - Training Phishing Detection ML Model
Model Training Complete!
Validation Accuracy: 100.00%
[SUCCESS] Trained model bundle exported to 'phishing_model.joblib'
```

---

## 5. Starting the Flask Application

Run:
```bash
python app.py
```

You should see:
```
============================================================
PhishGuard AI Flask Server starting on http://localhost:5000
============================================================
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
```

Open your browser and navigate to: **http://localhost:5000**

---

## 6. Testing the Core Security Workflow

### Test 6.1: Connecting Gmail (Step 1)
1. On the dashboard, click **"Connect Gmail Account"**.
2. You will be redirected to Google's official sign-in screen.
3. Select your Google account (the one registered under Test Users in Step 3).
4. Review the requested permission (*"View your email messages and settings"*).
5. Click **Continue / Allow**.
6. You will be redirected back to the dashboard. The status badge will update to:
   `Connected: youremail@gmail.com`.

### Test 6.2: Scanning the First Unread Email (Step 2)
1. Send an email to yourself from another account or mark an existing email as unread in Gmail.
2. On the PhishGuard dashboard, click **"Scan First Unread Email"**.
3. The dashboard will retrieve the first unread message without marking it as read.
4. If there are no unread emails, a clear modal informs you: *"No unread emails found in your Inbox. All clear!"*

### Test 6.3: Testing Built-in Security Examples (Step 3, 4, 5)
You can test each threat tier immediately using the top simulation buttons:
- **Phishing**: Demonstrates a high-risk PayPal account suspension scam with link mismatch, IP addresses, urgent 24h deadline, and credential requests. (Score: 85–95, FAKE / PHISHING EMAIL in Red).
- **Suspicious**: Demonstrates free webmail sender claiming to be a bank desk with URL shortener link. (Score: 40–55, SUSPICIOUS EMAIL in Amber).
- **Safe**: Demonstrates official Google Security Checkup notification. (Score: 5, SAFE EMAIL in Green).

### Test 6.4: Testing Multilingual Voice Alerts (Step 6)
1. In the **Multilingual Voice Alert** section, select a language from the dropdown:
   - **Telugu (తెలుగు)**:
     - Safe: *"ఈ ఇమెయిల్ సురక్షితంగా కనిపిస్తోంది. అయినప్పటికీ జాగ్రత్తగా ఉండండి."*
     - Suspicious: *"హెచ్చరిక! ఈ ఇమెయిల్లో అనుమానాస్పద అంశాలు ఉన్నాయి. జాగ్రత్తగా పరిశీలించండి."*
     - Phishing: *"ప్రమాద హెచ్చరిక! ఈ ఇమెయిల్ ఫిషింగ్ అయి ఉండవచ్చు. లింకులను క్లిక్ చేయవద్దు."*
   - **English**: *"Danger Alert! This email may be phishing. Do not click any links."*
   - **Hindi (हिन्दी)**: *"खतरे की चेतावनी! यह ईमेल फ़िशिंग हो सकता है। किसी भी लिंक पर क्लिक न करें।"*
   - **Tamil (தமிழ்)**: *"அபாய எச்சரிக்கை! இந்த மின்னஞ்சல் ஃபிஷிங் ஆக இருக்கலாம். இணைப்புகளை கிளிக் செய்ய வேண்டாம்."*
   - **Kannada (ಕನ್ನಡ)**: *"ಅಪಾಯದ ಎಚ್ಚರಿಕೆ! ಈ ಇಮೇಲ್ ಫಿಶಿಂಗ್ ಆಗಿರಬಹುದು. ಲಿಂಕ್‌ಗಳನ್ನು ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ."*
2. Click **"Play Voice Alert"**.
3. Notice the audio warning chime and clear natural pronunciation. Click **"Stop Audio"** to cancel anytime.

---

## 7. Troubleshooting Common Errors

| Error | Root Cause | Solution |
|---|---|---|
| `FileNotFoundError: 'credentials.json'` | Missing GCP OAuth secrets file | Download OAuth credentials JSON from GCP Console, rename to `credentials.json`, and place in root folder. |
| `redirect_uri_mismatch (Error 400)` | Port or redirect URI typo | Verify that `http://localhost:5000/oauth2callback` is added to **Authorized redirect URIs** in Google Cloud Console. |
| `Access blocked: app has not completed Google verification` | Test user missing | In GCP Console -> OAuth Consent Screen, add your email address under **Test users**. |
| `gTTS NetWorkError` | Offline or blocked Google TTS | PhishGuard AI includes automatic browser speech synthesis fallback; check your internet connection. |
| `No unread emails found` | All emails in Inbox are read | In your Gmail web client, right-click an email in Inbox and choose **Mark as unread**, then scan again. |
