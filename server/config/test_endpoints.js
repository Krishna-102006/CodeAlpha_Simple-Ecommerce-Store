// Node native fetch is global, no require needed.

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

async function runTests() {
  console.log('===================================================');
  console.log('STARTING AUTOMATED ENDPOINT INTEGRATION TESTS');
  console.log('===================================================');

  let sessionCookie = '';

  // Helper for requests, managing cookies
  async function api(path, method = 'GET', body = null) {
    const headers = {};
    if (body) {
      headers['Content-Type'] = 'application/json';
    }
    if (sessionCookie) {
      headers['Cookie'] = sessionCookie;
    }

    const config = {
      method,
      headers
    };
    if (body) {
      config.body = JSON.stringify(body);
    }

    const res = await fetch(`${BASE_URL}${path}`, config);
    
    // Capture set-cookie
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      // Extract session cookie (e.g. connect.sid)
      sessionCookie = setCookie.split(';')[0];
    }

    const data = await res.json();
    return { status: res.status, data };
  }

  try {
    // 1. Fetch products list
    console.log('\n[TEST 1] Fetching products list...');
    const productsRes = await api('/products');
    if (productsRes.status === 200 && Array.isArray(productsRes.data) && productsRes.data.length >= 25) {
      console.log(`-> SUCCESS: Retrieved ${productsRes.data.length} products.`);
    } else {
      throw new Error(`Failed to retrieve products catalog. Status: ${productsRes.status}`);
    }

    const testProduct = productsRes.data[0];
    const productId = testProduct._id;

    // 2. Fetch single product details
    console.log(`\n[TEST 2] Fetching product details for ID: ${productId}...`);
    const detailRes = await api(`/products/${productId}`);
    if (detailRes.status === 200 && detailRes.data.title === testProduct.title) {
      console.log(`-> SUCCESS: Retrieved product details: "${detailRes.data.title}"`);
    } else {
      throw new Error(`Failed to retrieve product detail. Status: ${detailRes.status}`);
    }

    // 3. Try to access cart (should be empty for now)
    console.log('\n[TEST 3] Fetching initial cart...');
    const cartRes = await api('/cart');
    if (cartRes.status === 200 && cartRes.data.items.length === 0) {
      console.log('-> SUCCESS: Initial cart is empty as expected.');
    } else {
      throw new Error(`Failed to retrieve initial cart. Status: ${cartRes.status}`);
    }

    // 4. Add product to cart
    console.log(`\n[TEST 4] Adding product to cart: "${testProduct.title}" (Qty: 2)...`);
    const addCartRes = await api('/cart/add', 'POST', { productId, quantity: 2 });
    if (addCartRes.status === 200 && addCartRes.data.cartCount === 2) {
      console.log('-> SUCCESS: Added item to cart. Total items count: 2');
    } else {
      throw new Error(`Failed to add item to cart. Status: ${addCartRes.status}, Message: ${JSON.stringify(addCartRes.data)}`);
    }

    // 5. Verify cart items and amount
    console.log('\n[TEST 5] Verifying cart contents...');
    const cartVerifyRes = await api('/cart');
    const expectedAmount = testProduct.price * 2;
    if (
      cartVerifyRes.status === 200 &&
      cartVerifyRes.data.items.length === 1 &&
      cartVerifyRes.data.totalAmount === expectedAmount
    ) {
      console.log(`-> SUCCESS: Cart contains "${cartVerifyRes.data.items[0].title}" with subtotal ₹${cartVerifyRes.data.totalAmount}`);
    } else {
      throw new Error(`Cart verification failed. Status: ${cartVerifyRes.status}, Total Amount: ${cartVerifyRes.data.totalAmount}`);
    }

    // 6. Update cart item quantity
    console.log('\n[TEST 6] Updating cart quantity to 3 items...');
    const updateCartRes = await api('/cart/update', 'PUT', { productId, quantity: 3 });
    const cartVerifyRes2 = await api('/cart');
    if (updateCartRes.status === 200 && cartVerifyRes2.data.cartCount === 3) {
      console.log(`-> SUCCESS: Quantity updated. New total amount: ₹${cartVerifyRes2.data.totalAmount}`);
    } else {
      throw new Error(`Failed to update cart quantity. Status: ${updateCartRes.status}`);
    }

    // 7. Try to checkout without logging in (should fail with 401 Unauthorized)
    console.log('\n[TEST 7] Attempting checkout as guest...');
    const checkoutGuestRes = await api('/orders', 'POST', {
      fullName: 'Test User',
      phoneNumber: '1234567890',
      address: 'Test Lane',
      city: 'Test City',
      state: 'Test State',
      pinCode: '000000'
    });
    if (checkoutGuestRes.status === 401) {
      console.log('-> SUCCESS: Blocked unauthorized checkout. Received 401 as expected.');
    } else {
      throw new Error(`Expected 401 for guest checkout, but got status: ${checkoutGuestRes.status}`);
    }

    // 8. Register new user
    console.log('\n[TEST 8] Registering a new test user account...');
    const regEmail = `tester_${Date.now()}@example.com`;
    const registerRes = await api('/register', 'POST', {
      name: 'Integration Tester',
      email: regEmail,
      password: 'password123',
      confirmPassword: 'password123'
    });
    if (registerRes.status === 201) {
      console.log(`-> SUCCESS: User registered and logged in: ${registerRes.data.user.email}`);
    } else {
      throw new Error(`Registration failed. Status: ${registerRes.status}, Message: ${registerRes.data.message}`);
    }

    // 9. Verify cart persists across login session swap
    console.log('\n[TEST 9] Verifying cart items are retained after login...');
    const cartAfterLogin = await api('/cart');
    if (cartAfterLogin.status === 200 && cartAfterLogin.data.cartCount === 3) {
      console.log(`-> SUCCESS: Cart details retained. Item count: ${cartAfterLogin.data.cartCount}`);
    } else {
      throw new Error(`Cart items lost after login. Count: ${cartAfterLogin.data.cartCount}`);
    }

    // 10. Perform Checkout (create order)
    console.log('\n[TEST 10] Checking out shipping info and placing order...');
    const finalAmount = cartAfterLogin.data.totalAmount;
    const checkoutRes = await api('/orders', 'POST', {
      fullName: 'Integration Tester',
      phoneNumber: '9876543210',
      address: '100 Test Blvd, Suite A',
      city: 'Silicon Valley',
      state: 'California',
      pinCode: '94025'
    });
    if (checkoutRes.status === 201 && checkoutRes.data.orderId) {
      console.log(`-> SUCCESS: Order created! ID: ${checkoutRes.data.orderId}, Total Amount: ₹${checkoutRes.data.order.totalAmount}`);
    } else {
      throw new Error(`Checkout failed. Status: ${checkoutRes.status}, Message: ${checkoutRes.data.message}`);
    }

    // 11. Verify cart is empty after checkout
    console.log('\n[TEST 11] Verifying cart is cleared after successful order placement...');
    const cartPostCheckout = await api('/cart');
    if (cartPostCheckout.status === 200 && cartPostCheckout.data.items.length === 0) {
      console.log('-> SUCCESS: Shopping cart is empty.');
    } else {
      throw new Error(`Cart was not cleared. Items left: ${cartPostCheckout.data.items.length}`);
    }

    // 12. Fetch Order History
    console.log('\n[TEST 12] Fetching order history for logged-in user...');
    const ordersRes = await api('/orders');
    if (
      ordersRes.status === 200 &&
      Array.isArray(ordersRes.data) &&
      ordersRes.data.length === 1 &&
      ordersRes.data[0]._id === checkoutRes.data.orderId
    ) {
      console.log(`-> SUCCESS: Order history retrieved. Found 1 order matching ID: ${ordersRes.data[0]._id}`);
    } else {
      throw new Error(`Failed to retrieve order history. Status: ${ordersRes.status}`);
    }

    // 13. Logout
    console.log('\n[TEST 13] Logging out...');
    const logoutRes = await api('/logout');
    if (logoutRes.status === 200) {
      console.log('-> SUCCESS: User logged out.');
    } else {
      throw new Error(`Logout failed. Status: ${logoutRes.status}`);
    }

    // 14. Verify order history is now blocked (logged out)
    console.log('\n[TEST 14] Verifying order history is protected after logout...');
    const ordersPostLogout = await api('/orders');
    if (ordersPostLogout.status === 401) {
      console.log('-> SUCCESS: Order history access blocked (401) after logout.');
    } else {
      throw new Error(`Expected 401 for orders history check after logout, got: ${ordersPostLogout.status}`);
    }

    console.log('\n===================================================');
    console.log('ALL TESTS PASSED SUCCESSFULLY! FULL STACK INTEGRATION VERIFIED.');
    console.log('===================================================');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ TEST RUN FAILURE:', error.message);
    process.exit(1);
  }
}

// Run immediately
runTests();
