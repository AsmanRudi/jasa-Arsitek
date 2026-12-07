import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";
import { getPrismaClient } from "@/lib/db";

export const runtime = "nodejs";
const statuses = ["NEW", "CONTACTED", "QUALIFIED", "CLOSED", "SPAM"] as const;

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await authorizeAdminRequest(request, true);
  if (denied instanceof NextResponse) return denied;
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Isi permintaan tidak valid." }, { status: 400 });
  }
  const status = body && typeof body === "object" ? (body as { status?: unknown }).status : undefined;
  if (!statuses.includes(status as (typeof statuses)[number])) {
    return NextResponse.json({ error: "Status konsultasi tidak valid." }, { status: 422 });
  }
  const nextStatus = status as (typeof statuses)[number];

  try {
    const prisma = getPrismaClient();
    const lead = await prisma.$transaction(async (transaction) => {
      const updated = await transaction.lead.update({ where: { id }, data: { status: nextStatus } });
      await transaction.auditLog.create({ data: { userId: denied.userId ?? null, action: "LEAD_STATUS_UPDATED", entityType: "LEAD", entityId: id, metadata: { status: nextStatus } } });
      return updated;
    });
    return NextResponse.json({ item: lead });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2025") return NextResponse.json({ error: "Permintaan konsultasi tidak ditemukan." }, { status: 404 });
    console.error("Unable to update admin lead.", error);
    return NextResponse.json({ error: "Status konsultasi belum dapat disimpan." }, { status: 500 });
  }
}
