import {
  EmailScanData,
  ExtractedUrl,
  ThreatIndicator,
  ThreatAnalysisResult,
  ThreatLevel
} from './types';

// Suspicious Top-Level Domains frequently associated with spam and phishing
const SUSPICIOUS_TLDS = new Set([
  'xyz', 'top', 'click', 'ru', 'country', 'tk', 'loan', 'work',
  'buzz', 'cfd', 'gdn', 'icu', 'monster', 'rest', 'cam', 'sbs', 'quest'
]);

// High-profile brand targets for impersonation detection
const TARGET_BRANDS = [
  { name: 'PayPal', domain: 'paypal.com', aliases: ['paypal', 'pay-pal', 'paypa1'] },
  { name: 'Google', domain: 'google.com', aliases: ['google', 'gmail', 'g00gle'] },
  { name: 'Microsoft', domain: 'microsoft.com', aliases: ['microsoft', 'office365', 'outlook', 'micros0ft'] },
  { name: 'Apple', domain: 'apple.com', aliases: ['apple', 'icloud', 'app1e'] },
  { name: 'Amazon', domain: 'amazon.com', aliases: ['amazon', 'prime', 'arnazon'] },
  { name: 'Netflix', domain: 'netflix.com', aliases: ['netflix', 'netfllix'] },
  { name: 'Bank of America', domain: 'bankofamerica.com', aliases: ['bankofamerica', 'bofa'] },
  { name: 'Chase', domain: 'chase.com', aliases: ['chase', 'jpmorgan'] },
  { name: 'Wells Fargo', domain: 'wellsfargo.com', aliases: ['wellsfargo'] },
  { name: 'State Bank of India', domain: 'sbi.co.in', aliases: ['onlinesbi', 'sbi'] },
  { name: 'HDFC Bank', domain: 'hdfcbank.com', aliases: ['hdfc', 'hdfcbank'] },
  { name: 'ICICI Bank', domain: 'icicibank.com', aliases: ['icici', 'icicibank'] },
];

const FREE_MAIL_PROVIDERS = new Set([
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com', 'protonmail.com', 'zoho.com', 'icloud.com'
]);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 'is.gd', 'buff.ly', 'ow.ly', 't.co', 'rb.gy', 'cutt.ly', 'rebrand.ly'
]);

// Extract domain from URL or email
function extractDomain(input: string): string {
  try {
    let clean = input.trim();
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
      clean = 'https://' + clean;
    }
    const parsed = new URL(clean);
    return parsed.hostname.toLowerCase();
  } catch {
    return '';
  }
}

// Check if domain is an IPv4 or IPv6 address
function isIpAddress(hostname: string): boolean {
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  const ipv6Regex = /^\[?[a-fA-F0-9:]+\]?$/;
  return ipv4Regex.test(hostname) || (hostname.includes(':') && ipv6Regex.test(hostname));
}

// Extract URLs from both HTML anchors and raw text
export function extractUrlsFromEmail(plainText: string, htmlContent?: string): ExtractedUrl[] {
  const extractedMap = new Map<string, ExtractedUrl>();

  const processAnchor = (href: string, displayText: string) => {
    if (href.startsWith('http://') || href.startsWith('https://')) {
      const domain = extractDomain(href);
      const threatFlags: string[] = [];
      let isMismatched = false;
      let isIp = false;
      let isShort = false;
      let suspTld = false;
      let excessiveSub = false;

      // Check anchor text mismatch: e.g. text looks like a URL but href is different
      if (displayText.startsWith('http://') || displayText.startsWith('https://') || displayText.includes('.com') || displayText.includes('.org')) {
        const displayDomain = extractDomain(displayText);
        if (displayDomain && domain && displayDomain !== domain && !domain.endsWith('.' + displayDomain)) {
          isMismatched = true;
          threatFlags.push(`Deceptive Link: Anchor text shows '${displayDomain}', but points to '${domain}'`);
        }
      }

      if (isIpAddress(domain)) {
        isIp = true;
        threatFlags.push('Direct IP Address used as host (bypasses domain reputation)');
      }

      if (URL_SHORTENERS.has(domain)) {
        isShort = true;
        threatFlags.push('URL shortener obscures actual target destination');
      }

      const parts = domain.split('.');
      const tld = parts[parts.length - 1];
      if (SUSPICIOUS_TLDS.has(tld)) {
        suspTld = true;
        threatFlags.push(`Suspicious high-risk TLD: .${tld}`);
      }

      if (parts.length > 4) {
        excessiveSub = true;
        threatFlags.push('Excessive subdomains (common subdomain spoofing pattern)');
      }

      extractedMap.set(href, {
        url: href,
        displayText: displayText || href,
        domain,
        isMismatched,
        isIpAddress: isIp,
        isShortener: isShort,
        suspiciousTld: suspTld,
        hasExcessiveSubdomains: excessiveSub,
        threatFlags,
      });
    }
  };

  // 1. Parse HTML links if available (checks for text/href mismatch)
  if (htmlContent) {
    try {
      if (typeof DOMParser !== 'undefined') {
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlContent, 'text/html');
        const anchors = doc.querySelectorAll('a[href]');
        anchors.forEach((a) => {
          processAnchor(a.getAttribute('href') || '', (a.textContent || '').trim());
        });
      } else {
        const anchorRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        let match;
        while ((match = anchorRegex.exec(htmlContent)) !== null) {
          const rawDisplay = (match[2] || '').replace(/<[^>]+>/g, '').trim();
          processAnchor(match[1] || '', rawDisplay);
        }
      }
    } catch (e) {
      console.warn('HTML parse warning:', e);
    }
  }

  // 2. Extract plain text URLs using regex
  const urlRegex = /(https?:\/\/[^\s<>"'{}|\\^`]+)/gi;
  const matches = (plainText || '').match(urlRegex) || [];

  matches.forEach((url) => {
    // Strip trailing punctuation
    const cleanUrl = url.replace(/[.,;:!?)]+$/, '');
    if (!extractedMap.has(cleanUrl)) {
      const domain = extractDomain(cleanUrl);
      const threatFlags: string[] = [];
      const isIp = isIpAddress(domain);
      if (isIp) threatFlags.push('Direct IP Address used in URL');

      const isShort = URL_SHORTENERS.has(domain);
      if (isShort) threatFlags.push('URL shortener obscures destination');

      const parts = domain.split('.');
      const tld = parts[parts.length - 1];
      const suspTld = SUSPICIOUS_TLDS.has(tld);
      if (suspTld) threatFlags.push(`High-risk TLD: .${tld}`);

      const excessiveSub = parts.length > 4;
      if (excessiveSub) threatFlags.push('Excessive subdomains detected');

      extractedMap.set(cleanUrl, {
        url: cleanUrl,
        displayText: cleanUrl,
        domain,
        isMismatched: false,
        isIpAddress: isIp,
        isShortener: isShort,
        suspiciousTld: suspTld,
        hasExcessiveSubdomains: excessiveSub,
        threatFlags,
      });
    }
  });

  return Array.from(extractedMap.values());
}

// Core rule-based security analyzer
export function analyzeEmailThreat(email: EmailScanData): ThreatAnalysisResult {
  const indicators: ThreatIndicator[] = [];
  const extractedUrls = extractUrlsFromEmail(email.plainText, email.htmlContent);

  const fullContent = `${email.subject}\n${email.snippet}\n${email.plainText}`.toLowerCase();
  const subjectLower = email.subject.toLowerCase();
  const fromEmail = email.fromEmail.toLowerCase();
  const fromDomain = email.fromDomain.toLowerCase();
  const fromName = email.fromName.toLowerCase();

  // -------------------------------------------------------------
  // 1. SENDER & DOMAIN ANALYSIS
  // -------------------------------------------------------------
  let senderBrandImpersonation = false;

  const userPart = fromEmail.includes('@') ? fromEmail.split('@')[0] : fromEmail;
  for (const brand of TARGET_BRANDS) {
    const isBrandMentionedInFrom = brand.aliases.some((alias) => fromName.includes(alias) || userPart.includes(alias));
    if (isBrandMentionedInFrom) {
      const validDomains = [brand.domain];
      if (brand.name === 'Google') {
        validDomains.push('gmail.com', 'googlemail.com');
      }
      // Check if the domain is genuine or spoofed (free webmail is handled separately)
      if (!validDomains.some((d) => fromDomain.endsWith(d)) && !FREE_MAIL_PROVIDERS.has(fromDomain)) {
        senderBrandImpersonation = true;
        indicators.push({
          id: `spoof-${brand.name}`,
          category: 'sender',
          title: `Brand Impersonation (${brand.name})`,
          description: `Sender name or address claims to be ${brand.name}, but sender domain is '${fromDomain}' instead of '${brand.domain}'.`,
          severity: 'high',
          scoreImpact: 35,
          detectedValue: `${email.fromName} <${email.fromEmail}>`,
        });
        break;
      }
    }
  }

  // Free Webmail pretending to be official enterprise/bank
  if (FREE_MAIL_PROVIDERS.has(fromDomain)) {
    const enterpriseKeywords = ['support', 'billing', 'security', 'official', 'service', 'admin', 'bank', 'compliance'];
    const matchedKeyword = enterpriseKeywords.find((k) => fromEmail.includes(k) || fromName.includes(k));
    if (matchedKeyword) {
      indicators.push({
        id: 'freemail-corporate-claim',
        category: 'sender',
        title: 'Free Webmail Impersonating Corporate Desk',
        description: `Official corporate or banking services do not conduct security operations from free public mail providers like @${fromDomain}.`,
        severity: 'high',
        scoreImpact: 20,
        detectedValue: email.fromEmail,
      });
    }
  }

  // Suspicious TLD check on sender
  const senderTld = fromDomain.split('.').pop() || '';
  if (SUSPICIOUS_TLDS.has(senderTld)) {
    indicators.push({
      id: 'sender-suspicious-tld',
      category: 'sender',
      title: `High-Risk Sender TLD (.${senderTld})`,
      description: `The sender domain ends in .${senderTld}, a top-level domain frequently utilized in high-volume phishing and malware campaigns.`,
      severity: 'medium',
      scoreImpact: 20,
      detectedValue: fromDomain,
    });
  }

  // Display Name Spoofing: Display name contains full email address
  if (email.fromName.includes('@') && email.fromName.toLowerCase() !== email.fromEmail.toLowerCase()) {
    indicators.push({
      id: 'display-name-spoof',
      category: 'sender',
      title: 'Display Name Email Masking',
      description: `The display name is formatted to look like a legitimate email address to mislead email client preview windows.`,
      severity: 'medium',
      scoreImpact: 15,
      detectedValue: email.fromName,
    });
  }

  // -------------------------------------------------------------
  // 2. SUBJECT LINE & URGENCY HEURISTICS
  // -------------------------------------------------------------
  const urgentSubjectKeywords = [
    { pattern: /urgent/i, label: 'Urgent' },
    { pattern: /action required/i, label: 'Action Required' },
    { pattern: /account (suspended|locked|restricted|terminated)/i, label: 'Account Suspension Threat' },
    { pattern: /(immediate|immediate action|within 24 hours)/i, label: 'Artificial Time Pressure' },
    { pattern: /(unauthorized login|security alert|suspicious activity)/i, label: 'Security Alarmism' },
    { pattern: /(password expired|reset required)/i, label: 'Forced Password Expiry' },
    { pattern: /(invoice|wire transfer|payment overdue|remittance)/i, label: 'Financial Action Urgency' },
  ];

  const matchedUrgent = urgentSubjectKeywords.filter((k) => k.pattern.test(subjectLower));
  if (matchedUrgent.length > 0) {
    indicators.push({
      id: 'subject-urgency',
      category: 'subject',
      title: 'Psychological Urgency & Fear Induction in Subject',
      description: `Subject line utilizes coercive or urgent phrasing (${matchedUrgent.map((m) => m.label).join(', ')}) designed to bypass analytical caution.`,
      severity: matchedUrgent.length >= 2 ? 'high' : 'medium',
      scoreImpact: matchedUrgent.length >= 2 ? 20 : 12,
      detectedValue: email.subject,
    });
  }

  // -------------------------------------------------------------
  // 3. BODY TEXT & CREDENTIAL / SCAM INTENT ANALYSIS
  // -------------------------------------------------------------
  const credentialPhrases = [
    'verify your account',
    'confirm your identity',
    'enter your password',
    'update your credentials',
    'provide your ssn',
    'enter otp',
    'verify credit card',
    'update billing information',
    'click the link below to verify',
    'log in immediately',
    'reactivate your account'
  ];

  const matchedCreds = credentialPhrases.filter((phrase) => fullContent.includes(phrase));
  if (matchedCreds.length > 0) {
    indicators.push({
      id: 'credential-harvesting-language',
      category: 'body',
      title: 'Credential Harvesting Pattern Detected',
      description: `Message explicitly prompts the user to submit sensitive credentials, passwords, or personal identity details.`,
      severity: 'high',
      scoreImpact: 25,
      detectedValue: matchedCreds.slice(0, 3).join(', '),
    });
  }

  // Prize / Lottery / Crypto / Inheritance Scams
  const scamKeywords = [
    'you won',
    'lottery winner',
    'million dollars',
    'unclaimed funds',
    'bitcoin investment',
    'guaranteed returns',
    'western union',
    'inheritance funds',
    'beneficiary of'
  ];
  const matchedScams = scamKeywords.filter((phrase) => fullContent.includes(phrase));
  if (matchedScams.length > 0) {
    indicators.push({
      id: 'financial-lottery-scam',
      category: 'body',
      title: 'Advance Fee or Lottery Scam Pattern',
      description: `Contains classic scam promises of large financial windfalls or unsolicited lottery/crypto payouts.`,
      severity: 'high',
      scoreImpact: 30,
      detectedValue: matchedScams.join(', '),
    });
  }

  // Generic Salutation check
  const genericGreetings = ['dear customer', 'dear client', 'dear user', 'dear account holder', 'dear sir/madam', 'dear beneficiary'];
  const hasGenericGreeting = genericGreetings.some((g) => fullContent.includes(g));
  if (hasGenericGreeting && !fullContent.includes('dear karishma')) {
    indicators.push({
      id: 'generic-salutation',
      category: 'body',
      title: 'Generic Impersonal Salutation',
      description: `Legitimate institutions typically address customers by their real registered name rather than vague generic salutations like "Dear Customer".`,
      severity: 'low',
      scoreImpact: 8,
      detectedValue: genericGreetings.find((g) => fullContent.includes(g)),
    });
  }

  // -------------------------------------------------------------
  // 4. LINK & URL INSPECTION
  // -------------------------------------------------------------
  let hasMismatchedLink = false;
  let hasIpLink = false;
  let hasShortenedLink = false;
  let hasSuspiciousTldLink = false;

  for (const url of extractedUrls) {
    if (url.isMismatched) hasMismatchedLink = true;
    if (url.isIpAddress) hasIpLink = true;
    if (url.isShortener) hasShortenedLink = true;
    if (url.suspiciousTld) hasSuspiciousTldLink = true;
  }

  if (hasMismatchedLink) {
    indicators.push({
      id: 'deceptive-anchor-link',
      category: 'links',
      title: 'Critical: Deceptive URL Mismatch (Lookalike Destination)',
      description: `The visible link text shows a reputable domain, but the underlying destination URL routes traffic to a completely different server.`,
      severity: 'high',
      scoreImpact: 40,
    });
  }

  if (hasIpLink) {
    indicators.push({
      id: 'ip-address-url',
      category: 'links',
      title: 'Direct IP Address Link Destination',
      description: `Email contains hyperlinks pointing directly to raw numerical IP addresses rather than registered domain hostnames, a standard malware/phishing evasion tactic.`,
      severity: 'high',
      scoreImpact: 30,
    });
  }

  if (hasShortenedLink) {
    indicators.push({
      id: 'shortened-url',
      category: 'links',
      title: 'Obfuscated Shortened Link',
      description: `Uses URL shorteners (e.g. bit.ly, tinyurl) to obscure the final destination page from email filters and the user.`,
      severity: 'medium',
      scoreImpact: 15,
    });
  }

  if (hasSuspiciousTldLink) {
    indicators.push({
      id: 'link-suspicious-tld',
      category: 'links',
      title: 'Link Points to High-Risk Top-Level Domain',
      description: `One or more embedded links route to domains ending in suspicious TLDs often used for ephemeral phishing kits.`,
      severity: 'medium',
      scoreImpact: 15,
    });
  }

  // -------------------------------------------------------------
  // 5. CALCULATE RISK SCORE (0 to 100) WITH SAFE DEDUPLICATION
  // -------------------------------------------------------------
  // Group by category to prevent unfair runaway scoring
  const categoryScores: Record<string, number> = {
    sender: 0,
    subject: 0,
    body: 0,
    links: 0,
    attachment: 0,
  };

  indicators.forEach((ind) => {
    categoryScores[ind.category] = (categoryScores[ind.category] || 0) + ind.scoreImpact;
  });

  // Category caps:
  // sender: max 45
  // links: max 45
  // body: max 35
  // subject: max 25
  const cappedSender = Math.min(categoryScores.sender || 0, 45);
  const cappedLinks = Math.min(categoryScores.links || 0, 45);
  const cappedBody = Math.min(categoryScores.body || 0, 35);
  const cappedSubject = Math.min(categoryScores.subject || 0, 25);

  let rawScore = cappedSender + cappedLinks + cappedBody + cappedSubject;

  // Extra boost if both brand spoofing and deceptive links occur together
  if (senderBrandImpersonation && hasMismatchedLink) {
    rawScore += 15;
  }

  // Ensure score is strictly between 0 and 100
  let finalScore = Math.min(Math.max(rawScore, 0), 100);

  // If no indicators were detected at all, minimum baseline is 4 (nothing is 0% risk online)
  if (indicators.length === 0) {
    finalScore = 5;
  }

  // Classification Thresholds as requested:
  // 0–29: Safe Email
  // 30–59: Suspicious Email
  // 60–100: Fake / Phishing Email
  let threatLevel: ThreatLevel = 'SAFE';
  if (finalScore >= 60) {
    threatLevel = 'PHISHING';
  } else if (finalScore >= 30) {
    threatLevel = 'SUSPICIOUS';
  } else {
    threatLevel = 'SAFE';
  }

  // Compile safety recommendations
  const recommendations: string[] = [];
  if (threatLevel === 'PHISHING') {
    recommendations.push('Do NOT click on any links or download attachments from this email.');
    recommendations.push('Never enter your password, PIN, OTP, or credit card details on unverified pages.');
    recommendations.push('Report this email as phishing directly in Gmail and permanently delete it.');
    recommendations.push('If you already clicked a link, change your account password immediately on the genuine service website.');
  } else if (threatLevel === 'SUSPICIOUS') {
    recommendations.push('Exercise caution. Contact the sender via a verified phone number or separate browser tab before replying.');
    recommendations.push('Inspect the sender domain closely for small spelling differences or unfamiliar top-level domains.');
    recommendations.push('Avoid clicking links directly; instead, navigate to the organization’s official bookmark or app.');
  } else {
    recommendations.push('No obvious phishing signatures were detected in this email.');
    recommendations.push('Always practice zero-trust email security: check sender addresses even on seemingly safe messages.');
    recommendations.push('Disclaimer: Security classification is an automated risk estimation and should not replace human vigilance.');
  }

  let summary = '';
  if (threatLevel === 'PHISHING') {
    summary = `Critical threat detected: Risk score is ${finalScore}/100. Strong phishing indicators identified including ${indicators.map((i) => i.title).slice(0, 2).join(' and ')}.`;
  } else if (threatLevel === 'SUSPICIOUS') {
    summary = `Suspicious elements found: Risk score is ${finalScore}/100. Potential warning signs detected; independent verification required.`;
  } else {
    summary = `Likely safe: Risk score is ${finalScore}/100. No significant phishing indicators detected in the message header, body, or links.`;
  }

  return {
    threatLevel,
    riskScore: finalScore,
    confidence: indicators.length > 2 ? 94 : indicators.length > 0 ? 86 : 80,
    summary,
    indicators,
    extractedUrls,
    recommendations,
    analyzedAt: new Date().toLocaleTimeString(),
  };
}
