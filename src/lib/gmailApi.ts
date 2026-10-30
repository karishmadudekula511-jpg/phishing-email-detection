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
}

export async function fetchFirstUnreadEmail(accessToken: string): Promise<FetchUnreadResult> {
  // Query only unread messages currently in INBOX
  const listUrl = 'https://gmail.googleapis.com/gmail/v1/users/me/messages?q=' + encodeURIComponent('is:unread in:inbox') + '&maxResults=10';
  
  const response = await fetch(listUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData?.error?.message || `Gmail API error (${response.status}: ${response.statusText})`);
  }

  const listData = await response.json();
  const messages = listData.messages || [];
  const resultSizeEstimate = listData.resultSizeEstimate || messages.length;

  if (messages.length === 0) {
    return {
      email: null,
      totalUnreadInInbox: 0,
      message: 'No unread emails found in your Inbox. All caught up!',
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
    totalUnreadInInbox: resultSizeEstimate,
  };
}

export async function fetchGmailProfile(accessToken: string): Promise<{ emailAddress: string; messagesTotal: number; threadsTotal: number }> {
  const profileUrl = 'https://gmail.googleapis.com/gmail/v1/users/me/profile';
  const response = await fetch(profileUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to retrieve user Gmail profile');
  }

  return response.json();
}
