// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// Currency conversion: 1 EUR = 3.3 TND (Tunisian Dinar)
const EUR_TO_TND = 3.3;

function convertToTND(euros) {
  return Math.round(euros * EUR_TO_TND);
}

function formatPrice(price) {
  if (price === 0) return 'Gratuit';
  return convertToTND(price) + ' TND';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  updateCartBadge();
  updateCartDisplay();
  checkLoginStatus();
  initializeSearch();
  initializeValidation();
  updateActiveNav();
  loadDocuments();
  updateVisitorStats();
  loadCommunityOnPageLoad();
  updateVisitorProfileIcon();
  
  // Initialize account page if on mon-compte.html
  if (window.location.pathname.includes('mon-compte.html')) {
    loadAccountData();
  }
});

// Load account data for mon-compte page
function loadAccountData() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
  
  if (currentUser) {
    // Update profile form with user data
    const nameInput = document.querySelector('#profile-tab input[type="text"]');
    const emailInput = document.querySelector('#profile-tab input[type="email"]');
    
    if (nameInput) nameInput.value = currentUser.name || 'Utilisateur';
    if (emailInput) emailInput.value = currentUser.email || '';
    
    // Update stats from localStorage
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const purchases = JSON.parse(localStorage.getItem('purchases')) || [];
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    const uploads = JSON.parse(localStorage.getItem('uploads')) || [];
    
    // Update stat numbers
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length >= 4) {
      statNumbers[0].textContent = purchases.length || 0;
      statNumbers[1].textContent = uploads.length || 0;
      statNumbers[2].textContent = favorites.length || 0;
      statNumbers[3].textContent = '4.8';
    }
    
    // Load history
    loadHistory(purchases);
    loadFavorites(favorites);
    loadUploads(uploads);
  } else {
    // User not logged in - show message but allow access
    showNotification('Vous n\'êtes pas connecté. Vous pouvez toujours consulter cette page.', 'info');
  }
}

function loadHistory(purchases) {
  const historyList = document.querySelector('#history-tab .history-list');
  if (historyList && purchases.length > 0) {
    historyList.innerHTML = purchases.map(purchase => `
      <div class="history-item">
        <div class="history-icon">📚</div>
        <div class="history-info">
          <h3>${purchase.title}</h3>
          <p>Acheté le ${new Date(purchase.date).toLocaleDateString('fr-FR')}</p>
        </div>
        <div class="history-price">${formatPrice(purchase.price)}</div>
      </div>
    `).join('');
  }
}

function loadFavorites(favorites) {
  const favoritesList = document.querySelector('#favorites-tab .favorites-list');
  if (favoritesList && favorites.length > 0) {
    favoritesList.innerHTML = favorites.map(fav => `
      <div class="favorite-item">
        <div class="favorite-icon">⭐</div>
        <div class="favorite-info">
          <h3>${fav.title}</h3>
          <p>${fav.category}</p>
        </div>
        <button class="btn-remove-favorite" onclick="removeFavorite(${fav.id})">Retirer</button>
      </div>
    `).join('');
  }
}

function loadUploads(uploads) {
  const uploadsList = document.querySelector('#uploads-tab .uploads-list');
  if (uploadsList && uploads.length > 0) {
    uploadsList.innerHTML = uploads.map(upload => `
      <div class="upload-item">
        <div class="upload-icon">📄</div>
        <div class="upload-info">
          <h3>${upload.name}</h3>
          <p>Déposé le ${new Date(upload.date).toLocaleDateString('fr-FR')}</p>
        </div>
        <div class="upload-actions">
          <button class="btn-edit" onclick="editUpload(${upload.id})">✏️ Modifier</button>
          <button class="btn-delete" onclick="deleteUpload(${upload.id})">🗑️ Supprimer</button>
        </div>
      </div>
    `).join('');
  }
}

function removeFavorite(id) {
  let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
  favorites = favorites.filter(fav => fav.id !== id);
  localStorage.setItem('favorites', JSON.stringify(favorites));
  loadFavorites(favorites);
  showNotification('Favori retiré');
}

function editUpload(id) {
  showNotification('Fonctionnalité de modification à venir');
}

function deleteUpload(id) {
  if (confirm('Êtes-vous sûr de vouloir supprimer ce document ?')) {
    let uploads = JSON.parse(localStorage.getItem('uploads')) || [];
    uploads = uploads.filter(upload => upload.id !== id);
    localStorage.setItem('uploads', JSON.stringify(uploads));
    loadUploads(uploads);
    showNotification('Document supprimé');
  }
}

// Update active navigation based on current page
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

// Check login status and update UI
function checkLoginStatus() {
  // Reload from localStorage
  isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
  
  // Always update navigation (for both logged in and logged out states)
  updateNavForLoggedIn();
}

// Validation functions
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePassword(password) {
  return password.length >= 8;
}

function showError(elementId, message) {
  const errorElement = document.getElementById(elementId);
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.style.display = 'block';
  }
}

function hideError(elementId) {
  const errorElement = document.getElementById(elementId);
  if (errorElement) {
    errorElement.textContent = '';
    errorElement.style.display = 'none';
  }
}

function initializeValidation() {
  // Email validation for signup
  const signupEmail = document.getElementById('signup-email');
  if (signupEmail) {
    signupEmail.addEventListener('blur', function() {
      if (this.value && !validateEmail(this.value)) {
        showError('signup-email-error', 'Veuillez entrer une adresse email valide (ex: nom@etu.univ.fr)');
      } else {
        hideError('signup-email-error');
      }
    });
  }

  // Password validation for signup
  const signupPassword = document.getElementById('signup-password');
  if (signupPassword) {
    signupPassword.addEventListener('blur', function() {
      if (this.value && !validatePassword(this.value)) {
        showError('signup-password-error', 'Le mot de passe doit contenir au moins 8 caractères');
      } else {
        hideError('signup-password-error');
      }
    });
  }

  // Email validation for login
  const loginEmail = document.getElementById('login-email');
  if (loginEmail) {
    loginEmail.addEventListener('blur', function() {
      if (this.value && !validateEmail(this.value)) {
        showError('login-email-error', 'Veuillez entrer une adresse email valide');
      } else {
        hideError('login-email-error');
      }
    });
  }
}

// Purchase handler - checks if user is logged in only for free downloads and exchanges
function handlePurchase(id, title, price) {
  // If free resource, login required for download
  if (price === 0) {
    if (!isLoggedIn || !currentUser) {
      showNotification('Veuillez vous connecter pour télécharger cette ressource gratuite', 'warning');
      openModal('login-modal');
      return false;
    }
    
    // Track download for visitor stats
    const downloads = JSON.parse(localStorage.getItem('visitorDownloads')) || [];
    downloads.push({ id, title, date: new Date().toISOString() });
    localStorage.setItem('visitorDownloads', JSON.stringify(downloads));
    updateVisitorStats();
    
    showNotification(`Téléchargement de "${title}" démarré !`);
    return true;
  }

  // For paid resources, can add to cart without login (login required only at checkout)
  addToCart(id, title, price);
  return true;
}

// Cart functions - visitors can add to cart, login required only at checkout
function addToCart(id, title, price) {
  const existingItem = cart.find(item => item.id === id);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id, title, price, quantity: 1 });
  }
  
  saveCart();
  updateCartBadge();
  updateCartDisplay();
  
  // Show notification
  showNotification(`${title} ajouté au panier !`);
  updateCartBottomBar();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  updateCartBadge();
  updateCartDisplay();
  updateCartBottomBar();
}

function updateQuantity(id, change) {
  const item = cart.find(item => item.id === id);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(id);
    } else {
      saveCart();
      updateCartBadge();
      updateCartDisplay();
    }
  }
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (badge) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? 'flex' : 'none';
  }
  updateCartBottomBar();
}

function updateCartBottomBar() {
  const cartBottomBar = document.getElementById('cart-bottom-bar');
  const cartBadgeBottom = document.getElementById('cart-badge-bottom');
  
  if (!cartBottomBar) return;
  
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  if (totalItems > 0) {
    cartBottomBar.classList.add('active');
    if (cartBadgeBottom) {
      cartBadgeBottom.textContent = totalItems;
      cartBadgeBottom.style.display = 'flex';
    }
  } else {
    cartBottomBar.classList.remove('active');
    if (cartBadgeBottom) {
      cartBadgeBottom.textContent = '';
      cartBadgeBottom.style.display = 'none';
    }
  }
}

function toggleCartBottom() {
  const sidebar = document.getElementById('cart-sidebar');
  if (sidebar) {
    sidebar.classList.toggle('active');
  }
}

function updateCartDisplay() {
  const cartItems = document.getElementById('cart-items');
  const cartTotal = document.getElementById('cart-total');
  
  if (!cartItems) return;
  
  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="cart-empty">Votre panier est vide</p>';
    if (cartTotal) cartTotal.textContent = '0 TND';
    updateCartBottomBar();
    return;
  }
  
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <h4>${item.title}</h4>
        <p>${formatPrice(item.price)} × ${item.quantity}</p>
      </div>
      <div class="cart-item-price">${formatPrice(item.price * item.quantity)}</div>
      <button class="cart-item-remove" onclick="removeFromCart(${item.id})">×</button>
    </div>
  `).join('');
  
  if (cartTotal) cartTotal.textContent = formatPrice(total);
  updateCartBottomBar();
}

function toggleCart() {
  toggleCartBottom();
}

function checkout() {
  if (!isLoggedIn) {
    showNotification('Veuillez vous connecter pour valider votre panier', 'warning');
    openModal('login-modal');
    return;
  }

  if (cart.length === 0) {
    showNotification('Votre panier est vide !', 'warning');
    return;
  }
  
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  showNotification(`Commande validée ! Total : ${formatPrice(total)}. Merci pour votre achat !`);
  
  cart = [];
  saveCart();
  updateCartBadge();
  updateCartDisplay();
  updateCartBottomBar();
  toggleCartBottom();
}

// User menu functions
function toggleUserMenu() {
  const dropdown = document.getElementById('user-dropdown');
  if (dropdown) {
    dropdown.classList.toggle('active');
  }
  
  // Close dropdown when clicking outside
  document.addEventListener('click', function closeDropdown(event) {
    const userMenu = document.querySelector('.user-menu-container');
    const dropdown = document.getElementById('user-dropdown');
    
    if (userMenu && dropdown && !userMenu.contains(event.target)) {
      dropdown.classList.remove('active');
      document.removeEventListener('click', closeDropdown);
    }
  });
}

// Close dropdowns when clicking outside
document.addEventListener('click', function(event) {
  const userMenu = document.querySelector('.user-menu-container');
  const dropdown = document.getElementById('user-dropdown');
  
  if (userMenu && dropdown && !userMenu.contains(event.target)) {
    dropdown.classList.remove('active');
  }
});

function closeUserMenu() {
  const dropdown = document.getElementById('user-dropdown');
  if (dropdown) {
    dropdown.classList.remove('active');
  }
}

// Search functionality
const resources = [
  { title: "Livre annoté prépa MPSI - Mathématiques", category: "Prépa scientifique", price: 25, id: 1, type: "book", faculty: "prepa", matiere: "mathematiques" },
  { title: "Fiches de révision médecine dentaire", category: "Médecine", price: 12, id: 2, type: "doc", faculty: "medecine", matiere: "medecine" },
  { title: "Dataset pour projet machine learning étudiant", category: "Data Science", price: 0, id: 3, type: "code", faculty: "ingenierie", matiere: "informatique" },
  { title: "Template PowerPoint soutenance master", category: "Présentation", price: 8, id: 4, type: "template", faculty: "economie", matiere: "presentation" },
  { title: "Kit démarrage projet Arduino étudiant", category: "Électronique", price: 35, id: 5, type: "kit", faculty: "ingenierie", matiere: "electronique" },
  { title: "Mémoire génie civil exemple PDF", category: "Ingénierie", price: 20, id: 6, type: "doc", faculty: "ingenierie", matiere: "genie-civil" },
  { title: "Script Python projet data science licence", category: "Data Science", price: 8, id: 7, type: "code", faculty: "ingenierie", matiere: "informatique" },
  { title: "Livre de droit constitutionnel annoté L1", category: "Droit", price: 22, id: 8, type: "book", faculty: "droit", matiere: "droit" }
];

function initializeSearch() {
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        performSearch();
      }
    });
    
    searchInput.addEventListener('input', function() {
      if (this.value.length > 2) {
        performSearch();
      } else {
        const resultsDiv = document.getElementById('search-results');
        if (resultsDiv) resultsDiv.classList.add('hidden');
      }
    });
  }
}

function performSearch() {
  const searchInput = document.getElementById('search-input');
  const filterFaculty = document.getElementById('filter-faculty')?.value || '';
  const filterMatiere = document.getElementById('filter-matiere')?.value || '';
  const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const resultsDiv = document.getElementById('search-results');
  
  if (!resultsDiv) return;
  
  let filtered = resources;
  
  // Filter by search term
  if (searchTerm) {
    filtered = filtered.filter(resource => 
      resource.title.toLowerCase().includes(searchTerm) ||
      resource.category.toLowerCase().includes(searchTerm) ||
      (resource.faculty && resource.faculty.toLowerCase().includes(searchTerm)) ||
      (resource.matiere && resource.matiere.toLowerCase().includes(searchTerm))
    );
  }
  
  // Filter by faculty
  if (filterFaculty) {
    filtered = filtered.filter(resource => resource.faculty === filterFaculty);
  }
  
  // Filter by matière
  if (filterMatiere) {
    filtered = filtered.filter(resource => resource.matiere === filterMatiere);
  }

  if (filtered.length === 0) {
    resultsDiv.innerHTML = '<div class="search-result-item">Aucun résultat trouvé</div>';
  } else {
    resultsDiv.innerHTML = filtered.map(resource => 
      `<div class="search-result-item" onclick="selectResource(${resource.id})">
        <strong>${resource.title}</strong><br>
        <small>${resource.category} - ${formatPrice(resource.price)}</small>
      </div>`
    ).join('');
  }
  
  resultsDiv.classList.remove('hidden');
}

// Initialize search filters
document.addEventListener('DOMContentLoaded', function() {
  const filterFaculty = document.getElementById('filter-faculty');
  const filterMatiere = document.getElementById('filter-matiere');
  
  if (filterFaculty) {
    filterFaculty.addEventListener('change', performSearch);
  }
  if (filterMatiere) {
    filterMatiere.addEventListener('change', performSearch);
  }
});

function selectResource(id) {
  const resource = resources.find(r => r.id === id);
  if (resource) {
    handlePurchase(resource.id, resource.title, resource.price);
  }
}

// Modal functions
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    // Clear form errors
    document.querySelectorAll('.error-message').forEach(el => {
      el.textContent = '';
      el.style.display = 'none';
    });
  }
}

window.onclick = function(event) {
  if (event.target.classList.contains('modal')) {
    event.target.classList.remove('active');
    document.body.style.overflow = 'auto';
  }
}

// Login handler with validation
function handleLogin(event) {
  event.preventDefault();
  const email = event.target.querySelector('#login-email').value;
  const password = event.target.querySelector('#login-password').value;
  
  // Validate email
  if (!validateEmail(email)) {
    showError('login-email-error', 'Veuillez entrer une adresse email valide');
    return;
  }
  
  hideError('login-email-error');
  hideError('login-password-error');
  
  // Simulate login
  isLoggedIn = true;
  currentUser = {
    name: email.split('@')[0],
    email: email,
    initials: email.substring(0, 2).toUpperCase()
  };
  
  localStorage.setItem('isLoggedIn', 'true');
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  
  showNotification('Connexion réussie ! Bienvenue sur  Eduتونسي ');
  closeModal('login-modal');
  updateNavForLoggedIn();
}

// Signup handler with validation
function handleSignup(event) {
  event.preventDefault();
  const name = event.target.querySelector('#signup-name').value;
  const email = event.target.querySelector('#signup-email').value;
  const password = event.target.querySelector('#signup-password').value;
  const faculty = event.target.querySelector('#signup-faculty')?.value || event.target.querySelector('#signup-field')?.value || '';
  
  // Validate email
  if (!validateEmail(email)) {
    showError('signup-email-error', 'Veuillez entrer une adresse email valide (ex: nom@etu.univ.fr)');
    return;
  }
  
  // Validate password
  if (!validatePassword(password)) {
    showError('signup-password-error', 'Le mot de passe doit contenir au moins 8 caractères');
    return;
  }
  
  hideError('signup-email-error');
  hideError('signup-password-error');
  
  // Simulate signup
  isLoggedIn = true;
  currentUser = {
    name: name,
    email: email,
    field: faculty,
    faculty: faculty,
    initials: name.substring(0, 2).toUpperCase()
  };
  
  localStorage.setItem('isLoggedIn', 'true');
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  
  showNotification(`Compte créé avec succès ! Bienvenue ${name} !`);
  closeModal('signup-modal');
  updateNavForLoggedIn();
}

function updateNavForLoggedIn() {
  const navActions = document.getElementById('nav-actions');
  if (!navActions) return;
  
  if (isLoggedIn && currentUser) {
    const initials = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    currentUser.initials = initials;
    
    const userMenu = `
      <div class="user-menu-container">
        <div class="user-avatar" onclick="toggleUserMenu()">
          <span>${currentUser.initials}</span>
        </div>
        <div class="user-dropdown" id="user-dropdown">
          <a href="mon-compte.html" onclick="closeUserMenu()">👤 Mon compte</a>
          <a href="#" onclick="handleLogout(); closeUserMenu(); return false;">🚪 Déconnexion</a>
        </div>
      </div>
    `;
    navActions.innerHTML = userMenu;
    updateCartBadge();
  } else {
    // Not logged in - show login/signup buttons
    navActions.innerHTML = `
      <div id="user-menu" class="user-menu-container">
        <a href="#login-modal" class="btn-login" onclick="openModal('login-modal'); return false;">Se connecter</a>
        <a href="#signup-modal" class="btn-signup" onclick="openModal('signup-modal'); return false;">Créer un compte</a>
      </div>
    `;
    updateCartBadge();
  }
}

function handleLogout() {
  // Connexion non obligatoire, mais déconnexion fonctionnelle
  if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
    isLoggedIn = false;
    currentUser = null;
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    
    // Close user menu
    closeUserMenu();
    
    // Update navigation
    updateNavForLoggedIn();
    
    showNotification('Déconnexion réussie');
    updateCartBadge();
    
    // Redirect to home if on account page
    if (window.location.pathname.includes('mon-compte.html')) {
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    }
  }
}

// Download handler
function handleDownload() {
  const downloadSearch = document.getElementById('download-search');
  const resourceName = downloadSearch.value.trim();
  
  if (!resourceName) {
    showNotification('Veuillez entrer le nom d\'une ressource à télécharger.', 'warning');
    return;
  }
  
  const resource = resources.find(r => 
    r.title.toLowerCase().includes(resourceName.toLowerCase())
  );
  
  if (!resource) {
    showNotification(`Ressource "${resourceName}" non trouvée.`, 'warning');
    return;
  }
  
  if (resource.price === 0) {
    showNotification(`Téléchargement de "${resource.title}" démarré !`);
  } else {
    showNotification(`Ressource payante : "${resource.title}" (${formatPrice(resource.price)}). Veuillez vous connecter pour l'acheter.`, 'warning');
    openModal('login-modal');
  }
}

// Upload handler
function handleUpload() {
  const uploadTitle = document.getElementById('upload-title');
  const uploadDesc = document.getElementById('upload-desc');
  
  const title = uploadTitle.value.trim();
  const desc = uploadDesc.value.trim();
  
  if (!title || !desc) {
    showNotification('Veuillez remplir tous les champs pour déposer un cours.', 'warning');
    return;
  }
  
  showNotification(`Cours déposé avec succès !\n\nTitre : ${title}\n\nVous pouvez maintenant télécharger une ressource payante en contrepartie.`);
  
  uploadTitle.value = '';
  uploadDesc.value = '';
}

// Notification system
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  
  const bgColor = type === 'warning' 
    ? 'linear-gradient(135deg, #ff9800, #f57c00)' 
    : 'linear-gradient(135deg, #60A62E, #548C2B)';
  
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${bgColor};
    color: white;
    padding: 15px 25px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 10000;
    animation: slideInRight 0.3s ease;
    max-width: 400px;
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Account page tabs
function showTab(tabName) {
  // Hide all tabs
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.classList.remove('active');
  });
  
  // Remove active class from all buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  // Show selected tab
  const selectedTab = document.getElementById(tabName + '-tab');
  if (selectedTab) {
    selectedTab.classList.add('active');
  }
  
  // Activate button
  if (event && event.target) {
    event.target.classList.add('active');
  } else {
    // Find button by text content
    document.querySelectorAll('.tab-btn').forEach(btn => {
      if (btn.textContent.toLowerCase().includes(tabName.toLowerCase()) || 
          btn.getAttribute('onclick')?.includes(tabName)) {
        btn.classList.add('active');
      }
    });
  }
}

// Matières and Courses functions
function followCourse(courseId) {
  // Visitors can follow courses without login
  let followedCourses = JSON.parse(localStorage.getItem('followedCourses')) || [];
  if (!followedCourses.includes(courseId)) {
    followedCourses.push(courseId);
    localStorage.setItem('followedCourses', JSON.stringify(followedCourses));
    showNotification('Cours ajouté à votre bibliothèque !');
  } else {
    showNotification('Vous suivez déjà ce cours');
  }
}

function followUniversity(universityId) {
  // Visitors can follow universities without login
  
  let followedUniversities = JSON.parse(localStorage.getItem('followedUniversities')) || [];
  if (!followedUniversities.includes(universityId)) {
    followedUniversities.push(universityId);
    localStorage.setItem('followedUniversities', JSON.stringify(followedUniversities));
    showNotification('Communauté rejointe avec succès !');
  } else {
    showNotification('Vous êtes déjà membre de cette communauté');
  }
}

function joinUniversity(universityId) {
  // Connexion non obligatoire - peut rejoindre sans être connecté
  let joinedUniversities = JSON.parse(localStorage.getItem('joinedUniversities')) || [];
  if (!joinedUniversities.includes(universityId)) {
    joinedUniversities.push(universityId);
    localStorage.setItem('joinedUniversities', JSON.stringify(joinedUniversities));
    
    // Update button state
    const button = event.target;
    button.textContent = 'Rejoint ✓';
    button.classList.add('joined');
    button.disabled = true;
    
    showNotification('Université rejointe avec succès ! Vous pouvez maintenant voir tous les documents.');
    
    // Show university documents
    if (universityId === 'isims') {
      viewUniversityDocuments('isims');
    }
  } else {
    // If already joined, show documents
    if (universityId === 'isims') {
      viewUniversityDocuments('isims');
    } else {
      showNotification('Vous êtes déjà membre de cette université');
    }
  }
}

function viewUniversityDocuments(universityId) {
  const modal = document.getElementById('community-modal');
  const nameEl = document.getElementById('community-name');
  
  if (!modal || !nameEl) return;
  
  nameEl.textContent = 'Documents de l\'Institut Supérieur d\'Informatique et Multimédia de Sfax';
  
  // Documents for ISIMS
  const documents = [
    { title: 'Cours Développement Web - HTML/CSS/JS', author: 'Prof. Ahmed Ben Salah', date: '2024-01-15', downloads: 1234, type: 'PDF' },
    { title: 'TP Multimédia et Design - Photoshop', author: 'Dr. Fatma Trabelsi', date: '2024-01-12', downloads: 987, type: 'PDF' },
    { title: 'Projet POO Java - Application complète', author: 'Ahmed Khaled', date: '2024-01-10', downloads: 1456, type: 'ZIP' },
    { title: 'Base de données - SQL Server', author: 'Prof. Mohamed Ali', date: '2024-01-08', downloads: 1123, type: 'PDF' },
    { title: 'Animation 3D - Blender Tutorial', author: 'Sara Ben Ammar', date: '2024-01-05', downloads: 756, type: 'PDF' },
    { title: 'Projet Web Fullstack - Node.js + React', author: 'Youssef Mezghani', date: '2024-01-03', downloads: 1890, type: 'ZIP' }
  ];
  
  document.getElementById('community-docs-list').innerHTML = documents.map(doc => `
    <div class="community-doc-item">
      <div class="doc-icon">📄</div>
      <div class="doc-info">
        <h4>${doc.title}</h4>
        <p>Par ${doc.author} · ${doc.downloads} téléchargements · ${doc.type}</p>
      </div>
      <button class="btn-download-doc" onclick="downloadDocument('${doc.title}')">Télécharger</button>
    </div>
  `).join('');
  
  // Members not visible
  document.getElementById('community-members-list').innerHTML = '<p style="text-align: center; padding: 40px; color: var(--text-gray);">Les membres ne sont pas visibles.</p>';
  
  // Show documents tab by default
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.community-tab-content').forEach(content => content.classList.remove('active'));
  document.querySelector('.tab-btn').classList.add('active');
  document.getElementById('community-documents').classList.add('active');
  
  openModal('community-modal');
}

// Check and update joined universities on page load
document.addEventListener('DOMContentLoaded', function() {
  const joinedUniversities = JSON.parse(localStorage.getItem('joinedUniversities')) || [];
  joinedUniversities.forEach(universityId => {
    const button = document.querySelector(`[onclick="joinUniversity('${universityId}')"]`);
    if (button) {
      button.textContent = 'Rejoint ✓';
      button.classList.add('joined');
      button.disabled = true;
    }
  });
});

// Filter universities by faculty, matière, university and search (Tunisia only)
function filterUniversities() {
  const filterFaculty = document.getElementById('filter-faculty-type')?.value || '';
  const filterMatiere = document.getElementById('filter-matiere-university')?.value || '';
  const filterUniversity = document.getElementById('filter-university-name')?.value || '';
  const searchTerm = document.getElementById('search-university')?.value.toLowerCase() || '';
  
  const universityItems = document.querySelectorAll('.university-item');
  
  // Filter university items
  universityItems.forEach(item => {
    const faculty = item.getAttribute('data-faculty') || 'all';
    const university = item.getAttribute('data-university') || '';
    const universityName = item.querySelector('h4')?.textContent.toLowerCase() || '';
    
    let show = true;
    
    // Filter by faculty
    if (filterFaculty && faculty !== 'all' && !faculty.includes(filterFaculty)) {
      show = false;
    }
    
    // Filter by matière
    if (filterMatiere && faculty !== 'all' && !faculty.includes(filterMatiere)) {
      show = false;
    }
    
    // Filter by university
    if (filterUniversity && university !== filterUniversity) {
      show = false;
    }
    
    // Filter by search term
    if (searchTerm && !universityName.includes(searchTerm)) {
      show = false;
    }
    
    if (show) {
      item.classList.remove('hidden');
    } else {
      item.classList.add('hidden');
    }
  });
  
  // Show notification if no results
  const visibleItems = Array.from(universityItems).filter(item => !item.classList.contains('hidden'));
  if (visibleItems.length === 0 && (filterFaculty || filterMatiere || filterUniversity || searchTerm)) {
    showNotification('Aucune université trouvée avec ces critères', 'warning');
  }
}

// University courses data
const universityCourses = {
  'isims': [
    { name: 'Développement Web', code: 'ISIMS-101', documents: 234, students: 456, faculty: 'Informatique' },
    { name: 'Multimédia et Design', code: 'ISIMS-102', documents: 189, students: 321, faculty: 'Multimédia' },
    { name: 'Programmation Orientée Objet', code: 'ISIMS-201', documents: 278, students: 412, faculty: 'Informatique' },
    { name: 'Base de Données', code: 'ISIMS-202', documents: 198, students: 345, faculty: 'Informatique' },
    { name: 'Graphisme et Infographie', code: 'ISIMS-301', documents: 156, students: 234, faculty: 'Multimédia' },
    { name: 'Animation 3D', code: 'ISIMS-302', documents: 134, students: 198, faculty: 'Multimédia' }
  ],
  'paris-sorbonne': [
    { name: 'Littérature Française', code: 'SORB-101', documents: 456, students: 789, faculty: 'Lettres' },
    { name: 'Histoire de l\'Art', code: 'SORB-102', documents: 389, students: 567, faculty: 'Arts' },
    { name: 'Philosophie', code: 'SORB-201', documents: 312, students: 456, faculty: 'Philosophie' }
  ],
  'upmc': [
    { name: 'Mathématiques Appliquées', code: 'UPMC-101', documents: 567, students: 890, faculty: 'Ingénierie' },
    { name: 'Physique Quantique', code: 'UPMC-102', documents: 445, students: 678, faculty: 'Ingénierie' },
    { name: 'Chimie Organique', code: 'UPMC-201', documents: 389, students: 567, faculty: 'Ingénierie' }
  ],
  'pantheon-sorbonne': [
    { name: 'Droit Constitutionnel', code: 'PSORB-101', documents: 678, students: 923, faculty: 'Droit' },
    { name: 'Droit Civil', code: 'PSORB-102', documents: 567, students: 789, faculty: 'Droit' },
    { name: 'Droit Administratif', code: 'PSORB-201', documents: 445, students: 634, faculty: 'Droit' }
  ],
  'polytechnique': [
    { name: 'Mathématiques Avancées', code: 'POLY-101', documents: 456, students: 567, faculty: 'Ingénierie' },
    { name: 'Informatique', code: 'POLY-102', documents: 389, students: 478, faculty: 'Ingénierie' },
    { name: 'Mécanique des Fluides', code: 'POLY-201', documents: 312, students: 389, faculty: 'Ingénierie' }
  ],
  'ulb': [
    { name: 'Économie', code: 'ULB-101', documents: 567, students: 789, faculty: 'Économie' },
    { name: 'Sciences Politiques', code: 'ULB-102', documents: 445, students: 623, faculty: 'Sciences Sociales' }
  ],
  'ucl': [
    { name: 'Médecine Générale', code: 'UCL-101', documents: 789, students: 1123, faculty: 'Médecine' },
    { name: 'Pharmacie', code: 'UCL-102', documents: 456, students: 678, faculty: 'Médecine' }
  ],
  'epfl': [
    { name: 'Informatique', code: 'EPFL-101', documents: 890, students: 1234, faculty: 'Ingénierie' },
    { name: 'Génie Civil', code: 'EPFL-102', documents: 567, students: 789, faculty: 'Ingénierie' },
    { name: 'Microtechnique', code: 'EPFL-201', documents: 345, students: 456, faculty: 'Ingénierie' }
  ],
  'unige': [
    { name: 'Relations Internationales', code: 'UNIGE-101', documents: 456, students: 678, faculty: 'Sciences Sociales' },
    { name: 'Biologie', code: 'UNIGE-102', documents: 389, students: 567, faculty: 'Sciences' }
  ],
  'umontreal': [
    { name: 'Psychologie', code: 'UM-101', documents: 678, students: 923, faculty: 'Sciences Sociales' },
    { name: 'Sciences de l\'Éducation', code: 'UM-102', documents: 445, students: 634, faculty: 'Éducation' }
  ],
  'laval': [
    { name: 'Génie Logiciel', code: 'LAVAL-101', documents: 567, students: 789, faculty: 'Ingénierie' },
    { name: 'Gestion', code: 'LAVAL-102', documents: 456, students: 623, faculty: 'Économie' }
  ],
  'um5': [
    { name: 'Médecine', code: 'UM5-101', documents: 789, students: 1123, faculty: 'Médecine' },
    { name: 'Droit', code: 'UM5-102', documents: 567, students: 789, faculty: 'Droit' }
  ],
  'uh2': [
    { name: 'Ingénierie', code: 'UH2-101', documents: 678, students: 923, faculty: 'Ingénierie' },
    { name: 'Économie', code: 'UH2-102', documents: 445, students: 634, faculty: 'Économie' }
  ]
};

function viewUniversityCourses(universityId, universityName) {
  const courses = universityCourses[universityId] || [];
  const modal = document.getElementById('courses-modal');
  const modalTitle = document.getElementById('modal-university-name');
  const coursesList = document.getElementById('courses-list');
  
  if (!modal || !modalTitle || !coursesList) return;
  
  modalTitle.textContent = `Matières et cours - ${universityName}`;
  
  if (courses.length === 0) {
    coursesList.innerHTML = '<p style="text-align: center; padding: 40px; color: var(--text-gray);">Aucun cours disponible pour le moment.</p>';
  } else {
    coursesList.innerHTML = courses.map(course => `
      <div class="course-modal-item">
        <div class="course-modal-icon">📚</div>
        <div class="course-modal-info">
          <h4><a href="#" onclick="viewCourseDocuments('${course.code}', '${course.name}'); return false;" class="course-link">${course.name}</a></h4>
          <p>Code : ${course.code} · ${course.faculty}</p>
          <div class="course-modal-stats">
            <span>📄 ${course.documents} documents</span>
            <span>👥 ${course.students} étudiants</span>
          </div>
        </div>
        <button class="btn-view-course-docs" onclick="viewCourseDocuments('${course.code}', '${course.name}')">Voir les documents</button>
      </div>
    `).join('');
  }
  
  openModal('courses-modal');
}

function viewCourseDocuments(courseCode, courseName) {
  // Close courses modal
  closeModal('courses-modal');
  
  // Show documents for this course
  const modal = document.getElementById('community-modal');
  const nameEl = document.getElementById('community-name');
  
  if (!modal || !nameEl) return;
  
  nameEl.textContent = `Documents - ${courseName} (${courseCode})`;
  
  // Mock documents for each course
  const courseDocuments = {
    'ISIMS-101': [
      { title: 'Cours 1 - Introduction au HTML', author: 'Prof. Ahmed', downloads: 456, type: 'PDF' },
      { title: 'Cours 2 - CSS Avancé', author: 'Prof. Ahmed', downloads: 389, type: 'PDF' },
      { title: 'TP JavaScript - Projet complet', author: 'Prof. Ahmed', downloads: 567, type: 'ZIP' }
    ],
    'ISIMS-102': [
      { title: 'Cours Design Graphique', author: 'Dr. Fatma', downloads: 234, type: 'PDF' },
      { title: 'Tutorial Photoshop', author: 'Dr. Fatma', downloads: 345, type: 'PDF' }
    ],
    'ISIMS-201': [
      { title: 'Cours POO - Concepts de base', author: 'Prof. Mohamed', downloads: 678, type: 'PDF' },
      { title: 'TP Java - Classes et objets', author: 'Prof. Mohamed', downloads: 512, type: 'ZIP' }
    ],
    'ISIMS-202': [
      { title: 'Cours Base de données', author: 'Prof. Ali', downloads: 445, type: 'PDF' },
      { title: 'TP SQL Server', author: 'Prof. Ali', downloads: 389, type: 'PDF' }
    ],
    'ISIMS-301': [
      { title: 'Cours Graphisme', author: 'Dr. Sara', downloads: 234, type: 'PDF' }
    ],
    'ISIMS-302': [
      { title: 'Tutorial Animation 3D', author: 'Dr. Youssef', downloads: 189, type: 'PDF' }
    ]
  };
  
  const docs = courseDocuments[courseCode] || [
    { title: 'Document du cours', author: 'Professeur', downloads: 100, type: 'PDF' }
  ];
  
  document.getElementById('community-docs-list').innerHTML = docs.map(doc => `
    <div class="community-doc-item">
      <div class="doc-icon">📄</div>
      <div class="doc-info">
        <h4>${doc.title}</h4>
        <p>Par ${doc.author} · ${doc.downloads} téléchargements · ${doc.type}</p>
      </div>
      <button class="btn-download-doc" onclick="downloadDocument('${doc.title}')">Télécharger</button>
    </div>
  `).join('');
  
  // Show documents tab
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.community-tab-content').forEach(content => content.classList.remove('active'));
  document.querySelector('.tab-btn').classList.add('active');
  document.getElementById('community-documents').classList.add('active');
  
  openModal('community-modal');
}

// University Details for ISIMS
function viewUniversityDetails(universityId) {
  if (universityId === 'isims') {
    const modal = document.getElementById('university-details-modal');
    const content = document.getElementById('university-details-content');
    
    if (!modal || !content) return;
    
    content.innerHTML = `
      <div class="university-details-full">
        <div class="university-header-details">
          <div class="university-logo-large">💻</div>
          <div>
            <h2>Institut Supérieur d'Informatique et Multimédia de Sfax</h2>
            <p class="university-location">📍 Sfax, Tunisie</p>
          </div>
        </div>
        
        <div class="university-stats-grid">
          <div class="stat-card">
            <div class="stat-icon">📚</div>
            <div class="stat-value">4,876</div>
            <div class="stat-label">Documents</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">👥</div>
            <div class="stat-value">3,234</div>
            <div class="stat-label">Étudiants</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">📖</div>
            <div class="stat-value">12</div>
            <div class="stat-label">Matières</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">⭐</div>
            <div class="stat-value">4.8</div>
            <div class="stat-label">Note moyenne</div>
          </div>
        </div>
        
        <div class="university-tags-section">
          <h3>Spécialités</h3>
          <div class="tags-list">
            <span class="tag-large">Informatique</span>
            <span class="tag-large">Multimédia</span>
            <span class="tag-large">Développement Web</span>
            <span class="tag-large">Design Graphique</span>
            <span class="tag-large">Animation 3D</span>
            <span class="tag-large">Intelligence Artificielle</span>
          </div>
        </div>
        
        <div class="university-description">
          <h3>À propos</h3>
          <p>L'Institut Supérieur d'Informatique et Multimédia de Sfax (ISIMS) est un établissement d'enseignement supérieur spécialisé dans les domaines de l'informatique et du multimédia. Fondé pour répondre aux besoins croissants du marché tunisien en compétences numériques, l'ISIMS offre des formations de qualité dans le développement web, le design graphique, l'animation 3D et les technologies émergentes.</p>
        </div>
        
        <div class="university-courses-preview">
          <h3>Matières populaires</h3>
          <div class="courses-preview-list">
            <div class="course-preview-item">
              <span class="course-icon">💻</span>
              <div>
                <strong>Développement Web</strong>
                <p>234 documents · 456 étudiants</p>
              </div>
            </div>
            <div class="course-preview-item">
              <span class="course-icon">🎨</span>
              <div>
                <strong>Multimédia et Design</strong>
                <p>189 documents · 321 étudiants</p>
              </div>
            </div>
            <div class="course-preview-item">
              <span class="course-icon">🤖</span>
              <div>
                <strong>Programmation Orientée Objet</strong>
                <p>278 documents · 412 étudiants</p>
              </div>
            </div>
          </div>
        </div>
        
        <div class="university-actions-details">
          <button class="btn-view-courses" onclick="viewUniversityCourses('isims', 'Institut Supérieur d\'Informatique et Multimédia de Sfax'); closeModal('university-details-modal');">Voir toutes les matières</button>
          <button class="btn-join-university" onclick="joinUniversity('isims'); closeModal('university-details-modal');">Rejoindre cette université</button>
        </div>
      </div>
    `;
    
    openModal('university-details-modal');
  }
}

// Community functions
function createCommunity(event) {
  event.preventDefault();
  const name = document.getElementById('community-name').value;
  const type = document.getElementById('community-type').value;
  const description = document.getElementById('community-description').value;
  
  if (!name || !type) {
    showNotification('Veuillez remplir tous les champs obligatoires', 'warning');
    return;
  }
  
  const community = {
    id: Date.now(),
    name,
    type,
    description,
    documents: 0,
    members: 1,
    createdAt: new Date().toISOString()
  };
  
  let communities = JSON.parse(localStorage.getItem('communities')) || [];
  communities.push(community);
  localStorage.setItem('communities', JSON.stringify(communities));
  
  showNotification(`Communauté "${name}" créée avec succès !`);
  closeModal('create-community-modal');
  event.target.reset();
}

function viewCommunity(communityId, communityName) {
  const modal = document.getElementById('community-modal');
  const nameEl = document.getElementById('community-name');
  
  if (!modal || !nameEl) return;
  
  nameEl.textContent = communityName;
  
  // Get community data from localStorage or use default
  let communities = JSON.parse(localStorage.getItem('communities')) || [];
  let community = communities.find(c => c.id === communityId) || null;
  
  // Mock data for documents based on community type (with name/anonymous option)
  let documents = [];
  if (communityId === 'isims') {
    documents = [
      { title: 'Cours Python - Bases de données', author: 'Ahmed Ben Ali', authorType: 'name', date: '2024-01-15', downloads: 234, type: 'PDF' },
      { title: 'Projet Web Full Stack', author: 'Anonyme', authorType: 'anonymous', date: '2024-01-10', downloads: 567, type: 'ZIP' },
      { title: 'Fiches révision Algorithmes', author: 'Sara Mohamed', authorType: 'name', date: '2024-01-05', downloads: 890, type: 'PDF' },
      { title: 'TP Réseaux et Sécurité', author: 'Anonyme', authorType: 'anonymous', date: '2024-01-12', downloads: 456, type: 'PDF' },
      { title: 'Mémoire Intelligence Artificielle', author: 'Mohamed Khaled', authorType: 'name', date: '2024-01-08', downloads: 1234, type: 'PDF' }
    ];
  } else if (communityId === 'medecine') {
    documents = [
      { title: 'Cours d\'anatomie - Chapitre 1', author: 'Dr. Ahmed', authorType: 'name', date: '2024-01-15', downloads: 234, type: 'PDF' },
      { title: 'Fiches de révision PACES', author: 'Anonyme', authorType: 'anonymous', date: '2024-01-10', downloads: 567, type: 'PDF' },
      { title: 'QCM corrigés médecine', author: 'Prof. Ben Ali', authorType: 'name', date: '2024-01-05', downloads: 890, type: 'PDF' }
    ];
  } else if (communityId === 'droit') {
    documents = [
      { title: 'Cours de droit constitutionnel', author: 'Prof. Ben Ali', authorType: 'name', date: '2024-01-14', downloads: 312, type: 'PDF' },
      { title: 'Fiches de révision droit civil', author: 'Anonyme', authorType: 'anonymous', date: '2024-01-08', downloads: 445, type: 'PDF' }
    ];
  } else if (communityId === 'ingenierie') {
    documents = [
      { title: 'Projet Arduino complet', author: 'Ahmed T.', authorType: 'name', date: '2024-01-16', downloads: 678, type: 'ZIP' },
      { title: 'Cours de mécanique des fluides', author: 'Anonyme', authorType: 'anonymous', date: '2024-01-11', downloads: 523, type: 'PDF' }
    ];
  } else {
    documents = [
      { title: 'Document de la communauté', author: 'Anonyme', authorType: 'anonymous', date: '2024-01-15', downloads: 123, type: 'PDF' }
    ];
  }
  
  // Add community documents if they exist
  if (community && community.documents) {
    documents = [...documents, ...community.documents];
  }
  
  // Display documents in Discord-like style
  const docsList = document.getElementById('documents-list');
  if (docsList) {
    docsList.innerHTML = documents.length > 0 ? documents.map(doc => `
      <div class="document-item-discord">
        <div class="doc-icon-discord">📄</div>
        <div class="doc-content-discord">
          <div class="doc-header-discord">
            <span class="doc-title-discord">${doc.title}</span>
            <span class="doc-type-discord">${doc.type}</span>
          </div>
          <div class="doc-meta-discord">
            <span class="doc-author-discord ${doc.authorType === 'anonymous' ? 'anonymous' : ''}">
              ${doc.authorType === 'anonymous' ? '👤 Anonyme' : `👤 ${doc.author}`}
            </span>
            <span class="doc-separator">·</span>
            <span class="doc-date">${new Date(doc.date).toLocaleDateString('fr-FR')}</span>
            <span class="doc-separator">·</span>
            <span class="doc-downloads">⬇️ ${doc.downloads} téléchargements</span>
          </div>
        </div>
        <button class="btn-download-doc-discord" onclick="downloadDocument('${doc.title}')">Télécharger</button>
      </div>
    `).join('') : '<p style="text-align: center; padding: 40px; color: var(--text-gray);">Aucun document disponible pour le moment.</p>';
  }
  
  // Also update modal if it exists
  const modalDocsList = document.getElementById('community-docs-list');
  if (modalDocsList) {
    modalDocsList.innerHTML = documents.length > 0 ? documents.map(doc => `
      <div class="community-doc-item">
        <div class="doc-icon">📄</div>
        <div class="doc-info">
          <h4>${doc.title}</h4>
          <p>Par ${doc.authorType === 'anonymous' ? '👤 Anonyme' : doc.author} · ${doc.downloads} téléchargements · ${doc.type}</p>
        </div>
        <button class="btn-download-doc" onclick="downloadDocument('${doc.title}')">Télécharger</button>
      </div>
    `).join('') : '<p style="text-align: center; padding: 40px; color: var(--text-gray);">Aucun document disponible pour le moment.</p>';
  }
  
  // Members not visible as requested
  const membersList = document.getElementById('community-members-list');
  if (membersList) {
    membersList.innerHTML = '<p style="text-align: center; padding: 40px; color: var(--text-gray);">Les membres ne sont pas visibles.</p>';
  }
  
  // If on community page, don't open modal
  if (window.location.pathname.includes('community.html')) {
    return;
  }
  
  openModal('community-modal');
}

// Filter community documents
function filterCommunityDocuments() {
  if (!window.location.pathname.includes('community.html')) return;
  
  const countryFilter = document.getElementById('filter-country-community')?.value || '';
  const matiereFilter = document.getElementById('filter-matiere-community')?.value || '';
  const universityFilter = document.getElementById('filter-university-community')?.value || '';
  
  // Get current community
  const activeCommunity = document.querySelector('.community-item.active');
  if (!activeCommunity) return;
  
  const communityId = activeCommunity.getAttribute('onclick')?.match(/'([^']+)'/)?.[1] || 'isims';
  loadCommunity(communityId);
}

// Load community on page load
function loadCommunityOnPageLoad() {
  if (window.location.pathname.includes('community.html')) {
    loadCommunity('isims');
  }
}

function downloadDocument(docTitle) {
  showNotification(`Téléchargement de "${docTitle}" en cours...`);
  // In a real app, this would trigger actual download
}

function showCommunityTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.community-tab-content').forEach(content => content.classList.remove('active'));
  
  if (event && event.target) {
    event.target.classList.add('active');
  }
  document.getElementById(`community-${tab}`).classList.add('active');
}

function addMatiereToCommunity(event) {
  event.preventDefault();
  const name = document.getElementById('matiere-name').value;
  const code = document.getElementById('matiere-code').value;
  const description = document.getElementById('matiere-description').value;
  
  if (!name) {
    showNotification('Veuillez remplir le nom de la matière', 'warning');
    return;
  }
  
  showNotification(`Matière "${name}" ajoutée avec succès à la communauté !`);
  closeModal('add-matiere-modal');
  event.target.reset();
  
  // In a real app, this would add the matière to the community
}

// Add Faculty function
function addFaculty(event) {
  event.preventDefault();
  const name = document.getElementById('faculty-name').value;
  const country = document.getElementById('faculty-country').value;
  const type = document.getElementById('faculty-type').value;
  const city = document.getElementById('faculty-city').value;
  
  if (!name || !country || !type || !city) {
    showNotification('Veuillez remplir tous les champs', 'warning');
    return;
  }
  
  showNotification(`Faculté "${name}" ajoutée avec succès à ${city}, ${country} !`);
  closeModal('add-faculty-modal');
  event.target.reset();
  
  // In a real app, this would add the faculty to the list
  // For now, just show notification
}

// Document data for viewing
const documentData = {
  10: {
    title: 'Livre annoté prépa ingénieur - Physique MPSI',
    type: 'Livre',
    description: 'Manuel de physique avec annotations détaillées pour prépa MPSI',
    preview: `
      <div class="document-preview">
        <div class="document-header">
          <h3>📚 Aperçu du document</h3>
          <p><strong>Type :</strong> Livre annoté</p>
          <p><strong>Pages :</strong> 520 pages</p>
          <p><strong>Format :</strong> PDF haute qualité</p>
        </div>
        <div class="document-details">
          <h4>Contenu du livre :</h4>
          <ul>
            <li>✅ Mécanique du point et du solide annotée</li>
            <li>✅ Thermodynamique avec exercices résolus</li>
            <li>✅ Électromagnétisme avec schémas</li>
            <li>✅ Optique géométrique et ondulatoire</li>
            <li>✅ Formules importantes surlignées</li>
          </ul>
        </div>
        <div class="document-actions-preview">
          <button class="btn-add-cart" onclick="handlePurchase(10, 'Acheter livre annoté prépa ingénieur - Physique MPSI', 28); closeModal('document-modal');">Acheter pour ${formatPrice(28)}</button>
        </div>
      </div>
    `
  },
  11: {
    title: 'Livre de droit constitutionnel annoté L1',
    type: 'Livre',
    description: 'Ouvrage avec fiches intégrées dans les marges',
    preview: `
      <div class="document-preview">
        <div class="document-header">
          <h3>📚 Aperçu du document</h3>
          <p><strong>Type :</strong> Livre annoté</p>
          <p><strong>Pages :</strong> 380 pages</p>
          <p><strong>Format :</strong> PDF haute qualité</p>
        </div>
        <div class="document-details">
          <h4>Contenu du livre :</h4>
          <ul>
            <li>✅ Fiches intégrées dans les marges</li>
            <li>✅ Références aux arrêts clés</li>
            <li>✅ Schémas explicatifs</li>
            <li>✅ Résumés de chapitres</li>
          </ul>
        </div>
        <div class="document-actions-preview">
          <button class="btn-add-cart" onclick="handlePurchase(11, 'Livre de droit constitutionnel annoté L1', 22); closeModal('document-modal');">Acheter pour ${formatPrice(22)}</button>
        </div>
      </div>
    `
  },
  12: {
    title: 'Anatomie médecine dentaire - Livre annoté',
    type: 'Livre',
    description: 'Manuel d\'anatomie avec surlignages',
    preview: `
      <div class="document-preview">
        <div class="document-header">
          <h3>📚 Aperçu du document</h3>
          <p><strong>Type :</strong> Livre annoté</p>
          <p><strong>Pages :</strong> 450 pages</p>
          <p><strong>Format :</strong> PDF haute qualité</p>
        </div>
        <div class="document-details">
          <h4>Contenu du livre :</h4>
          <ul>
            <li>✅ Structures importantes surlignées</li>
            <li>✅ Moyens mnémotechniques ajoutés</li>
            <li>✅ Liens entre les chapitres</li>
            <li>✅ Idéal pour examens PACES</li>
          </ul>
        </div>
        <div class="document-actions-preview">
          <button class="btn-add-cart" onclick="handlePurchase(12, 'Anatomie médecine dentaire - Livre annoté', 35); closeModal('document-modal');">Acheter pour ${formatPrice(35)}</button>
        </div>
      </div>
    `
  },
  13: {
    title: 'Mathématiques prépa PCSI - Livre avec corrections',
    type: 'Livre',
    description: 'Livre avec corrections d\'exercices détaillées',
    preview: `
      <div class="document-preview">
        <div class="document-header">
          <h3>📚 Aperçu du document</h3>
          <p><strong>Type :</strong> Livre avec corrections</p>
          <p><strong>Pages :</strong> 600 pages</p>
          <p><strong>Format :</strong> PDF haute qualité</p>
        </div>
        <div class="document-details">
          <h4>Contenu du livre :</h4>
          <ul>
            <li>✅ Toutes les corrections d'exercices détaillées</li>
            <li>✅ Méthodes de résolution</li>
            <li>✅ Rappels de cours intégrés</li>
            <li>✅ Excellent état</li>
          </ul>
        </div>
        <div class="document-actions-preview">
          <button class="btn-add-cart" onclick="handlePurchase(13, 'Mathématiques prépa PCSI - Livre avec corrections', 25); closeModal('document-modal');">Acheter pour ${formatPrice(25)}</button>
        </div>
      </div>
    `
  },
  14: {
    title: 'Génie civil - Mécanique des structures annoté',
    type: 'Livre',
    description: 'Manuel de mécanique avec annotations',
    preview: `
      <div class="document-preview">
        <div class="document-header">
          <h3>📚 Aperçu du document</h3>
          <p><strong>Type :</strong> Livre annoté</p>
          <p><strong>Pages :</strong> 480 pages</p>
          <p><strong>Format :</strong> PDF haute qualité</p>
        </div>
        <div class="document-details">
          <h4>Contenu du livre :</h4>
          <ul>
            <li>✅ Annotations sur les formules clés</li>
            <li>✅ Exemples pratiques résolus</li>
            <li>✅ Schémas explicatifs</li>
            <li>✅ Parfait pour projets et examens</li>
          </ul>
        </div>
        <div class="document-actions-preview">
          <button class="btn-add-cart" onclick="handlePurchase(14, 'Génie civil - Mécanique des structures annoté', 30); closeModal('document-modal');">Acheter pour ${formatPrice(30)}</button>
        </div>
      </div>
    `
  },
  1: {
    title: 'Livre annoté prépa MPSI - Mathématiques',
    type: 'Livre',
    description: 'Manuel complet avec annotations détaillées, exercices résolus et astuces concours',
    preview: `
      <div class="document-preview">
        <div class="document-header">
          <h3>📚 Aperçu du document</h3>
          <p><strong>Type :</strong> Livre annoté</p>
          <p><strong>Pages :</strong> 450 pages</p>
          <p><strong>Format :</strong> PDF haute qualité</p>
        </div>
        <div class="document-details">
          <h4>Contenu du livre :</h4>
          <ul>
            <li>✅ Tous les chapitres annotés avec surlignages colorés</li>
            <li>✅ Exercices résolus avec méthodes détaillées</li>
            <li>✅ Astuces et conseils pour les concours</li>
            <li>✅ Formules importantes mises en évidence</li>
            <li>✅ Schémas et graphiques annotés</li>
          </ul>
          <h4>Exemple d'annotation :</h4>
          <div class="annotation-example">
            <p><strong>Chapitre 3 - Algèbre linéaire</strong></p>
            <p>Les matrices sont surlignées en <span style="background: yellow;">jaune</span>, les théorèmes en <span style="background: lightblue;">bleu</span>, et les exemples en <span style="background: lightgreen;">vert</span>.</p>
            <p><em>Note de l'étudiant : "Ce théorème est souvent demandé à l'oral !"</em></p>
          </div>
        </div>
        <div class="document-actions-preview">
          <button class="btn-add-cart" onclick="handlePurchase(1, 'Livre annoté prépa MPSI - Mathématiques', 25); closeModal('document-modal');">Acheter pour ${formatPrice(25)}</button>
        </div>
      </div>
    `
  },
  2: {
    title: 'Fiches de révision médecine dentaire',
    type: 'Fiches de révision',
    description: 'Fiches complètes par chapitre avec schémas et QCM pour examens',
    preview: `
      <div class="document-preview">
        <div class="document-header">
          <h3>📄 Aperçu du document</h3>
          <p><strong>Type :</strong> Fiches de révision</p>
          <p><strong>Nombre de fiches :</strong> 45 fiches</p>
          <p><strong>Format :</strong> PDF imprimable</p>
        </div>
        <div class="document-details">
          <h4>Contenu des fiches :</h4>
          <ul>
            <li>✅ Anatomie de la tête et du cou</li>
            <li>✅ Physiologie dentaire</li>
            <li>✅ Pathologies bucco-dentaires</li>
            <li>✅ Pharmacologie dentaire</li>
            <li>✅ QCM avec corrigés</li>
          </ul>
          <h4>Exemple de fiche :</h4>
          <div class="annotation-example">
            <p><strong>Fiche 12 - Anatomie de la mandibule</strong></p>
            <p>• Structure osseuse détaillée avec schémas</p>
            <p>• Points d'insertion musculaire</p>
            <p>• Innervation et vascularisation</p>
            <p>• Points clés à retenir pour l'examen</p>
          </div>
        </div>
        <div class="document-actions-preview">
          <button class="btn-add-cart" onclick="handlePurchase(2, 'Fiches de révision médecine dentaire', 12); closeModal('document-modal');">Acheter pour ${formatPrice(12)}</button>
        </div>
      </div>
    `
  },
  3: {
    title: 'Dataset pour projet machine learning étudiant',
    type: 'Dataset',
    description: 'Jeu de données nettoyé avec notebook Jupyter et exemples d\'analyse',
    preview: `
      <div class="document-preview">
        <div class="document-header">
          <h3>💻 Aperçu du dataset</h3>
          <p><strong>Type :</strong> Dataset Machine Learning</p>
          <p><strong>Taille :</strong> 50 000 lignes, 15 colonnes</p>
          <p><strong>Format :</strong> CSV + Notebook Jupyter</p>
        </div>
        <div class="document-details">
          <h4>Contenu du dataset :</h4>
          <ul>
            <li>✅ Données nettoyées et prêtes à l'emploi</li>
            <li>✅ Notebook Jupyter avec analyses exploratoires</li>
            <li>✅ Exemples de modèles (Régression, Classification)</li>
            <li>✅ Documentation complète</li>
            <li>✅ Code Python commenté</li>
          </ul>
          <h4>Variables incluses :</h4>
          <div class="annotation-example">
            <p><strong>Features :</strong> 12 variables numériques, 3 catégorielles</p>
            <p><strong>Target :</strong> Variable cible pour prédiction</p>
            <p><strong>Qualité :</strong> Pas de valeurs manquantes, données normalisées</p>
          </div>
        </div>
        <div class="document-actions-preview">
          <button class="btn-download" onclick="handlePurchase(3, 'Dataset pour projet machine learning étudiant', 0); closeModal('document-modal');">Télécharger gratuitement</button>
        </div>
      </div>
    `
  },
  4: {
    title: 'Template PowerPoint soutenance master',
    type: 'Template',
    description: 'Modèle professionnel avec structure type et conseils de présentation',
    preview: `
      <div class="document-preview">
        <div class="document-header">
          <h3>🎨 Aperçu du template</h3>
          <p><strong>Type :</strong> Template PowerPoint</p>
          <p><strong>Nombre de slides :</strong> 25 slides</p>
          <p><strong>Format :</strong> PPTX modifiable</p>
        </div>
        <div class="document-details">
          <h4>Structure du template :</h4>
          <ul>
            <li>✅ Page de garde professionnelle</li>
            <li>✅ Plan de présentation</li>
            <li>✅ Slides de contenu avec animations</li>
            <li>✅ Graphiques et tableaux pré-formatés</li>
            <li>✅ Page de remerciements</li>
          </ul>
          <h4>Conseils inclus :</h4>
          <div class="annotation-example">
            <p><strong>Guide de présentation :</strong></p>
            <p>• Structure type pour soutenance master</p>
            <p>• Conseils pour l'oral</p>
            <p>• Timing recommandé par slide</p>
            <p>• Exemples de transitions</p>
          </div>
        </div>
        <div class="document-actions-preview">
          <button class="btn-add-cart" onclick="handlePurchase(4, 'Template PowerPoint soutenance master', 8); closeModal('document-modal');">Acheter pour ${formatPrice(8)}</button>
        </div>
      </div>
    `
  }
};

// Documents data for doclab.html
const documentsData = [
  {
    id: 'doc1',
    title: 'Fiches de révision médecine dentaire',
    description: 'Fiches complètes par chapitre avec schémas anatomiques, définitions clés, QCM récapitulatifs et moyens mnémotechniques. Couvre tout le programme PACES dentaire.',
    type: 'fiche-revision',
    matiere: 'anatomie',
    universite: 'fms',
    faculty: 'Médecine',
    level: 'PACES',
    rating: 4.9,
    price: 15,
    image: '📄',
    author: 'Étudiant anonyme'
  },
  {
    id: 'doc2',
    title: 'Mémoire génie civil exemple PDF',
    description: 'Mémoire de master complet sur la construction durable avec problématique, méthodologie, résultats et conclusion. Structure type pour inspiration.',
    type: 'memoire',
    matiere: 'genie-civil',
    universite: 'enis',
    faculty: 'Ingénierie',
    level: 'Master',
    rating: 4.6,
    price: 20,
    image: '📄',
    author: 'Étudiant anonyme'
  },
  {
    id: 'doc3',
    title: 'Rapport de stage marketing digital L3',
    description: 'Rapport complet avec contexte entreprise, missions réalisées, compétences acquises et réflexion personnelle. Format professionnel.',
    type: 'rapport-stage',
    matiere: 'marketing',
    universite: 'fsjps',
    faculty: 'Économie',
    level: 'L3',
    rating: 4.5,
    price: 12,
    image: '📄',
    author: 'Étudiant anonyme'
  },
  {
    id: 'doc4',
    title: 'Polycopiés droit administratif L2',
    description: 'Cours complets avec cas pratiques, jurisprudence et schémas récapitulatifs. Idéal pour révisions partiels et examens finaux.',
    type: 'polycopie',
    matiere: 'droit-civil',
    universite: 'fsjps',
    faculty: 'Droit',
    level: 'L2',
    rating: 4.7,
    price: 10,
    image: '📄',
    author: 'Étudiant anonyme'
  },
  {
    id: 'doc5',
    title: 'Fiches révision biochimie médecine',
    description: 'Fiches synthétiques par chapitre avec cycles métaboliques, formules chimiques et tableaux récapitulatifs. Parfait pour examens.',
    type: 'fiche-revision',
    matiere: 'biochimie',
    universite: 'fms',
    faculty: 'Médecine',
    level: 'L2',
    rating: 4.8,
    price: 18,
    image: '📄',
    author: 'Étudiant anonyme'
  },
  {
    id: 'doc6',
    title: 'Mémoire informatique - Intelligence Artificielle',
    description: 'Mémoire de master sur les réseaux de neurones et le deep learning. Inclut code source et résultats expérimentaux.',
    type: 'memoire',
    matiere: 'informatique',
    universite: 'isims',
    faculty: 'Ingénierie',
    level: 'Master',
    rating: 4.9,
    price: 25,
    image: '📄',
    author: 'Étudiant anonyme'
  },
  {
    id: 'doc7',
    title: 'Fiches révision physiologie humaine',
    description: 'Fiches complètes sur le système cardiovasculaire, respiratoire et digestif. Schémas et tableaux récapitulatifs.',
    type: 'fiche-revision',
    matiere: 'physiologie',
    universite: 'fms',
    faculty: 'Médecine',
    level: 'L2',
    rating: 4.7,
    price: 16,
    image: '📄',
    author: 'Étudiant anonyme'
  },
  {
    id: 'doc8',
    title: 'Rapport de stage développement web',
    description: 'Rapport de stage L3 sur le développement d\'une application web moderne avec React et Node.js.',
    type: 'rapport-stage',
    matiere: 'informatique',
    universite: 'isims',
    faculty: 'Ingénierie',
    level: 'L3',
    rating: 4.6,
    price: 14,
    image: '📄',
    author: 'Étudiant anonyme'
  }
];

// Load documents on doclab.html
function loadDocuments() {
  if (!window.location.pathname.includes('doclab.html')) return;
  
  const documentsList = document.getElementById('documents-list');
  if (!documentsList) return;
  
  renderDocuments(documentsData);
}

// Render documents
function renderDocuments(documents) {
  const documentsList = document.getElementById('documents-list');
  const noResults = document.getElementById('no-results');
  
  if (!documentsList) return;
  
  if (documents.length === 0) {
    documentsList.style.display = 'none';
    if (noResults) noResults.style.display = 'block';
    return;
  }
  
  documentsList.style.display = 'block';
  if (noResults) noResults.style.display = 'none';
  
  const universiteNames = {
    'isims': 'ISIMS - Sfax',
    'enis': 'ENIS - Sfax',
    'fms': 'FMS - Sfax',
    'fsjps': 'FSJPS - Sfax',
    'enisia': 'ENISIA - Sousse',
    'fst': 'FST - Tunis',
    'insat': 'INSAT - Tunis',
    'fmd': 'FMD - Tunis'
  };
  
  const matiereNames = {
    'anatomie': 'Anatomie',
    'physiologie': 'Physiologie',
    'biochimie': 'Biochimie',
    'droit-civil': 'Droit Civil',
    'droit-constitutionnel': 'Droit Constitutionnel',
    'genie-civil': 'Génie Civil',
    'informatique': 'Informatique',
    'marketing': 'Marketing',
    'economie': 'Économie'
  };
  
  documentsList.innerHTML = documents.map(doc => {
    const stars = '★'.repeat(Math.floor(doc.rating)) + '☆'.repeat(5 - Math.floor(doc.rating));
    
    return `
      <div class="resource-item">
        <div class="resource-icon">${doc.image}</div>
        <div class="resource-info">
          <h3>${doc.title}</h3>
          <p>${doc.description}</p>
          <div class="resource-meta">
            <span>${doc.faculty} · ${doc.level} · ${universiteNames[doc.universite] || doc.universite} · ${matiereNames[doc.matiere] || doc.matiere}</span>
            <span class="rating">${stars} (${doc.rating})</span>
            <span class="price">${formatPrice(doc.price)}</span>
          </div>
        </div>
        <div class="resource-actions">
          <button class="btn-view" onclick="viewDocumentPreview('${doc.id}')">Voir</button>
          <button class="btn-follow-doc" onclick="followDocument('${doc.id}')" title="Suivre ce document">⭐</button>
        </div>
      </div>
    `;
  }).join('');
}

// Filter documents
function filterDocuments() {
  if (!window.location.pathname.includes('doclab.html')) return;
  
  const matiereFilter = document.getElementById('filter-matiere')?.value || '';
  const typeFilter = document.getElementById('filter-type')?.value || '';
  const universiteFilter = document.getElementById('filter-universite')?.value || '';
  const ratingFilter = document.getElementById('filter-rating')?.value || '';
  
  let filtered = documentsData.filter(doc => {
    if (matiereFilter && doc.matiere !== matiereFilter) return false;
    if (typeFilter && doc.type !== typeFilter) return false;
    if (universiteFilter && doc.universite !== universiteFilter) return false;
    if (ratingFilter && doc.rating < parseFloat(ratingFilter)) return false;
    return true;
  });
  
  renderDocuments(filtered);
}

// View document preview
function viewDocumentPreview(docId) {
  const doc = documentsData.find(d => d.id === docId);
  if (!doc) {
    showNotification('Document non disponible', 'warning');
    return;
  }
  
  const modal = document.getElementById('document-modal');
  const modalTitle = document.getElementById('document-title');
  const modalContent = document.getElementById('document-content');
  
  if (!modal || !modalTitle || !modalContent) return;
  
  const universiteNames = {
    'isims': 'ISIMS - Sfax',
    'enis': 'ENIS - Sfax',
    'fms': 'FMS - Sfax',
    'fsjps': 'FSJPS - Sfax',
    'enisia': 'ENISIA - Sousse',
    'fst': 'FST - Tunis',
    'insat': 'INSAT - Tunis',
    'fmd': 'FMD - Tunis'
  };
  
  const typeNames = {
    'fiche-revision': 'Fiche de révision',
    'memoire': 'Mémoire',
    'rapport-stage': 'Rapport de stage',
    'polycopie': 'Polycopié'
  };
  
  const matiereNames = {
    'anatomie': 'Anatomie',
    'physiologie': 'Physiologie',
    'biochimie': 'Biochimie',
    'droit-civil': 'Droit Civil',
    'droit-constitutionnel': 'Droit Constitutionnel',
    'genie-civil': 'Génie Civil',
    'informatique': 'Informatique',
    'marketing': 'Marketing',
    'economie': 'Économie'
  };
  
  const stars = '★'.repeat(Math.floor(doc.rating)) + '☆'.repeat(5 - Math.floor(doc.rating));
  
  modalTitle.textContent = doc.title;
  modalContent.innerHTML = `
    <div class="document-preview">
      <div class="document-header">
        <h3>📄 Aperçu du document</h3>
        <div class="document-info-grid">
          <p><strong>Type :</strong> ${typeNames[doc.type] || doc.type}</p>
          <p><strong>Matière :</strong> ${matiereNames[doc.matiere] || doc.matiere}</p>
          <p><strong>Université :</strong> ${universiteNames[doc.universite] || doc.universite}</p>
          <p><strong>Faculté :</strong> ${doc.faculty}</p>
          <p><strong>Niveau :</strong> ${doc.level}</p>
          <p><strong>Note :</strong> ${stars} (${doc.rating})</p>
          <p><strong>Auteur :</strong> ${doc.author}</p>
        </div>
      </div>
      <div class="document-details">
        <h4>Description :</h4>
        <p>${doc.description}</p>
      </div>
      <div class="document-actions-preview">
        <button class="btn-add-cart" onclick="handlePurchase('${doc.id}', '${doc.title}', ${doc.price}); closeModal('document-modal');">${doc.price === 0 ? 'Télécharger gratuitement' : 'Acheter pour ' + formatPrice(doc.price)}</button>
      </div>
    </div>
  `;
  
  openModal('document-modal');
}

// Follow document (works for visitors too)
function followDocument(docId) {
  const followed = JSON.parse(localStorage.getItem('followedDocuments')) || [];
  
  if (followed.includes(docId)) {
    followed.splice(followed.indexOf(docId), 1);
    showNotification('Document retiré de vos suivis', 'info');
  } else {
    followed.push(docId);
    showNotification('Document ajouté à vos suivis', 'success');
  }
  
  localStorage.setItem('followedDocuments', JSON.stringify(followed));
  updateVisitorStats();
}

function viewDocument(resourceId) {
  const doc = documentData[resourceId];
  if (!doc) {
    showNotification('Document non disponible', 'warning');
    return;
  }
  
  const modal = document.getElementById('document-modal');
  const modalTitle = document.getElementById('document-title');
  const modalContent = document.getElementById('document-content');
  
  if (!modal || !modalTitle || !modalContent) return;
  
  modalTitle.textContent = doc.title;
  modalContent.innerHTML = doc.preview;
  
  openModal('document-modal');
}

// View code function for Code & Data Pool
function viewCode(codeId) {
  const modal = document.getElementById('document-modal');
  const modalTitle = document.getElementById('document-title');
  const modalContent = document.getElementById('document-content');
  
  if (!modal || !modalTitle || !modalContent) return;
  
  // Sample code previews
  const codePreviews = {
    30: { title: 'Dataset Machine Learning - Notebook Jupyter', code: '# Analyse exploratoire des données\ndf = pd.read_csv("data.csv")\ndf.head()\n\n# Visualisation\ndf.describe()\nplt.figure(figsize=(10, 6))\nsns.heatmap(df.corr(), annot=True)' },
    31: { title: 'Script Python - Analyse données pandas', code: 'import pandas as pd\nimport matplotlib.pyplot as plt\n\n# Chargement des données\ndata = pd.read_csv("dataset.csv")\n\n# Analyse statistique\nprint(data.describe())\n\n# Visualisation\ndata.plot(kind="hist", bins=50)\nplt.show()' },
    32: { title: 'Modèle 3D - Fichier STL', code: 'Modèle 3D disponible en téléchargement.\nFormat: STL\nFichiers inclus:\n- piece_mecanique.stl\n- documentation.pdf\n- specifications.txt' },
    33: { title: 'Code MATLAB - Simulation CFD', code: '% Simulation mécanique des fluides\n% Paramètres\ndensity = 1.225;\nviscosity = 1.81e-5;\n\n% Résolution\nfor i = 1:iterations\n    % Calcul des vitesses\n    u = solveVelocity(u, p);\n    p = solvePressure(p, u);\nend' },
    34: { title: 'Notebook Jupyter - Classification images CNN', code: 'import tensorflow as tf\nfrom tensorflow import keras\n\n# Modèle CNN\nmodel = keras.Sequential([\n    keras.layers.Conv2D(32, (3,3), activation="relu"),\n    keras.layers.MaxPooling2D(2,2),\n    keras.layers.Flatten(),\n    keras.layers.Dense(128, activation="relu"),\n    keras.layers.Dense(10, activation="softmax")\n])\n\nmodel.compile(optimizer="adam", loss="sparse_categorical_crossentropy")\nmodel.fit(train_images, train_labels, epochs=10)' },
    35: { title: 'API REST Node.js + Express', code: 'const express = require("express");\nconst app = express();\n\n// Middleware\napp.use(express.json());\n\n// Routes\napp.get("/api/users", (req, res) => {\n    res.json({ users: [] });\n});\n\napp.listen(3000, () => {\n    console.log("Server running on port 3000");\n});' },
    36: { title: 'Application React - Gestion bibliothèque', code: 'import React, { useState } from "react";\n\nfunction LibraryApp() {\n    const [books, setBooks] = useState([]);\n    \n    return (\n        <div>\n            <h1>Ma Bibliothèque</h1>\n            {books.map(book => (\n                <div key={book.id}>{book.title}</div>\n            ))}\n        </div>\n    );\n}\n\nexport default LibraryApp;' },
    37: { title: 'Algorithmes tri et recherche - Python', code: 'def quicksort(arr):\n    if len(arr) <= 1:\n        return arr\n    pivot = arr[len(arr) // 2]\n    left = [x for x in arr if x < pivot]\n    middle = [x for x in arr if x == pivot]\n    right = [x for x in arr if x > pivot]\n    return quicksort(left) + middle + quicksort(right)\n\ndef binary_search(arr, target):\n    left, right = 0, len(arr) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1' }
  };
  
  const codeData = codePreviews[codeId];
  if (!codeData) {
    showNotification('Code non disponible', 'warning');
    return;
  }
  
  modalTitle.textContent = codeData.title;
  modalContent.innerHTML = `<pre><code>${codeData.code}</code></pre><p style="margin-top: 20px;"><strong>Note:</strong> Ceci est un aperçu. Téléchargez le fichier complet pour accéder à tout le code source.</p>`;
  
  openModal('document-modal');
}

// View template function for PitchFactory
function viewTemplate(templateId) {
  const modal = document.getElementById('document-modal');
  const modalTitle = document.getElementById('document-title');
  const modalContent = document.getElementById('document-content');
  
  if (!modal || !modalTitle || !modalContent) return;
  
  // Sample template previews
  const templatePreviews = {
    40: { title: 'Template PowerPoint - Soutenance Master', preview: 'Aperçu du template PowerPoint professionnel avec structure complète:\n\n- Slide 1: Page de titre\n- Slide 2: Contexte et problématique\n- Slide 3: Méthodologie\n- Slide 4: Résultats\n- Slide 5: Perspectives\n- Slide 6: Conclusion\n\nDesign moderne avec animations et transitions.' },
    41: { title: 'Templates Canva - Soutenance PFE', preview: 'Collection de 5 templates Canva:\n\n1. Template moderne avec dégradés\n2. Template minimaliste professionnel\n3. Template coloré et dynamique\n4. Template sobre et élégant\n5. Template technique avec schémas\n\nChaque template inclut des icônes et un guide de personnalisation.' },
    42: { title: 'Exemple présentation soutenance réussie (18/20)', preview: 'Présentation complète d\'un mémoire noté 18/20 avec:\n\n- Commentaires sur chaque slide\n- Explications des choix de design\n- Structure orale détaillée\n- Conseils pour répondre aux questions\n- Timing recommandé\n\nParfait pour comprendre ce qui fonctionne.' },
    43: { title: 'Guide conseils oratoires + Template', preview: 'Package complet incluant:\n\nTemplate PowerPoint:\n- Structure type\n- Design professionnel\n- Animations\n\nGuide PDF (20 pages):\n- Gestion du stress\n- Techniques de prise de parole\n- Réponses aux questions\n- Timing de présentation\n- Exemples concrets' },
    44: { title: 'Template Google Slides - Projet ingénierie', preview: 'Template spécialisé pour projets techniques:\n\n- Sections pour schémas techniques\n- Espaces pour résultats expérimentaux\n- Zones de démonstration\n- Design sobre et professionnel\n- Compatible Google Slides\n\nGratuit et téléchargeable immédiatement.' },
    45: { title: 'Template PowerPoint - Soutenance stage (Gratuit)', preview: 'Template simple et efficace pour présenter votre stage:\n\n- Structure claire\n- Sections obligatoires\n- Design professionnel\n- Facile à personnaliser\n- Parfait pour débutants\n\n100% gratuit, téléchargez maintenant!' },
    46: { title: 'Template Canva - Mémoire master', preview: 'Template Canva premium avec:\n\n- Animations fluides\n- Transitions professionnelles\n- Design moderne et élégant\n- Compatible mobile\n- Instructions détaillées\n\nLien Canva fourni avec accès direct.' },
    47: { title: 'Template PowerPoint - PFE informatique', preview: 'Template spécialisé pour projets informatiques:\n\n- Section architecture système\n- Zones pour code source\n- Espaces démonstrations\n- Design technique\n- Professionnel et moderne\n\nParfait pour PFE en développement.' }
  };
  
  const templateData = templatePreviews[templateId];
  if (!templateData) {
    showNotification('Template non disponible', 'warning');
    return;
  }
  
  modalTitle.textContent = templateData.title;
  modalContent.innerHTML = `<div style="white-space: pre-line; line-height: 1.8;">${templateData.preview}</div><p style="margin-top: 20px;"><strong>Note:</strong> Téléchargez le template pour accéder au fichier complet (.pptx, .pdf ou lien Canva).</p>`;
  
  openModal('document-modal');
}

// Update visitor stats
function updateVisitorStats() {
  const downloads = JSON.parse(localStorage.getItem('visitorDownloads')) || [];
  const uploads = JSON.parse(localStorage.getItem('visitorUploads')) || [];
  const followed = JSON.parse(localStorage.getItem('followedDocuments')) || [];
  
  const downloadsCount = document.getElementById('visitor-downloads');
  const uploadsCount = document.getElementById('visitor-uploads');
  const followingCount = document.getElementById('visitor-following');
  
  if (downloadsCount) downloadsCount.textContent = downloads.length;
  if (uploadsCount) uploadsCount.textContent = uploads.length;
  if (followingCount) followingCount.textContent = followed.length;
  
  // Update mini stats in profile icon
  updateVisitorProfileIcon();
}

// Update visitor profile icon stats
function updateVisitorProfileIcon() {
  const downloads = JSON.parse(localStorage.getItem('visitorDownloads')) || [];
  const uploads = JSON.parse(localStorage.getItem('visitorUploads')) || [];
  const followed = JSON.parse(localStorage.getItem('followedDocuments')) || [];
  
  const downloadsMini = document.getElementById('visitor-downloads-mini');
  const uploadsMini = document.getElementById('visitor-uploads-mini');
  const followingMini = document.getElementById('visitor-following-mini');
  
  if (downloadsMini) downloadsMini.textContent = `⬇️ ${downloads.length}`;
  if (uploadsMini) uploadsMini.textContent = `⬆️ ${uploads.length}`;
  if (followingMini) followingMini.textContent = `⭐ ${followed.length}`;
}

function searchCourses() {
  const searchInput = document.getElementById('search-courses');
  if (searchInput) {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const courseItems = document.querySelectorAll('.course-item');
    
    courseItems.forEach(item => {
      const courseName = item.querySelector('h4').textContent.toLowerCase();
      if (courseName.includes(searchTerm) || !searchTerm) {
        item.style.display = 'flex';
      } else {
        item.style.display = 'none';
      }
    });
  }
}

function addNewCourse(event) {
  event.preventDefault();
  // Visitors can add courses without login
  
  const courseName = document.getElementById('new-course-name').value;
  const courseFaculty = document.getElementById('new-course-faculty').value;
  const courseCode = document.getElementById('new-course-code').value;
  
  if (!courseName || !courseFaculty) {
    showNotification('Veuillez remplir tous les champs obligatoires', 'warning');
    return;
  }
  
  showNotification(`Cours "${courseName}" ajouté avec succès !`);
  event.target.reset();
}

// Upload functions
let uploadedFiles = [];
let currentUploadStep = 1;

function handleFileSelect(event) {
  const files = Array.from(event.target.files);
  files.forEach(file => {
    if (file.type === 'application/pdf' || file.name.endsWith('.doc') || file.name.endsWith('.docx')) {
      uploadedFiles.push(file);
      displayUploadedFile(file);
      updateUploadProgress();
    } else {
      showNotification('Format de fichier non supporté. Utilisez PDF, DOC ou DOCX', 'warning');
    }
  });
  
  updateUploadProgress();
}

function displayUploadedFile(file) {
  const uploadedFilesDiv = document.getElementById('uploaded-files');
  if (!uploadedFilesDiv) return;
  
  // Remove "no files" message if exists
  const noFilesMsg = uploadedFilesDiv.querySelector('.no-files-message');
  if (noFilesMsg) {
    noFilesMsg.remove();
  }
  
  const fileItem = document.createElement('div');
  fileItem.className = 'uploaded-file-item';
  fileItem.setAttribute('data-filename', file.name);
  fileItem.innerHTML = `
    <div class="file-icon">📄</div>
    <div class="file-info">
      <div class="file-name">${file.name}</div>
      <div class="file-size">${(file.size / 1024).toFixed(2)} KB</div>
      <div class="file-status">✅ Uploadé</div>
    </div>
    <button onclick="removeUploadedFile('${file.name}')" class="btn-remove-file">×</button>
  `;
  uploadedFilesDiv.appendChild(fileItem);
}

function removeUploadedFile(fileName) {
  uploadedFiles = uploadedFiles.filter(file => file.name !== fileName);
  const uploadedFilesDiv = document.getElementById('uploaded-files');
  if (uploadedFilesDiv) {
    uploadedFilesDiv.innerHTML = '';
    if (uploadedFiles.length === 0) {
      uploadedFilesDiv.innerHTML = '<p class="no-files-message">Aucun fichier uploadé pour le moment</p>';
    } else {
      uploadedFiles.forEach(file => displayUploadedFile(file));
    }
  }
  updateUploadProgress();
}

function updateUploadProgress() {
  const stepItems = document.querySelectorAll('.step-item');
  const uploadedCount = uploadedFiles.length;
  const uploadedFilesDiv = document.getElementById('uploaded-files');
  const uploadActions = document.getElementById('upload-actions');
  const progressText = document.getElementById('upload-progress-text');
  const noFilesMessage = uploadedFilesDiv?.querySelector('.no-files-message');
  
  // Update progress text
  if (progressText) {
    progressText.textContent = `${uploadedCount} / 3 documents uploadés`;
  }
  
  // Hide "no files" message if files exist
  if (noFilesMessage && uploadedCount > 0) {
    noFilesMessage.style.display = 'none';
  } else if (noFilesMessage && uploadedCount === 0) {
    noFilesMessage.style.display = 'block';
  }
  
  // Show continue button if 3+ files
  if (uploadActions) {
    if (uploadedCount >= 3) {
      uploadActions.style.display = 'block';
    } else {
      uploadActions.style.display = 'none';
    }
  }
  
  // Update step 1 (Uploader)
  if (uploadedCount > 0) {
    stepItems[0]?.classList.add('active');
    if (uploadedCount >= 3) {
      stepItems[0]?.classList.add('completed');
      stepItems[1]?.classList.add('active');
    }
  }
  
  // Update instruction box
  const instructionNumber = document.getElementById('instruction-number') || document.querySelector('.instruction-number');
  if (instructionNumber) {
    const remaining = Math.max(0, 3 - uploadedCount);
    instructionNumber.textContent = remaining > 0 ? remaining : '✓';
    if (remaining === 0) {
      instructionNumber.style.background = 'linear-gradient(135deg, var(--primary-green), var(--dark-green))';
    }
  }
  
  if (uploadedCount >= 3) {
    showNotification('Vous avez uploadé 3 documents ! Accès Premium activé pour 15 jours.');
  }
}

function goToStep(step) {
  currentUploadStep = step;
  const stepItems = document.querySelectorAll('.step-item');
  
  stepItems.forEach((item, index) => {
    item.classList.remove('active', 'completed');
    if (index + 1 < step) {
      item.classList.add('completed');
    } else if (index + 1 === step) {
      item.classList.add('active');
    }
  });
  
  // Show/hide content based on step
  const uploadArea = document.getElementById('upload-area');
  const uploadedFiles = document.getElementById('uploaded-files');
  const uploadActions = document.getElementById('upload-actions');
  const detailsSection = document.getElementById('upload-details-section');
  
  if (step === 1) {
    // Step 1: Uploader
    if (uploadArea) uploadArea.style.display = 'block';
    if (uploadedFiles) uploadedFiles.style.display = 'block';
    if (uploadActions) uploadActions.style.display = uploadedFiles.length >= 3 ? 'block' : 'none';
    if (detailsSection) detailsSection.style.display = 'none';
  } else if (step === 2) {
    // Step 2: Détails
    if (uploadArea) uploadArea.style.display = 'none';
    if (uploadedFiles) uploadedFiles.style.display = 'none';
    if (uploadActions) uploadActions.style.display = 'none';
    if (detailsSection) {
      detailsSection.style.display = 'block';
      // Load details form for each uploaded file
      loadDetailsForm();
    }
  } else if (step === 3) {
    // Step 3: Terminé
    if (uploadArea) uploadArea.style.display = 'none';
    if (uploadedFiles) uploadedFiles.style.display = 'none';
    if (uploadActions) uploadActions.style.display = 'none';
    if (detailsSection) detailsSection.style.display = 'none';
    showNotification('Upload terminé avec succès ! Vos documents sont maintenant disponibles.');
  }
}

function loadDetailsForm() {
  const detailsSection = document.getElementById('upload-details-section');
  if (!detailsSection) return;
  
  const filesList = document.getElementById('files-details-list');
  if (filesList && uploadedFiles && uploadedFiles.length > 0) {
    filesList.innerHTML = uploadedFiles.map((file, index) => `
      <div class="file-details-item">
        <h3>Document ${index + 1}: ${file.name}</h3>
        <input type="text" placeholder="Titre du document" class="file-title-input" data-index="${index}" value="${file.name}" />
        <textarea placeholder="Description (optionnel)" class="file-desc-input" data-index="${index}" rows="3"></textarea>
        <select class="file-matiere-input" data-index="${index}">
          <option value="">Sélectionner une matière</option>
          <option value="informatique">Informatique</option>
          <option value="multimedia">Multimédia</option>
          <option value="medecine">Médecine</option>
          <option value="droit">Droit</option>
          <option value="ingenierie">Ingénierie</option>
        </select>
        <label class="checkbox-label">
          <input type="checkbox" class="file-anonymous-input" data-index="${index}" />
          Publier anonymement
        </label>
      </div>
    `).join('');
  }
}

function submitUpload() {
  // Collect all file details
  const fileDetails = [];
  uploadedFiles.forEach((file, index) => {
    const title = document.querySelector(`.file-title-input[data-index="${index}"]`)?.value || file.name;
    const desc = document.querySelector(`.file-desc-input[data-index="${index}"]`)?.value || '';
    const matiere = document.querySelector(`.file-matiere-input[data-index="${index}"]`)?.value || '';
    const anonymous = document.querySelector(`.file-anonymous-input[data-index="${index}"]`)?.checked || false;
    
    fileDetails.push({ file, title, desc, matiere, anonymous });
  });
  
  // Save to localStorage
  let uploads = JSON.parse(localStorage.getItem('uploads')) || [];
  fileDetails.forEach(detail => {
    uploads.push({
      id: Date.now() + Math.random(),
      name: detail.title,
      filename: detail.file.name,
      description: detail.desc,
      matiere: detail.matiere,
      anonymous: detail.anonymous,
      date: new Date().toISOString()
    });
  });
  localStorage.setItem('uploads', JSON.stringify(uploads));
  
  // Go to step 3
  goToStep(3);
}

// Drag and drop for upload
document.addEventListener('DOMContentLoaded', function() {
  const uploadArea = document.getElementById('upload-area');
  const fileInput = document.getElementById('file-input');
  
  if (uploadArea && fileInput) {
    uploadArea.addEventListener('click', () => fileInput.click());
    
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
      uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('dragover');
      const files = Array.from(e.dataTransfer.files);
      files.forEach(file => {
        if (file.type === 'application/pdf' || file.name.endsWith('.doc') || file.name.endsWith('.docx')) {
          uploadedFiles.push(file);
          displayUploadedFile(file);
          updateUploadProgress();
        } else {
          showNotification('Format de fichier non supporté. Utilisez PDF, DOC ou DOCX', 'warning');
        }
      });
    });
    
    // Initialize upload progress
    updateUploadProgress();
  }
});

// Book exchange functions
function requestExchange(bookId, bookTitle) {
  if (!isLoggedIn || !currentUser) {
    showNotification('Veuillez vous connecter pour demander un échange', 'warning');
    openModal('login-modal');
    return false;
  }
  
  // Store exchange request
  let exchanges = JSON.parse(localStorage.getItem('exchangeRequests')) || [];
  const exchange = {
    id: Date.now(),
    bookId: bookId,
    bookTitle: bookTitle,
    requester: currentUser.email,
    status: 'pending',
    date: new Date().toISOString()
  };
  exchanges.push(exchange);
  localStorage.setItem('exchangeRequests', JSON.stringify(exchanges));
  
  showNotification(`Demande d'échange pour "${bookTitle}" envoyée !`);
  return true;
}

function depositBook(bookId) {
  if (!isLoggedIn || !currentUser) {
    showNotification('Veuillez vous connecter pour déposer un livre', 'warning');
    openModal('login-modal');
    return false;
  }
  
  // Open deposit modal or show form
  if (bookId === 'new') {
    showNotification('Formulaire de dépôt de livre ouvert. Vous pouvez déposer votre livre pour échange (non vendre).');
  } else {
    showNotification(`Formulaire de dépôt pour le livre sélectionné ouvert. Vous pouvez déposer votre livre pour échange (non vendre).`);
  }
  // In a real app, this would open a modal with a form
  return true;
}

// Add CSS for notification animation
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
  
  .error-message {
    color: #d32f2f;
    font-size: 12px;
    margin-top: -10px;
    margin-bottom: 10px;
    display: none;
  }
`;
document.head.appendChild(style);
