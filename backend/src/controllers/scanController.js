const Scan = require('../models/Scan');
const { validateAndNormalizeUrl } = require('../services/urlValidatorService');
const { scanSecurityHeaders } = require('../services/securityScannerService');
const { analyzeSslCertificate } = require('../services/sslAnalyzerService');
const { assessRisk } = require('../services/riskAnalyzerService');
const { detectTechnologies } = require('../services/technologyDetectionService');
const { generateScanPdfDocument } = require('../services/pdfReportService');

const createScan = async (req, res, next) => {
  try {
    const { url } = req.body;
    if (!url) {
      const error = new Error('The URL field is required.');
      error.statusCode = 400;
      throw error;
    }

    const normalizedUrl = validateAndNormalizeUrl(url);
    
    // Scan security headers (defensive - use defaults on error)
    let securityData = {
      https: false,
      contentSecurityPolicy: null,
      xFrameOptions: null,
      strictTransportSecurity: null,
      xContentTypeOptions: null
    };
    try {
      securityData = await scanSecurityHeaders(normalizedUrl);
    } catch (headerError) {
      console.warn(`[Scan Controller] Security headers scan failed: ${headerError.message}`);
    }

    // Analyze SSL certificate (defensive - use defaults on error)
    let sslData = {
      sslValid: false,
      sslIssuer: null,
      sslValidFrom: null,
      sslValidTo: null,
      sslDaysRemaining: 0,
      sslError: null
    };
    try {
      sslData = await analyzeSslCertificate(normalizedUrl);
    } catch (sslError) {
      console.warn(`[Scan Controller] SSL analysis failed: ${sslError.message}`);
      sslData.sslError = `SSL analysis error: ${sslError.message}`;
    }

    // Detect technologies (defensive - use empty array on error)
    let technologies = [];
    try {
      technologies = await detectTechnologies(normalizedUrl);
    } catch (techError) {
      console.warn(`[Scan Controller] Technology detection failed: ${techError.message}`);
    }

    // Assess risk (always works with available data)
    const riskData = assessRisk({ ...securityData, ...sslData });

    const scan = new Scan({
      url: url.trim(),
      normalizedUrl,
      https: securityData.https,
      contentSecurityPolicy: securityData.contentSecurityPolicy,
      xFrameOptions: securityData.xFrameOptions,
      strictTransportSecurity: securityData.strictTransportSecurity,
      xContentTypeOptions: securityData.xContentTypeOptions,
      sslValid: sslData.sslValid,
      sslIssuer: sslData.sslIssuer,
      sslValidFrom: sslData.sslValidFrom,
      sslValidTo: sslData.sslValidTo,
      sslDaysRemaining: sslData.sslDaysRemaining,
      sslError: sslData.sslError,
      securityScore: riskData.securityScore,
      riskLevel: riskData.riskLevel,
      recommendations: riskData.recommendations,
      technologies,
      pdfGenerated: false,
      analyticsData: {
        score: riskData.securityScore,
        riskLevel: riskData.riskLevel,
        scannedAt: new Date()
      }
    });

    await scan.save();

    res.status(201).json({
      status: 'success',
      data: scan
    });
  } catch (error) {
    next(error);
  }
};

const getScanPdf = async (req, res, next) => {
  try {
    const { id } = req.params;
    const scan = await Scan.findById(id);
    if (!scan) {
      const error = new Error('Scan report not found.');
      error.statusCode = 404;
      throw error;
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="scan-report-${scan._id}.pdf"`);

    const pdfDoc = generateScanPdfDocument(scan);
    pdfDoc.pipe(res);
    pdfDoc.end();

    if (!scan.pdfGenerated) {
      scan.pdfGenerated = true;
      await scan.save();
    }
  } catch (error) {
    next(error);
  }
};

const getScans = async (req, res, next) => {
  try {
    const scans = await Scan.find().sort({ createdAt: -1 }).limit(100);
    res.json({
      status: 'success',
      count: scans.length,
      data: scans
    });
  } catch (error) {
    next(error);
  }
};

const getScanById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const scan = await Scan.findById(id);
    if (!scan) {
      const error = new Error('Scan report not found.');
      error.statusCode = 404;
      throw error;
    }
    res.json({
      status: 'success',
      data: scan
    });
  } catch (error) {
    next(error);
  }
};

const deleteScan = async (req, res, next) => {
  try {
    const { id } = req.params;
    const scan = await Scan.findByIdAndDelete(id);
    if (!scan) {
      const error = new Error('Scan report not found.');
      error.statusCode = 404;
      throw error;
    }
    res.json({
      status: 'success',
      message: 'Scan report deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createScan,
  getScans,
  getScanById,
  getScanPdf,
  deleteScan
};
