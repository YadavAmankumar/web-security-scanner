const historyList = document.getElementById('history-list');
const toastContainer = document.getElementById('toast-container');

const showToast = (message, variant = 'success') => {
  const toast = document.createElement('div');
  toast.className = `toast ${variant}`;
  toast.innerHTML = `<strong>${variant === 'error' ? 'Error' : 'Success'}</strong><p>${message}</p>`;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 4200);
};

const createScanCard = (scan) => {
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <h3>${scan.normalizedUrl}</h3>
    <p>Status: <strong>${scan.riskLevel} Risk</strong> • Score: <strong>${scan.securityScore}/100</strong></p>
    <ul class="card-list">
      <li><span>HTTPS</span><span>${scan.https ? 'Yes' : 'No'}</span></li>
      <li><span>SSL valid</span><span>${scan.sslValid ? 'Yes' : 'No'}</span></li>
      <li><span>Saved</span><span>${new Date(scan.createdAt).toLocaleString()}</span></li>
    </ul>
    <div class="button-row">
      <a href="/report?id=${scan._id}">View detail</a>
      <button type="button" data-id="${scan._id}">Delete</button>
    </div>
  `;

  const deleteButton = card.querySelector('button');
  deleteButton.addEventListener('click', async () => {
    if (!confirm('Delete this scan report permanently?')) {
      return;
    }

    try {
      const response = await fetch(`/api/scans/${scan._id}`, {
        method: 'DELETE'
      });
      const result = await response.json();
      if (!response.ok) {
        showToast(result.message || 'Unable to delete the report.', 'error');
        return;
      }
      showToast('Report deleted successfully.');
      loadHistory();
    } catch (error) {
      showToast(error.message || 'Delete request failed.', 'error');
    }
  });

  return card;
};

const loadHistory = async () => {
  historyList.innerHTML = '<div class="spinner"></div>';
  try {
    const response = await fetch('/api/scans');
    const result = await response.json();
    if (!response.ok) {
      historyList.innerHTML = '<p>Unable to load scan history.</p>';
      return;
    }
    if (!result.data || result.data.length === 0) {
      historyList.innerHTML = '<p>No saved scan reports yet. Run a scan from the dashboard first.</p>';
      return;
    }
    historyList.innerHTML = '';
    result.data.forEach((scan) => historyList.appendChild(createScanCard(scan)));
  } catch (error) {
    historyList.innerHTML = '<p>Unable to load scan history.</p>';
  }
};

window.addEventListener('DOMContentLoaded', loadHistory);
