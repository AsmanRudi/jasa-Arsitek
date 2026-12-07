import fs from "node:fs";
import crypto from "node:crypto";

const envPath = ".env.local";
const envText = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
const rotate = process.argv.includes("--rotate");
const emailArg = process.argv.find((arg) => arg.includes("@"));
const email = (emailArg || "superadmin@ruangreka.id").trim().toLowerCase();
const envValue = (key) => envText.match(new RegExp(`^${key}=(.*)$`, "m"))?.[1]?.replace(/^['\"]|['\"]$/g, "").trim() ?? "";

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Format email Super Admin tidak valid.");
  process.exit(1);
}

if (!rotate && envValue("SUPER_ADMIN_PASSWORD_HASH") && envValue("ADMIN_AUTH_SECRET")) {
  console.error("Kredensial Super Admin sudah ada di .env.local. Gunakan --rotate untuk membuat ulang.");
  process.exit(1);
}

const password = crypto.randomBytes(24).toString("base64url");
const salt = crypto.randomBytes(16);
const passwordHash = crypto.scryptSync(password, salt, 64).toString("hex");
const secret = crypto.randomBytes(32).toString("base64url");
let updated = envText;

function setEnv(key, value) {
  const line = `${key}="${value}"`;
  const pattern = new RegExp(`^${key}=.*$`, "m");
  updated = pattern.test(updated) ? updated.replace(pattern, line) : `${updated.trimEnd()}${updated.trim() ? "\n" : ""}${line}\n`;
}

setEnv("APP_URL", "http://localhost:3000");
setEnv("SUPER_ADMIN_EMAIL", email);
setEnv("SUPER_ADMIN_PASSWORD_HASH", `scrypt:${salt.toString("hex")}:${passwordHash}`);
setEnv("ADMIN_AUTH_SECRET", secret);
fs.writeFileSync(envPath, updated, { encoding: "utf8", mode: 0o600 });

console.log("Akun Super Admin lokal berhasil dibuat. Simpan sandi ini di password manager:");
console.log(`Email: ${email}`);
console.log(`Kata sandi: ${password}`);
console.log("Hash sandi dan kunci sesi tersimpan di .env.local, bukan sebagai teks asli.");
