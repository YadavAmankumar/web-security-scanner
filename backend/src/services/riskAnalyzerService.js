const getRiskLevel = (score) => {
  if (score >= 80) return 'Low';
  if (score >= 50) return 'Medium';
  return 'High';
};

const calculateSecurityScore = (scan) => {
  let score = 100;

  if (!scan.https) score -= 30;
  if (!scan.contentSecurityPolicy) score -= 20;
  if (!scan.xFrameOptions) score -= 15;
  if (!scan.strictTransportSecurity) score -= 15;
  if (!scan.xContentTypeOptions) score -= 10;
  if (!scan.sslValid) score -= 20;
  if (typeof scan.sslDaysRemaining === 'number' && scan.sslDaysRemaining <= 30) score -= 10;

  return Math.max(0, Math.min(100, score));
};

const generateRecommendations = (scan) => {
  const recommendations = [];

  if (!scan.https) {
    recommendations.push('Enable HTTPS to secure data in transit and prevent interception.');
  }
  if (!scan.contentSecurityPolicy) {
    recommendations.push('Add a Content-Security-Policy header to reduce XSS and asset injection risks.');
  }
  if (!scan.xFrameOptions) {
    recommendations.push('Set X-Frame-Options to prevent clickjacking attacks.');
  }
  if (!scan.strictTransportSecurity) {
    recommendations.push('Use Strict-Transport-Security to force secure connections.');
  }
  if (!scan.xContentTypeOptions) {
    recommendations.push('Configure X-Content-Type-Options to block MIME type sniffing.');
  }
  if (!scan.sslValid) {
    recommendations.push('Review the SSL certificate chain and renew or replace invalid certificates.');
  }
  if (typeof scan.sslDaysRemaining === 'number' && scan.sslDaysRemaining <= 30) {
    recommendations.push('Renew your SSL certificate before it expires to maintain trust and availability.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Maintain regular scans and security reviews to keep protections current.');
  }

  return recommendations;
};

const assessRisk = (scan) => {
  const securityScore = calculateSecurityScore(scan);
  return {
    securityScore,
    riskLevel: getRiskLevel(securityScore),
    recommendations: generateRecommendations(scan)
  };
};

module.exports = {
  assessRisk
};
