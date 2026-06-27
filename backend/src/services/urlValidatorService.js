// Common valid TLDs
const VALID_TLDS = new Set([
  'com', 'org', 'net', 'io', 'in', 'co', 'uk', 'us', 'de', 'fr', 'ru', 'br', 
  'jp', 'cn', 'au', 'ca', 'mx', 'nl', 'se', 'ch', 'it', 'es', 'no', 'nz', 
  'ie', 'be', 'at', 'dk', 'fi', 'gr', 'pt', 'hk', 'sg', 'in', 'kr', 'tw',
  'th', 'vn', 'ph', 'id', 'my', 'pk', 'bd', 'ae', 'sa', 'tr', 'za', 'ng',
  'ke', 'eg', 'il', 'in', 'app', 'dev', 'ai', 'tv', 'cc', 'ws', 'me', 'pro',
  'info', 'biz', 'mobi', 'name', 'aero', 'asia', 'coop', 'jobs', 'tel',
  'travel', 'xxx', 'post', 'geo', 'gov', 'edu', 'mil', 'int', 'nnect',
  'archi', 'boutique', 'camera', 'camp', 'careers', 'casino', 'catering',
  'cloud', 'coach', 'codes', 'coffee', 'company', 'computer', 'condos',
  'construction', 'consulting', 'contact', 'contractors', 'cooking', 'cool',
  'coop', 'copy', 'corp', 'corrugated', 'cosmetics', 'country', 'courses',
  'crate', 'crater', 'crazy', 'cream', 'credit', 'creditcard', 'crew',
  'cricket', 'crime', 'criminology', 'crisis', 'crispy', 'croatia', 'crockery'
]);

const isValidTld = (tld) => {
  return VALID_TLDS.has(tld.toLowerCase());
};

const isValidDomain = (domain) => {
  if (!domain || typeof domain !== 'string') {
    return false;
  }

  domain = domain.trim().toLowerCase();

  // Check if domain contains at least one dot
  if (!domain.includes('.')) {
    return false;
  }

  // Split by dot to get parts
  const parts = domain.split('.');
  
  // Must have at least 2 parts (e.g., example.com)
  if (parts.length < 2) {
    return false;
  }

  const tld = parts[parts.length - 1];
  const subdomain = parts.slice(0, -1).join('.');

  // TLD validation: must be 2+ chars, no numbers at start, valid TLD
  if (tld.length < 2 || /^\d/.test(tld) || !isValidTld(tld)) {
    return false;
  }

  // Domain name (before TLD) validation
  if (!subdomain || subdomain.length === 0) {
    return false;
  }

  // Check if subdomain is only numbers or special characters
  if (!/[a-zA-Z]/.test(subdomain)) {
    return false;
  }

  // Subdomain must contain only alphanumeric, dots, and hyphens
  if (!/^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(domain)) {
    return false;
  }

  return true;
};

const validateAndNormalizeUrl = (input) => {
  if (!input || typeof input !== 'string') {
    throw new Error('URL is required for scanning.');
  }

  const rawUrl = input.trim();
  
  // Extract domain for validation
  let domain = rawUrl;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rawUrl)) {
    // Has protocol
    try {
      const urlObj = new URL(rawUrl);
      domain = urlObj.hostname;
    } catch (e) {
      throw new Error('Invalid URL format. Please enter a valid website URL (e.g., google.com or https://google.com).');
    }
  } else {
    // Extract domain (everything before first slash)
    domain = rawUrl.split('/')[0];
  }

  // Validate domain with strict TLD checking
  if (!isValidDomain(domain)) {
    throw new Error('Please enter a valid website URL with a real TLD (e.g., google.com or https://google.com).');
  }

  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rawUrl) ? rawUrl : `https://${rawUrl}`;

  let parsedUrl;
  try {
    parsedUrl = new URL(candidate);
  } catch (error) {
    throw new Error('Invalid URL format. Please enter a valid website URL (e.g., google.com or https://google.com).');
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('Only http and https URLs are supported.');
  }

  if (!parsedUrl.hostname) {
    throw new Error('URL must include a valid hostname.');
  }

  parsedUrl.hash = '';
  parsedUrl.username = '';
  parsedUrl.password = '';

  const normalized = parsedUrl.toString().replace(/\/$/, '');
  return normalized;
};

module.exports = {
  validateAndNormalizeUrl,
  isValidDomain
};
