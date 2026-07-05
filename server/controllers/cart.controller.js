const Product = require('../models/product.model');

// Helper to initialize cart in session if it doesn't exist
const getSessionCart = (req) => {
  if (!req.session.cart) {
    req.session.cart = [];
  }
  return req.session.cart;
};

// Helper to get total number of items in cart
const getCartCount = (cart) => {
  return cart.reduce((total, item) => total + item.quantity, 0);
};

// @desc    Add product to cart
// @route   POST /cart/add
// @access  Public
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({ message: 'Quantity must be a positive integer' });
    }

    let product;

    // Fetch product based on mode
    if (global.isMockMode) {
      product = global.mockProductsData.find(p => p._id === productId);
    } else {
      product = await Product.findById(productId);
    }

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const cart = getSessionCart(req);
    const existingItemIndex = cart.findIndex((item) => item.productId === productId);

    let newQuantity = qty;
    if (existingItemIndex > -1) {
      newQuantity += cart[existingItemIndex].quantity;
    }

    if (newQuantity > product.stock) {
      return res.status(400).json({
        message: `Cannot add more. Only ${product.stock} units available in stock.`,
        availableStock: product.stock
      });
    }

    if (existingItemIndex > -1) {
      cart[existingItemIndex].quantity = newQuantity;
    } else {
      cart.push({ productId, quantity: qty });
    }

    req.session.cart = cart;
    res.status(200).json({
      message: 'Product added to cart',
      cartCount: getCartCount(cart)
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error adding to cart' });
  }
};

// @desc    Get cart items
// @route   GET /cart
// @access  Public
const getCart = async (req, res) => {
  try {
    const cart = getSessionCart(req);
    if (cart.length === 0) {
      return res.status(200).json({ items: [], totalAmount: 0, cartCount: 0 });
    }

    const productIds = cart.map((item) => item.productId);
    let products;

    if (global.isMockMode) {
      products = global.mockProductsData.filter(p => productIds.includes(p._id));
    } else {
      products = await Product.find({ _id: { $in: productIds } });
    }

    // Build hydrated cart items list
    let totalAmount = 0;
    const items = cart.map((cartItem) => {
      const product = products.find((p) => p._id.toString() === cartItem.productId);
      if (!product) {
        return null;
      }
      const itemTotal = product.price * cartItem.quantity;
      totalAmount += itemTotal;
      return {
        productId: product._id,
        title: product.title,
        price: product.price,
        image: product.image,
        stock: product.stock,
        quantity: cartItem.quantity,
        totalPrice: itemTotal
      };
    }).filter(Boolean);

    res.status(200).json({
      items,
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      cartCount: getCartCount(cart)
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error fetching cart' });
  }
};

// @desc    Update cart item quantity
// @route   PUT /cart/update
// @access  Public
const updateCartItem = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 0) {
      return res.status(400).json({ message: 'Quantity must be a non-negative integer' });
    }

    const cart = getSessionCart(req);
    const existingItemIndex = cart.findIndex((item) => item.productId === productId);

    if (existingItemIndex === -1) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    if (qty === 0) {
      // If quantity is 0, remove item
      cart.splice(existingItemIndex, 1);
      req.session.cart = cart;
      return res.status(200).json({
        message: 'Item removed from cart',
        cartCount: getCartCount(cart)
      });
    }

    // Verify stock
    let product;
    if (global.isMockMode) {
      product = global.mockProductsData.find(p => p._id === productId);
    } else {
      product = await Product.findById(productId);
    }

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (qty > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} units available in stock.`,
        availableStock: product.stock
      });
    }

    cart[existingItemIndex].quantity = qty;
    req.session.cart = cart;

    res.status(200).json({
      message: 'Cart updated successfully',
      cartCount: getCartCount(cart)
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error updating cart' });
  }
};

// @desc    Remove product from cart
// @route   DELETE /cart/remove
// @access  Public
const removeCartItem = async (req, res) => {
  try {
    const productId = req.body.productId || req.query.productId;

    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    const cart = getSessionCart(req);
    const existingItemIndex = cart.findIndex((item) => item.productId === productId);

    if (existingItemIndex === -1) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    cart.splice(existingItemIndex, 1);
    req.session.cart = cart;

    res.status(200).json({
      message: 'Item removed from cart',
      cartCount: getCartCount(cart)
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error removing item' });
  }
};

const clearSessionCart = (req) => {
  req.session.cart = [];
};

module.exports = {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearSessionCart
};
