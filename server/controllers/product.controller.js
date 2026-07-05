const Product = require('../models/product.model');
const { mockProducts } = require('../config/mockData');

// In-memory products array for mock mode so we can track stock changes during testing
global.mockProductsData = global.mockProductsData || JSON.parse(JSON.stringify(mockProducts));

// @desc    Get all products (with optional search and category filters)
// @route   GET /products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const { search, category } = req.query;

    // --- MOCK MODE ---
    if (global.isMockMode) {
      let filtered = [...global.mockProductsData];

      if (category && category !== 'all') {
        filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
      }

      if (search) {
        const searchLower = search.toLowerCase();
        filtered = filtered.filter(p => p.title.toLowerCase().includes(searchLower));
      }

      return res.status(200).json(filtered);
    }

    // --- DB MODE ---
    let query = {};
    if (category && category !== 'all') {
      query.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }
    if (search) {
      query.title = { $regex: new RegExp(search, 'i') };
    }

    const products = await Product.find(query);
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error while fetching products' });
  }
};

// @desc    Get product details by ID
// @route   GET /products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    // --- MOCK MODE ---
    if (global.isMockMode) {
      const product = global.mockProductsData.find(p => p._id === id);
      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }
      return res.status(200).json(product);
    }

    // --- DB MODE ---
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(200).json(product);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(500).json({ message: error.message || 'Server error while fetching product details' });
  }
};

module.exports = {
  getProducts,
  getProductById
};
