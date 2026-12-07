import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/db";
import { getClientAddress } from "@/lib/client-address";
import { answerFromKnowledge, chatCookie, chatLifetime, chatPolicyVersion, consumeChatBudget, readChatSession, signChatSession } from "@/lib/customer-chat";
import { hasUsableAIProvider } from "@/lib/ai-providers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

function validOrigin(request: NextRequest) {
  try { return new URL(request.headers.get("origin") || "").origin === new URL(process.env.APP_URL || request.url).origin; }
  catch { return false; }
}

export async function GET() {
  let available = false;
  try { available = Boolean(process.env.DATABASE_URL && (process.env.CHAT_SESSION_SECRET || process.env.ADMIN_AUTH_SECRET) && await hasUsableAIProvider("chatbot")); } catch { available = false; }
  return NextResponse.json({ available, policyVersion: chatPolicyVersion }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 403 });
  let input: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 6000) return NextResponse.json({ error: "Pesan terlalu panjang." }, { status: 413 });
    input = JSON.parse(raw);
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error();
  } catch { return NextResponse.json({ error: "Data tidak valid." }, { status: 400 }); }
  const locale = input.locale === "en" ? "en" : "id";
  const action = input.action || "message";
  const sessionId = readChatSession(request.cookies.get(chatCookie)?.value);
  try {
    const db = getPrismaClient();
    if (action === "delete") {
      if (sessionId) await db.conversation.deleteMany({ where: { id: sessionId } });
      const response = NextResponse.json({ ok: true });
      response.cookies.set(chatCookie, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
      return response;
    }
    if (!await consumeChatBudget(getClientAddress(request.headers))) return NextResponse.json({ error: locale === "id" ? "Batas percakapan tercapai. Silakan hubungi WhatsApp." : "Chat limit reached. Please contact us on WhatsApp." }, { status: 429 });
    const conversation = sessionId ? await db.conversation.findUnique({ where: { id: sessionId }, select: { id: true, leadId: true, status: true } }) : null;
    if (action === "lead") {
      if (!conversation) return NextResponse.json({ error: "Mulai percakapan terlebih dahulu." }, { status: 409 });
      const name = typeof input.name === "string" ? input.name.trim() : "";
      const phone = typeof input.phone === "string" ? input.phone.trim() : "";
      const projectLocation = typeof input.location === "string" ? input.location.trim() : "";
      if (input.consent !== true || !name || name.length > 100 || !/^[+\d ()-]{8,25}$/.test(phone) || projectLocation.length > 150) return NextResponse.json({ error: "Lengkapi nama, nomor telepon, dan persetujuan." }, { status: 400 });
      await db.$transaction(async tx => {
        // Lock the conversation so retries cannot create duplicate leads.
        await tx.$queryRaw`SELECT "id" FROM "Conversation" WHERE "id" = ${conversation.id} FOR UPDATE`;
        const current = await tx.conversation.findUniqueOrThrow({ where: { id: conversation.id } });
        if (current.leadId) return;
        const lead = await tx.lead.create({ data: { name, phone, projectLocation: projectLocation || null, privacyConsents: { create: { purpose: "consultation_follow_up", policyVersion: chatPolicyVersion, source: "chat_widget" } } } });
        await tx.conversation.update({ where: { id: conversation.id }, data: { leadId: lead.id } });
      });
      return NextResponse.json({ ok: true });
    }
    if (action === "handoff") {
      if (!conversation) return NextResponse.json({ error: "Percakapan tidak ditemukan." }, { status: 404 });
      await db.conversation.update({ where: { id: conversation.id }, data: { status: "HANDED_OFF" } });
      return NextResponse.json({ ok: true });
    }
    if (action !== "message") return NextResponse.json({ error: "Tindakan tidak dikenal." }, { status: 400 });
    const message = typeof input.message === "string" ? input.message.trim() : "";
    if (!message || message.length > 1200 || input.consent !== true) return NextResponse.json({ error: "Isi pesan dan setujui penyimpanan percakapan." }, { status: 400 });
    if (conversation?.status === "RESOLVED") return NextResponse.json({ error: "Percakapan sudah selesai. Hapus riwayat untuk memulai lagi." }, { status: 409 });
    if (conversation && await db.chatMessage.count({ where: { conversationId: conversation.id } }) >= 100) return NextResponse.json({ error: "Percakapan mencapai batas pesan. Silakan lanjutkan di WhatsApp." }, { status: 429 });
    const result = await answerFromKnowledge(message, locale);
    const saved = await db.$transaction(async tx => {
      const chat = conversation || await tx.conversation.create({ data: { locale, channel: "web" } });
      await tx.chatMessage.createMany({ data: [
        { conversationId: chat.id, sender: "user", body: message, metadata: { policyVersion: chatPolicyVersion, consent: true } },
        { conversationId: chat.id, sender: "assistant", body: result.answer, metadata: { sourceIds: result.sourceIds } },
      ] });
      await tx.conversation.update({ where: { id: chat.id }, data: { updatedAt: new Date() } });
      return chat;
    });
    const response = NextResponse.json({ answer: result.answer, handoff: result.sourceIds.length === 0 });
    response.cookies.set(chatCookie, signChatSession(saved.id), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: chatLifetime });
    return response;
  } catch (error) {
    console.error("Customer chat unavailable", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: locale === "id" ? "Asisten belum tersedia. Silakan konsultasi melalui WhatsApp." : "The assistant is unavailable. Please contact us on WhatsApp." }, { status: 503 });
  }
}
