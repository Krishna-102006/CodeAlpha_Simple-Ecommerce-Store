const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    global.isMockMode = false;
    // Timeout in 2 seconds so server starts immediately in mock mode if DB is down
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce', {
      serverSelectionTimeoutMS: 2000
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    global.isMockMode = true;
    console.warn(`\n====================================================================`);
    console.warn(`[WARNING] MongoDB Connection Failed: ${error.message}`);
    console.warn(`>>> RUNNING IN MOCK MODE (In-memory database fallback)`);
    console.warn(`The application will function normally. Orders, users, and carts`);
    console.warn(`will be saved in the session or server memory.`);
    console.warn(`To run with a real database, start your local MongoDB service.`);
    console.warn(`====================================================================\n`);
  }
};

module.exports = connectDB;
