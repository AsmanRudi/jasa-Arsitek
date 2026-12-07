import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";
import { getPrismaClient } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const admin = await authorizeAdminRequest(request, false, "audit:read");
  if (admin instanceof NextResponse) return admin;

  try {
    const items = await getPrismaClient().auditLog.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      select: { id: true, action: true, entityType: true, createdAt: true, user: { select: { name: true } } },
    });
    return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Unable to load admin activity.", error);
    return NextResponse.json({ error: "Aktivitas admin tidak dapat dimuat." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
