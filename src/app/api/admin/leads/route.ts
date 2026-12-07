import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";
import { getPrismaClient } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const denied = await authorizeAdminRequest(request);
  if (denied instanceof NextResponse) return denied;

  const query = request.nextUrl.searchParams;
  const page = Math.min(10000, Math.max(1, Number.parseInt(query.get("page") ?? "1", 10) || 1));
  const pageSize = Math.min(50, Math.max(1, Number.parseInt(query.get("pageSize") ?? "20", 10) || 20));
  const status = query.get("status") ?? "";
  if (status && !["NEW", "CONTACTED", "QUALIFIED", "CLOSED", "SPAM"].includes(status)) return NextResponse.json({ error: "Filter status tidak valid." }, { status: 400 });
  const search = (query.get("q") ?? "").trim();
  if (search.length > 120) return NextResponse.json({ error: "Pencarian maksimal 120 karakter." }, { status: 400 });
  const where = {
    ...(status ? { status: status as "NEW" | "CONTACTED" | "QUALIFIED" | "CLOSED" | "SPAM" } : {}),
    ...(search ? { OR: [
      { name: { contains: search, mode: "insensitive" as const } },
      { email: { contains: search, mode: "insensitive" as const } },
      { phone: { contains: search, mode: "insensitive" as const } },
      { service: { contains: search, mode: "insensitive" as const } },
      { projectLocation: { contains: search, mode: "insensitive" as const } },
    ] } : {}),
  };
  try {
    const prisma = getPrismaClient();
    const [total, items] = await Promise.all([
      prisma.lead.count({ where }),
      prisma.lead.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
    ]);
    return NextResponse.json({ items, total, page, pageSize });
  } catch (error) {
    console.error("Unable to load admin leads.", error);
    return NextResponse.json({ error: "Permintaan konsultasi tidak dapat dimuat." }, { status: 503 });
  }
}
