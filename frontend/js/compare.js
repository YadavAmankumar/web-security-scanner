const scanASelect = document.getElementById('scan-a');
const scanBSelect = document.getElementById('scan-b');
const compareForm = document.getElementById('compare-form');
const compareResults = document.getElementById('compare-results');
const toastContainer = document.getElementById('toast-container');

const showToast = (message, variant = 'success') => {
  const toast = document.createElement('div');
  toast.className = `toast ${variant}`;
  toast.innerHTML = `<strong>${variant === 'error' ? 'Error' : 'Success'}</strong><p>${message}</p>`;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 4200);
};

const createOption = (scan) => {
  const option = document.createElement('option');
  option.value = scan._id;
  option.textContent = `${scan.normalizedUrl} (${new Date(scan.createdAt).toLocaleDateString()})`;
  return option;
};

const renderComparison = (data) => {
  compareResults.innerHTML = `
    <article class="card">
      <h3>Security Improvement</h3>
      <p><strong>Score Delta:</strong> ${data.improvement.scoreDelta > 0 ? '+' : ''}${data.improvement.scoreDelta}</p>
      <p><strong>Risk Change:</strong> ${data.improvement.riskDelta}</p>
      <p><strong>Headers Added:</strong> ${data.improvement.headersAdded.length ? data.improvement.headersAdded.join(', ') : 'None'}</p>
    </article>
    <article class="card">
      <h3>Scan A</h3>
      <ul class="card-list">
        <li><span>URL</span><span>${data.scanA.url}</span></li>
        <li><span>Score</span><span>${data.scanA.score}</span></li>
        <li><span>Risk</span><span>${data.scanA.riskLevel}</span></li>
        <li><span>SSL Valid</span><span>${data.scanA.sslValid ? 'Yes' : 'No'}</span></li>
      </ul>
    </article>
    <article class="card">
      <h3>Scan B</h3>
      <ul class="card-list">
        <li><span>URL</span><span>${data.scanB.url}</span></li>
        <li><span>Score</span><span>${data.scanB.score}</span></li>
        <li><span>Risk</span><span>${data.scanB.riskLevel}</span></li>
        <li><span>SSL Valid</span><span>${data.scanB.sslValid ? 'Yes' : 'No'}</span></li>
      </ul>
    </article>
  `;
};

const loadScans = async () => {
  try {
    const response = await fetch('/api/scans');
    const result = await response.json();
    if (!response.ok) {
      showToast(result.message || 'Unable to load reports.', 'error');
      return;
    }
    scanASelect.innerHTML = '<option value="">Select Scan A</option>';
    scanBSelect.innerHTML = '<option value="">Select Scan B</option>';
    result.data.forEach((scan) => {
      scanASelect.appendChild(createOption(scan));
      scanBSelect.appendChild(createOption(scan));
    });
  } catch (error) {
    showToast(error.message || 'Unable to fetch scan history.', 'error');
  }
};

compareForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const scanA = scanASelect.value;
  const scanB = scanBSelect.value;
  if (!scanA || !scanB || scanA === scanB) {
    showToast('Please select two different reports to compare.', 'error');
    return;
  }

  try {
    const response = await fetch(`/api/scans/compare/${scanA}/${scanB}`);
    const result = await response.json();
    if (!response.ok) {
      showToast(result.message || 'Unable to compare the selected reports.', 'error');
      return;
    }
    renderComparison(result.data);
  } catch (error) {
    showToast(error.message || 'Compare request failed.', 'error');
  }
});

window.addEventListener('DOMContentLoaded', loadScans);
