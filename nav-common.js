// Common navigation script - loads on all pages
// This ensures consistent navigation and login state across all pages

document.addEventListener('DOMContentLoaded', function() {
  // Update navigation based on login status
  updateNavigation();
  
  // Update active nav item
  updateActiveNav();
});

function updateNavigation() {
  const navActions = document.getElementById('nav-actions');
  if (!navActions) return;
  
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
  
  if (isLoggedIn && currentUser) {
    const cartBadge = document.getElementById('cart-badge');
    const cartCount = JSON.parse(localStorage.getItem('cart') || '[]').reduce((sum, item) => sum + item.quantity, 0);
    
    navActions.innerHTML = `
      <div class="cart-icon-container" onclick="toggleCart()">
        <span class="cart-icon">🛒</span>
        <span class="cart-badge" id="cart-badge">${cartCount}</span>
      </div>
      <div class="user-menu-container">
        <div class="user-avatar" onclick="toggleUserMenu()">
          <span>${currentUser.initials}</span>
        </div>
        <div class="user-dropdown" id="user-dropdown">
          <a href="mon-compte.html">Mon compte</a>
          <a href="#" onclick="handleLogout(); return false;">Déconnexion</a>
        </div>
      </div>
    `;
  } else {
    navActions.innerHTML = `
      <div class="cart-icon-container" onclick="toggleCart()">
        <span class="cart-icon">🛒</span>
        <span class="cart-badge" id="cart-badge">0</span>
      </div>
      <div id="user-menu" class="user-menu-container">
        <a href="index.html#login-modal" class="btn-login">Se connecter</a>
        <a href="index.html#signup-modal" class="btn-signup">Créer un compte</a>
      </div>
    `;
  }
}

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

