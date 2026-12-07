import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { adminSessionCookie, verifyAdminSession } from "@/lib/admin-session";

const intlMiddleware = createMiddleware(routing);

function createContentSecurityPolicy(nonce: string) {
  const scriptPolicy = [`'self'`, `'nonce-${nonce}'`, "'strict-dynamic'", process.env.NODE_ENV === "development" ? "'unsafe-eval'" : ""].filter(Boolean).join(" ");
  const connectPolicy = process.env.NODE_ENV === "development" ? "'self' ws://localhost:* ws://127.0.0.1:*" : "'self'";
  return [
    "default-src 'self'",
    `script-src ${scriptPolicy}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https://images.unsplash.com https://*.public.blob.vercel-storage.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    `connect-src ${connectPolicy}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
    "worker-src 'self' blob:",
  ].join("; ");
}

function applySecurityHeaders(response: NextResponse, request: NextRequest, policy: string) {
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (request.nextUrl.pathname.match(/^\/(id|en)\/admin(?:\/|$)/)) response.headers.set("Cache-Control", "no-store");
  if (process.env.NODE_ENV === "production") response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  return response;
}

export default async function middleware(request: NextRequest) {
  const nonceBytes = crypto.getRandomValues(new Uint8Array(16));
  const nonce = btoa(Array.from(nonceBytes, (byte) => String.fromCharCode(byte)).join(""));
  const policy = createContentSecurityPolicy(nonce);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", policy);
  const requestWithNonce = new NextRequest(request, { headers: requestHeaders });
  const adminRoute = request.nextUrl.pathname.match(/^\/(id|en)\/admin(?:\/(.*))?$/);
  const isLogin = adminRoute?.[2] === "login";

  if (adminRoute && !isLogin) {
    const authenticated = await verifyAdminSession(
      requestWithNonce.cookies.get(adminSessionCookie)?.value,
      process.env.ADMIN_AUTH_SECRET,
    );
    if (!authenticated) {
      const loginUrl = requestWithNonce.nextUrl.clone();
      loginUrl.pathname = `/${adminRoute[1]}/admin/login`;
      loginUrl.search = "";
      return applySecurityHeaders(NextResponse.redirect(loginUrl), requestWithNonce, policy);
    }
  }

  return applySecurityHeaders(intlMiddleware(requestWithNonce), requestWithNonce, policy);
}

export const config = { matcher: ["/((?!api|_next|.*\\..*).*)"] };
