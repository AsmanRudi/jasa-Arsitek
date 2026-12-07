import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/admin-api";

export const runtime = "nodejs";

const maxFileSize = 8 * 1024 * 1024;
const imageTypes = new Map([
  ["image/jpeg", { extension: "jpg", signature: (bytes: Uint8Array) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff }],
  ["image/png", { extension: "png", signature: (bytes: Uint8Array) => bytes.subarray(0, 8).join(",") === "137,80,78,71,13,10,26,10" }],
  ["image/webp", { extension: "webp", signature: (bytes: Uint8Array) => String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" && String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP" }],
]);

export async function POST(request: NextRequest) {
  const denied = await authorizeAdminRequest(request, true);
  if (denied instanceof NextResponse) return denied;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Berkas gambar tidak terbaca." }, { status: 400 });
  }

  const image = form.get("image");
  if (!(image instanceof File)) return NextResponse.json({ error: "Pilih satu berkas gambar untuk diunggah." }, { status: 400 });
  if (!image.size || image.size > maxFileSize) return NextResponse.json({ error: "Ukuran gambar harus antara 1 byte dan 8 MB." }, { status: 413 });

  const type = imageTypes.get(image.type);
  if (!type) return NextResponse.json({ error: "Format yang didukung: JPG, PNG, dan WebP." }, { status: 415 });

  const bytes = new Uint8Array(await image.arrayBuffer());
  if (!type.signature(bytes)) return NextResponse.json({ error: "Isi berkas tidak cocok dengan format gambar yang dipilih." }, { status: 415 });

  const filename = `${randomUUID()}.${type.extension}`;
  try {
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`ruang-reka/${filename}`, image, { access: "public", contentType: image.type });
      return NextResponse.json({ url: blob.url, mimeType: image.type, sizeBytes: image.size });
    }

    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Penyimpanan gambar belum dikonfigurasi. Hubungkan Vercel Blob sebelum mengunggah di website produksi." }, { status: 503 });
    }

    const uploadDirectory = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(path.join(uploadDirectory, filename), bytes, { flag: "wx" });
    return NextResponse.json({ url: `/uploads/${filename}`, mimeType: image.type, sizeBytes: image.size });
  } catch (error) {
    console.error("Unable to store admin image.", error);
    return NextResponse.json({ error: "Gambar gagal disimpan. Coba lagi." }, { status: 500 });
  }
}
