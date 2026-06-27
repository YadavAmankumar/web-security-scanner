const Scan = require('../models/Scan');

const getDashboardData = async (req, res, next) => {
  try {
    const scans = await Scan.find().sort({ createdAt: 1 });
    const totalScans = scans.length;
    const averageScore = totalScans ? Number((scans.reduce((sum, scan) => sum + scan.securityScore, 0) / totalScans).toFixed(1)) : 0;

    const riskDistribution = scans.reduce(
      (acc, scan) => {
        if (scan.riskLevel === 'Low') acc.Low += 1;
        if (scan.riskLevel === 'Medium') acc.Medium += 1;
        if (scan.riskLevel === 'High') acc.High += 1;
        return acc;
      },
      { Low: 0, Medium: 0, High: 0 }
    );

    const scoreTrend = scans.slice(-12).map((scan) => ({
      date: scan.createdAt.toISOString().split('T')[0],
      score: scan.securityScore
    }));

    const domainCounts = scans.reduce((acc, scan) => {
      const domain = scan.whoisInfo?.domain || new URL(scan.normalizedUrl).hostname;
      acc[domain] = (acc[domain] || 0) + 1;
      return acc;
    }, {});

    const topDomains = Object.entries(domainCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([domain, count]) => ({ domain, count }));

    const monthlyScanCount = scans.reduce((acc, scan) => {
      const month = scan.createdAt.toLocaleString('en-US', { month: 'short', year: 'numeric' });
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {});

    const monthlyCount = Object.entries(monthlyScanCount)
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .map(([month, count]) => ({ month, count }));

    res.json({
      status: 'success',
      data: {
        totalScans,
        averageScore,
        riskDistribution,
        scoreTrend,
        topDomains,
        monthlyCount
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardData
};
