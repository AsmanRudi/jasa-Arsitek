import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";
import { getPrismaClient } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const admin = await authorizeAdminRequest(request);
  if (admin instanceof NextResponse) return admin;
  const status = request.nextUrl.searchParams.get("status") || "";
  if (status && !["OPEN", "HANDED_OFF", "RESOLVED"].includes(status)) return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
  const page = Math.max(1, Math.min(10000, Number.parseInt(request.nextUrl.searchParams.get("page") || "1", 10) || 1));
  const search = (request.nextUrl.searchParams.get("q") ?? "").trim();
  if (search.length > 120) return NextResponse.json({ error: "Pencarian maksimal 120 karakter." }, { status: 400 });
  const where = {
    ...(status ? { status: status as "OPEN" | "HANDED_OFF" | "RESOLVED" } : {}),
    ...(search ? { OR: [
      { summary: { contains: search, mode: "insensitive" as const } },
      { lead: { is: { name: { contains: search, mode: "insensitive" as const } } } },
      { lead: { is: { email: { contains: search, mode: "insensitive" as const } } } },
      { lead: { is: { phone: { contains: search, mode: "insensitive" as const } } } },
    ] } : {}),
  };
  try {
    const db = getPrismaClient();
    const [total, items] = await db.$transaction([
      db.conversation.count({ where }),
      db.conversation.findMany({ where, orderBy: [{ updatedAt: "desc" }, { id: "desc" }], skip: (page - 1) * 20, take: 20,
        select: { id: true, status: true, locale: true, channel: true, updatedAt: true, summary: true, lead: { select: { name: true } }, _count: { select: { messages: true } } } }),
    ]);
    return NextResponse.json({ items, total, page, pageSize: 20 }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Unable to list conversations", error);
    return NextResponse.json({ error: "Percakapan belum dapat dimuat." }, { status: 503 });
  }
}
