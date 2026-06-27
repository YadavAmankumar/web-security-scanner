const tls = require('tls');
const { URL } = require('url');

const analyzeSslCertificate = async (targetUrl) => {
  const parsed = new URL(targetUrl);
  if (parsed.protocol !== 'https:') {
    return {
      sslValid: false,
      sslIssuer: null,
      sslValidFrom: null,
      sslValidTo: null,
      sslDaysRemaining: 0,
      sslError: 'Scan target is not HTTPS.'
    };
  }

  const host = parsed.hostname;
  const port = parsed.port || 443;

  return new Promise((resolve) => {
    const socket = tls.connect(
      {
        host,
        port,
        servername: host,
        rejectUnauthorized: false,
        timeout: 15000
      },
      () => {
        const cert = socket.getPeerCertificate();
        if (!cert || Object.keys(cert).length === 0) {
          resolve({
            sslValid: false,
            sslIssuer: null,
            sslValidFrom: null,
            sslValidTo: null,
            sslDaysRemaining: 0,
            sslError: 'SSL certificate information could not be retrieved.'
          });
          socket.end();
          return;
        }

        const validFrom = new Date(cert.valid_from);
        const validTo = new Date(cert.valid_to);
        const now = new Date();
        const expiresIn = Math.ceil((validTo - now) / (1000 * 60 * 60 * 24));
        const isValid = validFrom <= now && now <= validTo;

        resolve({
          sslValid: isValid,
          sslIssuer: cert.issuer?.O || cert.issuer?.CN || 'Unknown issuer',
          sslValidFrom: validFrom,
          sslValidTo: validTo,
          sslDaysRemaining: expiresIn >= 0 ? expiresIn : 0,
          sslError: isValid ? null : 'SSL certificate is expired or invalid.'
        });
        socket.end();
      }
    );

    socket.on('error', (error) => {
      resolve({
        sslValid: false,
        sslIssuer: null,
        sslValidFrom: null,
        sslValidTo: null,
        sslDaysRemaining: 0,
        sslError: error.message || 'SSL connection failed.'
      });
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve({
        sslValid: false,
        sslIssuer: null,
        sslValidFrom: null,
        sslValidTo: null,
        sslDaysRemaining: 0,
        sslError: 'SSL connection timed out.'
      });
    });
  });
};

module.exports = {
  analyzeSslCertificate
};
