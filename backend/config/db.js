const mongoose = require('mongoose');

// Connects to MongoDB Atlas using the string stored in .env
const connectDB = async () => {
  const conn = await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB connected: ${conn.connection.host}`);
};

module.exports = connectDB;
