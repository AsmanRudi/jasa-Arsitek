import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";
import { parseKnowledgeInput } from "@/lib/admin-knowledge";
import { getPrismaClient } from "@/lib/db";
import { TranslationError } from "@/lib/admin-translation";
import { prepareKnowledgeTranslations } from "@/lib/admin-translation-input";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET(request: NextRequest) {
  const denied = await authorizeAdminRequest(request);
  if (denied instanceof NextResponse) return denied;
  try {
    const query = request.nextUrl.searchParams;
    const page = Math.max(1, Math.min(10000, Number.parseInt(query.get("page") ?? "1", 10) || 1));
    const pageSize = Math.min(50, Math.max(1, Number.parseInt(query.get("pageSize") ?? "20", 10) || 20));
    const search = (query.get("q") ?? "").trim();
    if (search.length > 120) return NextResponse.json({ error: "Pencarian maksimal 120 karakter." }, { status: 400 });
    const status = query.get("status") ?? "";
    if (status && status !== "ACTIVE" && status !== "INACTIVE") return NextResponse.json({ error: "Filter status tidak valid." }, { status: 400 });
    const where = {
      ...(status ? { isActive: status === "ACTIVE" } : {}),
      ...(search ? { OR: [
        { source: { contains: search, mode: "insensitive" as const } },
        { translations: { some: { question: { contains: search, mode: "insensitive" as const } } } },
        { translations: { some: { answer: { contains: search, mode: "insensitive" as const } } } },
      ] } : {}),
    };
    const prisma = getPrismaClient();
    const [total, items] = await Promise.all([
      prisma.knowledgeEntry.count({ where }),
      prisma.knowledgeEntry.findMany({ where, orderBy: { updatedAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize, include: { translations: true } }),
    ]);
    return NextResponse.json({ items, total, page, pageSize });
  } catch (error) {
    console.error("Unable to load assistant knowledge.", error);
    return NextResponse.json({ error: "Basis pengetahuan belum dapat dimuat." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const denied = await authorizeAdminRequest(request, true);
  if (denied instanceof NextResponse) return denied;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Isi permintaan tidak valid." }, { status: 400 }); }
  try {
    body = await prepareKnowledgeTranslations(body);
  } catch (error) {
    if (error instanceof TranslationError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: "Terjemahan basis pengetahuan gagal dibuat." }, { status: 502 });
  }
  const translationFallback = Boolean(body && typeof body === "object" && "translationFallback" in body && body.translationFallback === true);
  const input = parseKnowledgeInput(body);
  if (typeof input === "string") return NextResponse.json({ error: input }, { status: 422 });
  try {
    const entry = await getPrismaClient().$transaction(async (transaction) => {
      const created = await transaction.knowledgeEntry.create({ data: { source: input.source || null, isActive: input.isActive, translations: { create: input.translations } }, include: { translations: true } });
      await transaction.auditLog.create({ data: { userId: denied.userId ?? null, action: "KNOWLEDGE_CREATED", entityType: "KNOWLEDGE", entityId: created.id } });
      return created;
    });
    return NextResponse.json({ item: entry, translationFallback }, { status: 201 });
  } catch (error) {
    console.error("Unable to create assistant knowledge.", error);
    return NextResponse.json({ error: "Basis pengetahuan belum dapat disimpan." }, { status: 500 });
  }
}
