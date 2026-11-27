"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import type { PublicArticle } from "@/features/public/articles";

export function InsightsBrowser({ locale, articles }: { locale: "id" | "en"; articles: PublicArticle[] }) {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => articles.filter((article) => `${article.title} ${article.category} ${article.summary}`.toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale))), [articles, locale, query]);
  return <><label className="portfolio-search insights-search"><Search size={15}/><span className="sr-only">{locale === "id" ? "Cari artikel" : "Search articles"}</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={locale === "id" ? "Cari artikel" : "Search articles"}/></label><div className="insights-grid">{visible.map((article) => <article className="insight-card" key={article.slug}><div className="insight-card-meta"><span>{article.category}</span><span>{article.readMinutes} {locale === "id" ? "menit baca" : "min read"}</span></div><h2><Link href={`/${locale}/insights/${article.slug}`}>{article.title}</Link></h2><p>{article.summary}</p><Link className="text-link" href={`/${locale}/insights/${article.slug}`}>{locale === "id" ? "Baca artikel" : "Read article"}<ArrowUpRight size={15}/></Link></article>)}</div>{visible.length===0&&<p className="portfolio-no-results">{locale === "id" ? "Tidak ada artikel yang cocok." : "No matching articles."}</p>}</>;
}
