import React from 'react';
import { BookOpen, Terminal, CheckCircle2, AlertTriangle, Key, Play, Shield, Globe } from 'lucide-react';

export const TestingGuideTab: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Hero Header */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">
            Documentation & Setup Guide
          </span>
          <span className="text-xs text-slate-400 font-mono">Windows 10/11 & VS Code</span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Step-by-Step Testing & Setup Manual</h2>
        <p className="text-sm text-slate-400 mt-1 leading-relaxed">
          Comprehensive manual for configuring Google Cloud OAuth 2.0, training the Machine Learning classifier,
          launching the Flask backend, scanning unread emails, and verifying multilingual voice alerts.
        </p>
      </div>

      {/* Guide Steps */}
      <div className="space-y-4">
        {/* Step 1 */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-sm">
              1
            </div>
            <h3 className="text-lg font-bold text-white">Project Structure & VS Code Preparation</h3>
          </div>
          <p className="text-xs text-slate-300 mb-3">
            Open VS Code, select <strong>File -&gt; Open Folder</strong> and open your project directory. Open the integrated terminal (<kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">Ctrl + `</kbd>).
          </p>
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-xs text-emerald-400 space-y-1">
            <p className="text-slate-500"># 1. Create a Python virtual environment</p>
            <p>python -m venv venv</p>
            <p className="text-slate-500 mt-2"># 2. Activate virtual environment (Windows PowerShell)</p>
            <p>.\venv\Scripts\Activate.ps1</p>
            <p className="text-slate-500 mt-2"># (Or Command Prompt: .\venv\Scripts\activate.bat)</p>
          </div>
        </div>

        {/* Step 2 */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-sm">
              2
            </div>
            <h3 className="text-lg font-bold text-white">Installing Dependencies</h3>
          </div>
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-xs text-emerald-400 space-y-1">
            <p className="text-slate-500"># Upgrade pip and install all required libraries</p>
            <p>python -m pip install --upgrade pip</p>
            <p>pip install -r requirements.txt</p>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Installs Flask, google-auth-oauthlib, google-api-python-client, gTTS, and scikit-learn.
          </p>
        </div>

        {/* Step 3 */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-sm">
              3
            </div>
            <h3 className="text-lg font-bold text-white">Configuring Google Cloud & Gmail OAuth 2.0</h3>
          </div>
          <ol className="list-decimal list-inside text-xs text-slate-300 space-y-2 leading-relaxed">
            <li>
              Go to <a href="https://console.cloud.google.com/" target="_blank" rel="noreferrer" className="text-indigo-400 underline">Google Cloud Console</a> and create or select a project.
            </li>
            <li>
              Navigate to <strong>APIs & Services -&gt; Library</strong>, search for <strong>Gmail API</strong>, and click <strong>Enable</strong>.
            </li>
            <li>
              Under <strong>OAuth Consent Screen</strong>, select <strong>External</strong>, provide your email, and add scope <code className="text-indigo-300 font-mono">https://www.googleapis.com/auth/gmail.readonly</code>.
            </li>
            <li>
              Under <strong>Test Users</strong>, add your personal Gmail address.
            </li>
            <li>
              Go to <strong>Credentials -&gt; Create Credentials -&gt; OAuth client ID</strong>. Select <strong>Web application</strong>.
            </li>
            <li>
              In <strong>Authorized redirect URIs</strong>, add: <code className="text-sky-300 font-mono">http://localhost:5000/oauth2callback</code>.
            </li>
            <li>
              Download the JSON credentials file, rename it to <code className="text-emerald-300 font-mono">credentials.json</code>, and place it in the project root folder.
            </li>
          </ol>
        </div>

        {/* Step 4 & 5 */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-sm">
              4
            </div>
            <h3 className="text-lg font-bold text-white">Starting Flask & Connecting Gmail</h3>
          </div>
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-xs text-emerald-400 space-y-1 mb-3">
            <p className="text-slate-500"># (Optional) Train the Scikit-Learn classifier first</p>
            <p>python train_model.py</p>
            <p className="text-slate-500 mt-2"># Start Flask dev server</p>
            <p>python app.py</p>
          </div>
          <p className="text-xs text-slate-300">
            Open <code className="text-indigo-300 font-mono">http://localhost:5000</code> in your browser. Click <strong>"Connect Gmail Account"</strong> and authorize read-only access.
          </p>
        </div>

        {/* Step 6, 7, 8 */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-sm">
              5
            </div>
            <h3 className="text-lg font-bold text-white">Testing Unread Scans, Risk Scores & Multilingual Voice</h3>
          </div>
          <ul className="list-disc list-inside text-xs text-slate-300 space-y-2 leading-relaxed">
            <li>
              <strong>Scan Unread Inbox:</strong> Click <strong>"Scan First Unread Email"</strong> to test live email scanning. If inbox has no unread mail, mark an email as unread in your Gmail client to test.
            </li>
            <li>
              <strong>Test Threat Categories:</strong>
              <div className="mt-1 pl-4 space-y-1 text-slate-400 font-mono text-[11px]">
                <p>• Phishing: PayPal brand spoof, anchor mismatch, score ~90 (Red)</p>
                <p>• Suspicious: Bank alert from @gmail.com with bit.ly, score ~45 (Amber)</p>
                <p>• Safe: Google Account Security checkup, score 5 (Green)</p>
              </div>
            </li>
            <li>
              <strong>Test Voice Alert in 5 Languages:</strong> Select <em>Telugu</em>, <em>English</em>, <em>Hindi</em>, <em>Tamil</em>, or <em>Kannada</em> and click <strong>"Play Voice Alert"</strong> to verify speech output and warning chimes.
            </li>
          </ul>
        </div>

        {/* Step 9: Troubleshooting Matrix */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-xl bg-amber-600/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-sm">
              6
            </div>
            <h3 className="text-lg font-bold text-white">Troubleshooting Matrix</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60">
                  <th className="p-3">Symptom / Error</th>
                  <th className="p-3">Probable Cause</th>
                  <th className="p-3">Fix Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                <tr>
                  <td className="p-3 text-rose-300">FileNotFoundError: 'credentials.json'</td>
                  <td className="p-3">Missing OAuth credentials file</td>
                  <td className="p-3 text-emerald-400">Download OAuth Client JSON from GCP and place in project root.</td>
                </tr>
                <tr>
                  <td className="p-3 text-rose-300">Error 400: redirect_uri_mismatch</td>
                  <td className="p-3">Port or URI mismatch</td>
                  <td className="p-3 text-emerald-400">Add http://localhost:5000/oauth2callback in GCP Console.</td>
                </tr>
                <tr>
                  <td className="p-3 text-rose-300">Access Blocked: App not verified</td>
                  <td className="p-3">Missing test user in GCP</td>
                  <td className="p-3 text-emerald-400">Add your Gmail address under Test Users in OAuth Consent Screen.</td>
                </tr>
                <tr>
                  <td className="p-3 text-rose-300">No unread emails found</td>
                  <td className="p-3">Inbox Zero or all read</td>
                  <td className="p-3 text-emerald-400">Right-click any email in Gmail and click "Mark as unread".</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
