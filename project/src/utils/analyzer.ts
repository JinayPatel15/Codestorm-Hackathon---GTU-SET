import { AnalysisResult, RiskLabel, Severity } from '../types';

export function analyzeInput(text: string): AnalysisResult {
  const lower = text.toLowerCase();
  let score = 0;
  const reasons: string[] = [];

  const urgencyPatterns = ['urgent', 'act now', 'immediately', 'action required', 'time sensitive', 'expires soon', 'last chance'];
  urgencyPatterns.forEach((p) => {
    if (lower.includes(p)) {
      score += 2;
      reasons.push(`Contains urgency trigger: "${p}"`);
    }
  });

  const verifyPatterns = ['verify', 'confirm your', 'validate', 'update your account', 'verify your identity'];
  verifyPatterns.forEach((p) => {
    if (lower.includes(p)) {
      score += 2;
      reasons.push(`Contains credential request pattern: "${p}"`);
    }
  });

  if (lower.includes('click here')) {
    score += 2;
    reasons.push('Contains vague call-to-action: "click here"');
  }

  if (lower.includes('http://')) {
    score += 3;
    reasons.push('Contains insecure HTTP link (not HTTPS)');
  }

  const suspiciousUrls = [/https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/, /bit\.ly/, /tinyurl/, /goo\.gl/, /t\.co\/[^\s]*/];
  suspiciousUrls.forEach((pattern) => {
    if (pattern.test(lower)) {
      score += 2;
      reasons.push('Contains shortened or IP-based URL');
    }
  });

  const threatPatterns = ['your account will be suspended', 'account has been compromised', 'unusual activity', 'suspicious login', 'unauthorized access'];
  threatPatterns.forEach((p) => {
    if (lower.includes(p)) {
      score += 2;
      reasons.push(`Contains threat/fear language: "${p}"`);
    }
  });

  const rewardPatterns = ['you have won', 'congratulations', 'claim your prize', 'free gift', 'selected winner', 'lottery'];
  rewardPatterns.forEach((p) => {
    if (lower.includes(p)) {
      score += 2;
      reasons.push(`Contains reward/prize bait: "${p}"`);
    }
  });

  const credentialPatterns = ['enter your password', 'provide your ssn', 'credit card number', 'bank details', 'social security'];
  credentialPatterns.forEach((p) => {
    if (lower.includes(p)) {
      score += 3;
      reasons.push(`Requests sensitive information: "${p}"`);
    }
  });

  const impersonationPatterns = ['dear customer', 'dear user', 'dear account holder', 'apple support', 'microsoft security', 'irs notice', 'paypal alert'];
  impersonationPatterns.forEach((p) => {
    if (lower.includes(p)) {
      score += 1;
      reasons.push(`Possible impersonation pattern: "${p}"`);
    }
  });

  let label: RiskLabel;
  let severity: Severity;
  let explanation: string;

  if (score >= 5) {
    label = 'Phishing';
    severity = 'High';
    explanation = `This content exhibits multiple high-risk characteristics commonly associated with phishing attacks. It uses ${reasons.length} suspicious pattern(s) including urgency tactics, credential harvesting, or malicious links designed to deceive users into revealing sensitive information or taking harmful actions.`;
  } else if (score >= 3) {
    label = 'Suspicious';
    severity = 'Medium';
    explanation = `This content contains ${reasons.length} pattern(s) that are commonly found in social engineering or spam attempts. While not definitively malicious, it warrants caution. Avoid clicking links or providing personal information until you verify the source.`;
  } else if (score >= 1) {
    label = 'Safe';
    severity = 'Low';
    explanation = `This content appears mostly safe with only minor patterns detected. It does not exhibit strong indicators of phishing or malicious intent, but always exercise general caution when clicking links or sharing information.`;
  } else {
    label = 'Safe';
    severity = 'Low';
    explanation = `No suspicious patterns were detected in this content. It appears to be safe based on our rule-based analysis. Always remain vigilant and verify the source of any communication.`;
  }

  return { label, severity, explanation, reasons };
}

export function getScoreForLabel(label: RiskLabel): number {
  switch (label) {
    case 'Phishing': return 10;
    case 'Suspicious': return 5;
    case 'Safe': return 2;
  }
}
