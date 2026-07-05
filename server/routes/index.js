const express = require('express');
const router = express.Router();

const { registerUser, loginUser, logoutUser, getMe } = require('../controllers/auth.controller');
const { getProducts, getProductById } = require('../controllers/product.controller');
const { addToCart, getCart, updateCartItem, removeCartItem } = require('../controllers/cart.controller');
const { createOrder, getOrders } = require('../controllers/order.controller');
const { protect } = require('../middleware/auth.middleware');

// Authentication Routes
router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/logout', logoutUser);
router.get('/api/auth/me', getMe); // Client helper route for user state checking

// Product Routes
router.get('/products', getProducts);
router.get('/products/:id', getProductById);

// Cart Routes
router.post('/cart/add', addToCart);
router.get('/cart', getCart);
router.put('/cart/update', updateCartItem);
router.delete('/cart/remove', removeCartItem);

// Order Routes
router.post('/orders', protect, createOrder);
router.get('/orders', protect, getOrders);

module.exports = router;
