const Order = require('../models/order.model');
const Product = require('../models/product.model');
const { clearSessionCart } = require('./cart.controller');

// Global mock orders database
global.mockOrders = global.mockOrders || [];

// @desc    Create a new order (Checkout)
// @route   POST /orders
// @access  Private (Requires authentication)
const createOrder = async (req, res) => {
  try {
    const { fullName, phoneNumber, address, city, state, pinCode } = req.body;
    const userId = req.session.userId;

    if (!fullName || !phoneNumber || !address || !city || !state || !pinCode) {
      return res.status(400).json({ message: 'All shipping address fields are required' });
    }

    const cart = req.session.cart || [];
    if (cart.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty. Cannot place an order.' });
    }

    // --- MOCK MODE ---
    if (global.isMockMode) {
      let totalAmount = 0;
      let totalQuantity = 0;
      const orderProducts = [];

      // Verify stock
      for (const cartItem of cart) {
        const product = global.mockProductsData.find(p => p._id === cartItem.productId);
        if (!product) {
          return res.status(404).json({ message: `Product with ID ${cartItem.productId} not found.` });
        }

        if (product.stock < cartItem.quantity) {
          return res.status(400).json({
            message: `Insufficient stock for "${product.title}". Only ${product.stock} units available.`
          });
        }

        const itemTotal = product.price * cartItem.quantity;
        totalAmount += itemTotal;
        totalQuantity += cartItem.quantity;

        orderProducts.push({
          productId: product._id,
          title: product.title,
          price: product.price,
          quantity: cartItem.quantity
        });
      }

      // Deduct stock
      for (const cartItem of cart) {
        const product = global.mockProductsData.find(p => p._id === cartItem.productId);
        product.stock -= cartItem.quantity;
      }

      // Save order
      const newMockOrder = {
        _id: `mockorder_${Date.now()}`,
        userId,
        products: orderProducts,
        quantity: totalQuantity,
        totalAmount: parseFloat(totalAmount.toFixed(2)),
        shippingAddress: { fullName, phoneNumber, address, city, state, pinCode },
        orderDate: new Date()
      };

      global.mockOrders.push(newMockOrder);
      clearSessionCart(req);

      return res.status(201).json({
        message: 'Order placed successfully (Mock Mode)',
        orderId: newMockOrder._id,
        order: newMockOrder
      });
    }

    // --- DB MODE ---
    const productIds = cart.map((item) => item.productId);
    const dbProducts = await Product.find({ _id: { $in: productIds } });

    let totalAmount = 0;
    let totalQuantity = 0;
    const orderProducts = [];

    for (const cartItem of cart) {
      const dbProduct = dbProducts.find((p) => p._id.toString() === cartItem.productId);
      if (!dbProduct) {
        return res.status(404).json({ message: `Product with ID ${cartItem.productId} not found.` });
      }

      if (dbProduct.stock < cartItem.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for "${dbProduct.title}". Only ${dbProduct.stock} units available.`
        });
      }

      const itemTotal = dbProduct.price * cartItem.quantity;
      totalAmount += itemTotal;
      totalQuantity += cartItem.quantity;

      orderProducts.push({
        productId: dbProduct._id,
        title: dbProduct.title,
        price: dbProduct.price,
        quantity: cartItem.quantity
      });
    }

    // Deduct stock from database
    for (const cartItem of cart) {
      await Product.findByIdAndUpdate(cartItem.productId, {
        $inc: { stock: -cartItem.quantity }
      });
    }

    // Save order
    const order = await Order.create({
      userId,
      products: orderProducts,
      quantity: totalQuantity,
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      shippingAddress: { fullName, phoneNumber, address, city, state, pinCode }
    });

    clearSessionCart(req);

    res.status(201).json({
      message: 'Order placed successfully',
      orderId: order._id,
      order
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error placing order' });
  }
};

// @desc    Get order history for logged-in user
// @route   GET /orders
// @access  Private (Requires authentication)
const getOrders = async (req, res) => {
  try {
    const userId = req.session.userId;

    // --- MOCK MODE ---
    if (global.isMockMode) {
      const userOrders = global.mockOrders
        .filter(o => o.userId === userId)
        .sort((a, b) => b.orderDate - a.orderDate);
      return res.status(200).json(userOrders);
    }

    // --- DB MODE ---
    const orders = await Order.find({ userId }).sort({ orderDate: -1 });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error fetching orders' });
  }
};

module.exports = {
  createOrder,
  getOrders
};
