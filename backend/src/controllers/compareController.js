const Scan = require('../models/Scan');

const compareScans = async (req, res, next) => {
  try {
    const { scanA, scanB } = req.params;
    const [first, second] = await Promise.all([Scan.findById(scanA), Scan.findById(scanB)]);

    if (!first || !second) {
      const error = new Error('One or both scan reports could not be found.');
      error.statusCode = 404;
      throw error;
    }

    const compareHeaderCoverage = (scan) => {
      return [
        { label: 'CSP', present: Boolean(scan.contentSecurityPolicy) },
        { label: 'X-Frame-Options', present: Boolean(scan.xFrameOptions) },
        { label: 'HSTS', present: Boolean(scan.strictTransportSecurity) },
        { label: 'X-Content-Type-Options', present: Boolean(scan.xContentTypeOptions) }
      ];
    };

    const comparison = {
      scanA: {
        id: first._id,
        url: first.normalizedUrl,
        score: first.securityScore,
        riskLevel: first.riskLevel,
        sslValid: first.sslValid,
        headerCoverage: compareHeaderCoverage(first)
      },
      scanB: {
        id: second._id,
        url: second.normalizedUrl,
        score: second.securityScore,
        riskLevel: second.riskLevel,
        sslValid: second.sslValid,
        headerCoverage: compareHeaderCoverage(second)
      },
      improvement: {
        scoreDelta: second.securityScore - first.securityScore,
        riskDelta: `${first.riskLevel} → ${second.riskLevel}`,
        headersAdded: compareHeaderCoverage(second)
          .filter((item, index) => item.present && !compareHeaderCoverage(first)[index].present)
          .map((item) => item.label)
      }
    };

    res.json({ status: 'success', data: comparison });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  compareScans
};
