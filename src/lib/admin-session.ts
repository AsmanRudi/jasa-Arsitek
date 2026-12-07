const encoder = new TextEncoder();
const sessionDurationSeconds = 60 * 60 * 8;
export const adminSessionCookie = "ruang_reka_admin";

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function fromBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - (normalized.length % 4)) % 4));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function importSigningKey(secret: string) {
  if (secret.length < 32) throw new Error("ADMIN_AUTH_SECRET must be at least 32 characters.");
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function createAdminSession(email: string, secret: string, userId: string, sessionVersion: number) {
  const expiresAt = Math.floor(Date.now() / 1000) + sessionDurationSeconds;
  const payload = toBase64Url(encoder.encode(JSON.stringify({ email, userId, sessionVersion, role: "SUPER_ADMIN", expiresAt })));
  const signature = await crypto.subtle.sign("HMAC", await importSigningKey(secret), encoder.encode(payload));
  return { token: `${payload}.${toBase64Url(new Uint8Array(signature))}`, maxAge: sessionDurationSeconds };
}

export async function verifyAdminSession(token: string | undefined, secret: string | undefined) {
  return Boolean(await readAdminSession(token, secret));
}

export async function readAdminSession(token: string | undefined, secret: string | undefined) {
  if (!token || !secret) return false;
  try {
    const [payload, signature, extra] = token.split(".");
    if (!payload || !signature || extra) return false;
    const valid = await crypto.subtle.verify("HMAC", await importSigningKey(secret), fromBase64Url(signature), encoder.encode(payload));
    if (!valid) return false;
    const session = JSON.parse(new TextDecoder().decode(fromBase64Url(payload))) as { email?: string; userId?: string; sessionVersion?: number; role?: string; expiresAt?: number };
    if (typeof session.email !== "string" || typeof session.userId !== "string" || !Number.isSafeInteger(session.sessionVersion) || (session.sessionVersion ?? -1) < 0 || session.role !== "SUPER_ADMIN" || typeof session.expiresAt !== "number" || session.expiresAt <= Math.floor(Date.now() / 1000)) {
      return false;
    }
    return { email: session.email, userId: session.userId, sessionVersion: session.sessionVersion!, role: "SUPER_ADMIN" as const };
  } catch {
    return false;
  }
}

export { sessionDurationSeconds };
