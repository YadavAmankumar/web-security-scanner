const whoisJson = require('whois-json');
const { URL } = require('url');

const parseDate = (value) => {
  if (!value) return null;
  const parsedValue = Array.isArray(value) ? value[0] : value;
  const date = new Date(parsedValue);
  return Number.isNaN(date.getTime()) ? null : date;
};

const normalizeNameServers = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((server) => String(server).trim()).filter(Boolean);
  return String(value)
    .split(/[,\s]+/)
    .map((server) => server.trim())
    .filter(Boolean);
};

const getWhoisInfo = async (targetUrl) => {
  try {
    const parsedUrl = new URL(targetUrl);
    const domainName = parsedUrl.hostname.replace(/^www\./i, '');
    const raw = await whoisJson(domainName, { follow: 3, timeout: 15000 });

    const createdAt = parseDate(raw.creationDate || raw.createdDate || raw['Creation Date'] || raw['created']);
    const expiresAt = parseDate(raw.expirationDate || raw.expires || raw['Expiration Date'] || raw['Registry Expiry Date']);
    const ageDays = createdAt ? Math.max(0, Math.ceil((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24))) : 0;
    const registrar = raw.registrar || raw.Registrar || null;
    const country = raw.country || raw.Country || raw['Registrant Country'] || null;
    const nameServers = normalizeNameServers(raw.nameServers || raw.nameServer || raw['Name Server'] || raw['nserver']);

    return {
      domain: domainName,
      registrar,
      createdAt,
      expiresAt,
      ageDays,
      country,
      nameServers,
      whoisError: null
    };
  } catch (error) {
    return {
      domain: null,
      registrar: null,
      createdAt: null,
      expiresAt: null,
      ageDays: 0,
      country: null,
      nameServers: [],
      whoisError: error.message || 'WHOIS lookup failed.'
    };
  }
};

module.exports = {
  getWhoisInfo
};
