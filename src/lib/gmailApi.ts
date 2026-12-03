import { EmailScanData } from './types';

// Helper to decode Base64URL string from Gmail API
function decodeBase64Url(base64UrlStr: string): string {
  try {
    let base64 = base64UrlStr.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8').decode(bytes);
  } catch (err) {
    console.warn('Failed to decode base64url body:', err);
    return '';
  }
}

// Extract plain text and html recursively from payload parts
function extractBodyFromPayload(payload: any): { plainText: string; htmlContent: string } {
  let plainText = '';
  let htmlContent = '';

  if (!payload) return { plainText, htmlContent };

  if (payload.body && payload.body.data) {
    const mimeType = payload.mimeType || '';
    const decoded = decodeBase64Url(payload.body.data);
    if (mimeType.includes('text/html')) {
      htmlContent = decoded;
    } else {
      plainText = decoded;
    }
  }

  if (payload.parts && Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      const mimeType = part.mimeType || '';
      if (part.body && part.body.data) {
        const decoded = decodeBase64Url(part.body.data);
        if (mimeType.includes('text/html')) {
          htmlContent = decoded;
        } else if (mimeType.includes('text/plain') && !plainText) {
          plainText = decoded;
        }
      }
      if (part.parts) {
        const sub = extractBodyFromPayload(part);
        if (!plainText && sub.plainText) plainText = sub.plainText;
        if (!htmlContent && sub.htmlContent) htmlContent = sub.htmlContent;
      }
    }
  }

  return { plainText, htmlContent };
}

// Parse "Display Name <email@example.com>" or "email@example.com"
export function parseFromHeader(rawFrom: string): { name: string; email: string; domain: string } {
  let name = '';
  let email = '';

  const match = rawFrom.match(/^(.*?)\s*<([^>]+)>/);
  if (match) {
    name = match[1].replace(/^["']|["']$/g, '').trim();
    email = match[2].trim().toLowerCase();
  } else {
    email = rawFrom.replace(/[<>]/g, '').trim().toLowerCase();
    name = email.split('@')[0] || '';
  }

  const domain = email.includes('@') ? email.split('@')[1] : '';
  return { name: name || email, email, domain };
}

export interface FetchUnreadResult {
  email: EmailScanData | null;
  totalUnreadInInbox: number;
  message?: string;
  isFallback?: boolean;
}

// Rich simulated unread inbox for testing and demonstration
export const DEMO_INBOX_EMAILS: EmailScanData[] = [
  {
    id: 'demo-msg-001',
    threadId: 'demo-thread-001',
    subject: 'URGENT: Unauthorized Login Detected - Action Required Within 24 Hours!',
    fromName: 'PayPal Security Support',
    fromEmail: 'security-update@paypa1-notice.xyz',
    fromDomain: 'paypa1-notice.xyz',
    date: new Date(Date.now() - 1000 * 60 * 18).toUTCString(),
    snippet: 'Dear Customer, We detected an unauthorized login attempt from an unknown device in Moscow, Russia. Your account has been temporarily restricted...',
    plainText: `Dear Customer,

We detected an unauthorized login attempt to your PayPal wallet from an unknown IP address in Moscow, Russia. 

For your protection, your account has been temporarily restricted. You must verify your account and confirm your identity within 24 hours, or your account will be permanently closed and any remaining funds confiscated.

Click the link below to verify your account and update your credentials:
https://paypal.com/security-verification

Please enter your password and OTP when prompted to complete the biometric identity check.

Sincerely,
PayPal Security & Fraud Department
Ref: PP-SEC-8947192`,
    htmlContent: `<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px;">
      <h2 style="color: #c00;">URGENT: Your PayPal Account Has Been Restricted</h2>
      <p>Dear Customer,</p>
      <p>We detected an unauthorized login attempt to your account from an unknown IP address (185.220.101.5). For your safety, access has been temporarily limited.</p>
      <p><strong>Action Required:</strong> You must verify your account and confirm your identity within 24 hours.</p>
      <div style="margin: 25px 0;">
        <a href="https://paypa1-secure-login.xyz/auth/verify?id=99281" style="background-color: #0070ba; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
          https://paypal.com/security-verification
        </a>
      </div>
      <p>You can also access the backup verification portal directly at: <a href="http://194.67.210.15/login">http://194.67.210.15/login</a></p>
      <p>Failure to complete verification will result in permanent account termination.</p>
      <hr style="border: 0; border-top: 1px solid #ccc; margin: 20px 0;" />
      <p style="font-size: 11px; color: #888;">PayPal Inc., 2211 North First Street, San Jose, CA 95131</p>
    </div>`,
    isUnread: true,
    isSample: true,
  },
  {
    id: 'demo-msg-002',
    threadId: 'demo-thread-002',
    subject: 'Urgent: Mandatory KYC Compliance Update for Online Banking',
    fromName: 'SBI Banking Support Desk',
    fromEmail: 'sbi.support.compliance@gmail.com',
    fromDomain: 'gmail.com',
    date: new Date(Date.now() - 1000 * 60 * 75).toUTCString(),
    snippet: 'Dear Account Holder, In accordance with recent regulatory compliance, your digital banking profile requires immediate KYC re-validation...',
    plainText: `Dear Account Holder,

In accordance with recent regulatory compliance, your digital banking profile requires immediate KYC re-validation. Failure to update records may impact your transaction limits.

Kindly verify your details via our secure customer portal:
https://bit.ly/sbi-kyc-verification-desk

Please have your account documents and registered mobile number ready.

Warm regards,
Customer Compliance Support Team`,
    htmlContent: `<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px;">
      <h3>Mandatory Digital Banking KYC Update</h3>
      <p>Dear Account Holder,</p>
      <p>As per regulatory guidelines, all account holders must verify their records to prevent disruption in digital banking services.</p>
      <p>Please click the link below to access the secure KYC portal:</p>
      <p><a href="https://bit.ly/sbi-kyc-verification-desk">https://bit.ly/sbi-kyc-verification-desk</a></p>
      <p>Thank you for banking with us.</p>
    </div>`,
    isUnread: true,
    isSample: true,
  },
  {
    id: 'demo-msg-003',
    threadId: 'demo-thread-003',
    subject: 'Security Checkup Completed: Your Google Account is protected',
    fromName: 'Google Account Security',
    fromEmail: 'no-reply@accounts.google.com',
    fromDomain: 'accounts.google.com',
    date: new Date(Date.now() - 1000 * 60 * 60 * 6).toUTCString(),
    snippet: 'You recently completed a Security Checkup. Your account settings were successfully updated and no security issues were found...',
    plainText: `Google Security Checkup

You recently completed a routine Security Checkup for your Google Account.

We reviewed your sign-in methods, 2-Step Verification preferences, and third-party app permissions. Everything looks good and no unusual activity was detected.

You can manage your security settings at any time by visiting:
https://myaccount.google.com/security`,
    htmlContent: `<div style="font-family: Roboto, Arial, sans-serif; max-width: 500px; padding: 24px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #202124; font-size: 20px;">Security Checkup completed</h2>
      <p style="color: #5f6368; font-size: 14px;">Hi Karishma,</p>
      <p style="color: #5f6368; font-size: 14px;">Your account settings were successfully reviewed. No security issues were identified.</p>
      <div style="margin: 24px 0;">
        <a href="https://myaccount.google.com/security" style="background-color: #1a73e8; color: white; padding: 10px 20px; border-radius: 4px; text-decoration: none; font-weight: 500;">Go to Google Account</a>
      </div>
      <p style="color: #70757a; font-size: 12px; margin-top: 30px;">You received this announcement because you are a registered user of Google services.</p>
    </div>`,
    isUnread: true,
    isSample: true,
  },
  {
    id: 'demo-msg-004',
    threadId: 'demo-thread-004',
    subject: 'Critical Alert: Microsoft 365 Password Expiration in 24 Hours',
    fromName: 'IT Corporate Helpdesk',
    fromEmail: 'admin-portal@ms-office-auth365.xyz',
    fromDomain: 'ms-office-auth365.xyz',
    date: new Date(Date.now() - 1000 * 60 * 30).toUTCString(),
    snippet: 'Action Required: Your company password is scheduled to expire in 24 hours. Keep your current password by clicking below...',
    plainText: `Internal IT Helpdesk Notification

Action Required: Your Microsoft 365 organization password will expire in 24 hours.
Failure to renew your credentials will disconnect access to Outlook, OneDrive, and Teams.

Keep your current password by verifying your credentials now:
https://login.microsoftonline.com.ms-office-auth365.xyz/renew

Regards,
IT Global Helpdesk Support`,
    htmlContent: `<div style="font-family: Arial, sans-serif; padding: 20px;">
      <h3 style="color:#d9534f;">Microsoft 365 Password Expiration</h3>
      <p>Your password expires in 24 hours. Verify your account to retain your existing password.</p>
      <p><a href="https://login.microsoftonline.com.ms-office-auth365.xyz/renew">Keep Current Password</a></p>
    </div>`,
    isUnread: true,
    isSample: true,
  }
];

let demoScanCursor = 0;

export async function fetchFirstUnreadEmail(accessToken: string): Promise<FetchUnreadResult> {
  // 1. If running in Demo/Simulated mode
  if (!accessToken || accessToken.startsWith('demo-') || accessToken === 'simulated-token') {
    // Realistic network simulation delay
    await new Promise((resolve) => setTimeout(resolve, 600));

    const email = DEMO_INBOX_EMAILS[demoScanCursor % DEMO_INBOX_EMAILS.length];
    demoScanCursor++;

    return {
      email,
      totalUnreadInInbox: DEMO_INBOX_EMAILS.length,
      message: `Scanned demo unread email "${email.subject}". Unread status in inbox was preserved.`,
    };
  }

  // 2. Real Google Gmail API query
  // Step 2.1: Query unread in inbox
  let listUrl = 'https://gmail.googleapis.com/gmail/v1/users/me/messages?q=' + encodeURIComponent('is:unread in:inbox') + '&maxResults=10';
  
  let response = await fetch(listUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errMsg = errorData?.error?.message || `Gmail API error (${response.status}: ${response.statusText})`;
    if (response.status === 401) {
      throw new Error('Google OAuth token has expired or is invalid. Please refresh your token in OAuth Playground.');
    }
    throw new Error(errMsg);
  }

  let listData = await response.json();
  let messages = listData.messages || [];
  let totalUnread = listData.resultSizeEstimate || messages.length;
  let fallbackMessage = '';

  // Step 2.2: If 0 unread in inbox, check ANY unread message in the account (Promotions, Updates, All Mail)
  if (messages.length === 0) {
    const broadUnreadUrl = 'https://gmail.googleapis.com/gmail/v1/users/me/messages?q=' + encodeURIComponent('is:unread') + '&maxResults=10';
    const broadRes = await fetch(broadUnreadUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
    });
    if (broadRes.ok) {
      const broadData = await broadRes.json();
      if (broadData.messages && broadData.messages.length > 0) {
        messages = broadData.messages;
        totalUnread = broadData.resultSizeEstimate || messages.length;
        fallbackMessage = 'Scanned unread message from your Gmail mailbox (found in categories/all mail).';
      }
    }
  }

  // Step 2.3: If STILL 0 unread messages (user has read ALL their emails), fetch the most recent email!
  if (messages.length === 0) {
    const recentUrl = 'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5';
    const recentRes = await fetch(recentUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
    });
    if (recentRes.ok) {
      const recentData = await recentRes.json();
      if (recentData.messages && recentData.messages.length > 0) {
        messages = recentData.messages;
        totalUnread = 0;
        fallbackMessage = 'Inbox Zero! No unread emails found, so PhishGuard scanned your most recent inbox email.';
      }
    }
  }

  if (messages.length === 0) {
    return {
      email: null,
      totalUnreadInInbox: 0,
      message: 'No emails found in this Gmail account.',
    };
  }

  const firstMsg = messages[0];
  const msgUrl = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${firstMsg.id}?format=full`;
  const msgResponse = await fetch(msgUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!msgResponse.ok) {
    throw new Error(`Failed to fetch email details for message ID: ${firstMsg.id}`);
  }

  const msgData = await msgResponse.json();
  const headers = msgData.payload?.headers || [];

  const getHeader = (name: string) => {
    const header = headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase());
    return header ? header.value : '';
  };

  const rawFrom = getHeader('From') || 'Unknown Sender';
  const subject = getHeader('Subject') || '(No Subject)';
  const date = getHeader('Date') || new Date().toISOString();
  const toEmail = getHeader('To') || '';
  const snippet = msgData.snippet || '';

  const { email: fromEmail, name: fromName, domain } = parseFromHeader(rawFrom);
  const { plainText, htmlContent } = extractBodyFromPayload(msgData.payload);

  const fallbackText = plainText || snippet;

  const emailData: EmailScanData = {
    id: msgData.id,
    threadId: msgData.threadId,
    subject,
    fromName,
    fromEmail,
    fromDomain: domain,
    toEmail,
    date,
    snippet,
    plainText: fallbackText,
    htmlContent: htmlContent || undefined,
    isUnread: (msgData.labelIds || []).includes('UNREAD'),
  };

  return {
    email: emailData,
    totalUnreadInInbox: totalUnread,
    message: fallbackMessage || `Successfully scanned unread message "${subject}" from ${fromName || fromEmail}.`,
  };
}

export async function fetchGmailProfile(accessToken: string): Promise<{ emailAddress: string; messagesTotal: number; threadsTotal: number }> {
  if (!accessToken || accessToken.startsWith('demo-') || accessToken === 'simulated-token') {
    return {
      emailAddress: 'karishma.security@gmail.com',
      messagesTotal: 142,
      threadsTotal: 96,
    };
  }

  const profileUrl = 'https://gmail.googleapis.com/gmail/v1/users/me/profile';
  const response = await fetch(profileUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    if (response.status === 401) {
      throw new Error('Google OAuth Token expired. Please re-generate token in OAuth Playground.');
    }
    throw new Error(errData?.error?.message || 'Failed to retrieve user Gmail profile');
  }

  return response.json();
}
