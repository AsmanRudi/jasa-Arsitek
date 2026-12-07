"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "next/navigation";

const translatedRoutes: Record<string, string> = {
  "/id/insights/mulai-dari-kebutuhan-ruang": "/en/insights/start-with-spatial-needs",
  "/en/insights/start-with-spatial-needs": "/id/insights/mulai-dari-kebutuhan-ruang",
  "/id/insights/membaca-potensi-cahaya-alami": "/en/insights/reading-natural-light-at-home",
  "/en/insights/reading-natural-light-at-home": "/id/insights/membaca-potensi-cahaya-alami",
  "/id/insights/menyusun-prioritas-renovasi": "/en/insights/setting-renovation-priorities",
  "/en/insights/setting-renovation-priorities": "/id/insights/menyusun-prioritas-renovasi",
  "/id/insights/memilih-material-interior": "/en/insights/choosing-interior-materials-in-context",
  "/en/insights/choosing-interior-materials-in-context": "/id/insights/memilih-material-interior",
};

export function LanguageSwitch() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const next = locale === "id" ? "en" : "id";
  const target = translatedRoutes[pathname] ?? pathname.replace(/^\/(id|en)/, `/${next}`);
  const visibleLabel = locale === "id" ? "EN" : "ID";
  return <button className="locale-switch" type="button" onClick={() => router.replace(target)} aria-label={locale === "id" ? `${visibleLabel}, switch to English` : `${visibleLabel}, ganti ke Bahasa Indonesia`}>{visibleLabel}</button>;
}
