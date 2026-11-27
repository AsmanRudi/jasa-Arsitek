"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { getArticles } from "@/features/public/articles";
import { getFaqItems } from "@/features/public/faq";
import { portfolioReferences } from "@/features/public/portfolio-references";
import { getServices } from "@/features/public/services";

const labelsByLocale = {
  id: { services: "Layanan", articles: "Artikel", faq: "FAQ", portfolio: "Referensi visual", placeholder: "Cari layanan, artikel, FAQ, atau referensi", empty: "Tidak ada hasil yang cocok." },
  en: { services: "Services", articles: "Articles", faq: "FAQ", portfolio: "Visual references", placeholder: "Search services, articles, FAQ, or references", empty: "No matching results." },
};

export function GlobalSearch({ locale }: { locale: "id" | "en" }) {
  const [query, setQuery] = useState("");
  const labels = labelsByLocale[locale];
  const index = useMemo(() => [
    ...getServices(locale).map((item) => ({ type: labels.services, title: item.title, description: item.summary, href: `/${locale}/services/${item.slug}` })),
    ...getArticles(locale).map((item) => ({ type: labels.articles, title: item.title, description: item.summary, href: `/${locale}/insights/${item.slug}` })),
    ...getFaqItems(locale).map((item) => ({ type: labels.faq, title: item.question, description: item.answer, href: `/${locale}/faq` })),
    ...portfolioReferences[locale].map((item) => ({ type: labels.portfolio, title: item.title, description: item.label, href: `/${locale}/portfolio/${item.slug}` })),
  ], [labels, locale]);
  const results = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase(locale);
    if (normalized.length < 2) return [];
    return index.filter((item) => `${item.title} ${item.description} ${item.type}`.toLocaleLowerCase(locale).includes(normalized)).slice(0, 30);
  }, [index, locale, query]);
  return <><label className="global-search-input"><Search size={18}/><span className="sr-only">{labels.placeholder}</span><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={labels.placeholder}/></label>{query.trim().length>=2&&<><p className="portfolio-count">{results.length} {locale === "id" ? "hasil" : "results"}</p>{results.length>0?<div className="global-search-results">{results.map((item,index)=><Link href={item.href} key={`${item.type}-${item.title}-${index}`}><span>{item.type}</span><strong>{item.title}</strong><p>{item.description}</p></Link>)}</div>:<p className="portfolio-no-results">{labels.empty}</p>}</>}</>;
}
