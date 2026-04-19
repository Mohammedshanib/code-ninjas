const crypto = require("crypto");
const fs = require("fs");
const publicKey = fs.readFileSync("public.pem", "utf8");

// Read file
const file = fs.readFileSync("uploads/yourfile"); // change name

// Read signature
const signature = fs.readFileSync("uploads/yourfile.sig");

// Create hash again
const hash = crypto.createHash("sha256").update(file).digest("hex");

// Verify
const isValid = crypto.verify(
  "sha256",
  Buffer.from(hash),
  publicKey,
  signature
);

if (isValid) {
  console.log("✅ Safe to install");
} else {
  console.log("❌ Tampered Update Detected");
}