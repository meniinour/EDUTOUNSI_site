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
});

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
  
  if (isLoggedIn && currentUser) {
    updateNavForLoggedIn();
  }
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

// Purchase handler - checks if user is logged in
function handlePurchase(id, title, price) {
  // Check if user is logged in
  if (!isLoggedIn || !currentUser) {
    showNotification('Veuillez vous connecter pour acheter cette ressource', 'warning');
    openModal('login-modal');
    return false;
  }

  // If free resource, download directly
  if (price === 0) {
    showNotification(`Téléchargement de "${title}" démarré !`);
    return true;
  }

  // Add to cart for paid resources
  addToCart(id, title, price);
  return true;
}

// Cart functions
function addToCart(id, title, price) {
  if (!isLoggedIn) {
    showNotification('Veuillez vous connecter pour ajouter des articles au panier.', 'warning');
    openModal('login-modal');
    return;
  }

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
  const cartCountBottom = document.getElementById('cart-count-bottom');
  const cartTotalBottom = document.getElementById('cart-total-bottom');
  
  if (!cartBottomBar) return;
  
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  if (totalItems > 0) {
    cartBottomBar.classList.add('active');
    if (cartCountBottom) cartCountBottom.textContent = totalItems + ' article(s)';
    if (cartTotalBottom) cartTotalBottom.textContent = formatPrice(total);
  } else {
    cartBottomBar.classList.remove('active');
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
}

// Close dropdowns when clicking outside
document.addEventListener('click', function(event) {
  const userMenu = document.querySelector('.user-menu-container');
  const dropdown = document.getElementById('user-dropdown');
  
  if (userMenu && dropdown && !userMenu.contains(event.target)) {
    dropdown.classList.remove('active');
  }
});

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
        <small>${resource.category} - ${resource.price === 0 ? 'Gratuit' : resource.price + '€'}</small>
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
  
  showNotification('Connexion réussie ! Bienvenue sur EDUEXCHANGE');
  closeModal('login-modal');
  updateNavForLoggedIn();
}

// Signup handler with validation
function handleSignup(event) {
  event.preventDefault();
  const name = event.target.querySelector('#signup-name').value;
  const email = event.target.querySelector('#signup-email').value;
  const password = event.target.querySelector('#signup-password').value;
  const field = event.target.querySelector('#signup-field').value;
  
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
    field: field,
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
  if (navActions && currentUser) {
    const userMenu = `
      <div class="cart-icon-container" onclick="toggleCart()">
        <span class="cart-icon">🛒</span>
        <span class="cart-badge" id="cart-badge">0</span>
      </div>
      <div class="user-menu-container">
        <div class="user-avatar" onclick="toggleUserMenu()">
          <span>${currentUser.initials}</span>
        </div>
        <div class="user-dropdown" id="user-dropdown">
          <a href="mon-compte.html">👤 Mon compte</a>
          <a href="#" onclick="handleLogout(); return false;">🚪 Déconnexion</a>
        </div>
      </div>
    `;
    navActions.innerHTML = userMenu;
    updateCartBadge();
  }
}

function handleLogout() {
  if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
    isLoggedIn = false;
    currentUser = null;
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    
    const navActions = document.getElementById('nav-actions');
    if (navActions) {
      navActions.innerHTML = `
        <div class="cart-icon-container" onclick="toggleCart()">
          <span class="cart-icon">🛒</span>
          <span class="cart-badge" id="cart-badge">0</span>
        </div>
        <div id="user-menu" class="user-menu-container">
          <a href="#login-modal" class="btn-login" onclick="openModal('login-modal'); return false;">Se connecter</a>
          <a href="#signup-modal" class="btn-signup" onclick="openModal('signup-modal'); return false;">Créer un compte</a>
        </div>
      `;
    }
    
    showNotification('Déconnexion réussie');
    
    // Redirect to home if on account page
    if (window.location.pathname.includes('mon-compte.html')) {
      window.location.href = 'index.html';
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
    showNotification(`Ressource payante : "${resource.title}" (${resource.price}€). Veuillez vous connecter pour l'acheter.`, 'warning');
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
  }
}

// Matières and Courses functions
function followCourse(courseId) {
  if (!isLoggedIn) {
    showNotification('Veuillez vous connecter pour suivre un cours', 'warning');
    openModal('login-modal');
    return;
  }
  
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
  if (!isLoggedIn) {
    showNotification('Veuillez vous connecter pour rejoindre une communauté', 'warning');
    openModal('login-modal');
    return;
  }
  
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
  if (!isLoggedIn) {
    showNotification('Veuillez vous connecter pour rejoindre une université', 'warning');
    openModal('login-modal');
    return;
  }
  
  let joinedUniversities = JSON.parse(localStorage.getItem('joinedUniversities')) || [];
  if (!joinedUniversities.includes(universityId)) {
    joinedUniversities.push(universityId);
    localStorage.setItem('joinedUniversities', JSON.stringify(joinedUniversities));
    
    // Update button state
    const button = event.target;
    button.textContent = 'Rejoint ✓';
    button.classList.add('joined');
    button.disabled = true;
    
    showNotification('Université rejointe avec succès ! Vous recevrez des notifications pour cette université.');
  } else {
    showNotification('Vous êtes déjà membre de cette université');
  }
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

// Filter universities by country and faculty
function filterUniversities() {
  const filterCountry = document.getElementById('filter-country')?.value || '';
  const filterFaculty = document.getElementById('filter-faculty-type')?.value || '';
  const searchTerm = document.getElementById('search-university')?.value.toLowerCase() || '';
  
  const countrySections = document.querySelectorAll('.country-section');
  const universityItems = document.querySelectorAll('.university-item');
  
  // Filter country sections
  countrySections.forEach(section => {
    const country = section.getAttribute('data-country');
    if (filterCountry && country !== filterCountry) {
      section.classList.add('hidden');
    } else {
      section.classList.remove('hidden');
    }
  });
  
  // Filter university items
  universityItems.forEach(item => {
    const faculty = item.getAttribute('data-faculty') || 'all';
    const universityName = item.querySelector('h4')?.textContent.toLowerCase() || '';
    
    let show = true;
    
    // Filter by faculty
    if (filterFaculty && faculty !== 'all' && !faculty.includes(filterFaculty)) {
      show = false;
    }
    
    // Filter by search term
    if (searchTerm && !universityName.includes(searchTerm)) {
      show = false;
    }
    
    // Filter by country (if country section is hidden, hide items too)
    const parentSection = item.closest('.country-section');
    if (parentSection && parentSection.classList.contains('hidden')) {
      show = false;
    }
    
    if (show) {
      item.classList.remove('hidden');
    } else {
      item.classList.add('hidden');
    }
  });
}

// Set Tunisia as default on page load
document.addEventListener('DOMContentLoaded', function() {
  const filterCountry = document.getElementById('filter-country');
  if (filterCountry) {
    filterCountry.value = 'tunisie';
    filterUniversities();
  }
});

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
          <h4>${course.name}</h4>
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
  showNotification(`Redirection vers les documents du cours "${courseName}" (${courseCode})`);
  // In a real application, this would redirect to a page showing documents for this course
  // For now, we'll just show a notification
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
  
  // Mock data for documents and members
  const documents = [
    { title: 'Cours d\'anatomie - Chapitre 1', author: 'Dr. Ahmed', date: '2024-01-15', downloads: 234 },
    { title: 'Fiches de révision PACES', author: 'Marie D.', date: '2024-01-10', downloads: 567 },
    { title: 'QCM corrigés médecine', author: 'Prof. Ben Ali', date: '2024-01-05', downloads: 890 }
  ];
  
  const members = [
    { name: 'Ahmed Ben Salah', role: 'Étudiant L3', joined: '2023-09-15' },
    { name: 'Marie Dubois', role: 'Étudiant L2', joined: '2023-10-20' },
    { name: 'Mohamed Trabelsi', role: 'Étudiant L1', joined: '2024-01-05' }
  ];
  
  document.getElementById('community-docs-list').innerHTML = documents.map(doc => `
    <div class="community-doc-item">
      <div class="doc-icon">📄</div>
      <div class="doc-info">
        <h4>${doc.title}</h4>
        <p>Par ${doc.author} · ${doc.downloads} téléchargements</p>
      </div>
      <button class="btn-download-doc">Télécharger</button>
    </div>
  `).join('');
  
  document.getElementById('community-members-list').innerHTML = members.map(member => `
    <div class="community-member-item">
      <div class="member-avatar">${member.name.charAt(0)}</div>
      <div class="member-info">
        <h4>${member.name}</h4>
        <p>${member.role} · Membre depuis ${member.joined}</p>
      </div>
    </div>
  `).join('');
  
  openModal('community-modal');
}

function showCommunityTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.community-tab-content').forEach(content => content.classList.remove('active'));
  
  event.target.classList.add('active');
  document.getElementById(`community-${tab}`).classList.add('active');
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
          <button class="btn-add-cart" onclick="handlePurchase(10, 'Acheter livre annoté prépa ingénieur - Physique MPSI', 28); closeModal('document-modal');">Acheter pour 28€</button>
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
          <button class="btn-add-cart" onclick="handlePurchase(11, 'Livre de droit constitutionnel annoté L1', 22); closeModal('document-modal');">Acheter pour 22€</button>
        </div>
      </div>
    `
  },
  12: {
    title: 'Anatomie médecine dentaire - Livre annoté',
    type: 'Livre',
    description: 'Manuel d'anatomie avec surlignages',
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
          <button class="btn-add-cart" onclick="handlePurchase(12, 'Anatomie médecine dentaire - Livre annoté', 35); closeModal('document-modal');">Acheter pour 35€</button>
        </div>
      </div>
    `
  },
  13: {
    title: 'Mathématiques prépa PCSI - Livre avec corrections',
    type: 'Livre',
    description: 'Livre avec corrections d'exercices détaillées',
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
          <button class="btn-add-cart" onclick="handlePurchase(13, 'Mathématiques prépa PCSI - Livre avec corrections', 25); closeModal('document-modal');">Acheter pour 25€</button>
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
          <button class="btn-add-cart" onclick="handlePurchase(14, 'Génie civil - Mécanique des structures annoté', 30); closeModal('document-modal');">Acheter pour 30€</button>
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
          <button class="btn-add-cart" onclick="handlePurchase(1, 'Livre annoté prépa MPSI - Mathématiques', 25); closeModal('document-modal');">Acheter pour 25€</button>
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
          <button class="btn-add-cart" onclick="handlePurchase(2, 'Fiches de révision médecine dentaire', 12); closeModal('document-modal');">Acheter pour 12€</button>
        </div>
      </div>
    `
  },
  3: {
    title: 'Dataset pour projet machine learning étudiant',
    type: 'Dataset',
    description: 'Jeu de données nettoyé avec notebook Jupyter et exemples d'analyse',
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
          <button class="btn-add-cart" onclick="handlePurchase(4, 'Template PowerPoint soutenance master', 8); closeModal('document-modal');">Acheter pour 8€</button>
        </div>
      </div>
    `
  }
};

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
  if (!isLoggedIn) {
    showNotification('Veuillez vous connecter pour ajouter un cours', 'warning');
    openModal('login-modal');
    return;
  }
  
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
  
  if (step === 3) {
    showNotification('Upload terminé avec succès ! Vos documents sont maintenant disponibles.');
  }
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
