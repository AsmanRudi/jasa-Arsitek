import { scryptSync } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { adminSessionCookie, createAdminSession } from "@/lib/admin-session";
import { clearAdminLoginAttempts, consumeAdminLoginAttempt } from "@/lib/admin-login-rate-limit";
import { getClientAddress } from "@/lib/client-address";
import { getPrismaClient } from "@/lib/db";
import { verifyAdminPassword } from "@/lib/admin-password";

export const runtime = "nodejs";

const bootstrapPermissions = [
  ["dashboard:read", "View the admin dashboard"],
  ["content:manage", "Manage portfolio, gallery, and testimonials"],
  ["leads:manage", "Manage consultation leads"],
  ["chat:manage", "Manage chatbot conversations"],
  ["settings:manage", "Manage integrations and studio settings"],
  ["users:manage", "Manage users, roles, and permissions"],
  ["audit:read", "View admin activity history"],
] as const;

const dummySalt = Buffer.from("ruang-arsitek-login-dummy", "utf8");
const dummyHash = `scrypt:${dummySalt.toString("hex")}:${scryptSync("not-a-real-password", dummySalt, 64).toString("hex")}`;

function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === request.nextUrl.origin;
  } catch {
    return false;
  }
}

async function bootstrapDatabaseAdmin(email: string, passwordHash: string) {
  const prisma = getPrismaClient();
  return prisma.$transaction(async (transaction) => {
    const role = await transaction.role.upsert({
      where: { name: "SUPER_ADMIN" },
      update: {},
      create: { name: "SUPER_ADMIN", description: "Full access to the Ruang Arsitek admin" },
    });
    const user = await transaction.user.upsert({
      where: { email },
      update: {},
      create: { email, name: "Super Admin", passwordHash },
    });
    await transaction.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      update: {},
      create: { userId: user.id, roleId: role.id },
    });

    for (const [key, description] of bootstrapPermissions) {
      const permission = await transaction.permission.upsert({
        where: { key },
        update: {},
        create: { key, description },
      });
      await transaction.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }

    return user;
  });
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 403 });

  const authSecret = process.env.ADMIN_AUTH_SECRET;
  const emailSetting = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const bootstrapHash = process.env.SUPER_ADMIN_PASSWORD_HASH;
  if (!process.env.DATABASE_URL || !authSecret || authSecret.length < 32) {
    return NextResponse.json({ error: "Database atau konfigurasi sesi admin belum tersedia." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  let input: { email?: unknown; password?: unknown };
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 8192) return NextResponse.json({ error: "Permintaan terlalu besar." }, { status: 413 });
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid JSON object");
    input = parsed as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  const email = typeof input.email === "string" ? input.email.trim().toLowerCase().slice(0, 254) : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (!email || password.length < 1 || password.length > 128) return NextResponse.json({ error: "Email atau kata sandi salah." }, { status: 401 });

  const address = getClientAddress(request.headers);
  const prisma = getPrismaClient();
  try {
    if (!await consumeAdminLoginAttempt(prisma, email, address, authSecret)) {
      return NextResponse.json({ error: "Terlalu banyak percobaan masuk. Coba lagi setelah 15 menit." }, { status: 429, headers: { "Cache-Control": "no-store" } });
    }

    let user = await prisma.user.findUnique({
      where: { email },
      include: {
        roles: {
          select: {
            role: {
              select: {
                name: true,
                permissions: { select: { permission: { select: { key: true } } } },
              },
            },
          },
        },
      },
    });

    if (!user && emailSetting === email && bootstrapHash && verifyAdminPassword(password, bootstrapHash)) {
      const existingSuperAdmin = await prisma.user.findFirst({ where: { roles: { some: { role: { name: "SUPER_ADMIN" } } } }, select: { id: true } });
      if (!existingSuperAdmin) {
        await bootstrapDatabaseAdmin(email, bootstrapHash);
        user = await prisma.user.findUnique({
          where: { email },
          include: {
            roles: {
              select: {
                role: {
                  select: {
                    name: true,
                    permissions: { select: { permission: { select: { key: true } } } },
                  },
                },
              },
            },
          },
        });
      }
    }

    const passwordMatches = verifyAdminPassword(password, user?.passwordHash ?? dummyHash);
    const credentialsMatch = Boolean(
      user?.isActive && passwordMatches &&
      user.roles.some(({ role }) => role.name === "SUPER_ADMIN" || role.permissions.some(({ permission }) => permission.key === "dashboard:read")),
    );
    if (!credentialsMatch || !user) return NextResponse.json({ error: "Email atau kata sandi salah." }, { status: 401 });

    await clearAdminLoginAttempts(prisma, email, address, authSecret);
    const session = await createAdminSession(email, authSecret, user.id, user.sessionVersion);
    const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(adminSessionCookie, session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: session.maxAge,
    });
    return response;
  } catch (error) {
    console.error("Admin database authentication failed.", error);
    return NextResponse.json({ error: "Database admin belum siap. Periksa koneksi dan jalankan migrasi." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 403 });
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(adminSessionCookie, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0, expires: new Date(0) });
  return response;
}
