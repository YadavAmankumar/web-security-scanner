const reportDetail = document.getElementById('report-detail');
const toastContainer = document.getElementById('toast-container');
const downloadPdfButton = document.getElementById('download-pdf');

const showToast = (message, variant = 'success') => {
  const toast = document.createElement('div');
  toast.className = `toast ${variant}`;
  toast.innerHTML = `<strong>${variant === 'error' ? 'Error' : 'Success'}</strong><p>${message}</p>`;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 4200);
};

const formatDate = (value) => (value ? new Date(value).toLocaleString() : 'N/A');

const renderReport = (scan) => {
  const riskClass = scan.riskLevel === 'Low' ? 'badge-low' : scan.riskLevel === 'Medium' ? 'badge-medium' : 'badge-high';
  reportDetail.innerHTML = `
    <article class="card">
      <h3>Report for ${scan.normalizedUrl}</h3>
      <p><strong>Security Score:</strong> ${scan.securityScore}/100</p>
      <span class="badge ${riskClass}">${scan.riskLevel} Risk</span>
      <p>Scanned on ${formatDate(scan.createdAt)}</p>
    </article>
    <article class="card">
      <h3>Security Headers</h3>
      <ul class="card-list">
        <li><span>HTTPS</span><span>${scan.https ? 'Enabled' : 'Disabled'}</span></li>
        <li><span>Content-Security-Policy</span><span>${scan.contentSecurityPolicy ? 'Yes' : 'No'}</span></li>
        <li><span>X-Frame-Options</span><span>${scan.xFrameOptions ? scan.xFrameOptions : 'Missing'}</span></li>
        <li><span>Strict-Transport-Security</span><span>${scan.strictTransportSecurity ? 'Yes' : 'No'}</span></li>
        <li><span>X-Content-Type-Options</span><span>${scan.xContentTypeOptions ? scan.xContentTypeOptions : 'Missing'}</span></li>
      </ul>
    </article>
    <article class="card">
      <h3>SSL Details</h3>
      <ul class="card-list">
        <li><span>Valid</span><span>${scan.sslValid ? 'Yes' : 'No'}</span></li>
        <li><span>Issuer</span><span>${scan.sslIssuer || 'Unavailable'}</span></li>
        <li><span>Valid From</span><span>${formatDate(scan.sslValidFrom)}</span></li>
        <li><span>Valid To</span><span>${formatDate(scan.sslValidTo)}</span></li>
        <li><span>Days Remaining</span><span>${scan.sslDaysRemaining}</span></li>
      </ul>
    </article>
    <article class="card">
      <h3>WHOIS Information</h3>
      <ul class="card-list">
        <li><span>Domain</span><span>${scan.whoisInfo?.domain || 'N/A'}</span></li>
        <li><span>Registrar</span><span>${scan.whoisInfo?.registrar || 'N/A'}</span></li>
        <li><span>Created</span><span>${formatDate(scan.whoisInfo?.createdAt)}</span></li>
        <li><span>Expires</span><span>${formatDate(scan.whoisInfo?.expiresAt)}</span></li>
        <li><span>Age</span><span>${scan.whoisInfo?.ageDays || 'N/A'} days</span></li>
        <li><span>Country</span><span>${scan.whoisInfo?.country || 'N/A'}</span></li>
      </ul>
    </article>
    <article class="card">
      <h3>Detected Technologies</h3>
      <ul class="card-list">
        ${scan.technologies && scan.technologies.length > 0 ? scan.technologies.map((tech) => `<li>${tech}</li>`).join('') : '<li>None detected</li>'}
      </ul>
    </article>
    <article class="card">
      <h3>Recommendations</h3>
      <ul class="card-list">
        ${scan.recommendations.map((item) => `<li>${item}</li>`).join('')}
      </ul>
    </article>
  `;
};

const downloadPdf = async (scanId) => {
  try {
    const response = await fetch(`/api/scans/${scanId}/pdf`);
    if (!response.ok) {
      const result = await response.json();
      showToast(result.message || 'Unable to download PDF.', 'error');
      return;
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `scan-report-${scanId}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    showToast(error.message || 'PDF download failed.', 'error');
  }
};

const loadReport = async () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id) {
    reportDetail.innerHTML = '<p>Scan ID is missing from the URL.</p>';
    return;
  }

  try {
    const response = await fetch(`/api/scans/${id}`);
    const result = await response.json();
    if (!response.ok) {
      reportDetail.innerHTML = `<p>${result.message || 'Unable to load report.'}</p>`;
      return;
    }
    renderReport(result.data);
  } catch (error) {
    reportDetail.innerHTML = '<p>Unable to load report at this time.</p>';
    showToast(error.message || 'Unable to fetch report.', 'error');
  }
};

window.addEventListener('DOMContentLoaded', () => {
  loadReport();
  downloadPdfButton?.addEventListener('click', async () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id) {
      await downloadPdf(id);
    }
  });
});
