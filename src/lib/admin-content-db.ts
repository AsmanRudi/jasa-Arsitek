import type { Prisma } from "@/generated/prisma/client";
import { contentImageStorageKey, type ContentImageInput } from "@/lib/admin-content";

export async function saveContentImages(transaction: Prisma.TransactionClient, contentId: string, images: ContentImageInput[]) {
  await transaction.contentMedia.deleteMany({ where: { contentId } });
  for (const [position, image] of images.entries()) {
    const storageKey = contentImageStorageKey(image.url);
    const media = await transaction.mediaAsset.upsert({
      where: { storageKey },
      update: { altText: image.altText || null, caption: image.caption || null },
      create: { storageKey, publicUrl: image.url, mimeType: getImageMimeType(image.url), sizeBytes: 0, altText: image.altText || null, caption: image.caption || null },
    });
    await transaction.contentMedia.create({ data: { contentId, mediaId: media.id, position } });
  }
}

function getImageMimeType(url: string) {
  const pathname = url.split("?")[0].toLowerCase();
  if (pathname.endsWith(".png")) return "image/png";
  if (pathname.endsWith(".webp")) return "image/webp";
  if (pathname.endsWith(".gif")) return "image/gif";
  return "image/jpeg";
}
