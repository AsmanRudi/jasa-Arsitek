import { NextRequest, NextResponse } from "next/server";
import { adminSessionCookie, readAdminSession } from "@/lib/admin-session";
import { getPrismaClient } from "@/lib/db";

export type AdminAuthorization = { email: string; userId: string; sessionVersion: number; role: "SUPER_ADMIN" };

export async function authorizeAdminRequest(request: NextRequest, requireSameOrigin = false, requiredPermission?: string) {
  if (requireSameOrigin) {
    const origin = request.headers.get("origin");
    try {
      if (!origin || new URL(origin).origin !== request.nextUrl.origin) {
        return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 403 });
    }
  }

  const session = await readAdminSession(
    request.cookies.get(adminSessionCookie)?.value,
    process.env.ADMIN_AUTH_SECRET,
  );
  if (!session) return NextResponse.json({ error: "Silakan masuk ke dashboard admin." }, { status: 401 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Database admin belum dikonfigurasi." }, { status: 503 });

  try {
    const user = await getPrismaClient().user.findUnique({
      where: { id: session.userId },
      select: { isActive: true, sessionVersion: true, roles: { select: { role: { select: { name: true, permissions: { select: { permission: { select: { key: true } } } } } } } } },
    });
    if (!user?.isActive) return NextResponse.json({ error: "Akun tidak memiliki akses admin aktif." }, { status: 403 });
    if (user.sessionVersion !== session.sessionVersion) return NextResponse.json({ error: "Sesi berakhir setelah perubahan keamanan. Silakan masuk kembali." }, { status: 401 });
    const superAdmin = user.roles.some(({ role }) => role.name === "SUPER_ADMIN");
    const permissions = new Set(user.roles.flatMap(({ role }) => role.permissions.map(({ permission }) => permission.key)));
    const path = request.nextUrl.pathname;
    const permission = requiredPermission ?? (path.includes("/conversations") ? "chat:manage" : path.includes("/leads") ? "leads:manage" : path.includes("/knowledge") ? "chat:manage" : path.includes("/pages") ? "settings:manage" : path.includes("/content") || path.includes("/media") ? "content:manage" : "dashboard:read");
    if (!superAdmin && (!permissions.has("dashboard:read") || !permissions.has(permission))) return NextResponse.json({ error: "Akun tidak memiliki izin untuk tindakan ini." }, { status: 403 });
  } catch (error) {
    console.error("Unable to verify admin access.", error);
    return NextResponse.json({ error: "Database admin belum siap." }, { status: 503 });
  }

  return session;
}
