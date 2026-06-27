const PDFDocument = require('pdfkit');

const PAGE = {
  width: 595.28,
  height: 841.89,
  marginX: 40,
  headerY: 20,
  contentTop: 70,
  contentBottom: 54,
  footerY: 812
};

const COLORS = {
  page: '#ffffff',
  surface: '#ffffff',
  ink: '#0f172a',
  muted: '#64748b',
  border: '#d7dee8',
  accent: '#123b6d',
  accentSoft: '#e8f0fb',
  success: '#15803d',
  successSoft: '#dcfce7',
  warning: '#b45309',
  warningSoft: '#fef3c7',
  danger: '#b91c1c',
  dangerSoft: '#fee2e2',
  neutral: '#475569',
  line: '#e5e7eb',
  headerFill: '#f1f5f9'
};

const formatDate = (value) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'N/A' : date.toISOString().split('T')[0];
};

const formatTime = (value) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toISOString().slice(11, 16) + ' UTC';
};

const formatDateTime = (value) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
};

const safeText = (value, fallback = 'N/A') => {
  if (value === null || value === undefined || value === '') return fallback;
  return String(value);
};

const formatBoolean = (value, yes = 'Yes', no = 'No') => (value ? yes : no);

const formatDaysRemaining = (value) => {
  if (typeof value !== 'number' || Number.isNaN(value)) return 'N/A';
  if (value < 0) return `Expired ${Math.abs(value)} days ago`;
  return `${value} days`;
};

const getHost = (scan) => {
  try {
    return new URL(scan.normalizedUrl).hostname;
  } catch (error) {
    return safeText(scan.normalizedUrl, 'Unknown target');
  }
};

const getRiskPalette = (riskLevel) => {
  if (riskLevel === 'Low') return { text: COLORS.success, bg: COLORS.successSoft };
  if (riskLevel === 'Medium') return { text: COLORS.warning, bg: COLORS.warningSoft };
  return { text: COLORS.danger, bg: COLORS.dangerSoft };
};

const getStatusAppearance = (present) => {
  return present
    ? { label: 'Configured', text: COLORS.success, bg: COLORS.successSoft }
    : { label: 'Missing', text: COLORS.danger, bg: COLORS.dangerSoft };
};

const getSeverityAppearance = (severity) => {
  if (severity === 'Low') return { text: COLORS.success, bg: COLORS.successSoft };
  if (severity === 'Medium') return { text: COLORS.warning, bg: COLORS.warningSoft };
  return { text: COLORS.danger, bg: COLORS.dangerSoft };
};

const getSeverityPriority = (severity) => {
  if (severity === 'High') return 3;
  if (severity === 'Medium') return 2;
  return 1;
};

const addRoundedRect = (doc, x, y, width, height, radius, fill, stroke = null, lineWidth = 1) => {
  doc.save();
  doc.roundedRect(x, y, width, height, radius);
  if (fill) {
    doc.fillAndStroke(fill, stroke || fill);
  } else if (stroke) {
    doc.lineWidth(lineWidth).strokeColor(stroke).stroke();
  }
  doc.restore();
};

const drawLabel = (doc, text, x, y, options = {}) => {
  doc.font(options.font || 'Helvetica')
    .fontSize(options.size || 8.5)
    .fillColor(options.color || COLORS.muted)
    .text(text, x, y, {
      width: options.width,
      align: options.align || 'left',
      lineGap: options.lineGap || 0
    });
};

const drawText = (doc, text, x, y, options = {}) => {
  doc.font(options.font || 'Helvetica')
    .fontSize(options.size || 9.5)
    .fillColor(options.color || COLORS.ink)
    .text(text, x, y, {
      width: options.width,
      align: options.align || 'left',
      lineGap: options.lineGap || 1.5
    });
};

const ensureSpace = (doc, heightNeeded, createPage) => {
  if (doc.y + heightNeeded > PAGE.height - PAGE.contentBottom) {
    createPage();
  }
};

const drawPageChrome = (doc) => {
  doc.save();
  doc.rect(0, 0, PAGE.width, PAGE.height).fill(COLORS.page);
  doc.restore();

  doc.save();
  doc.rect(0, 0, PAGE.width, 50).fill(COLORS.surface);
  doc.moveTo(PAGE.marginX, 50)
    .lineTo(PAGE.width - PAGE.marginX, 50)
    .lineWidth(1)
    .strokeColor(COLORS.border)
    .stroke();
  doc.restore();

  drawText(doc, 'Web Security Assessment Report', PAGE.marginX, PAGE.headerY, {
    size: 13,
    color: COLORS.accent,
    font: 'Helvetica-Bold'
  });
  drawLabel(doc, 'Enterprise Security Assessment', PAGE.marginX, PAGE.headerY + 14, {
    size: 8.5,
    color: COLORS.muted,
    font: 'Helvetica-Bold'
  });
};

const drawFooter = (doc, pageNumber, pageCount) => {
  doc.save();
  doc.moveTo(PAGE.marginX, PAGE.footerY - 6)
    .lineTo(PAGE.width - PAGE.marginX, PAGE.footerY - 6)
    .lineWidth(1)
    .strokeColor(COLORS.border)
    .stroke();
  doc.restore();

  drawLabel(doc, 'Confidential Security Assessment Report', PAGE.marginX, PAGE.footerY + 2, {
    size: 7.5,
    color: COLORS.muted
  });
  drawLabel(doc, `Page ${pageNumber} of ${pageCount}`, PAGE.width - 105, PAGE.footerY + 2, {
    width: 70,
    align: 'right',
    size: 7.5,
    color: COLORS.muted,
    font: 'Helvetica-Bold'
  });
};

const drawSectionHeading = (doc, title, subtitle) => {
  drawText(doc, title, PAGE.marginX, doc.y, {
    size: 15,
    color: COLORS.accent,
    font: 'Helvetica-Bold',
    width: PAGE.width - PAGE.marginX * 2
  });
  doc.y += 18;
  if (subtitle) {
    drawLabel(doc, subtitle, PAGE.marginX, doc.y, {
      size: 8.75,
      color: COLORS.muted,
      width: PAGE.width - PAGE.marginX * 2
    });
    doc.y += 16;
  } else {
    doc.y += 6;
  }
};

const drawBadge = (doc, x, y, label, appearance, width = null) => {
  const badgeWidth = width || Math.max(62, doc.widthOfString(label, { font: 'Helvetica-Bold', size: 8 }) + 18);
  addRoundedRect(doc, x, y, badgeWidth, 16, 8, appearance.bg, appearance.bg);
  drawLabel(doc, label.toUpperCase(), x, y + 4.5, {
    width: badgeWidth,
    align: 'center',
    size: 8,
    color: appearance.text,
    font: 'Helvetica-Bold'
  });
  return badgeWidth;
};

const drawMetricCard = (doc, x, y, width, height, config) => {
  addRoundedRect(doc, x, y, width, height, 10, COLORS.surface, COLORS.border);
  drawLabel(doc, config.label, x + 12, y + 10, {
    size: 8,
    color: COLORS.muted,
    font: 'Helvetica-Bold',
    width: width - 24
  });
  drawText(doc, config.value, x + 12, y + 24, {
    size: config.valueSize || 18,
    color: COLORS.ink,
    font: 'Helvetica-Bold',
    width: width - 24
  });
  if (config.meta) {
    drawLabel(doc, config.meta, x + 12, y + height - 17, {
      size: 7.5,
      color: COLORS.neutral,
      width: width - 24
    });
  }
};

const drawParagraphCard = (doc, title, body) => {
  const width = PAGE.width - PAGE.marginX * 2;
  const bodyHeight = doc.heightOfString(body, {
    width: width - 24,
    lineGap: 2
  });
  const boxHeight = 34 + bodyHeight;

  addRoundedRect(doc, PAGE.marginX, doc.y, width, boxHeight, 10, '#f8fbff', COLORS.border);
  drawLabel(doc, title, PAGE.marginX + 12, doc.y + 10, {
    size: 8.5,
    color: COLORS.accent,
    font: 'Helvetica-Bold',
    width: width - 24
  });
  drawText(doc, body, PAGE.marginX + 12, doc.y + 21, {
    size: 9.25,
    color: COLORS.ink,
    width: width - 24,
    lineGap: 2
  });
  doc.y += boxHeight + 10;
};

const getCellTextHeight = (doc, text, width, options = {}) => {
  return doc.heightOfString(safeText(text), {
    width,
    align: options.align || 'left',
    lineGap: options.lineGap || 1.25
  });
};

const drawTable = (doc, title, columns, rows, options = {}) => {
  const tableWidth = options.width || (PAGE.width - PAGE.marginX * 2);
  const startX = options.x || PAGE.marginX;
  const titleGap = options.title === false ? 0 : 14;
  const headerHeight = options.headerHeight || 22;
  const minRowHeight = options.rowHeight || 20;
  const cellPaddingX = options.cellPaddingX || 8;
  const cellPaddingY = options.cellPaddingY || 5;
  const fontSize = options.fontSize || 8.4;
  const valueFontSize = options.valueFontSize || fontSize;
  const lineGap = options.lineGap || 1.25;

  const rowHeights = rows.map((row) => {
    let maxHeight = minRowHeight;
    columns.forEach((column) => {
      const cell = row[column.key];
      if (cell && typeof cell === 'object' && cell.badge) {
        maxHeight = Math.max(maxHeight, 20);
        return;
      }
      const width = column.width - cellPaddingX * 2;
      const height = getCellTextHeight(doc, cell && typeof cell === 'object' ? cell.text : cell, width, { lineGap }) + cellPaddingY * 2;
      maxHeight = Math.max(maxHeight, height);
    });
    return maxHeight;
  });

  const totalHeight = titleGap + headerHeight + rowHeights.reduce((sum, height) => sum + height, 0);
  ensureSpace(doc, totalHeight + 8, () => {
    doc.addPage();
    drawPageChrome(doc);
    doc.y = PAGE.contentTop;
  });

  if (options.title !== false) {
    drawLabel(doc, title, startX, doc.y, {
      size: 9.25,
      color: COLORS.accent,
      font: 'Helvetica-Bold'
    });
    doc.y += titleGap;
  }

  const topY = doc.y;
  const boxHeight = headerHeight + rowHeights.reduce((sum, height) => sum + height, 0);
  addRoundedRect(doc, startX, topY, tableWidth, boxHeight, 10, COLORS.surface, COLORS.border);
  doc.save();
  doc.roundedRect(startX, topY, tableWidth, headerHeight, 10).clip();
  doc.rect(startX, topY, tableWidth, headerHeight).fill(COLORS.headerFill);
  doc.restore();

  let cursorX = startX;
  columns.forEach((column) => {
    drawLabel(doc, column.label, cursorX + cellPaddingX, topY + 7, {
      width: column.width - cellPaddingX * 2,
      size: 8,
      color: COLORS.accent,
      font: 'Helvetica-Bold'
    });
    cursorX += column.width;
  });

  let rowY = topY + headerHeight;
  rows.forEach((row, rowIndex) => {
    const rowHeight = rowHeights[rowIndex];
    if (rowIndex < rows.length - 1) {
      doc.save();
      doc.moveTo(startX, rowY + rowHeight)
        .lineTo(startX + tableWidth, rowY + rowHeight)
        .lineWidth(1)
        .strokeColor(COLORS.line)
        .stroke();
      doc.restore();
    }

    let cellX = startX;
    columns.forEach((column, columnIndex) => {
      const cell = row[column.key];
      if (cell && typeof cell === 'object' && cell.badge) {
        drawBadge(doc, cellX + cellPaddingX, rowY + 3, cell.badge, cell.appearance, column.width - cellPaddingX * 2);
      } else {
        const textValue = cell && typeof cell === 'object' ? safeText(cell.text) : safeText(cell);
        drawText(doc, textValue, cellX + cellPaddingX, rowY + cellPaddingY, {
          width: column.width - cellPaddingX * 2,
          size: columnIndex === 0 ? valueFontSize : fontSize,
          font: columnIndex === 0 ? 'Helvetica-Bold' : 'Helvetica',
          color: columnIndex === 0 ? COLORS.ink : COLORS.neutral,
          lineGap
        });
      }
      cellX += column.width;
    });

    rowY += rowHeight;
  });

  doc.y = topY + boxHeight + 10;
};

const buildVulnerabilities = (scan) => {
  const vulnerabilities = [];

  if (!scan.https) {
    vulnerabilities.push({
      title: 'HTTPS not enforced',
      severity: 'High',
      description: 'The target does not enforce encrypted transport, increasing the risk of interception, credential theft, and session hijacking.',
      impact: 'Sensitive traffic may be exposed to man-in-the-middle attacks on untrusted networks.',
      fix: 'Deploy HTTPS across the full application, redirect all HTTP traffic to HTTPS, and update links and third-party resources to use secure endpoints.'
    });
  }
  if (!scan.contentSecurityPolicy) {
    vulnerabilities.push({
      title: 'Content-Security-Policy missing',
      severity: 'High',
      description: 'The application does not define a CSP, leaving the browser with limited protection against injected scripts and untrusted content.',
      impact: 'XSS payloads and injected assets are more likely to execute successfully in user browsers.',
      fix: 'Implement a restrictive Content-Security-Policy with trusted sources, script nonces or hashes, and staged rollout using report-only mode before enforcement.'
    });
  }
  if (!scan.xFrameOptions) {
    vulnerabilities.push({
      title: 'X-Frame-Options missing',
      severity: 'Medium',
      description: 'The application is not explicitly protected against framing by third-party sites.',
      impact: 'Attackers may attempt clickjacking by embedding sensitive pages in hidden or deceptive frames.',
      fix: 'Set X-Frame-Options to DENY or SAMEORIGIN, or enforce equivalent protections with the frame-ancestors CSP directive.'
    });
  }
  if (!scan.strictTransportSecurity) {
    vulnerabilities.push({
      title: 'Strict-Transport-Security missing',
      severity: 'Medium',
      description: 'The browser is not instructed to remember HTTPS-only transport for subsequent requests.',
      impact: 'Users may still be downgraded to insecure HTTP sessions after an initial secure visit.',
      fix: 'Enable HSTS with a suitable max-age, includeSubDomains where appropriate, and consider preload after validating complete HTTPS coverage.'
    });
  }
  if (!scan.xContentTypeOptions) {
    vulnerabilities.push({
      title: 'X-Content-Type-Options missing',
      severity: 'Low',
      description: 'The browser is not being instructed to disable MIME type sniffing for served resources.',
      impact: 'Improperly typed files may be interpreted in unexpected ways, increasing exposure to content handling issues.',
      fix: 'Set X-Content-Type-Options to nosniff for application responses, especially downloadable and scriptable content.'
    });
  }
  if (!scan.sslValid) {
    vulnerabilities.push({
      title: 'SSL certificate validation failed',
      severity: 'High',
      description: safeText(scan.sslError, 'The SSL certificate could not be validated successfully.'),
      impact: 'Browser trust warnings, broken secure sessions, and compliance concerns can affect both security and user confidence.',
      fix: 'Review the certificate chain, renew or replace invalid certificates, and confirm the certificate matches the served hostname.'
    });
  } else if (typeof scan.sslDaysRemaining === 'number' && scan.sslDaysRemaining <= 30) {
    vulnerabilities.push({
      title: 'SSL certificate nearing expiration',
      severity: 'Medium',
      description: `The certificate is valid but expires soon (${formatDaysRemaining(scan.sslDaysRemaining)} remaining).`,
      impact: 'Near-term certificate expiry can cause service disruption, browser warnings, and emergency renewal work.',
      fix: 'Schedule renewal immediately, verify automated issuance workflows, and monitor certificate validity continuously.'
    });
  }
  if (vulnerabilities.length === 0) {
    vulnerabilities.push({
      title: 'No material control gaps detected',
      severity: 'Low',
      description: 'The scan did not identify major header or certificate weaknesses within the current assessment scope.',
      impact: 'Residual risk remains, but the reviewed transport and browser hardening controls appear healthy.',
      fix: 'Continue periodic reassessment, dependency reviews, and configuration monitoring to maintain the current posture.'
    });
  }

  return vulnerabilities.sort((left, right) => getSeverityPriority(right.severity) - getSeverityPriority(left.severity));
};

const buildExecutiveSummary = (scan, vulnerabilities) => {
  const totalIssues = vulnerabilities.filter((item) => item.title !== 'No material control gaps detected').length;
  const highCount = vulnerabilities.filter((item) => item.severity === 'High').length;
  const mediumCount = vulnerabilities.filter((item) => item.severity === 'Medium').length;

  const postureLine = scan.riskLevel === 'Low'
    ? 'The assessed target demonstrates a comparatively mature baseline security posture for the tested controls.'
    : scan.riskLevel === 'Medium'
      ? 'The assessed target shows a mixed security posture with notable hardening gaps that should be addressed in the near term.'
      : 'The assessed target presents material security weaknesses that warrant prioritized remediation and leadership attention.';

  const issueLine = totalIssues === 0
    ? 'No major misconfigurations were identified across the evaluated headers and certificate controls.'
    : `${totalIssues} security findings were identified, including ${highCount} high-severity and ${mediumCount} medium-severity issues within the current assessment scope.`;

  const sslLine = scan.sslValid
    ? `SSL/TLS validation is currently successful${typeof scan.sslDaysRemaining === 'number' ? ` with ${formatDaysRemaining(scan.sslDaysRemaining)} remaining before expiry` : ''}.`
    : 'SSL/TLS validation is currently failing or unavailable, which elevates both user trust and service continuity risk.';

  return `${postureLine} ${issueLine} ${sslLine} Immediate focus should center on transport security, browser hardening headers, and operational follow-through on the prioritized recommendations in this report.`;
};

const buildRecommendationPlan = (scan, vulnerabilities) => {
  return vulnerabilities.map((item, index) => ({
    priority: index + 1,
    title: item.title,
    severity: item.severity,
    recommendation: scan.recommendations[index] || item.fix,
    solution: item.fix,
    expectedOutcome: item.impact
  }));
};

const buildFindingsRows = (vulnerabilities) => vulnerabilities.map((item, index) => ({
  priority: String(index + 1),
  severity: { badge: item.severity, appearance: getSeverityAppearance(item.severity) },
  finding: item.title,
  observation: item.description,
  impact: item.impact,
  fix: item.fix
}));

const buildRecommendationRows = (recommendations) => recommendations.map((item) => ({
  priority: String(item.priority),
  severity: { badge: item.severity, appearance: getSeverityAppearance(item.severity) },
  action: item.recommendation,
  solution: item.solution,
  outcome: item.expectedOutcome
}));

const drawHeaderSummaryCards = (doc, scan) => {
  const totalWidth = PAGE.width - PAGE.marginX * 2;
  const gap = 10;
  const cardWidth = (totalWidth - gap * 2) / 3;
  const cardHeight = 56;

  drawMetricCard(doc, PAGE.marginX, doc.y, cardWidth, cardHeight, {
    label: 'Security Score',
    value: `${safeText(scan.securityScore, 0)}/100`,
    meta: scan.securityScore >= 80 ? 'Strong baseline posture' : scan.securityScore >= 50 ? 'Needs targeted hardening' : 'Immediate remediation required',
    valueSize: 18
  });
  drawMetricCard(doc, PAGE.marginX + cardWidth + gap, doc.y, cardWidth, cardHeight, {
    label: 'Risk Level',
    value: safeText(scan.riskLevel, 'Unknown'),
    meta: 'Derived from control checks',
    valueSize: 17
  });
  drawMetricCard(doc, PAGE.marginX + (cardWidth + gap) * 2, doc.y, cardWidth, cardHeight, {
    label: 'HTTPS Status',
    value: scan.https ? 'Enabled' : 'Disabled',
    meta: scan.https ? 'Secure transport detected' : 'Unencrypted transport path detected',
    valueSize: 16
  });
  doc.y += cardHeight + 10;
};

const drawCompactTechnologyTable = (doc, technologies) => {
  drawTable(doc, 'Detected Technologies', [
    { label: 'Technologies', key: 'technologies', width: PAGE.width - PAGE.marginX * 2 }
  ], [{
    technologies: Array.isArray(technologies) && technologies.length > 0 ? technologies.join(', ') : 'No technologies detected'
  }], {
    rowHeight: 20,
    fontSize: 8.4,
    valueFontSize: 8.4,
    lineGap: 1.25
  });
};

const drawPreparedByBlock = (doc, scan) => {
  const width = PAGE.width - PAGE.marginX * 2;
  const blockY = doc.y + 6;
  const rows = [
    'Prepared By:',
    'Amankumar Yadav',
    'Cybersecurity Analyst',
    '',
    `Report Generated: ${formatDateTime(scan.createdAt || new Date())}`,
    '',
    '© 2026 CyberSecure and Team.',
    'All Rights Reserved.'
  ];
  const textHeight = rows.reduce((sum, line) => sum + (line === '' ? 8 : 13), 0) + 18;
  ensureSpace(doc, textHeight, () => {
    doc.addPage();
    drawPageChrome(doc);
    doc.y = PAGE.contentTop;
  });
  addRoundedRect(doc, PAGE.marginX, doc.y, width, textHeight, 10, COLORS.surface, COLORS.border);
  let y = doc.y + 12;
  rows.forEach((line, index) => {
    if (line === '') {
      y += 8;
      return;
    }
    drawText(doc, line, PAGE.marginX + 12, y, {
      size: index === 0 ? 9.5 : index === 1 ? 11 : 8.75,
      color: index === 0 || index >= 6 ? COLORS.accent : COLORS.ink,
      font: index === 0 || index === 1 || index >= 6 ? 'Helvetica-Bold' : 'Helvetica',
      width: width - 24
    });
    y += 13;
  });
  doc.y += textHeight + 6;
};

const finalizePageNumbers = (doc) => {
  const range = doc.bufferedPageRange();
  const pageCount = range.count;
  for (let index = 0; index < pageCount; index += 1) {
    doc.switchToPage(index);
    drawFooter(doc, index + 1, pageCount);
  }
};

const generateScanPdfDocument = (scan) => {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 0,
    bufferPages: true,
    info: {
      Title: `Web Security Assessment Report - ${safeText(scan.normalizedUrl)}`,
      Author: 'CyberSecure and Team',
      Subject: 'Enterprise Security Assessment',
      Keywords: 'cybersecurity, web security, ssl, headers, risk assessment'
    }
  });

  const vulnerabilities = buildVulnerabilities(scan);
  const recommendations = buildRecommendationPlan(scan, vulnerabilities);
  const executiveSummary = buildExecutiveSummary(scan, vulnerabilities);
  const riskPalette = getRiskPalette(scan.riskLevel);

  drawPageChrome(doc);
  doc.y = 86;
  drawText(doc, 'Web Security Assessment Report', PAGE.marginX, doc.y, {
    size: 24,
    color: COLORS.accent,
    font: 'Helvetica-Bold',
    width: 340
  });
  doc.y += 24;
  drawLabel(doc, 'Enterprise Security Assessment', PAGE.marginX, doc.y, {
    size: 10,
    color: COLORS.muted,
    font: 'Helvetica-Bold'
  });
  doc.y += 18;

  addRoundedRect(doc, PAGE.marginX, doc.y, PAGE.width - PAGE.marginX * 2, 108, 10, COLORS.surface, COLORS.border);
  drawLabel(doc, 'Security Score', PAGE.marginX + 16, doc.y + 14, {
    size: 9,
    color: COLORS.accent,
    font: 'Helvetica-Bold'
  });
  drawText(doc, `${safeText(scan.securityScore, 0)}/100`, PAGE.marginX + 16, doc.y + 28, {
    size: 30,
    color: COLORS.ink,
    font: 'Helvetica-Bold',
    width: 140
  });
  drawBadge(doc, PAGE.marginX + 16, doc.y + 68, safeText(scan.riskLevel, 'Unknown'), riskPalette, 96);

  drawTable(doc, 'Cover Details', [
    { label: 'Field', key: 'field', width: 112 },
    { label: 'Value', key: 'value', width: 255 }
  ], [
    { field: 'Target URL', value: safeText(scan.normalizedUrl) },
    { field: 'Scan Date', value: formatDate(scan.createdAt || new Date()) },
    { field: 'Scan Time', value: formatTime(scan.createdAt || new Date()) },
    { field: 'Report ID', value: safeText(scan._id, safeText(scan.id, 'N/A')) },
    { field: 'Generated On', value: formatDateTime(scan.createdAt || new Date()) }
  ], {
    x: PAGE.marginX + 170,
    width: PAGE.width - PAGE.marginX * 2 - 186,
    title: false,
    headerHeight: 20,
    rowHeight: 17,
    fontSize: 8,
    valueFontSize: 8,
    cellPaddingX: 7,
    cellPaddingY: 4
  });
  doc.y = Math.max(doc.y, 290);
  drawParagraphCard(doc, 'Executive Snapshot', `${safeText(getHost(scan))} was assessed for HTTPS posture, core security headers, SSL/TLS certificate health, and exposed technology indicators. The current risk posture is rated ${safeText(scan.riskLevel, 'Unknown')} with a security score of ${safeText(scan.securityScore, 0)}/100.`);

  doc.addPage();
  drawPageChrome(doc);
  doc.y = PAGE.contentTop;
  drawSectionHeading(doc, 'Executive Summary', 'Compact assessment overview with all core scan data preserved.');
  drawParagraphCard(doc, 'Assessment Overview', executiveSummary);
  drawHeaderSummaryCards(doc, scan);

  drawTable(doc, 'Scan Details', [
    { label: 'Control', key: 'control', width: 152 },
    { label: 'Value', key: 'value', width: 363 }
  ], [
    { control: 'Target URL', value: safeText(scan.normalizedUrl) },
    { control: 'Original Input', value: safeText(scan.url) },
    { control: 'Assessment Date', value: formatDate(scan.createdAt || new Date()) },
    { control: 'HTTPS Enabled', value: formatBoolean(scan.https, 'Yes', 'No') },
    { control: 'Risk Rating', value: safeText(scan.riskLevel) },
    { control: 'PDF Generated', value: formatBoolean(scan.pdfGenerated) }
  ], {
    rowHeight: 19,
    fontSize: 8.4,
    valueFontSize: 8.4
  });

  drawTable(doc, 'SSL Summary', [
    { label: 'Metric', key: 'metric', width: 172 },
    { label: 'Result', key: 'result', width: 343 }
  ], [
    { metric: 'Certificate Valid', result: formatBoolean(scan.sslValid) },
    { metric: 'Issuer', result: safeText(scan.sslIssuer, 'Unavailable') },
    { metric: 'Valid From', result: formatDate(scan.sslValidFrom) },
    { metric: 'Valid To', result: formatDate(scan.sslValidTo) },
    { metric: 'Days Remaining', result: formatDaysRemaining(scan.sslDaysRemaining) },
    { metric: 'Validation Notes', result: safeText(scan.sslError, scan.sslValid ? 'No SSL errors detected.' : 'Certificate validation unavailable.') }
  ], {
    rowHeight: 19,
    fontSize: 8.4,
    valueFontSize: 8.4
  });

  drawTable(doc, 'Security Headers', [
    { label: 'Header', key: 'header', width: 182 },
    { label: 'Status', key: 'status', width: 90 },
    { label: 'Observed Value', key: 'value', width: 243 }
  ], [
    {
      header: 'Content-Security-Policy',
      status: { badge: getStatusAppearance(Boolean(scan.contentSecurityPolicy)).label, appearance: getStatusAppearance(Boolean(scan.contentSecurityPolicy)) },
      value: safeText(scan.contentSecurityPolicy, 'Missing')
    },
    {
      header: 'X-Frame-Options',
      status: { badge: getStatusAppearance(Boolean(scan.xFrameOptions)).label, appearance: getStatusAppearance(Boolean(scan.xFrameOptions)) },
      value: safeText(scan.xFrameOptions, 'Missing')
    },
    {
      header: 'Strict-Transport-Security',
      status: { badge: getStatusAppearance(Boolean(scan.strictTransportSecurity)).label, appearance: getStatusAppearance(Boolean(scan.strictTransportSecurity)) },
      value: safeText(scan.strictTransportSecurity, 'Missing')
    },
    {
      header: 'X-Content-Type-Options',
      status: { badge: getStatusAppearance(Boolean(scan.xContentTypeOptions)).label, appearance: getStatusAppearance(Boolean(scan.xContentTypeOptions)) },
      value: safeText(scan.xContentTypeOptions, 'Missing')
    }
  ], {
    rowHeight: 19,
    fontSize: 8,
    valueFontSize: 8.35
  });

  drawCompactTechnologyTable(doc, scan.technologies);

  if (scan.whoisInfo) {
    drawTable(doc, 'Domain Intelligence', [
      { label: 'Attribute', key: 'attribute', width: 152 },
      { label: 'Value', key: 'value', width: 363 }
    ], [
      { attribute: 'Domain', value: safeText(scan.whoisInfo.domain, 'Unknown') },
      { attribute: 'Registrar', value: safeText(scan.whoisInfo.registrar, 'Unknown') },
      { attribute: 'Created', value: formatDate(scan.whoisInfo.createdAt) },
      { attribute: 'Expires', value: formatDate(scan.whoisInfo.expiresAt) },
      { attribute: 'Age', value: scan.whoisInfo.ageDays ? `${scan.whoisInfo.ageDays} days` : 'Unknown' },
      { attribute: 'Country', value: safeText(scan.whoisInfo.country, 'Unknown') },
      { attribute: 'Name Servers', value: Array.isArray(scan.whoisInfo.nameServers) && scan.whoisInfo.nameServers.length ? scan.whoisInfo.nameServers.join(', ') : 'Unavailable' }
    ], {
      rowHeight: 19,
      fontSize: 8.35,
      valueFontSize: 8.35
    });
  }

  doc.addPage();
  drawPageChrome(doc);
  doc.y = PAGE.contentTop;
  drawSectionHeading(doc, 'Detailed Findings', 'Compact finding register with observation, impact, and recommended fix.');
  drawTable(doc, 'Findings Register', [
    { label: '#', key: 'priority', width: 24 },
    { label: 'Severity', key: 'severity', width: 72 },
    { label: 'Finding', key: 'finding', width: 112 },
    { label: 'Observation', key: 'observation', width: 122 },
    { label: 'Impact', key: 'impact', width: 92 },
    { label: 'Recommended Fix', key: 'fix', width: 93 }
  ], buildFindingsRows(vulnerabilities), {
    rowHeight: 30,
    fontSize: 7.45,
    valueFontSize: 7.8,
    lineGap: 1.1,
    cellPaddingX: 6,
    cellPaddingY: 4
  });

  doc.addPage();
  drawPageChrome(doc);
  doc.y = PAGE.contentTop;
  drawSectionHeading(doc, 'Prioritized Recommendations', 'All recommendations consolidated into a single implementation table.');
  drawTable(doc, 'Recommendation Plan', [
    { label: '#', key: 'priority', width: 22 },
    { label: 'Severity', key: 'severity', width: 68 },
    { label: 'Priority Action', key: 'action', width: 146 },
    { label: 'Implementation Guidance', key: 'solution', width: 144 },
    { label: 'Expected Outcome', key: 'outcome', width: 135 }
  ], buildRecommendationRows(recommendations), {
    rowHeight: 30,
    fontSize: 7.45,
    valueFontSize: 7.75,
    lineGap: 1.1,
    cellPaddingX: 6,
    cellPaddingY: 4
  });

  drawPreparedByBlock(doc, scan);
  finalizePageNumbers(doc);

  return doc;
};

module.exports = {
  generateScanPdfDocument
};
