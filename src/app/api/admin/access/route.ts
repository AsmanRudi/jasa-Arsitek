import { randomBytes, scryptSync } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";
import { adminSessionCookie } from "@/lib/admin-session";
import { verifyAdminPassword } from "@/lib/admin-password";
import { getPrismaClient } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const admin = await authorizeAdminRequest(request, false, "users:manage");
  if (admin instanceof NextResponse) return admin;
  try {
    const db = getPrismaClient();
    const [users, roles, permissions] = await Promise.all([
      db.user.findMany({ take: 200, orderBy: { name: "asc" }, select: { id: true, name: true, email: true, isActive: true, roles: { select: { roleId: true } } } }),
      db.role.findMany({ orderBy: { name: "asc" }, include: { permissions: { select: { permissionId: true } }, _count: { select: { users: true } } } }),
      db.permission.findMany({ orderBy: { key: "asc" } }),
    ]);
    return NextResponse.json({ users, roles, permissions, currentUserId: admin.userId }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Unable to load access management", error);
    return NextResponse.json({ error: "Pengelolaan akses tidak dapat dimuat." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const admin = await authorizeAdminRequest(request, true, "users:manage");
  if (admin instanceof NextResponse) return admin;
  let input: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 8192) return NextResponse.json({ error: "Permintaan terlalu besar." }, { status: 413 });
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") throw new Error();
    input = parsed as Record<string, unknown>;
  }
  catch { return NextResponse.json({ error: "Data tidak valid." }, { status: 400 }); }
  const kind = input.kind;
  const id = typeof input.id === "string" ? input.id : undefined;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const db = getPrismaClient();

  if (kind === "self") {
    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const currentPassword = typeof input.currentPassword === "string" ? input.currentPassword : "";
    const password = typeof input.password === "string" ? input.password : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || currentPassword.length < 1 || currentPassword.length > 128 || (password.length > 0 && (password.length < 12 || password.length > 128))) {
      return NextResponse.json({ error: "Periksa email, sandi saat ini, dan sandi baru (minimal 12 karakter)." }, { status: 400 });
    }
    try {
      const currentUser = await db.user.findUnique({ where: { id: admin.userId }, include: { roles: { include: { role: { select: { name: true } } } } } });
      if (!currentUser?.isActive || !currentUser.roles.some(({ role }) => role.name === "SUPER_ADMIN")) {
        return NextResponse.json({ error: "Pengaturan ini hanya tersedia untuk akun Super Admin yang aktif." }, { status: 403 });
      }
      if (!verifyAdminPassword(currentPassword, currentUser.passwordHash)) {
        return NextResponse.json({ error: "Sandi saat ini tidak sesuai." }, { status: 401 });
      }
      const salt = randomBytes(16);
      const passwordHash = password ? `scrypt:${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}` : undefined;
      await db.$transaction(async tx => {
        await tx.user.update({ where: { id: currentUser.id }, data: { email, sessionVersion: { increment: 1 }, ...(passwordHash ? { passwordHash } : {}) } });
        await tx.auditLog.create({ data: { userId: currentUser.id, action: "SUPER_ADMIN_CREDENTIALS_UPDATED", entityType: "User", entityId: currentUser.id } });
      });
      const response = NextResponse.json({ ok: true, sessionRevoked: true }, { headers: { "Cache-Control": "no-store" } });
      response.cookies.set(adminSessionCookie, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0, expires: new Date(0) });
      return response;
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "P2002") return NextResponse.json({ error: "Email sudah digunakan akun lain." }, { status: 409 });
      console.error("Unable to update Super Admin credentials.", error instanceof Error ? error.name : "unknown");
      return NextResponse.json({ error: "Kredensial belum dapat diperbarui." }, { status: 503 });
    }
  }

  if (!name || name.length > 100 || (kind !== "user" && kind !== "role")) return NextResponse.json({ error: "Nama dan jenis data tidak valid." }, { status: 400 });
  try {
    if (kind === "role") {
      if (name === "SUPER_ADMIN" || !/^[a-zA-Z][a-zA-Z0-9_ -]{1,99}$/.test(name)) return NextResponse.json({ error: "Nama peran tidak valid atau dilindungi." }, { status: 400 });
      const permissionIds = Array.isArray(input.permissionIds) ? [...new Set(input.permissionIds.filter((value): value is string => typeof value === "string"))] : [];
      if (permissionIds.length > 50 || await db.permission.count({ where: { id: { in: permissionIds } } }) !== permissionIds.length) return NextResponse.json({ error: "Izin tidak dikenal." }, { status: 400 });
      const existing = id ? await db.role.findUnique({ where: { id } }) : null;
      if (id && !existing) return NextResponse.json({ error: "Peran tidak ditemukan." }, { status: 404 });
      if (existing?.name === "SUPER_ADMIN") return NextResponse.json({ error: "Peran Super Admin dilindungi." }, { status: 403 });
      await db.$transaction(async tx => {
        const role = id ? await tx.role.update({ where: { id }, data: { name } }) : await tx.role.create({ data: { name } });
        await tx.rolePermission.deleteMany({ where: { roleId: role.id } });
        await tx.rolePermission.createMany({ data: permissionIds.map(permissionId => ({ roleId: role.id, permissionId })) });
        await tx.auditLog.create({ data: { userId: admin.userId, action: "ROLE_SAVED", entityType: "Role", entityId: role.id } });
      });
    } else {
      const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
      const password = typeof input.password === "string" ? input.password : "";
      const roleIds = Array.isArray(input.roleIds) ? [...new Set(input.roleIds.filter((value): value is string => typeof value === "string"))] : [];
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || roleIds.length > 20 || !roleIds.length || (password && (password.length < 12 || password.length > 128)) || (!id && !password)) return NextResponse.json({ error: "Isi email, minimal satu peran, dan sandi baru minimal 12 karakter." }, { status: 400 });
      const roles = await db.role.findMany({ where: { id: { in: roleIds } } });
      if (roles.length !== roleIds.length) return NextResponse.json({ error: "Peran tidak dikenal." }, { status: 400 });
      const existing = id ? await db.user.findUnique({ where: { id }, include: { roles: { include: { role: true } } } }) : null;
      if (id && !existing) return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
      // Super Admin credentials and membership remain protected from delegated user managers.
      if (existing?.roles.some(entry => entry.role.name === "SUPER_ADMIN") || roles.some(role => role.name === "SUPER_ADMIN")) return NextResponse.json({ error: "Akun Super Admin dilindungi. Gunakan prosedur bootstrap untuk akun tersebut." }, { status: 403 });
      const salt = randomBytes(16);
      const passwordHash = password ? `scrypt:${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}` : undefined;
      await db.$transaction(async tx => {
        const user = id ? await tx.user.update({ where: { id }, data: { name, email, isActive: input.isActive !== false, sessionVersion: { increment: 1 }, ...(passwordHash ? { passwordHash } : {}) } }) : await tx.user.create({ data: { name, email, passwordHash: passwordHash!, isActive: input.isActive !== false } });
        await tx.userRole.deleteMany({ where: { userId: user.id } });
        await tx.userRole.createMany({ data: roleIds.map(roleId => ({ userId: user.id, roleId })) });
        await tx.auditLog.create({ data: { userId: admin.userId, action: "USER_SAVED", entityType: "User", entityId: user.id } });
      });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return NextResponse.json({ error: "Nama peran atau email sudah digunakan." }, { status: 409 });
    console.error("Unable to save access management", error);
    return NextResponse.json({ error: "Perubahan akses gagal disimpan." }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  const admin = await authorizeAdminRequest(request, true, "users:manage");
  if (admin instanceof NextResponse) return admin;
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Pilih peran." }, { status: 400 });
  try {
    const db = getPrismaClient();
    const outcome = await db.$transaction(async tx => {
      const role = await tx.role.findUnique({ where: { id }, include: { _count: { select: { users: true } } } });
      if (!role) return 404;
      if (role.name === "SUPER_ADMIN" || role._count.users) return 409;
      await tx.role.delete({ where: { id } });
      await tx.auditLog.create({ data: { userId: admin.userId, action: "ROLE_DELETED", entityType: "Role", entityId: id } });
      return 200;
    }, { isolationLevel: "Serializable" });
    if (outcome !== 200) return NextResponse.json({ error: outcome === 404 ? "Peran tidak ditemukan." : "Peran dilindungi atau masih dipakai akun." }, { status: outcome });
    return NextResponse.json({ ok: true });
  } catch (error) { console.error("Unable to delete role", error); return NextResponse.json({ error: "Peran gagal dihapus." }, { status: 503 }); }
}
