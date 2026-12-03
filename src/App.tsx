import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { GmailConnectCard } from './components/GmailConnectCard';
import { ScanActionCard } from './components/ScanActionCard';
import { ThreatResultCard } from './components/ThreatResultCard';
import { RiskMeter } from './components/RiskMeter';
import { IndicatorsCard } from './components/IndicatorsCard';
import { ExtractedUrlsCard } from './components/ExtractedUrlsCard';
import { MultilingualVoiceCard } from './components/MultilingualVoiceCard';
import { EmailViewerCard } from './components/EmailViewerCard';
import { SafetyRecommendations } from './components/SafetyRecommendations';
import { PythonCodeTab } from './components/PythonCodeTab';
import { TestingGuideTab } from './components/TestingGuideTab';

import { initAuth, googleSignIn, logout } from './lib/firebase';
import { fetchFirstUnreadEmail, fetchGmailProfile } from './lib/gmailApi';
import { analyzeEmailThreat } from './lib/detector';
import { SAMPLE_EMAILS } from './lib/sampleEmails';
import { EmailScanData, ThreatAnalysisResult } from './lib/types';
import { ShieldCheck, AlertCircle, CheckCircle2, Sparkles, Inbox } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'scanner' | 'python' | 'training'>('scanner');
  
  // Auth state
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [unreadTotal, setUnreadTotal] = useState<number | undefined>(undefined);

  // Scan state
  const [isScanning, setIsScanning] = useState(false);
  const [currentEmail, setCurrentEmail] = useState<EmailScanData | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ThreatAnalysisResult | null>(null);
  const [scanNotice, setScanNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Initialize Firebase Auth listener on mount
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setUserEmail(user.email);
        setAccessToken(token);
        setIsDemo(false);
        // Attempt to fetch profile details
        fetchGmailProfile(token)
          .then((p) => {
            if (p.emailAddress) setUserEmail(p.emailAddress);
          })
          .catch((e) => console.warn('Could not fetch profile:', e));
      },
      () => {
        if (!isDemo) {
          setUserEmail(null);
          setAccessToken(null);
        }
      }
    );

    // Initial default demonstration sample (High-Risk Phishing)
    handleSelectEmail(SAMPLE_EMAILS.phishing);

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [isDemo]);

  const handleGoogleConnect = async () => {
    try {
      setIsAuthLoading(true);
      setErrorMessage(null);
      const res = await googleSignIn();
      if (res) {
        setUserEmail(res.user.email);
        setAccessToken(res.accessToken);
        setIsDemo(false);
        setScanNotice(`Gmail connected successfully for ${res.user.email}! Click 'Scan First Unread Email' to inspect your inbox.`);
      }
    } catch (err: any) {
      console.warn('Google connect error:', err);
      setErrorMessage(err.message || 'Failed to authenticate with Google.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleConnectDemo = () => {
    setUserEmail('karishma.security@gmail.com');
    setAccessToken('demo-token-12345');
    setIsDemo(true);
    setUnreadTotal(4);
    setErrorMessage(null);
    setScanNotice('Connected to Simulated Gmail Mailbox (4 unread messages ready to scan)!');
  };

  const handleConnectCustomToken = async (token: string, email?: string) => {
    setAccessToken(token);
    setIsDemo(false);
    setErrorMessage(null);
    setUserEmail(email || 'Connecting to Gmail API...');

    try {
      const profile = await fetchGmailProfile(token);
      if (profile.emailAddress) {
        setUserEmail(profile.emailAddress);
        setScanNotice(`Gmail connected for ${profile.emailAddress}! Click 'Scan First Unread Email' to inspect your inbox.`);
      }
    } catch (e: any) {
      console.warn('Could not fetch profile:', e);
      if (email) {
        setUserEmail(email);
      } else {
        setUserEmail('Google Account (Connected)');
      }
      if (e.message && e.message.includes('expired')) {
        setErrorMessage('OAuth Token expired. Please refresh the token in Google OAuth Playground.');
        return;
      }
      setScanNotice('Connected with Google OAuth Token! Click "Scan First Unread Email" to inspect your inbox.');
    }
  };

  const handleDisconnect = async () => {
    await logout();
    setUserEmail(null);
    setAccessToken(null);
    setIsDemo(false);
    setScanNotice(null);
    setUnreadTotal(undefined);
  };

  const handleSelectEmail = (email: EmailScanData) => {
    setCurrentEmail(email);
    const result = analyzeEmailThreat(email);
    setAnalysisResult(result);
    setErrorMessage(null);
  };

  const handleScanFirstUnread = async () => {
    let token = accessToken;
    if (!token) {
      // Automatically connect to Demo sandbox mailbox
      token = 'demo-token-12345';
      setUserEmail('karishma.security@gmail.com');
      setAccessToken(token);
      setIsDemo(true);
      setUnreadTotal(4);
    }

    try {
      setIsScanning(true);
      setErrorMessage(null);
      setScanNotice(null);

      const result = await fetchFirstUnreadEmail(token);
      setUnreadTotal(result.totalUnreadInInbox);

      if (!result.email) {
        setScanNotice(
          result.message || 'No emails found in this Gmail account.'
        );
        return;
      }

      handleSelectEmail(result.email);
      setScanNotice(
        result.message || `Successfully scanned email "${result.email.subject}" from ${result.email.fromName || result.email.fromEmail}.`
      );
    } catch (err: any) {
      console.error('Scan error:', err);
      setErrorMessage(
        err.message || 'Failed to retrieve email from Gmail API. Ensure permissions are granted.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        userEmail={userEmail}
        threatLevel={analysisResult?.threatLevel || null}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onDisconnect={handleDisconnect}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Banner Alert Notices */}
        {scanNotice && (
          <div className="bg-indigo-950/60 border border-indigo-500/40 rounded-2xl p-4 flex items-center justify-between text-xs sm:text-sm text-indigo-200 shadow-lg shadow-indigo-950/40 animate-fade-in">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
              <span>{scanNotice}</span>
            </div>
            <button
              onClick={() => setScanNotice(null)}
              className="text-xs text-indigo-300 hover:text-white font-mono px-2 py-1 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="bg-rose-950/60 border border-rose-500/40 rounded-2xl p-4 flex items-center justify-between text-xs sm:text-sm text-rose-200 shadow-lg shadow-rose-950/40 animate-fade-in">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-xs text-rose-300 hover:text-white font-mono px-2 py-1 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Tab 1: Live Threat Scanner */}
        {activeTab === 'scanner' && (
          <div className="space-y-8">
            {/* Action Cards (Step 1 & Step 2) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <GmailConnectCard
                isConnected={!!accessToken}
                userEmail={userEmail}
                isLoading={isAuthLoading}
                isDemo={isDemo}
                onConnect={handleGoogleConnect}
                onConnectDemo={handleConnectDemo}
                onConnectCustomToken={handleConnectCustomToken}
                onDisconnect={handleDisconnect}
                unreadCount={unreadTotal}
              />

              <ScanActionCard
                isConnected={!!accessToken}
                isScanning={isScanning}
                onScanUnread={handleScanFirstUnread}
                onLoadSample={handleSelectEmail}
                onAnalyzeCustom={handleSelectEmail}
              />
            </div>

            {/* Analysis Results Display */}
            {analysisResult && currentEmail ? (
              <div className="space-y-6">
                {/* Step 4 (Classification) & Step 5 (Risk Meter) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <ThreatResultCard analysis={analysisResult} />
                  <RiskMeter analysis={analysisResult} />
                </div>

                {/* Step 6: Multilingual Voice Alert Card */}
                <MultilingualVoiceCard threatLevel={analysisResult.threatLevel} />

                {/* Scanned Email Details & Detected Indicators */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <EmailViewerCard email={currentEmail} />
                  <IndicatorsCard indicators={analysisResult.indicators} />
                </div>

                {/* Extracted URLs (Non-clickable text) */}
                <ExtractedUrlsCard urls={analysisResult.extractedUrls} />

                {/* Actionable Recommendations */}
                <SafetyRecommendations
                  threatLevel={analysisResult.threatLevel}
                  recommendations={analysisResult.recommendations}
                />
              </div>
            ) : (
              <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-12 text-center max-w-lg mx-auto">
                <Inbox className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-white mb-1">No Email Loaded Yet</h3>
                <p className="text-xs text-slate-400">
                  Connect your Gmail inbox and click "Scan First Unread Email", or pick one of the three sample demonstrator buttons above.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Python Flask Code & Export */}
        {activeTab === 'python' && <PythonCodeTab />}

        {/* Tab 3: Step-by-Step Testing & Setup Guide */}
        {activeTab === 'training' && <TestingGuideTab />}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-mono">PhishGuard AI • Intelligent Email Threat Detection & Multilingual Voice Alerts</p>
          <p className="text-[11px] text-slate-400">
            Built with React 19, Google Workspace OAuth 2.0, Web Speech API, and Python Flask Architecture.
          </p>
        </div>
      </footer>
    </div>
  );
}
