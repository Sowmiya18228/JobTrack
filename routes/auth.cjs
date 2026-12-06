const express = require("express");
const crypto = require("node:crypto");
const { promisify } = require("node:util");
const User = require("../models/User.cjs");
const requireAuth = require("../middleware/auth.cjs");
const scrypt = promisify(crypto.scrypt);

const router = express.Router();
const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
function authLimiter(req, res, next) {
  const key = req.ip || "unknown";
  const now = Date.now();
  const record = attempts.get(key);
  if (!record || now - record.start > WINDOW_MS) {
    attempts.set(key, { start: now, count: 1 });
    return next();
  }
  if (record.count >= 30) return res.status(429).json({ message: "Too many attempts. Please try again in 15 minutes." });
  record.count += 1;
  next();
}
function cookieOptions() {
  const secure = process.env.NODE_ENV === "production";
  return `HttpOnly; Path=/; Max-Age=604800; SameSite=${secure ? "None; Secure" : "Lax"}`;
}
function createToken(userId) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({ sub: userId, iat: now, exp: now + 7 * 24 * 60 * 60, iss: "jobtrack", aud: "jobtrack-web" })).toString("base64url");
  const unsigned = `${header}.${payload}`;
  const signature = crypto.createHmac("sha256", process.env.JWT_SECRET).update(unsigned).digest("base64url");
  return `${unsigned}.${signature}`;
}
function setSession(res, user) {
  res.setHeader("Set-Cookie", `jobtrack_token=${createToken(user._id.toString())}; ${cookieOptions()}`);
}
function publicUser(user) { return { id: user._id.toString(), name: user.name, email: user.email }; }
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${derived.toString("hex")}`;
}
async function verifyPassword(password, stored) {
  const [algorithm, salt, hash] = String(stored).split("$");
  if (algorithm !== "scrypt" || !salt || !hash) return false;
  const derived = await scrypt(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return expected.length === derived.length && crypto.timingSafeEqual(expected, derived);
}

router.post("/register", authLimiter, async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (name.length < 2 || name.length > 80) return res.status(400).json({ message: "Enter a name between 2 and 80 characters." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({ message: "Enter a valid email address." });
    if (password.length < 8 || password.length > 72) return res.status(400).json({ message: "Password must contain 8 to 72 characters." });
    const exists = await User.findOne({ email }).lean();
    if (exists) return res.status(409).json({ message: "An account with this email already exists. Please sign in." });
    const passwordHash = await hashPassword(password);
    const user = await User.create({ name, email, passwordHash });
    setSession(res, user);
    res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists." });
    console.error("Register error:", error.message);
    res.status(500).json({ message: "Could not create your account. Please try again." });
  }
});

router.post("/login", authLimiter, async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await verifyPassword(password, user.passwordHash))) return res.status(401).json({ message: "Incorrect email or password." });
    setSession(res, user);
    res.json({ user: publicUser(user) });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Could not sign in. Please try again." });
  }
});

router.post("/logout", (req, res) => {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `jobtrack_token=; HttpOnly; Path=/; Max-Age=0; SameSite=${process.env.NODE_ENV === "production" ? "None" : "Lax"}${secure}`);
  res.json({ message: "Signed out successfully." });
});

router.get("/me", requireAuth, (req, res) => res.json({ user: req.user }));
module.exports = router;
