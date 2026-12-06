const crypto = require("node:crypto");
const User = require("../models/User.cjs");

function verifyToken(token) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Invalid token");
  const [header, payload, signature] = parts;
  const expected = crypto.createHmac("sha256", process.env.JWT_SECRET).update(`${header}.${payload}`).digest("base64url");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw new Error("Invalid signature");
  const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  const now = Math.floor(Date.now() / 1000);
  if (data.exp <= now || data.iss !== "jobtrack" || data.aud !== "jobtrack-web") throw new Error("Expired token");
  return data;
}

async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.jobtrack_token;
    if (!token) return res.status(401).json({ message: "Please sign in to continue." });
    const payload = verifyToken(token);
    const user = await User.findById(payload.sub).select("name email").lean();
    if (!user) return res.status(401).json({ message: "Your session is no longer valid. Please sign in again." });
    req.user = { id: user._id.toString(), name: user.name, email: user.email };
    next();
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }
}

module.exports = requireAuth;
