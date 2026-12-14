import mongoose from "mongoose";

/**
 * Connect to MongoDB. Logs a clear status either way so the server can boot
 * even when the database is temporarily unavailable (useful for health checks).
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    console.error("   Check that MongoDB is running and MONGO_URI is correct.");
  }
};

export default connectDB;
