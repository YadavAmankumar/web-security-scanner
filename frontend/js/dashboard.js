const totalScansEl = document.getElementById('total-scans');
const averageScoreEl = document.getElementById('average-score');
const highRiskEl = document.getElementById('high-risk-count');
const mediumRiskEl = document.getElementById('medium-risk-count');
const lowRiskEl = document.getElementById('low-risk-count');
const toastContainer = document.getElementById('toast-container');

const showToast = (message, variant = 'success') => {
  const toast = document.createElement('div');
  toast.className = `toast ${variant}`;
  toast.innerHTML = `<strong>${variant === 'error' ? 'Error' : 'Success'}</strong><p>${message}</p>`;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 4200);
};

const renderCharts = (data) => {
  const riskPieCtx = document.getElementById('risk-pie').getContext('2d');
  const scoreTrendCtx = document.getElementById('score-trend').getContext('2d');
  const topDomainsCtx = document.getElementById('top-domains').getContext('2d');
  const monthlyCtx = document.getElementById('monthly-chart').getContext('2d');

  new Chart(riskPieCtx, {
    type: 'pie',
    data: {
      labels: ['Low', 'Medium', 'High'],
      datasets: [
        {
          data: [data.riskDistribution.Low, data.riskDistribution.Medium, data.riskDistribution.High],
          backgroundColor: ['#22c55e', '#f59e0b', '#ef4444']
        }
      ]
    },
    options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
  });

  new Chart(scoreTrendCtx, {
    type: 'line',
    data: {
      labels: data.scoreTrend.map((point) => point.date),
      datasets: [
        {
          label: 'Security Score',
          data: data.scoreTrend.map((point) => point.score),
          borderColor: '#60a5fa',
          backgroundColor: 'rgba(96, 165, 250, 0.2)',
          tension: 0.3,
          fill: true
        }
      ]
    },
    options: { responsive: true }
  });

  new Chart(topDomainsCtx, {
    type: 'bar',
    data: {
      labels: data.topDomains.map((domain) => domain.domain),
      datasets: [
        {
          label: 'Scan count',
          data: data.topDomains.map((domain) => domain.count),
          backgroundColor: '#818cf8'
        }
      ]
    },
    options: { responsive: true }
  });

  new Chart(monthlyCtx, {
    type: 'bar',
    data: {
      labels: data.monthlyCount.map((item) => item.month),
      datasets: [
        {
          label: 'Monthly scans',
          data: data.monthlyCount.map((item) => item.count),
          backgroundColor: '#38bdf8'
        }
      ]
    },
    options: { responsive: true }
  });
};

const loadDashboard = async () => {
  try {
    const response = await fetch('/api/analytics/dashboard');
    const result = await response.json();

    if (!response.ok) {
      showToast(result.message || 'Unable to load analytics data.', 'error');
      return;
    }

    const data = result.data;
    totalScansEl.textContent = data.totalScans;
    averageScoreEl.textContent = data.averageScore;
    highRiskEl.textContent = data.riskDistribution.High;
    mediumRiskEl.textContent = data.riskDistribution.Medium;
    lowRiskEl.textContent = data.riskDistribution.Low;

    renderCharts(data);
  } catch (error) {
    showToast(error.message || 'Unable to fetch analytics.', 'error');
  }
};

window.addEventListener('DOMContentLoaded', loadDashboard);
