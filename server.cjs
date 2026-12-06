require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const applicationRoutes = require("./routes/applications.cjs");
const authRoutes = require("./routes/auth.cjs");

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",").map((value) => value.trim()).filter(Boolean);

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET is missing or too short. Use a random secret with at least 32 characters.");
  process.exit(1);
}

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: true,
}));
app.use(express.json({ limit: "100kb" }));
app.use((req, res, next) => {
  req.cookies = {};
  const header = req.headers.cookie || "";
  header.split(";").forEach((part) => {
    const index = part.indexOf("=");
    if (index > -1) req.cookies[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
  });
  next();
});

// SameSite cookies plus strict Origin checks protect state-changing API requests.
app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    const origin = req.get("origin");
    if (origin && !allowedOrigins.includes(origin)) {
      return res.status(403).json({ message: "Request origin is not allowed." });
    }
  }
  next();
});

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "JobTrack API is running", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);

app.use((error, req, res, next) => {
  console.error("API error:", error.message);
  res.status(500).json({ message: "Unexpected server error." });
});

async function startServer() {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is missing. Add it to your root .env file.");
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 20000, connectTimeoutMS: 10000 });
    console.log("MongoDB connected successfully!");
    app.listen(PORT, () => console.log(`JobTrack API running on port ${PORT}`));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}
startServer();
