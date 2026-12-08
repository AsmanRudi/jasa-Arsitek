import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";
import { getPrismaClient } from "@/lib/db";
import { PAGE_CONTENT_KEYS } from "@/lib/page-content-fields";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const denied = await authorizeAdminRequest(request);
  if (denied instanceof NextResponse) return denied;
  const pageKey = request.nextUrl.searchParams.get("page");
  if (pageKey && !Object.hasOwn(PAGE_CONTENT_KEYS, pageKey)) return NextResponse.json({ error: "Halaman tidak dikenal." }, { status: 400 });
  try {
    const rows = await getPrismaClient().sitePageContent.findMany({ where: pageKey ? { pageKey } : undefined, orderBy: [{ pageKey: "asc" }, { locale: "asc" }] });
    return NextResponse.json({ items: rows });
  } catch (error) {
    console.error("Unable to load public page content.", error);
    return NextResponse.json({ error: "Konten halaman tidak dapat dimuat." }, { status: 503 });
  }
}

export async function PUT(request: NextRequest) {
  const denied = await authorizeAdminRequest(request, true);
  if (denied instanceof NextResponse) return denied;
  let input: Record<string, unknown>;
  try { input = await request.json() as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Data halaman tidak valid." }, { status: 400 }); }
  const pageKey = typeof input.pageKey === "string" ? input.pageKey : "";
  const locale = input.locale;
  const content = input.content;
  if (!Object.hasOwn(PAGE_CONTENT_KEYS, pageKey) || (locale !== "id" && locale !== "en") || !content || typeof content !== "object" || Array.isArray(content)) {
    return NextResponse.json({ error: "Halaman, bahasa, atau konten tidak valid." }, { status: 400 });
  }
  const allowedKeys = PAGE_CONTENT_KEYS[pageKey as keyof typeof PAGE_CONTENT_KEYS];
  const entries = Object.entries(content);
  if (entries.length > allowedKeys.size || entries.some(([key, value]) => !allowedKeys.has(key) || typeof value !== "string" || value.length > 5000)) {
    return NextResponse.json({ error: "Field konten tidak dikenal atau melewati batas panjang." }, { status: 400 });
  }
  if (JSON.stringify(content).length > 50000) return NextResponse.json({ error: "Konten halaman terlalu besar." }, { status: 413 });
  try {
    const prisma = getPrismaClient();
    const saved = await prisma.sitePageContent.upsert({
      where: { pageKey_locale: { pageKey, locale } },
      create: { pageKey, locale, content },
      update: { content },
    });
    await prisma.auditLog.create({ data: { userId: "userId" in denied ? denied.userId : undefined, action: "PAGE_CONTENT_SAVED", entityType: "SitePageContent", entityId: saved.id, metadata: { pageKey, locale } } });
    return NextResponse.json({ item: saved });
  } catch (error) {
    console.error("Unable to save public page content.", error);
    return NextResponse.json({ error: "Konten halaman gagal disimpan." }, { status: 503 });
  }
}
