"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { portfolioReferences } from "@/features/public/portfolio-references";
import { siteImages } from "@/features/public/site-images";

export function PortfolioBrowser({ locale }: { locale: "id" | "en" }) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const items = portfolioReferences[locale];
  const labels = locale === "id"
    ? { all: "Semua", home: "Hunian", interior: "Interior", detail: "Detail", search: "Cari referensi", empty: "Tidak ada referensi yang cocok." }
    : { all: "All", home: "Residential", interior: "Interior", detail: "Detail", search: "Search references", empty: "No matching references." };
  const categories = [{ id: "all", label: labels.all }, { id: "rumah", label: labels.home }, { id: "interior", label: labels.interior }, { id: "detail", label: labels.detail }];
  const visibleItems = useMemo(() => items.filter((item) => (category === "all" || item.category === category) && `${item.title} ${item.label}`.toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale))), [category, items, locale, query]);

  return <><div className="portfolio-controls"><div className="portfolio-filters" role="group" aria-label={locale === "id" ? "Filter kategori" : "Category filter"}>{categories.map((item) => <button type="button" key={item.id} className={category === item.id ? "active" : ""} aria-pressed={category === item.id} onClick={() => setCategory(item.id)}>{item.label}</button>)}</div><label className="portfolio-search"><Search size={15}/><span className="sr-only">{labels.search}</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={labels.search}/></label></div><p className="portfolio-count">{visibleItems.length} / {items.length}</p>{visibleItems.length ? <div className="portfolio-page-grid">{visibleItems.map((item) => <article className="portfolio-reference-card" key={item.slug}><Link href={`/${locale}/portfolio/${item.slug}`} aria-label={item.title}><div className="portfolio-reference-image"><Image src={siteImages.portfolio[item.slug].primary} alt={item.imageAlt[0]} fill sizes="(max-width: 700px) 100vw, 50vw"/></div><div><h2>{item.title}</h2><p>{item.label}</p></div></Link></article>)}</div> : <p className="portfolio-no-results">{labels.empty}</p>}</>;
}
