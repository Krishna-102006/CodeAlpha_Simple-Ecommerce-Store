const User = require('../models/user.model');
const bcrypt = require('bcryptjs');

// In-memory array for users in mock mode
global.mockUsers = global.mockUsers || [
  {
    id: 'mockuser0000000000000001',
    name: 'Jane Doe',
    email: 'admin@example.com',
    password: 'password' // plaintext for easy testing in mock mode
  }
];

// @desc    Register a new user
// @route   POST /register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // --- MOCK MODE ---
    if (global.isMockMode) {
      const emailLower = email.toLowerCase();
      const userExists = global.mockUsers.find(u => u.email === emailLower);
      if (userExists) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      const newMockUser = {
        id: `mockuser_${Date.now()}`,
        name,
        email: emailLower,
        password // Keep simple for mock
      };
      
      global.mockUsers.push(newMockUser);

      req.session.userId = newMockUser.id;
      req.session.userName = newMockUser.name;
      req.session.userEmail = newMockUser.email;

      return res.status(201).json({
        message: 'Registration successful (Mock Mode)',
        user: { id: newMockUser.id, name: newMockUser.name, email: newMockUser.email }
      });
    }

    // --- DB MODE ---
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({ name, email, password });

    req.session.userId = user._id;
    req.session.userName = user.name;
    req.session.userEmail = user.email;

    res.status(201).json({
      message: 'Registration successful',
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error during registration' });
  }
};

// @desc    Log in user
// @route   POST /login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const emailLower = email.toLowerCase();

    // --- MOCK MODE ---
    if (global.isMockMode) {
      const user = global.mockUsers.find(u => u.email === emailLower);
      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // In mock mode, support both hashed (if from bcrypt) and simple plaintext matching
      let isMatch = false;
      if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
        isMatch = await bcrypt.compare(password, user.password);
      } else {
        isMatch = (user.password === password);
      }

      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      req.session.userId = user.id;
      req.session.userName = user.name;
      req.session.userEmail = user.email;

      return res.status(200).json({
        message: 'Login successful (Mock Mode)',
        user: { id: user.id, name: user.name, email: user.email }
      });
    }

    // --- DB MODE ---
    const user = await User.findOne({ email: emailLower });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    req.session.userId = user._id;
    req.session.userName = user.name;
    req.session.userEmail = user.email;

    res.status(200).json({
      message: 'Login successful',
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error during login' });
  }
};

// @desc    Log out user
// @route   GET /logout
// @access  Public
const logoutUser = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Could not log out' });
    }
    res.clearCookie('connect.sid');
    res.status(200).json({ message: 'Logout successful' });
  });
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Public
const getMe = async (req, res) => {
  if (req.session && req.session.userId) {
    res.status(200).json({
      loggedIn: true,
      user: {
        id: req.session.userId,
        name: req.session.userName,
        email: req.session.userEmail
      }
    });
  } else {
    res.status(200).json({ loggedIn: false });
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getMe
};
