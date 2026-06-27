/**
 * Back Button Navigation Handler
 * Provides history-aware back navigation with fallback redirect
 */

document.addEventListener('DOMContentLoaded', () => {
  const backBtn = document.getElementById('back-btn');
  
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        // Default fallback based on current page
        const currentPath = window.location.pathname;
        if (currentPath.includes('/report')) {
          window.location.href = '/history';
        } else {
          window.location.href = '/';
        }
      }
    });
  }
});
