import type { MetadataRoute } from "next";
import { getPublicSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getPublicSiteUrl()?.origin;
  return { rules: [{ userAgent: "*", allow: "/" }], ...(baseUrl ? { sitemap: `${baseUrl}/sitemap.xml` } : {}) };
}
