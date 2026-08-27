const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");

const { notFound, errorHandler } = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const energyRoutes = require("./routes/energyRoutes");
const billRoutes = require("./routes/billRoutes");
const applianceRoutes = require("./routes/applianceRoutes");
const solarRoutes = require("./routes/solarRoutes");
const loadSheddingRoutes = require("./routes/loadSheddingRoutes");
const aiRoutes = require("./routes/aiRoutes");
const predictionRoutes = require("./routes/predictionRoutes");
const auditorRoutes = require("./routes/auditorRoutes");
const adminRoutes = require("./routes/adminRoutes");
const healthRoutes = require("./routes/healthRoutes");

// app.js builds the Express app WITHOUT connecting to the database or
// starting a listener, so it can be imported standalone (e.g. by tests)
// without needing a live Mongo connection. server.js is what actually
// connects + listens.
const app = express();

app.use(helmet());
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(mongoSanitize());

if (process.env.NODE_ENV !== "test") {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}

const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later." },
});
app.use("/api", limiter);

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/energy", energyRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/appliances", applianceRoutes);
app.use("/api/solar", solarRoutes);
app.use("/api/load-shedding", loadSheddingRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/predictions", predictionRoutes);
app.use("/api/auditor", auditorRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
