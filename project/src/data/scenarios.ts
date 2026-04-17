import { Scenario } from '../types';

export const scenarios: Scenario[] = [
  {
    id: 1,
    text: 'URGENT: Your PayPal account has been limited. Click here to verify your identity immediately or your account will be suspended within 24 hours. http://paypa1-secure.com/verify',
    correctAnswer: 'Phishing',
    explanation: 'This is a classic phishing email. It uses urgency ("URGENT", "within 24 hours"), impersonates a trusted brand (PayPal), and contains a suspicious URL with a misspelled domain (paypa1 vs paypal). Never click such links.',
  },
  {
    id: 2,
    text: 'Hi team, please review the Q3 financial report attached. Let me know if you have any questions before the Friday meeting.',
    correctAnswer: 'Safe',
    explanation: 'This message contains no suspicious patterns. It is a typical internal business communication with no urgency triggers, suspicious links, or credential requests. It appears safe.',
  },
  {
    id: 3,
    text: 'Congratulations! You have been selected as our lucky winner. Claim your free gift of $1000 now! Act now — offer expires in 1 hour. Click here to claim: http://free-rewards-now.com',
    correctAnswer: 'Phishing',
    explanation: 'This is a prize/lottery scam. It uses reward bait ("Congratulations", "free gift"), extreme urgency ("expires in 1 hour"), and an insecure HTTP link to a suspicious domain. These are hallmarks of phishing.',
  },
  {
    id: 4,
    text: 'Your subscription renewal is coming up next month. You can manage your plan in your account settings at any time. No action required.',
    correctAnswer: 'Safe',
    explanation: 'This is a legitimate subscription reminder. It contains no urgency, no suspicious links, no credential requests, and explicitly states "no action required." This pattern is typical of legitimate service notifications.',
  },
  {
    id: 5,
    text: 'Dear Customer, unusual activity was detected on your account. Verify your identity by providing your username, password, and credit card number at the link below to avoid account closure.',
    correctAnswer: 'Phishing',
    explanation: 'This is a credential harvesting phishing attempt. Legitimate companies never ask for your password or credit card via email. The threat of "account closure" is a fear tactic, and "Dear Customer" is generic impersonation.',
  },
  {
    id: 6,
    text: 'Reminder: Your password will expire in 7 days. Please log in to your company portal to update it before it expires.',
    correctAnswer: 'Suspicious',
    explanation: 'This message shows some suspicious characteristics like a password expiry warning that urges action. Verify this through your official IT portal directly — do not click any embedded links without confirming the sender is your IT department.',
  },
  {
    id: 7,
    text: 'IRS Notice: Action Required. Your tax refund of $3,240 is pending. Verify your identity immediately by entering your Social Security Number at: http://irs-refund-portal.net',
    correctAnswer: 'Phishing',
    explanation: 'The IRS never contacts taxpayers via unsolicited email or text. This message uses impersonation (IRS), financial reward bait, urgency ("immediately"), requests your SSN, and uses an insecure HTTP link with a fake domain.',
  },
  {
    id: 8,
    text: 'Hey, are we still on for lunch tomorrow at noon? Let me know if the time works for you.',
    correctAnswer: 'Safe',
    explanation: 'This is a casual personal message with no suspicious indicators. No links, no urgency, no credential requests, and no impersonation. This is a normal, safe communication.',
  },
];
