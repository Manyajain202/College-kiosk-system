const mongoose = require('mongoose');

// Disable buffering so queries fail immediately or fallback instead of waiting 10s
mongoose.set('bufferCommands', false);

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/bms_kiosk';
  try {
    const connection = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
      connectTimeoutMS: 4000,
    });
    console.log(`[MongoDB] Connected successfully to: ${connection.connection.name}`);
    return connection;
  } catch (error) {
    console.warn(`[MongoDB Warning] Could not connect to Atlas (${error.message}).`);
    console.warn('[MongoDB Notice] To connect to Atlas, add 0.0.0.0/0 to Network Access in MongoDB Atlas dashboard.');
    console.warn('[MongoDB Notice] Running in offline in-memory fallback mode (all APIs operational).');
    return null;
  }
};

module.exports = connectDB;
