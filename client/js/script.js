document.addEventListener('DOMContentLoaded', () => {
  // --- Global Navigation & Auth Setup ---
  checkAuthStatus();
  updateCartBadge();

  // --- Page Routing Logic ---
  const path = window.location.pathname;

  if (path.endsWith('/') || path.endsWith('/index.html')) {
    initHomePage();
  } else if (path.endsWith('/products.html')) {
    initProductsPage();
  } else if (path.endsWith('/product.html')) {
    initProductDetailPage();
  } else if (path.endsWith('/cart.html')) {
    initCartPage();
  } else if (path.endsWith('/login.html')) {
    initLoginPage();
  } else if (path.endsWith('/register.html')) {
    initRegisterPage();
  } else if (path.endsWith('/checkout.html')) {
    initCheckoutPage();
  } else if (path.endsWith('/success.html')) {
    initSuccessPage();
  }
});

// --- API Helpers ---
const API = {
  async get(url) {
    try {
      const res = await fetch(url);
      return await res.json();
    } catch (err) {
      console.error(`API GET Error for ${url}:`, err);
      return { error: true, message: err.message };
    }
  },

  async post(url, data) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      return { status: res.status, data: await res.json() };
    } catch (err) {
      console.error(`API POST Error for ${url}:`, err);
      return { status: 500, data: { message: err.message } };
    }
  },

  async put(url, data) {
    try {
      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      return { status: res.status, data: await res.json() };
    } catch (err) {
      console.error(`API PUT Error for ${url}:`, err);
      return { status: 500, data: { message: err.message } };
    }
  },

  async delete(url, data) {
    try {
      const res = await fetch(url, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      return { status: res.status, data: await res.json() };
    } catch (err) {
      console.error(`API DELETE Error for ${url}:`, err);
      return { status: 500, data: { message: err.message } };
    }
  }
};

// --- Check Auth Status ---
async function checkAuthStatus() {
  const result = await API.get('/api/auth/me');
  const authPlaceholder = document.getElementById('auth-placeholder');
  
  if (!authPlaceholder) return;

  if (result.loggedIn) {
    authPlaceholder.innerHTML = `
      <div style="display: flex; align-items: center; gap: 1rem;">
        <span class="user-greeting">Hi, ${result.user.name.split(' ')[0]}</span>
        <a href="#" id="logout-btn" class="nav-link" style="color: var(--secondary);">Logout</a>
      </div>
    `;
    
    // Add logout handler
    document.getElementById('logout-btn').addEventListener('click', async (e) => {
      e.preventDefault();
      const res = await fetch('/logout');
      if (res.ok) {
        window.location.href = '/index.html';
      }
    });
  } else {
    authPlaceholder.innerHTML = `<a href="/login.html" class="nav-link">Login</a>`;
  }
}

// --- Cart Badge Update ---
async function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;

  const result = await API.get('/cart');
  if (result && typeof result.cartCount === 'number') {
    badge.textContent = result.cartCount;
    badge.style.display = result.cartCount > 0 ? 'flex' : 'none';
  }
}

// --- Alert Helpers ---
function showAlert(alertId, message, type = 'danger') {
  const alertBox = document.getElementById(alertId);
  if (!alertBox) return;

  alertBox.className = `alert alert-${type}`;
  alertBox.textContent = message;
  alertBox.style.display = 'block';

  // Auto-scroll to alert
  alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideAlert(alertId) {
  const alertBox = document.getElementById(alertId);
  if (alertBox) alertBox.style.display = 'none';
}

// --- Home Page ---
async function initHomePage() {
  const container = document.getElementById('featured-products-container');
  if (!container) return;

  const products = await API.get('/products');
  if (products.error || !Array.isArray(products)) {
    container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--error);">Error loading products. Please try again later.</p>`;
    return;
  }

  if (products.length === 0) {
    container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No products found.</p>`;
    return;
  }

  // Display first 3 products as featured
  const featured = products.slice(0, 3);
  container.innerHTML = featured.map(product => renderProductCard(product)).join('');
}

// --- Products Page ---
async function initProductsPage() {
  const container = document.getElementById('products-catalog-container');
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  const initialCategory = urlParams.get('category') || 'all';
  const initialSearch = urlParams.get('search') || '';

  // Setup initial search input value if any
  const searchInput = document.getElementById('search-input');
  if (searchInput && initialSearch) {
    searchInput.value = initialSearch;
  }

  // Set category tab active
  setActiveCategoryTab(initialCategory);

  // Fetch and display products
  await loadCatalog(initialCategory, initialSearch);

  // Setup click listeners for filters
  const filterGroup = document.getElementById('category-filters');
  if (filterGroup) {
    filterGroup.addEventListener('click', async (e) => {
      if (e.target.classList.contains('filter-btn')) {
        const category = e.target.getAttribute('data-category');
        
        // Update URL query parameters silently
        const url = new URL(window.location);
        url.searchParams.set('category', category);
        url.searchParams.delete('search'); // clear search when clicking category
        window.history.pushState({}, '', url);

        if (searchInput) searchInput.value = ''; // clear input
        document.getElementById('search-results-text').style.display = 'none';

        setActiveCategoryTab(category);
        await loadCatalog(category, '');
      }
    });
  }
}

function setActiveCategoryTab(category) {
  const buttons = document.querySelectorAll('#category-filters .filter-btn');
  buttons.forEach(btn => {
    if (btn.getAttribute('data-category') === category) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  const title = document.getElementById('page-title');
  if (title) {
    title.textContent = category === 'all' ? 'All Products' : `${category.charAt(0).toUpperCase() + category.slice(1)} Collection`;
  }
}

async function loadCatalog(category, search) {
  const container = document.getElementById('products-catalog-container');
  container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">Loading products...</p>`;

  let queryUrl = '/products';
  const params = [];
  if (category && category !== 'all') params.push(`category=${category}`);
  if (search) params.push(`search=${encodeURIComponent(search)}`);
  
  if (params.length > 0) {
    queryUrl += `?${params.join('&')}`;
  }

  const products = await API.get(queryUrl);

  if (search) {
    const searchText = document.getElementById('search-results-text');
    if (searchText) {
      searchText.style.display = 'block';
      searchText.querySelector('span').textContent = search;
    }
  }

  if (products.error || !Array.isArray(products)) {
    container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--error);">Error loading products. Please try again.</p>`;
    return;
  }

  if (products.length === 0) {
    container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 2rem;">No products match your criteria.</p>`;
    return;
  }

  container.innerHTML = products.map(product => renderProductCard(product)).join('');
}

// --- Product Card Render ---
function renderProductCard(product) {
  const isOutOfStock = product.stock <= 0;
  return `
    <div class="product-card">
      <div class="product-img-wrapper">
        <img src="${product.image}" alt="${product.title}">
        <span class="product-category-tag">${product.category}</span>
      </div>
      <div class="product-info">
        <h3 class="product-title">${product.title}</h3>
        <p class="product-desc">${product.description}</p>
        <div class="product-bottom">
          <span class="product-price">₹${product.price.toFixed(2)}</span>
        </div>
        <div class="product-actions">
          <a href="/product.html?id=${product._id}" class="btn btn-secondary btn-sm">View Details</a>
          <button 
            onclick="handleAddToCart('${product._id}', 1)" 
            class="btn btn-primary btn-sm" 
            ${isOutOfStock ? 'disabled style="background-color: var(--text-light); cursor: not-allowed; box-shadow: none;"' : ''}
          >
            ${isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  `;
}

// --- Add to Cart Event Handler (Global Scope) ---
async function handleAddToCart(productId, quantity) {
  const result = await API.post('/cart/add', { productId, quantity });
  if (result.status === 200) {
    updateCartBadge();
    
    // Page specific alert display
    const alertId = document.getElementById('product-alert') ? 'product-alert' : 'cart-alert';
    if (document.getElementById(alertId)) {
      showAlert(alertId, 'Added to cart successfully!', 'success');
      setTimeout(() => hideAlert(alertId), 3000);
    } else {
      alert('Product added to cart!');
    }
  } else {
    alert(result.data.message || 'Failed to add item to cart.');
  }
}
window.handleAddToCart = handleAddToCart; // Expose to HTML inline calls

// --- Product Detail Page ---
async function initProductDetailPage() {
  const container = document.getElementById('product-details-container');
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  if (!productId) {
    container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--error);">Invalid Product ID.</p>`;
    return;
  }

  const product = await API.get(`/products/${productId}`);
  if (product.message || product.error) {
    container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--error);">${product.message || 'Error loading product details.'}</p>`;
    return;
  }

  const isOutOfStock = product.stock <= 0;

  container.innerHTML = `
    <div class="detail-img-container">
      <img src="${product.image}" alt="${product.title}">
    </div>
    <div class="detail-info">
      <span class="detail-category">${product.category}</span>
      <h1 class="detail-title">${product.title}</h1>
      <div class="detail-price">₹${product.price.toFixed(2)}</div>
      <p class="detail-desc">${product.description}</p>
      
      <div class="detail-meta">
        <div class="meta-item">Availability: 
          <span class="stock-badge ${isOutOfStock ? 'stock-out' : 'stock-in'}">
            ${isOutOfStock ? 'Out of Stock' : `In Stock (${product.stock} available)`}
          </span>
        </div>
        <div class="meta-item">Item Code: <span>${product._id.substring(18)}</span></div>
      </div>

      <div class="detail-purchase">
        ${isOutOfStock ? '' : `
          <div class="qty-selector">
            <button class="qty-btn" id="qty-minus">-</button>
            <div class="qty-val" id="qty-value">1</div>
            <button class="qty-btn" id="qty-plus">+</button>
          </div>
        `}
        <button 
          id="add-to-cart-btn" 
          class="btn btn-accent" 
          ${isOutOfStock ? 'disabled style="background-color: var(--text-light); cursor: not-allowed; box-shadow: none;"' : ''}
        >
          ${isOutOfStock ? 'Out of Stock' : 'Add to Shopping Cart'}
        </button>
      </div>
    </div>
  `;

  if (!isOutOfStock) {
    const qtyValue = document.getElementById('qty-value');
    const qtyMinus = document.getElementById('qty-minus');
    const qtyPlus = document.getElementById('qty-plus');
    const addToCartBtn = document.getElementById('add-to-cart-btn');

    let currentQty = 1;

    qtyMinus.addEventListener('click', () => {
      if (currentQty > 1) {
        currentQty--;
        qtyValue.textContent = currentQty;
      }
    });

    qtyPlus.addEventListener('click', () => {
      if (currentQty < product.stock) {
        currentQty++;
        qtyValue.textContent = currentQty;
      } else {
        showAlert('product-alert', `Only ${product.stock} units available in stock.`, 'danger');
        setTimeout(() => hideAlert('product-alert'), 3000);
      }
    });

    addToCartBtn.addEventListener('click', async () => {
      const result = await API.post('/cart/add', { productId: product._id, quantity: currentQty });
      if (result.status === 200) {
        updateCartBadge();
        showAlert('product-alert', `Added ${currentQty} item(s) to cart successfully!`, 'success');
        setTimeout(() => hideAlert('product-alert'), 4000);
      } else {
        showAlert('product-alert', result.data.message || 'Failed to add item.', 'danger');
      }
    });
  }
}

// --- Cart Page ---
async function initCartPage() {
  await renderCart();
}

async function renderCart() {
  const container = document.getElementById('cart-content-wrapper');
  if (!container) return;

  const result = await API.get('/cart');
  if (result.error || !result.items) {
    container.innerHTML = `<p style="text-align: center; color: var(--error);">Error loading cart. Please try again.</p>`;
    return;
  }

  if (result.items.length === 0) {
    container.innerHTML = `
      <div class="empty-cart-state">
        <div class="empty-cart-icon">🛒</div>
        <h3 style="font-size: 1.4rem; margin-bottom: 0.5rem;">Your Cart is Empty</h3>
        <p>Looks like you haven't added anything to your cart yet.</p>
        <a href="/products.html" class="btn btn-primary">Start Shopping</a>
      </div>
      
      <!-- Order History Box (Guest/Member) -->
      <div id="order-history-section" style="margin-top: 4rem;"></div>
    `;
    loadOrderHistory();
    return;
  }

  let cartItemsHtml = result.items.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">
        <img src="${item.image}" alt="${item.title}">
      </div>
      <div class="cart-item-details">
        <a href="/product.html?id=${item.productId}"><h4>${item.title}</h4></a>
        <p>Price: ₹${item.price.toFixed(2)}</p>
      </div>
      <div class="qty-selector" style="height: 38px;">
        <button class="qty-btn" onclick="updateItemQty('${item.productId}', ${item.quantity - 1})">-</button>
        <div class="qty-val" style="width: 30px;">${item.quantity}</div>
        <button class="qty-btn" onclick="updateItemQty('${item.productId}', ${item.quantity + 1})">+</button>
      </div>
      <div class="cart-item-price">₹${item.totalPrice.toFixed(2)}</div>
      <button class="cart-item-remove" onclick="removeCartItem('${item.productId}')">✕</button>
    </div>
  `).join('');

  container.innerHTML = `
    <div class="cart-layout">
      <!-- Items List -->
      <div class="cart-items-card">
        <div class="cart-header-flex">
          <h3>Cart Items (${result.cartCount})</h3>
          <button class="btn btn-secondary btn-sm" onclick="clearCart()">Clear Cart</button>
        </div>
        <div>
          ${cartItemsHtml}
        </div>
      </div>

      <!-- Checkout Summary -->
      <div class="cart-summary-card">
        <h3>Summary</h3>
        <div class="summary-row">
          <span>Subtotal</span>
          <span>₹${result.totalAmount.toFixed(2)}</span>
        </div>
        <div class="summary-row">
          <span>Shipping</span>
          <span style="color: var(--success); font-weight: 600;">FREE</span>
        </div>
        <div class="summary-row total">
          <span>Total</span>
          <span>₹${result.totalAmount.toFixed(2)}</span>
        </div>
        <a href="/checkout.html" class="btn btn-accent btn-block" style="margin-top: 1.5rem; height: 48px;">Proceed to Checkout</a>
      </div>
    </div>
    
    <!-- Order History Container -->
    <div id="order-history-section" style="margin-top: 4rem;"></div>
  `;

  loadOrderHistory();
}

// --- Cart Mutating Event Handlers (Global) ---
async function updateItemQty(productId, quantity) {
  const result = await API.put('/cart/update', { productId, quantity });
  if (result.status === 200) {
    updateCartBadge();
    renderCart();
  } else {
    showAlert('cart-alert', result.data.message || 'Failed to update quantity.');
  }
}
window.updateItemQty = updateItemQty;

async function removeCartItem(productId) {
  const result = await API.delete('/cart/remove', { productId });
  if (result.status === 200) {
    updateCartBadge();
    renderCart();
  } else {
    showAlert('cart-alert', result.data.message || 'Failed to remove item.');
  }
}
window.removeCartItem = removeCartItem;

async function clearCart() {
  const result = await API.get('/cart');
  if (result && result.items) {
    for (const item of result.items) {
      await API.delete('/cart/remove', { productId: item.productId });
    }
    updateCartBadge();
    renderCart();
  }
}
window.clearCart = clearCart;

// --- Load Order History ---
async function loadOrderHistory() {
  const historyContainer = document.getElementById('order-history-section');
  if (!historyContainer) return;

  const auth = await API.get('/api/auth/me');
  if (!auth.loggedIn) {
    historyContainer.innerHTML = '';
    return; // Don't show order history if guest
  }

  const orders = await API.get('/orders');
  if (orders.error || !Array.isArray(orders) || orders.length === 0) {
    historyContainer.innerHTML = `
      <div style="background-color: var(--card-bg); padding: 2rem; border-radius: var(--radius-lg); border: 1px solid var(--border);">
        <h3 style="margin-bottom: 0.8rem; font-weight: 700;">Order History</h3>
        <p style="color: var(--text-muted); font-size: 0.95rem;">You haven't placed any orders yet.</p>
      </div>
    `;
    return;
  }

  let ordersHtml = orders.map(order => {
    const date = new Date(order.orderDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    const itemsText = order.products.map(p => `${p.title} (x${p.quantity})`).join(', ');

    return `
      <div style="background-color: var(--card-bg); padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--border); margin-bottom: 1rem; box-shadow: var(--shadow-sm);">
        <div style="display: flex; justify-content: space-between; flex-wrap: wrap; margin-bottom: 0.8rem; border-bottom: 1px dashed var(--border); padding-bottom: 0.6rem;">
          <div>
            <span style="font-weight: 700; color: var(--text);">Order ID: </span>
            <span style="font-family: monospace; font-size: 0.85rem;">${order._id}</span>
          </div>
          <div style="color: var(--text-muted); font-size: 0.9rem;">${date}</div>
        </div>
        <div style="font-size: 0.95rem; margin-bottom: 0.6rem;">
          <span style="font-weight: 600;">Items: </span>
          <span style="color: var(--text-muted);">${itemsText}</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <span style="font-size: 0.9rem; color: var(--text-light);">Ship to: </span>
            <span style="font-size: 0.9rem; font-weight: 500;">${order.shippingAddress.fullName}</span>
          </div>
          <div style="font-weight: 700; color: var(--primary); font-size: 1.1rem;">₹${order.totalAmount.toFixed(2)}</div>
        </div>
      </div>
    `;
  }).join('');

  historyContainer.innerHTML = `
    <h3 style="margin-bottom: 1.2rem; font-weight: 700;">Your Order History</h3>
    <div>
      ${ordersHtml}
    </div>
  `;
}

// --- Login Page ---
function initLoginPage() {
  const form = document.getElementById('login-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert('login-alert');

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    const result = await API.post('/login', { email, password });
    if (result.status === 200) {
      // Check if redirect query param exists
      const urlParams = new URLSearchParams(window.location.search);
      const redirect = urlParams.get('redirect') || 'index.html';
      window.location.href = `/${redirect}`;
    } else {
      showAlert('login-alert', result.data.message || 'Invalid email or password.');
    }
  });
}

// --- Register Page ---
function initRegisterPage() {
  const form = document.getElementById('register-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert('register-alert');

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (password !== confirmPassword) {
      showAlert('register-alert', 'Passwords do not match.');
      return;
    }

    const result = await API.post('/register', { name, email, password, confirmPassword });
    if (result.status === 201) {
      window.location.href = '/index.html';
    } else {
      showAlert('register-alert', result.data.message || 'Registration failed.');
    }
  });
}

// --- Checkout Page ---
async function initCheckoutPage() {
  const auth = await API.get('/api/auth/me');
  if (!auth.loggedIn) {
    // Redirect to login, remembering to return to checkout
    window.location.href = '/login.html?redirect=checkout.html';
    return;
  }

  const cart = await API.get('/cart');
  if (!cart || !cart.items || cart.items.length === 0) {
    window.location.href = '/cart.html';
    return;
  }

  // Render checkout items summary
  const summaryContainer = document.getElementById('checkout-summary-items');
  summaryContainer.innerHTML = cart.items.map(item => `
    <div style="display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 0.8rem;">
      <span style="color: var(--text-muted);">${item.title} (x${item.quantity})</span>
      <span style="font-weight: 500;">₹${item.totalPrice.toFixed(2)}</span>
    </div>
  `).join('');

  document.getElementById('checkout-total-price').textContent = `₹${cart.totalAmount.toFixed(2)}`;

  // Handle order submission
  const form = document.getElementById('checkout-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert('checkout-alert');

    const fullName = document.getElementById('fullName').value.trim();
    const phoneNumber = document.getElementById('phoneNumber').value.trim();
    const address = document.getElementById('address').value.trim();
    const city = document.getElementById('city').value.trim();
    const state = document.getElementById('state').value.trim();
    const pinCode = document.getElementById('pinCode').value.trim();

    const orderData = { fullName, phoneNumber, address, city, state, pinCode };
    
    const result = await API.post('/orders', orderData);
    if (result.status === 201) {
      window.location.href = `/success.html?orderId=${result.data.orderId}&amount=${result.data.order.totalAmount}`;
    } else {
      showAlert('checkout-alert', result.data.message || 'Checkout failed. Please try again.');
    }
  });
}

// --- Success Page ---
function initSuccessPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const orderId = urlParams.get('orderId') || 'N/A';
  const amount = urlParams.get('amount') || '0.00';

  const orderIdEl = document.getElementById('success-order-id');
  const amountEl = document.getElementById('success-order-amount');

  if (orderIdEl) orderIdEl.textContent = orderId;
  if (amountEl) amountEl.textContent = `₹${parseFloat(amount).toFixed(2)}`;
}
