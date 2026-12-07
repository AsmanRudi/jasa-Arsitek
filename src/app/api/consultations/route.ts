import { NextRequest, NextResponse } from "next/server";
import { getClientAddress } from "@/lib/client-address";
import { getPrismaClient } from "@/lib/db";
import { consumePublicConsultationBudget } from "@/lib/public-consultation-rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const documentTypes = new Set(["land_ownership", "spatial_plan", "environment", "architecture", "structure", "mep", "existing_pbg"]);
const buildingTypes = new Set(["residential", "commercial", "other"]);
const buildingStatuses = new Set(["planned", "under_construction", "completed"]);
const services = new Set(["pbg", "slf", "unsure"]);

function readText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function validOrigin(request: NextRequest) {
  try { return new URL(request.headers.get("origin") || "").origin === new URL(process.env.APP_URL || request.url).origin; }
  catch { return false; }
}

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 403 });
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > 8_000) return NextResponse.json({ error: "Data formulir terlalu besar." }, { status: 413 });

  let input: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 8_000) return NextResponse.json({ error: "Data formulir terlalu besar." }, { status: 413 });
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    input = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Data formulir tidak valid." }, { status: 400 });
  }

  const locale = input.locale === "en" ? "en" : "id";
  const name = readText(input.name, 100);
  const phone = readText(input.phone, 25);
  const city = readText(input.city, 100);
  const service = readText(input.service, 16);
  const buildingType = readText(input.buildingType, 24);
  const buildingStatus = readText(input.status, 32);
  const notes = readText(input.details, 1_200);
  const floorsRaw = readText(input.floors, 8);
  const areaRaw = readText(input.area, 10);
  const floors = floorsRaw ? Number(floorsRaw) : null;
  const area = areaRaw ? Number(areaRaw) : null;
  const documents = Array.isArray(input.documents) ? input.documents : [];

  if (input.consent !== true || name.length < 2 || !/^[+\d ()-]{8,25}$/.test(phone) || !city || !services.has(service)) {
    return NextResponse.json({ error: locale === "id" ? "Periksa nama, nomor telepon, lokasi, layanan, dan persetujuan." : "Check your name, phone number, location, service, and consent." }, { status: 400 });
  }
  if ((buildingType && !buildingTypes.has(buildingType)) || (buildingStatus && !buildingStatuses.has(buildingStatus)) || (floors !== null && (!Number.isInteger(floors) || floors < 1 || floors > 100)) || (area !== null && (!Number.isFinite(area) || area < 1 || area > 100_000)) || documents.length > documentTypes.size || documents.some((item) => typeof item !== "string" || !documentTypes.has(item)) || new Set(documents).size !== documents.length) {
    return NextResponse.json({ error: locale === "id" ? "Beberapa pilihan formulir tidak valid." : "Some form selections are invalid." }, { status: 400 });
  }

  try {
    if (!await consumePublicConsultationBudget(getClientAddress(request.headers))) {
      return NextResponse.json({ error: locale === "id" ? "Batas pengiriman tercapai. Coba kembali nanti." : "Submission limit reached. Please try again later." }, { status: 429 });
    }
    const serviceLabel = service === "pbg" ? (locale === "id" ? "Persiapan PBG" : "PBG preparation") : service === "slf" ? (locale === "id" ? "Persiapan SLF" : "SLF preparation") : (locale === "id" ? "Perlu arahan PBG / SLF" : "PBG / SLF guidance needed");
    await getPrismaClient().lead.create({
      data: {
        name,
        phone,
        service: serviceLabel,
        projectLocation: city,
        projectDetails: {
          locale,
          buildingType: buildingType || null,
          buildingStatus: buildingStatus || null,
          floors,
          area,
          documents,
          notes,
        },
        privacyConsents: {
          create: { purpose: "consultation_follow_up", policyVersion: "2026-12-07", source: "pbg_slf_form" },
        },
      },
    });
    return NextResponse.json({ ok: true }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Unable to save public consultation request.", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: locale === "id" ? "Permintaan belum dapat disimpan. Coba beberapa saat lagi." : "Your request could not be saved. Please try again shortly." }, { status: 503 });
  }
}
