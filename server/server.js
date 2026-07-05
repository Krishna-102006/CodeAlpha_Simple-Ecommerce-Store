const express = require('express');
const path = require('path');
const cors = require('cors');
const session = require('express-session');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const routes = require('./routes');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middlewares
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Express Session Configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'ecommercestoresecretkey',
  resave: false,
  saveUninitialized: true,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24, // 24 hours
    secure: false, // set to true if using HTTPS
    sameSite: 'lax'
  }
}));

// Serves the client static folder
app.use(express.static(path.join(__dirname, '../client')));

// Serve HTML pages specifically when hitting routes directly (fallback to HTML files)
// This enables clean navigation for multi-page static setup if needed
app.get('/index.html', (req, res) => res.sendFile(path.join(__dirname, '../client/index.html')));
app.get('/products.html', (req, res) => res.sendFile(path.join(__dirname, '../client/products.html')));
app.get('/product.html', (req, res) => res.sendFile(path.join(__dirname, '../client/product.html')));
app.get('/cart.html', (req, res) => res.sendFile(path.join(__dirname, '../client/cart.html')));
app.get('/login.html', (req, res) => res.sendFile(path.join(__dirname, '../client/login.html')));
app.get('/register.html', (req, res) => res.sendFile(path.join(__dirname, '../client/register.html')));
app.get('/checkout.html', (req, res) => res.sendFile(path.join(__dirname, '../client/checkout.html')));
app.get('/success.html', (req, res) => res.sendFile(path.join(__dirname, '../client/success.html')));

// Mount API routes
app.use('/', routes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`Open in browser: http://localhost:${PORT}`);
});
