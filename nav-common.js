// Common navigation script - loads on all pages
// This ensures consistent navigation and login state across all pages
// Note: This script defers to script.js functions (updateNavForLoggedIn, checkLoginStatus)
// It only handles updateActiveNav which is safe to run independently

document.addEventListener('DOMContentLoaded', function() {
  // Wait a bit for script.js to load and initialize
  setTimeout(function() {
    // If script.js functions are available, use them
    if (typeof checkLoginStatus === 'function') {
      checkLoginStatus();
    } else if (typeof updateNavForLoggedIn === 'function') {
      updateNavForLoggedIn();
    }
    
    // Update active nav item (this is safe to run independently)
    updateActiveNav();
  }, 100);
});

function updateActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-menu a').forEach(link => {
    link.classList.remove('active');
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

