import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";
import { getPrismaClient } from "@/lib/db";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: Context) {
  const admin = await authorizeAdminRequest(request);
  if (admin instanceof NextResponse) return admin;
  const { id } = await context.params;
  const before = request.nextUrl.searchParams.get("before");
  try {
    const db = getPrismaClient();
    const item = await db.conversation.findUnique({ where: { id }, select: {
      id: true, status: true, locale: true, channel: true, summary: true, createdAt: true,
      lead: { select: { name: true, phone: true, email: true } },
    } });
    if (!item) return NextResponse.json({ error: "Percakapan tidak ditemukan." }, { status: 404 });
    if (before && !await db.chatMessage.findFirst({ where: { id: before, conversationId: id }, select: { id: true } })) return NextResponse.json({ error: "Posisi pesan tidak valid." }, { status: 400 });
    const messages = await db.chatMessage.findMany({ where: { conversationId: id }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 51,
      ...(before ? { cursor: { id: before }, skip: 1 } : {}), select: { id: true, sender: true, body: true, createdAt: true } });
    const hasMore = messages.length > 50;
    const batch = messages.slice(0, 50);
    return NextResponse.json({ item, messages: batch.reverse(), nextCursor: hasMore ? batch[0]?.id : null }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Unable to read conversation", error);
    return NextResponse.json({ error: "Riwayat belum dapat dimuat." }, { status: 503 });
  }
}

export async function PATCH(request: NextRequest, context: Context) {
  const admin = await authorizeAdminRequest(request, true);
  if (admin instanceof NextResponse) return admin;
  const { id } = await context.params;
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Data tidak valid." }, { status: 400 }); }
  const status = input && typeof input === "object" && "status" in input ? input.status : null;
  if (status !== "OPEN" && status !== "HANDED_OFF" && status !== "RESOLVED") return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
  try {
    const db = getPrismaClient();
    const exists = await db.conversation.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return NextResponse.json({ error: "Percakapan tidak ditemukan." }, { status: 404 });
    await db.$transaction([
      db.conversation.update({ where: { id }, data: { status } }),
      db.auditLog.create({ data: { userId: admin.userId, action: "CONVERSATION_STATUS_CHANGED", entityType: "Conversation", entityId: id, metadata: { status } } }),
    ]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Unable to update conversation", error);
    return NextResponse.json({ error: "Status belum dapat disimpan." }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  const admin = await authorizeAdminRequest(request, true);
  if (admin instanceof NextResponse) return admin;
  const { id } = await context.params;
  try {
    const db = getPrismaClient();
    await db.$transaction([
      db.conversation.deleteMany({ where: { id } }),
      db.auditLog.create({ data: { userId: admin.userId, action: "CONVERSATION_DELETED", entityType: "Conversation", entityId: id } }),
    ]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Unable to delete conversation", error);
    return NextResponse.json({ error: "Riwayat belum dapat dihapus." }, { status: 503 });
  }
}
