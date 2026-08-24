require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// For Vercel: Export the app directly (no app.listen)
module.exports = app;

// For local development: Run the server
if (process.env.NODE_ENV !== "production") {
  const server = app.listen(PORT, () => {
    console.log(`[server] EcoVolt API listening on port ${PORT} (${process.env.NODE_ENV || "development"})`);
  });

  process.on("unhandledRejection", (err) => {
    console.error("[server] Unhandled promise rejection:", err.message);
    server.close(() => process.exit(1));
  });
}

start();
