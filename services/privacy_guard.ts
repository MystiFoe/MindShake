
export const maskPII = (text: string): string => {
  let masked = text;

  // Mask Emails
  masked = masked.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '●●●●@redacted.com');
  
  // Mask Phone Numbers
  masked = masked.replace(/\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g, '[PHONE_REDACTED]');

  // Mask SSNs & IDs
  masked = masked.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[ID_SECURED]');
  
  // Mask Credit Cards / Wallet Addresses
  masked = masked.replace(/\b(?:\d[ -]*?){13,16}\b/g, '[FIN_SECURED]');
  masked = masked.replace(/\b0x[a-fA-F0-9]{40}\b/g, '[CRYPTO_REDACTED]');

  // API Keys / Secrets
  masked = masked.replace(/\b(sk|pk)_[a-zA-Z0-9]{24,}\b/g, '[SECRET_KEY_REDACTED]');

  return masked;
};

export const generateAuditTrail = (event: string): any => ({
  event,
  timestamp: Date.now(),
  ip_masked: '127.***.***.1'
});
