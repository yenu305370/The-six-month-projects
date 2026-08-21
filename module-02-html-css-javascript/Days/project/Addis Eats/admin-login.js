/**
 * Admin Authentication Logic
 */
document.addEventListener('DOMContentLoaded', () => {
  // If already logged in, redirect directly to dashboard
  if (sessionStorage.getItem('adminLoggedIn') === 'true') {
    window.location.href = 'admin-dashboard.html';
    return;
  }

  const form = document.getElementById('adminLoginForm');
  const errorBanner = document.getElementById('loginError');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('adminUsername').value.trim();
    const pass = document.getElementById('adminPassword').value.trim();

    // Standard demo credentials
    if (user === 'admin' && pass === 'admin123') {
      sessionStorage.setItem('adminLoggedIn', 'true');
      window.location.href = 'admin-dashboard.html';
    } else {
      errorBanner.style.display = 'block';
    }
  });
});