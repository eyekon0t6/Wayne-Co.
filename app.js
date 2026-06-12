// =========================================================================
// WAYNE & CO. - INTERACTIVE APPLICATION LIFECYCLE CONTROLLER
// =========================================================================

let cart = JSON.parse(localStorage.getItem('wayne_co_cart')) || [];
let currentQuickviewProduct = null;
let currentQuickviewQuantity = 0;

const productsContainer = document.getElementById('productsContainer');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartCountBadge = document.getElementById('cartCount');
const cartTotalLabel = document.getElementById('cartTotal');
const cartItemsContainer = document.getElementById('cartItems');
const checkoutBtn = document.getElementById('checkoutBtn');
const orderSummary = document.getElementById('orderSummary');
const searchInput = document.getElementById('globalSearchInput');
const searchResultsBox = document.getElementById('searchResults');

const productDetailModal = document.getElementById('productDetailModal');
const detailImageContainer = document.getElementById('detailImageContainer');
const detailName = document.getElementById('detailName');
const detailPrice = document.getElementById('detailPrice');
const detailDescription = document.getElementById('detailDescription');
const detailExtras = document.getElementById('detailExtras');
const detailQuantityInput = document.getElementById('detailQuantityInput');

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'fixed right-4 top-4 z-[70] rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold uppercase tracking-[0.25em] text-emerald-700 shadow-2xl';
  toast.textContent = message;
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 2800);
}

function normalizeSearchText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

function normalizeForExactMatch(value) {
  return normalizeSearchText(value).replace(/\s+/g, '');
}

function findExactProductMatch(term) {
  const query = normalizeForExactMatch(term);
  if (!query) return null;

  return bagProducts.find(product => normalizeForExactMatch(product.name) === query) || null;
}

function getScopedSearchResults(term) {
  const query = normalizeSearchText(term);
  if (!query) return [];

  return bagProducts.filter(product => {
    const haystack = [
      product.name,
      product.description,
      product.category,
      product.id,
      product.price
    ].join(' ');

    return normalizeSearchText(haystack).includes(query);
  }).slice(0, 6);
}

function getSearchTargetPage(product) {
  if (product.id < 100) return 'bags.html';
  if (product.id < 200) return 'fragrances.html';
  return 'skincare.html';
}

function renderSearchResults(term) {
  const exactMatch = findExactProductMatch(term);
  if (exactMatch) {
    searchResultsBox?.classList.add('hidden');
    searchResultsBox && (searchResultsBox.innerHTML = '');
    window.location.assign(`${getSearchTargetPage(exactMatch)}#product-${exactMatch.id}`);
    return;
  }

  const results = getScopedSearchResults(term);

  if (!searchResultsBox) return;

  if (!term.trim() || results.length === 0) {
    searchResultsBox.classList.add('hidden');
    searchResultsBox.innerHTML = '';
    return;
  }

  searchResultsBox.classList.remove('hidden');
  searchResultsBox.innerHTML = results.map(product => `
    <button type="button" class="search-result w-full rounded-xl border border-stone-100 bg-stone-50/80 p-3 text-left transition hover:bg-stone-100" data-href="${getSearchTargetPage(product)}#product-${product.id}">
      <div class="text-[10px] uppercase tracking-[0.25em] text-amber-700">${getSearchTargetPage(product).replace('.html', '').replace(/^./, c => c.toUpperCase())}</div>
      <div class="mt-1 text-sm font-semibold text-stone-900">${product.name}</div>
      <div class="text-[11px] text-stone-500">${product.description.slice(0, 72)}${product.description.length > 72 ? '…' : ''}</div>
    </button>
  `).join('');

  searchResultsBox.querySelectorAll('.search-result').forEach(button => {
    button.addEventListener('click', () => {
      window.location.href = button.getAttribute('data-href');
    });
  });
}

searchInput?.addEventListener('input', (event) => {
  renderSearchResults(event.target.value);
});

searchInput?.addEventListener('focus', () => renderSearchResults(searchInput.value));

document.addEventListener('click', (event) => {
  if (!searchResultsBox || !searchInput) return;
  const clickedInsideSearch = searchResultsBox.contains(event.target) || searchInput.contains(event.target);
  if (!clickedInsideSearch) {
    searchResultsBox.classList.add('hidden');
  }
});

function openCartDrawer() {
  cartSidebar?.classList.remove('translate-x-full');
  cartOverlay?.classList.remove('hidden');
}

function closeCartDrawer() {
  cartSidebar?.classList.add('translate-x-full');
  cartOverlay?.classList.add('hidden');
}

document.getElementById('cartBtn')?.addEventListener('click', openCartDrawer);
document.getElementById('closeCartBtn')?.addEventListener('click', closeCartDrawer);
cartOverlay?.addEventListener('click', () => {
  closeCartDrawer();
  closeProductQuickview();
  document.getElementById('loginModal')?.classList.replace('flex', 'hidden');
});

const loginModal = document.getElementById('loginModal');

function getStoredAccounts() {
  return JSON.parse(localStorage.getItem('wayne_co_accounts') || '[]');
}

function saveAccount(account) {
  const accounts = getStoredAccounts();
  accounts.push(account);
  localStorage.setItem('wayne_co_accounts', JSON.stringify(accounts));
}

function setAccessMode(mode) {
  localStorage.setItem('wayne_co_access_granted', mode);
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('wayne_co_current_user') || 'null');
  } catch {
    return null;
  }
}

function setCurrentUser(account) {
  localStorage.setItem('wayne_co_current_user', JSON.stringify(account));
}

function clearCurrentUser() {
  localStorage.removeItem('wayne_co_current_user');
}

function isSignedInUser() {
  return localStorage.getItem('wayne_co_access_granted') === 'signed-in' && !!getCurrentUser();
}

function updateAccountButtonLabel() {
  const accountButton = document.getElementById('loginBtn');
  if (!accountButton) return;

  const currentUser = getCurrentUser();
  if (currentUser?.name) {
    accountButton.textContent = `Hi, ${currentUser.name.split(' ')[0]}`;
  } else {
    accountButton.textContent = 'Account';
  }
}

function updateAccountStatus() {
  const statusBadge = document.getElementById('accountStatusBadge');
  if (!statusBadge) return;

  if (isSignedInUser()) {
    const currentUser = getCurrentUser();
    statusBadge.textContent = `Signed in as ${currentUser?.name || 'your account'}`;
    statusBadge.className = 'inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] uppercase tracking-[0.25em] text-emerald-700';
  } else {
    statusBadge.textContent = 'Guest browsing';
    statusBadge.className = 'inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] uppercase tracking-[0.25em] text-amber-700';
  }
}


function showAuthView(view) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const accountPanel = document.getElementById('accountPanel');
  const authIntro = document.getElementById('authIntro');
  const authTabs = document.getElementById('authTabs');
  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');

  if (!loginForm || !registerForm || !accountPanel || !authIntro) return;

  const signedIn = isSignedInUser();
  loginForm.classList.toggle('hidden', view !== 'login' || signedIn);
  registerForm.classList.toggle('hidden', view !== 'register' || signedIn);
  accountPanel.classList.toggle('hidden', !signedIn);
  authIntro.classList.toggle('hidden', signedIn);
  authTabs?.classList.toggle('hidden', signedIn);
  updateAccountStatus();

  if (tabLogin && tabRegister) {
    tabLogin.classList.toggle('border-stone-900', view === 'login');
    tabLogin.classList.toggle('text-stone-900', view === 'login');
    tabLogin.classList.toggle('border-transparent', view !== 'login');
    tabLogin.classList.toggle('text-stone-400', view !== 'login');

    tabRegister.classList.toggle('border-stone-900', view === 'register');
    tabRegister.classList.toggle('text-stone-900', view === 'register');
    tabRegister.classList.toggle('border-transparent', view !== 'register');
    tabRegister.classList.toggle('text-stone-400', view !== 'register');
  }

  if (signedIn) {
    const currentUser = getCurrentUser();
    document.getElementById('accountName').textContent = currentUser?.name || 'Luxury Guest';
    document.getElementById('accountEmail').textContent = currentUser?.email || '—';
    document.getElementById('accountAddress').textContent = currentUser?.address || 'No delivery address saved';
    document.getElementById('accountMember').textContent = currentUser?.createdAt ? new Date(currentUser.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently';
  }
}

function openAccountPanel() {
  loginModal?.classList.replace('hidden', 'flex');
  showAuthView(isSignedInUser() ? 'account' : 'login');
}

function openSignInPanel() {
  loginModal?.classList.replace('hidden', 'flex');
  showAuthView('login');
}

function signOutCurrentUser() {
  const keepBrowsing = window.confirm('Continue as guest? OK = guest, Cancel = leave the website.');

  if (keepBrowsing) {
    setAccessMode('guest');
    clearCurrentUser();
    updateAccountButtonLabel();
    showAuthView('login');
    loginModal?.classList.replace('flex', 'hidden');
    showToast('Welcome as guest');
    return;
  }

  setAccessMode('guest');
  clearCurrentUser();
  updateAccountButtonLabel();
  loginModal?.classList.replace('flex', 'hidden');
  window.location.href = 'about:blank';
}

function storeAccount(account) {
  const accounts = getStoredAccounts();
  accounts.push(account);
  localStorage.setItem('wayne_co_accounts', JSON.stringify(accounts));
}

document.getElementById('loginBtn')?.addEventListener('click', openAccountPanel);
document.getElementById('closeAuthBtn')?.addEventListener('click', () => {
  loginModal?.classList.replace('flex', 'hidden');
});

document.getElementById('tabLogin')?.addEventListener('click', () => {
  showAuthView('login');
});

document.getElementById('tabRegister')?.addEventListener('click', () => {
  showAuthView('register');
});

document.getElementById('signOutBtn')?.addEventListener('click', signOutCurrentUser);
document.getElementById('closeAccountBtn')?.addEventListener('click', () => {
  loginModal?.classList.replace('flex', 'hidden');
});

document.querySelectorAll('.guest-btn')?.forEach(button => {
  button.addEventListener('click', () => {
    setAccessMode('guest');
    clearCurrentUser();
    updateAccountButtonLabel();
    loginModal?.classList.replace('flex', 'hidden');
    showToast('Welcome as guest');
  });
});

document.getElementById('loginForm')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const email = form.querySelector('input[type="email"]').value.trim().toLowerCase();
  const password = form.querySelector('input[type="password"]').value;

  if (!isValidEmail(email) || !password) {
    showToast('Please enter a valid email and password');
    return;
  }

  const accounts = getStoredAccounts();
  const match = accounts.find(account => account.email.toLowerCase() === email && account.password === password);

  if (!match) {
    showToast('No matching account found. Please create one first.');
    return;
  }

  setAccessMode('signed-in');
  setCurrentUser(match);
  updateAccountButtonLabel();
  updateAccountStatus();
  loginModal?.classList.replace('flex', 'hidden');
  showToast('Signed in successfully');
});

document.getElementById('registerForm')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const textFields = form.querySelectorAll('input[type="text"]');
  const name = textFields[0]?.value.trim() || '';
  const address = textFields[1]?.value.trim() || '';
  const email = form.querySelector('input[type="email"]')?.value.trim().toLowerCase() || '';
  const password = form.querySelector('input[type="password"]')?.value || '';
  const accounts = getStoredAccounts();

  if (!name || !email || !password || !address) {
    showToast('Complete all account details before registering');
    return;
  }

  if (!isValidEmail(email)) {
    showToast('Please enter a valid email address');
    return;
  }

  const existing = accounts.find(account => account.email.toLowerCase() === email);
  if (existing) {
    showToast('Account already exists. Please sign in.');
    return;
  }

  const newAccount = { name, email, password, address, createdAt: new Date().toISOString() };
  saveAccount(newAccount);
  setAccessMode('signed-in');
  setCurrentUser(newAccount);
  updateAccountButtonLabel();
  updateAccountStatus();
  loginModal?.classList.replace('flex', 'hidden');
  showToast('Account created');
});

function getInventoryItems() {
  return window.bagProducts || bagProducts || [];
}

function sanitizeQuantityValue(value) {
  const cleaned = String(value ?? '').replace(/[^0-9]/g, '');
  if (cleaned === '') return 1;
  const parsed = parseInt(cleaned, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function sanitizeEditableQuantity(value) {
  return String(value ?? '').replace(/[^0-9]/g, '');
}

function setQuickviewQuantity(value) {
  currentQuickviewQuantity = sanitizeQuantityValue(value);
  if (detailQuantityInput) {
    detailQuantityInput.value = String(currentQuickviewQuantity);
    if (typeof detailQuantityInput.setSelectionRange === 'function') {
      detailQuantityInput.setSelectionRange(0, detailQuantityInput.value.length);
    }
  }
}

function updateCartLineQuantity(productId, value) {
  const sanitized = sanitizeQuantityValue(value);
  const targetLine = cart.find(item => item.id === productId);
  if (!targetLine) return;

  targetLine.quantity = sanitized;
  refreshCartUI();
}

function previewCartQuantityInput(event) {
  event.target.value = sanitizeEditableQuantity(event.target.value);
}

function handleCartQuantityInput(event, productId) {
  const rawValue = sanitizeEditableQuantity(event.target.value);
  const sanitized = rawValue === '' ? 1 : sanitizeQuantityValue(rawValue);
  event.target.value = String(sanitized);
  updateCartLineQuantity(productId, sanitized);
}

function renderProducts(productsList) {
  if (!productsContainer) return;

  if (productsList.length === 0) {
    productsContainer.innerHTML = `
      <div class="col-span-full py-16 text-center text-stone-400 font-light text-xs tracking-wider uppercase">
        No luxury selections matching your criterion.
      </div>`;
    return;
  }

  productsContainer.innerHTML = productsList.map(item => `
    <article class="group flex flex-col justify-between rounded border border-stone-200/60 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-stone-300 hover:shadow-xl">
      <div class="mb-4 aspect-square w-full overflow-hidden rounded bg-stone-100 relative cursor-pointer" onclick="triggerProductQuickview(${item.id})">
        <img src="${item.image}" alt="${item.name}" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" onerror="this.src='https://placehold.co/600x600/f5f5f4/44403c?text=${encodeURIComponent(item.name)}'">
      </div>
      <div>
        <h3 class="mb-1 font-serif text-sm font-medium text-stone-900 cursor-pointer hover:text-stone-600" onclick="triggerProductQuickview(${item.id})">${item.name}</h3>
        <p class="mb-4 text-xs font-semibold text-stone-950">₱${item.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
      </div>
      <button onclick="pushDirectToCart(${item.id})" class="w-full rounded bg-stone-900 py-2.5 text-[11px] font-medium uppercase tracking-wider text-white transition-colors hover:bg-stone-800 cursor-pointer">Add To Bag</button>
    </article>
  `).join('');
}

function refreshCartUI() {
  localStorage.setItem('wayne_co_cart', JSON.stringify(cart));

  const itemsCount = cart.reduce((sum, current) => sum + current.quantity, 0);
  const totalCost = cart.reduce((sum, current) => sum + (current.price * current.quantity), 0);

  if (cartCountBadge) cartCountBadge.textContent = itemsCount;
  if (cartTotalLabel) cartTotalLabel.textContent = `₱${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  const canCheckout = cart.length > 0 && isSignedInUser();

  if (checkoutBtn) {
    checkoutBtn.disabled = !canCheckout;
    checkoutBtn.innerHTML = canCheckout ? 'Complete Secure Order' : 'Account Required To Checkout';
  }
  const deliveryPromiseBox = document.getElementById('deliveryPromiseBox');
  const deliveryPromiseText = document.getElementById('deliveryPromiseText');
  const deliveryDriverText = document.getElementById('deliveryDriverText');
  const deliveryTrackingText = document.getElementById('deliveryTrackingText');
  const latestOrder = JSON.parse(localStorage.getItem('wayne_co_orders') || '[]')[0];

  if (deliveryPromiseBox) deliveryPromiseBox.classList.toggle('hidden', !isSignedInUser());
  if (deliveryPromiseText) deliveryPromiseText.textContent = `ETA: ${latestOrder?.eta || '2–4 business days'}`;
  if (deliveryDriverText) deliveryDriverText.textContent = `Driver: ${latestOrder?.driver || 'Atlas Courier'}`;
  if (deliveryTrackingText) deliveryTrackingText.textContent = `Tracking: ${latestOrder?.tracking || 'WCO-2026-001'}`;

  if (orderSummary) {
    orderSummary.textContent = !isSignedInUser()
      ? 'Create or sign in to your account before completing an order.'
      : cart.length === 0
        ? 'Your bag is ready for a secure boutique checkout.'
        : `${itemsCount} item${itemsCount === 1 ? '' : 's'} • Total ₱${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  }

  if (!cartItemsContainer) return;
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="flex h-64 flex-col items-center justify-center text-center">
        <i class="fa-solid fa-bag-shopping mb-3 text-4xl text-stone-200"></i>
        <p class="text-xs uppercase tracking-widest text-stone-400 font-light">Your shopping bag is empty</p>
      </div>`;
    return;
  }

  cartItemsContainer.innerHTML = cart.map(line => `
    <div class="flex items-center gap-4 border-b border-stone-100 pb-4">
      <div class="h-16 w-16 shrink-0 overflow-hidden rounded bg-stone-100">
        <img src="${line.image}" alt="${line.name}" class="h-full w-full object-cover">
      </div>
      <div class="flex-1">
        <h4 class="mb-0.5 font-serif text-xs font-medium text-stone-900">${line.name}</h4>
        <p class="mb-2 text-xs font-semibold text-stone-950">₱${(line.price * line.quantity).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center overflow-hidden rounded border border-stone-200 bg-white">
            <button onclick="modifyCartLineQuantity(${line.id}, -1)" class="cursor-pointer px-2 py-0.5 text-[10px] text-stone-500 hover:bg-stone-50"><i class="fa-solid fa-minus"></i></button>
            <input type="text" inputmode="numeric" pattern="[0-9]*" value="${line.quantity}" class="w-12 border-0 bg-transparent px-1 text-center text-[11px] font-medium text-stone-800 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" style="appearance:textfield; -moz-appearance:textfield;" onfocus="this.select()" oninput="previewCartQuantityInput(event)" onblur="handleCartQuantityInput(event, ${line.id})" onkeydown="if (event.key === 'Enter') { event.preventDefault(); handleCartQuantityInput(event, ${line.id}); }">
            <button onclick="modifyCartLineQuantity(${line.id}, 1)" class="cursor-pointer px-2 py-0.5 text-[10px] text-stone-500 hover:bg-stone-50"><i class="fa-solid fa-plus"></i></button>
          </div>
          <button onclick="dropCartLineItem(${line.id})" class="text-[10px] uppercase font-medium tracking-wider text-amber-800 hover:underline cursor-pointer">Remove</button>
        </div>
      </div>
    </div>
  `).join('');
}

function pushDirectToCart(productId) {
  const inventory = getInventoryItems();
  const matchingInventory = inventory.find(p => p.id === productId);
  if (!matchingInventory) return;

  const preExistingLine = cart.find(item => item.id === productId);
  if (preExistingLine) {
    preExistingLine.quantity += 1;
  } else {
    cart.push({ ...matchingInventory, quantity: 1 });
  }

  refreshCartUI();
  openCartDrawer();
}

function modifyCartLineQuantity(productId, adjustment) {
  const targetLine = cart.find(item => item.id === productId);
  if (!targetLine) return;

  targetLine.quantity += adjustment;
  if (targetLine.quantity <= 0) {
    cart = cart.filter(item => item.id !== productId);
  }
  refreshCartUI();
}

checkoutBtn?.addEventListener('click', () => {
  if (!isSignedInUser()) {
    showToast('Create an account first to checkout');
    openAccountPanel();
    return;
  }
  if (cart.length === 0) return;

  const itemsCount = cart.reduce((sum, current) => sum + current.quantity, 0);
  const totalCost = cart.reduce((sum, current) => sum + (current.price * current.quantity), 0);

  checkoutBtn.disabled = true;
  checkoutBtn.innerHTML = '<i class="fa-solid fa-circle-notch animate-spin mr-2"></i> Completing Order...';

  const currentUser = getCurrentUser();
  const order = {
    id: Date.now(),
    orderNumber: `WCO-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    purchaseDate: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    itemCount: itemsCount,
    total: totalCost,
    paymentMethod: 'Card •••• 4242',
    paymentStatus: 'Paid',
    shippingAddress: currentUser?.address || 'Delivery address on file',
    driver: ['Atlas Courier', 'Nova Express', 'Riley Freight'][Date.now() % 3],
    etaDate: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
    eta: new Date(Date.now() + 72 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    tracking: `TRK-${Date.now().toString().slice(-8)}`,
    status: 'Processing',
    progress: ['Order Placed', 'Payment Confirmed', 'Processing', 'Packed', 'Shipped'],
    items: cart.map(line => ({ id: line.id, name: line.name, quantity: line.quantity, price: line.price, image: line.image }))
  };

  const history = JSON.parse(localStorage.getItem('wayne_co_orders')) || [];
  history.unshift(order);
  localStorage.setItem('wayne_co_orders', JSON.stringify(history.slice(0, 10)));

  setTimeout(() => {
    localStorage.setItem('wayne_co_delivery', JSON.stringify({ tracking: order.tracking, eta: order.eta, driver: order.driver }));
    showToast(`Order ${order.orderNumber} placed successfully`);
    window.alert(`Order confirmed!\nTracking: ${order.tracking}\nEstimated delivery: ${order.eta}\nDriver: ${order.driver}`);
    cart = [];
    refreshCartUI();
    closeCartDrawer();
    checkoutBtn.disabled = false;
    checkoutBtn.innerHTML = 'Complete Secure Order';
  }, 1200);
});

function dropCartLineItem(productId) {
  cart = cart.filter(item => item.id !== productId);
  refreshCartUI();
}

window.triggerProductQuickview = function(productId) {
  const inventory = getInventoryItems();
  const selectedProduct = inventory.find(p => p.id === productId);
  if (!selectedProduct) return;

  currentQuickviewProduct = selectedProduct;
  setQuickviewQuantity(1);

  if (detailImageContainer) {
    detailImageContainer.innerHTML = `<img src="${selectedProduct.image}" alt="${selectedProduct.name}" class="h-full w-full object-cover">`;
  }
  if (detailName) detailName.textContent = selectedProduct.name;
  if (detailPrice) detailPrice.textContent = `₱${selectedProduct.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  if (detailDescription) detailDescription.textContent = selectedProduct.description;
  if (detailExtras) {
    detailExtras.innerHTML = '';
  }

  const categoryGroup = selectedProduct.id >= 201 ? 'skincare' : selectedProduct.id >= 101 ? 'fragrance' : 'bag';
  const detailMap = {
    bag: {
      ingredients: 'Premium leather, brushed brass accents, satin lining, reinforced stitching.',
      benefits: 'Structured silhouette, everyday versatility, and boutique-grade craftsmanship.',
      usage: 'Perfect for work, travel, and elevated evenings with a polished luxury finish.'
    },
    fragrance: {
      ingredients: 'Citrus zest, amber accord, white musk, sandalwood, and floral petals.',
      benefits: 'A long-lasting trail with fresh top notes and a warm, elegant dry-down.',
      usage: 'Spray on pulse points and allow the scent to settle naturally throughout the day.'
    },
    skincare: {
      ingredients: 'Botanical extracts, hyaluronic acid, turmeric, and skin-conditioning vitamins.',
      benefits: 'Hydrates, brightens, and supports the skin barrier for a radiant finish.',
      usage: 'Apply after cleansing, morning and night, for best results with consistent use.'
    }
  };
  if (detailExtras) {
    detailExtras.innerHTML = `
      <div class="rounded-xl border border-stone-200 bg-stone-50 p-3">
        <p class="text-[10px] uppercase tracking-[0.25em] text-stone-500">Ingredients</p>
        <p class="mt-1 text-xs text-stone-700">${detailMap[categoryGroup].ingredients}</p>
      </div>
      <div class="rounded-xl border border-stone-200 bg-stone-50 p-3">
        <p class="text-[10px] uppercase tracking-[0.25em] text-stone-500">Why it stands out</p>
        <p class="mt-1 text-xs text-stone-700">${detailMap[categoryGroup].benefits}</p>
      </div>
      <div class="rounded-xl border border-stone-200 bg-stone-50 p-3">
        <p class="text-[10px] uppercase tracking-[0.25em] text-stone-500">How to use</p>
        <p class="mt-1 text-xs text-stone-700">${detailMap[categoryGroup].usage}</p>
      </div>
    `;
  }

  document.getElementById('detailAddToCartBtn').onclick = () => {
    if (currentQuickviewQuantity <= 0) {
      showToast('Select at least 1 item');
      return;
    }

    const preExistingLine = cart.find(item => item.id === selectedProduct.id);
    if (preExistingLine) {
      preExistingLine.quantity += currentQuickviewQuantity;
    } else {
      cart.push({ ...selectedProduct, quantity: currentQuickviewQuantity });
    }
    refreshCartUI();
    closeProductQuickview();
    openCartDrawer();
  };

  const modal = document.getElementById('productDetailModal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
};

function closeProductQuickview() {
  productDetailModal?.classList.replace('flex', 'hidden');
}

function openProductQuickviewById(productId) {
  const modal = document.getElementById('productDetailModal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
  window.triggerProductQuickview?.(productId);
}

function handleProductHashLink() {
  const productHashMatch = location.hash.match(/^#product-(\d+)$/);
  if (!productHashMatch) return;

  window.setTimeout(() => {
    openProductQuickviewById(Number(productHashMatch[1]));
  }, 150);
}

document.getElementById('closeDetailBtn')?.addEventListener('click', closeProductQuickview);
document.getElementById('detailMinusBtn')?.addEventListener('click', () => {
  setQuickviewQuantity(currentQuickviewQuantity - 1);
});
document.getElementById('detailPlusBtn')?.addEventListener('click', () => {
  setQuickviewQuantity(currentQuickviewQuantity + 1);
});
detailQuantityInput?.addEventListener('focus', (event) => {
  event.target.select();
});
detailQuantityInput?.addEventListener('input', (event) => {
  const rawValue = sanitizeEditableQuantity(event.target.value);
  currentQuickviewQuantity = rawValue === '' ? 0 : parseInt(rawValue, 10);
  event.target.value = rawValue;
});

detailQuantityInput?.addEventListener('blur', () => {
  setQuickviewQuantity(currentQuickviewQuantity || 1);
});

detailQuantityInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    setQuickviewQuantity(event.target.value);
  }
});

window.addEventListener('DOMContentLoaded', () => {
  updateAccountButtonLabel();
  updateAccountStatus();
  refreshCartUI();
  handleProductHashLink();

  if (location.hash === '#signin') {
    openSignInPanel();
  } else if (location.hash === '#account') {
    openAccountPanel();
  } else if (!localStorage.getItem('wayne_co_access_granted')) {
    loginModal?.classList.replace('hidden', 'flex');
  }
});

window.addEventListener('hashchange', handleProductHashLink);

window.pushDirectToCart = pushDirectToCart;
window.dropCartLineItem = dropCartLineItem;
window.modifyCartLineQuantity = modifyCartLineQuantity;
window.updateCartLineQuantity = updateCartLineQuantity;
window.handleCartQuantityInput = handleCartQuantityInput;
window.previewCartQuantityInput = previewCartQuantityInput;
window.renderProducts = renderProducts;
