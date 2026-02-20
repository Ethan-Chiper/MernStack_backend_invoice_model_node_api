const mongoose = require('mongoose');

const DataBaseConnection = {
  connectDB: async () => {
    try {
      if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is not defined in .env file');
      }
      
      const conn = await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      throw error; // Throw instead of exiting directly
    }
  }
};

module.exports = DataBaseConnection;