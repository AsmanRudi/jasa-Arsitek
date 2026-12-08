"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import type { FaqItem } from "@/features/public/faq";

export function FaqBrowser({ locale, items, labels = {} }: { locale: "id" | "en"; items: FaqItem[]; labels?: Partial<Record<"all" | "services" | "process" | "pricing" | "search" | "empty" | "related", string>> }) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<number | null>(0);
  const defaults = locale === "id"
    ? { all: "Semua", services: "Layanan", process: "Proses", pricing: "Biaya", search: "Cari pertanyaan", empty: "Tidak ada pertanyaan yang cocok.", related: "Lihat layanan" }
    : { all: "All", services: "Services", process: "Process", pricing: "Pricing", search: "Search questions", empty: "No matching questions.", related: "Explore services" };
  const copy = { ...defaults, ...labels };
  const categories = [{ id: "all", label: copy.all }, ...(["services", "process", "pricing"] as const).map((id) => ({ id, label: copy[id] }))];
  const visible = useMemo(() => items.filter((item) => (category === "all" || item.category === category) && `${item.question} ${item.answer}`.toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale))), [category, items, locale, query]);
  return <><div className="faq-controls"><div className="portfolio-filters" role="group" aria-label={locale === "id" ? "Kategori pertanyaan" : "Question categories"}>{categories.map((item) => <button type="button" key={item.id} className={category === item.id ? "active" : ""} aria-pressed={category === item.id} onClick={() => { setCategory(item.id); setExpanded(0); }}>{item.label}</button>)}</div><label className="portfolio-search"><Search size={15}/><span className="sr-only">{copy.search}</span><input value={query} onChange={(event) => { setQuery(event.target.value); setExpanded(0); }} placeholder={copy.search}/></label></div><div className="faq-browser-list">{visible.map((item, index) => <article className={`faq-item ${expanded===index?"is-open":""}`} key={item.question}><button type="button" aria-expanded={expanded===index} onClick={() => setExpanded(expanded===index?null:index)}><span>{item.question}</span><ChevronDown size={18}/></button>{expanded===index&&<div className="faq-answer"><p>{item.answer}</p>{item.category==="services"&&<Link className="text-link" href={`/${locale}/services`}>{copy.related}</Link>}</div>}</article>)}</div>{visible.length===0&&<p className="portfolio-no-results">{copy.empty}</p>}</>;
}
