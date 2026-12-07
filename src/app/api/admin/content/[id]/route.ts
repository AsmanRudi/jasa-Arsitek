import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";
import { parseContentInput } from "@/lib/admin-content";
import { saveContentImages } from "@/lib/admin-content-db";
import { getPrismaClient } from "@/lib/db";
import { TranslationError } from "@/lib/admin-translation";
import { prepareContentTranslations } from "@/lib/admin-translation-input";

export const runtime = "nodejs";
export const maxDuration = 30;

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const denied = await authorizeAdminRequest(request, true);
  if (denied instanceof NextResponse) return denied;
  const { id } = await params;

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
    const prisma = getPrismaClient();
    const current = await prisma.contentItem.findUnique({ where: { id } });
    if (!current || current.status === "ARCHIVED") return NextResponse.json({ error: "Konten tidak ditemukan." }, { status: 404 });

    const item = await prisma.$transaction(async (transaction) => {
      const updated = await transaction.contentItem.update({
        where: { id },
        data: {
          kind: input.kind,
          slug: input.slug,
          status: input.status,
          category: input.category || null,
          sortOrder: input.sortOrder,
          clientPublicationConsent: input.clientPublicationConsent,
          publishedAt: input.status === "PUBLISHED" ? current.publishedAt ?? new Date() : null,
          translations: {
            upsert: input.translations.map((translation) => ({
              where: { contentId_locale: { contentId: id, locale: translation.locale } },
              create: translation,
              update: translation,
            })),
          },
        },
        include: { translations: true, media: { orderBy: { position: "asc" }, include: { media: true } } },
      });
      await saveContentImages(transaction, id, input.images);
      await transaction.auditLog.create({
        data: { userId: denied.userId ?? null, action: "CONTENT_UPDATED", entityType: input.kind, entityId: id },
      });
      return updated;
    });
    return NextResponse.json({ item, translationFallback });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "Slug tersebut sudah digunakan." }, { status: 409 });
    }
    console.error("Unable to update admin content.", error);
    return NextResponse.json({ error: "Perubahan konten belum dapat disimpan." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const denied = await authorizeAdminRequest(_request, true);
  if (denied instanceof NextResponse) return denied;
  const { id } = await params;

  try {
    const prisma = getPrismaClient();
    const current = await prisma.contentItem.findUnique({ where: { id }, select: { id: true, kind: true, status: true } });
    if (!current || current.status === "ARCHIVED") return NextResponse.json({ error: "Konten tidak ditemukan." }, { status: 404 });

    await prisma.$transaction([
      prisma.contentItem.update({ where: { id }, data: { status: "ARCHIVED", publishedAt: null } }),
      prisma.auditLog.create({
        data: { userId: denied.userId ?? null, action: "CONTENT_ARCHIVED", entityType: current.kind, entityId: id },
      }),
    ]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Unable to archive admin content.", error);
    return NextResponse.json({ error: "Konten belum dapat diarsipkan." }, { status: 500 });
  }
}
