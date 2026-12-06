require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User.cjs");
const Application = require("../models/Application.cjs");

async function run() {
  const email = String(process.env.TARGET_EMAIL || "").trim().toLowerCase();
  if (!email) throw new Error("Set TARGET_EMAIL to the email address of the account that should own the old applications.");
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing.");
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOne({ email });
  if (!user) throw new Error(`No JobTrack account found for ${email}. Register that account first.`);
  const result = await Application.updateMany(
    { $or: [{ userId: { $exists: false } }, { userId: null }] },
    { $set: { userId: user._id } }
  );
  console.log(`Assigned ${result.modifiedCount} legacy applications to ${email}.`);
  await mongoose.disconnect();
}
run().catch(async (error) => {
  console.error("Migration failed:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
