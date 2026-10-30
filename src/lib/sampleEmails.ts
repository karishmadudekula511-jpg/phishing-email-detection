import { EmailScanData } from './types';

export const SAMPLE_EMAILS: { [key: string]: EmailScanData & { label: string; expectedCategory: string } } = {
  phishing: {
    label: 'High-Risk Phishing Attack (PayPal Impersonation)',
    expectedCategory: 'PHISHING',
    id: 'sample-phish-001',
    threadId: 'sample-thread-001',
    subject: 'URGENT: Unauthorized Login Detected - Action Required Within 24 Hours!',
    fromName: 'PayPal Security Support',
    fromEmail: 'security-update@paypa1-notice.xyz',
    fromDomain: 'paypa1-notice.xyz',
    date: new Date(Date.now() - 3600000 * 2).toUTCString(),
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

  suspicious: {
    label: 'Suspicious Email (Corporate Impersonation via Webmail)',
    expectedCategory: 'SUSPICIOUS',
    id: 'sample-susp-002',
    threadId: 'sample-thread-002',
    subject: 'Urgent: Mandatory KYC Compliance Update for Online Banking',
    fromName: 'SBI Banking Support Desk',
    fromEmail: 'sbi.support.compliance@gmail.com',
    fromDomain: 'gmail.com',
    date: new Date(Date.now() - 3600000 * 6).toUTCString(),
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

  safe: {
    label: 'Likely Safe Email (Official Security Advisory)',
    expectedCategory: 'SAFE',
    id: 'sample-safe-003',
    threadId: 'sample-thread-003',
    subject: 'Security Checkup Completed: Your Google Account is protected',
    fromName: 'Google Account Security',
    fromEmail: 'no-reply@accounts.google.com',
    fromDomain: 'accounts.google.com',
    date: new Date(Date.now() - 3600000 * 24).toUTCString(),
    snippet: 'You recently completed a Security Checkup. Your account settings were successfully updated and no security issues were found...',
    plainText: `Google Security Checkup

You recently completed a routine Security Checkup for your Google Account.

We reviewed your sign-in methods, 2-Step Verification preferences, and third-party app permissions. Everything looks good and no unusual activity was detected.

You can manage your security settings at any time by visiting:
https://myaccount.google.com/security

Google will never ask you for your password or verification codes in an email.

Google LLC, 1600 Amphitheatre Parkway, Mountain View, CA 94043`,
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
};
