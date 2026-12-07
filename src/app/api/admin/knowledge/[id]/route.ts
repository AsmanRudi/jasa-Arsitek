import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";
import { parseKnowledgeInput } from "@/lib/admin-knowledge";
import { getPrismaClient } from "@/lib/db";
import { TranslationError } from "@/lib/admin-translation";
import { prepareKnowledgeTranslations } from "@/lib/admin-translation-input";

export const runtime = "nodejs";
export const maxDuration = 30;
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await authorizeAdminRequest(request, true);
  if (denied instanceof NextResponse) return denied;
  const { id } = await params;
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
      const updated = await transaction.knowledgeEntry.update({ where: { id }, data: { source: input.source || null, isActive: input.isActive, translations: { upsert: input.translations.map((translation) => ({ where: { entryId_locale: { entryId: id, locale: translation.locale } }, create: translation, update: translation })) } }, include: { translations: true } });
      await transaction.auditLog.create({ data: { userId: denied.userId ?? null, action: "KNOWLEDGE_UPDATED", entityType: "KNOWLEDGE", entityId: id } });
      return updated;
    });
    return NextResponse.json({ item: entry, translationFallback });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2025") return NextResponse.json({ error: "Entri basis pengetahuan tidak ditemukan." }, { status: 404 });
    console.error("Unable to update assistant knowledge.", error);
    return NextResponse.json({ error: "Perubahan belum dapat disimpan." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await authorizeAdminRequest(request, true);
  if (denied instanceof NextResponse) return denied;
  const { id } = await params;
  try {
    await getPrismaClient().$transaction(async (transaction) => {
      await transaction.knowledgeEntry.update({ where: { id }, data: { isActive: false } });
      await transaction.auditLog.create({ data: { userId: denied.userId ?? null, action: "KNOWLEDGE_DEACTIVATED", entityType: "KNOWLEDGE", entityId: id } });
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2025") return NextResponse.json({ error: "Entri basis pengetahuan tidak ditemukan." }, { status: 404 });
    console.error("Unable to deactivate assistant knowledge.", error);
    return NextResponse.json({ error: "Entri belum dapat dinonaktifkan." }, { status: 500 });
  }
}
