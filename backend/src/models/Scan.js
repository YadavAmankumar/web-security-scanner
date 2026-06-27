const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    normalizedUrl: { type: String, required: true, trim: true },
    https: { type: Boolean, required: true },
    contentSecurityPolicy: { type: String, default: null },
    xFrameOptions: { type: String, default: null },
    strictTransportSecurity: { type: String, default: null },
    xContentTypeOptions: { type: String, default: null },
    sslValid: { type: Boolean, required: true },
    sslIssuer: { type: String, default: null },
    sslValidFrom: { type: Date, default: null },
    sslValidTo: { type: Date, default: null },
    sslDaysRemaining: { type: Number, default: 0 },
    sslError: { type: String, default: null },
    securityScore: { type: Number, required: true },
    riskLevel: { type: String, required: true, enum: ['Low', 'Medium', 'High'] },
    recommendations: { type: [String], default: [] },
    whoisInfo: { type: mongoose.Schema.Types.Mixed, default: null },
    technologies: { type: [String], default: [] },
    comparisonHistory: {
      type: [
        {
          comparedAt: { type: Date, default: Date.now },
          otherScanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Scan' },
          scoreDelta: Number,
          riskLevelFrom: String,
          riskLevelTo: String
        }
      ],
      default: []
    },
    pdfGenerated: { type: Boolean, default: false },
    analyticsData: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Scan', scanSchema);
