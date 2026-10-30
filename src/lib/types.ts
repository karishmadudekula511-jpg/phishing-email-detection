export type ThreatLevel = 'SAFE' | 'SUSPICIOUS' | 'PHISHING';

export interface ThreatIndicator {
  id: string;
  category: 'sender' | 'subject' | 'body' | 'links' | 'attachment';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  scoreImpact: number; // Points added to risk score
  detectedValue?: string;
}

export interface ExtractedUrl {
  url: string;
  displayText?: string;
  domain: string;
  isMismatched: boolean;
  isIpAddress: boolean;
  isShortener: boolean;
  suspiciousTld: boolean;
  hasExcessiveSubdomains: boolean;
  threatFlags: string[];
}

export interface EmailScanData {
  id: string;
  threadId?: string;
  subject: string;
  fromName: string;
  fromEmail: string;
  fromDomain: string;
  toEmail?: string;
  date: string;
  snippet: string;
  plainText: string;
  htmlContent?: string;
  isUnread: boolean;
  isSample?: boolean;
}

export interface ThreatAnalysisResult {
  threatLevel: ThreatLevel;
  riskScore: number; // 0 - 100
  confidence: number;
  summary: string;
  indicators: ThreatIndicator[];
  extractedUrls: ExtractedUrl[];
  recommendations: string[];
  analyzedAt: string;
}

export type SupportedLanguage = 'te' | 'en' | 'hi' | 'ta' | 'kn';

export interface VoiceLanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  locale: string;
  flag: string;
}
