const mongoose = require("mongoose");

/**
 * Connects to MongoDB Atlas using the URI supplied in the environment.
 * The app is designed to fail loudly (and exit) if the DB is unreachable at
 * boot, and to surface a clear runtime error rather than crash silently if
 * the connection drops mid-flight.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error(
      "[db] MONGODB_URI is not set. Copy .env.example to .env and provide a MongoDB Atlas connection string."
    );
    process.exit(1);
  }

  try {
    mongoose.set("strictQuery", true);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`[db] MongoDB connected: ${conn.connection.host}`);

    mongoose.connection.on("error", (err) => {
      console.error("[db] MongoDB connection error:", err.message);
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("[db] MongoDB disconnected. Reconnection is handled by the driver.");
    });
  } catch (err) {
    console.error("[db] Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
