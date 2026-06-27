const scanForm = document.getElementById('scan-form');
const siteUrl = document.getElementById('site-url');
const scanOutput = document.getElementById('scan-output');
const loader = document.getElementById('loader');
const toastContainer = document.getElementById('toast-container');

const showToast = (message, variant = 'success') => {
  const toast = document.createElement('div');
  toast.className = `toast ${variant}`;
  toast.innerHTML = `<strong>${variant === 'error' ? 'Error' : 'Success'}</strong><p>${message}</p>`;

  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 4200);
};

const renderScanResult = (scan) => {
  const statusClass = scan.riskLevel === 'Low' ? 'badge-low' : scan.riskLevel === 'Medium' ? 'badge-medium' : 'badge-high';
  scanOutput.innerHTML = `
    <article class="card">
      <h3>Security Score</h3>
      <p class="large-text">${scan.securityScore} / 100</p>
      <span class="badge ${statusClass}">${scan.riskLevel} Risk</span>
      <div class="button-row">
        <a href="/history">View History</a>
        <a href="/report?id=${scan._id}">View Report</a>
      </div>
    </article>
    <article class="card">
      <h3>Protocol & Headers</h3>
      <ul class="card-list">
        <li><strong>HTTPS</strong><span>${scan.https ? 'Enabled' : 'Disabled'}</span></li>
        <li><strong>CSP</strong><span>${scan.contentSecurityPolicy ? 'Present' : 'Missing'}</span></li>
        <li><strong>X-Frame-Options</strong><span>${scan.xFrameOptions ? scan.xFrameOptions : 'Missing'}</span></li>
        <li><strong>HSTS</strong><span>${scan.strictTransportSecurity ? 'Present' : 'Missing'}</span></li>
        <li><strong>X-Content-Type-Options</strong><span>${scan.xContentTypeOptions ? scan.xContentTypeOptions : 'Missing'}</span></li>
      </ul>
    </article>
    <article class="card">
      <h3>SSL Certificate</h3>
      <ul class="card-list">
        <li><strong>Valid</strong><span>${scan.sslValid ? 'Yes' : 'No'}</span></li>
        <li><strong>Issuer</strong><span>${scan.sslIssuer || 'Unavailable'}</span></li>
        <li><strong>Expires In</strong><span>${scan.sslDaysRemaining} days</span></li>
        <li><strong>Valid From</strong><span>${scan.sslValidFrom ? new Date(scan.sslValidFrom).toLocaleDateString() : 'N/A'}</span></li>
        <li><strong>Valid Until</strong><span>${scan.sslValidTo ? new Date(scan.sslValidTo).toLocaleDateString() : 'N/A'}</span></li>
      </ul>
    </article>
    <article class="card">
      <h3>Recommendations</h3>
      <ul class="card-list">
        ${scan.recommendations.map((recommendation) => `<li>${recommendation}</li>`).join('')}
      </ul>
    </article>
  `;
};

const setLoading = (isLoading) => {
  loader.classList.toggle('hidden', !isLoading);
  scanOutput.classList.toggle('opacity-50', isLoading);
};

scanForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const url = siteUrl.value.trim();
  if (!url) {
    showToast('Please enter a valid URL before scanning.', 'error');
    return;
  }

  setLoading(true);
  scanOutput.innerHTML = '';

  try {
    const response = await fetch('/api/scans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });

    const result = await response.json();

    if (!response.ok) {
      showToast(result.message || 'Unable to scan URL. Check your input and try again.', 'error');
      return;
    }

    renderScanResult(result.data);
    showToast('Scan completed successfully. Review the results below.');
  } catch (error) {
    showToast(error.message || 'Unable to complete the scan. Please try again.', 'error');
  } finally {
    setLoading(false);
  }
});
