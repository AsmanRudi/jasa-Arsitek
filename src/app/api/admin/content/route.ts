import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";
import { contentKinds, parseContentInput } from "@/lib/admin-content";
import { saveContentImages } from "@/lib/admin-content-db";
import { getPrismaClient } from "@/lib/db";
import { TranslationError } from "@/lib/admin-translation";
import { prepareContentTranslations } from "@/lib/admin-translation-input";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET(request: NextRequest) {
  const denied = await authorizeAdminRequest(request);
  if (denied instanceof NextResponse) return denied;

  const query = request.nextUrl.searchParams;
  const kind = query.get("kind");
  if (!contentKinds.includes(kind as (typeof contentKinds)[number])) {
    return NextResponse.json({ error: "Pilih jenis konten yang valid." }, { status: 400 });
  }
  const page = Math.max(1, Number.parseInt(query.get("page") ?? "1", 10) || 1);
  const pageSize = Math.min(50, Math.max(1, Number.parseInt(query.get("pageSize") ?? "12", 10) || 12));
  const requestedStatus = query.get("status") ?? "";
  if (requestedStatus && !["DRAFT", "PUBLISHED"].includes(requestedStatus)) {
    return NextResponse.json({ error: "Filter status tidak valid." }, { status: 400 });
  }
  const search = (query.get("q") ?? "").trim();
  if (search.length > 120) return NextResponse.json({ error: "Pencarian maksimal 120 karakter." }, { status: 400 });
  const where = {
    kind: kind as (typeof contentKinds)[number],
    status: requestedStatus ? requestedStatus as "DRAFT" | "PUBLISHED" : { not: "ARCHIVED" as const },
    ...(search ? {
      OR: [
        { slug: { contains: search, mode: "insensitive" as const } },
        { category: { contains: search, mode: "insensitive" as const } },
        { translations: { some: { title: { contains: search, mode: "insensitive" as const } } } },
      ],
    } : {}),
  };

  try {
    const prisma = getPrismaClient();
    const [total, items] = await Promise.all([
      prisma.contentItem.count({ where }),
      prisma.contentItem.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          translations: true,
          media: { orderBy: { position: "asc" }, include: { media: true } },
        },
      }),
    ]);
    return NextResponse.json({ items, total, page, pageSize });
  } catch (error) {
    console.error("Unable to load admin content.", error);
    return NextResponse.json({ error: "Konten tidak dapat dimuat dari database." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const denied = await authorizeAdminRequest(request, true);
  if (denied instanceof NextResponse) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Isi permintaan tidak valid." }, { status: 400 });
  }
  try {
    body = await prepareContentTranslations(body);
  } catch (error) {
    if (error instanceof TranslationError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: "Terjemahan konten gagal dibuat." }, { status: 502 });
  }
  const translationFallback = Boolean(body && typeof body === "object" && "translationFallback" in body && body.translationFallback === true);
  const input = parseContentInput(body);
  if (typeof input === "string") return NextResponse.json({ error: input }, { status: 422 });

  try {
    const item = await getPrismaClient().$transaction(async (transaction) => {
      const created = await transaction.contentItem.create({
        data: {
          kind: input.kind,
          slug: input.slug,
          status: input.status,
          category: input.category || null,
          sortOrder: input.sortOrder,
          clientPublicationConsent: input.clientPublicationConsent,
          publishedAt: input.status === "PUBLISHED" ? new Date() : null,
          translations: { create: input.translations },
        },
      });
      await saveContentImages(transaction, created.id, input.images);
      await transaction.auditLog.create({
        data: { userId: denied.userId ?? null, action: "CONTENT_CREATED", entityType: input.kind, entityId: created.id },
      });
      return transaction.contentItem.findUniqueOrThrow({
        where: { id: created.id },
        include: { translations: true, media: { orderBy: { position: "asc" }, include: { media: true } } },
      });
    });
    return NextResponse.json({ item, translationFallback }, { status: 201 });
  } catch (error) {
    if (isUniqueConflict(error)) return NextResponse.json({ error: "Slug tersebut sudah digunakan." }, { status: 409 });
    console.error("Unable to create admin content.", error);
    return NextResponse.json({ error: "Konten belum dapat disimpan." }, { status: 500 });
  }
}

function isUniqueConflict(error: unknown) {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === "P2002");
}
