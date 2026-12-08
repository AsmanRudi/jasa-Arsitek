import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { ArticleShare } from "@/components/article-share";
import { PublicPageFrame } from "@/components/public-page-frame";
import { fromPublishedContent, getArticle, getArticles } from "@/features/public/articles";
import { getPublishedContent } from "@/lib/public-content";

type ArticlePageProps = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() { return ["id", "en"].flatMap((locale) => getArticles(locale as "id" | "en").map(({ slug }) => ({ locale, slug }))); }
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const lang = locale === "en" ? "en" : "id";
  const [published] = await Promise.all([getPublishedContent("ARTICLE", lang)]);
  const article = published.map(fromPublishedContent).find((item) => item.slug === slug) ?? getArticle(lang, slug);
  return article ? { title: article.title, description: article.summary, openGraph: { type: "article", title: article.title, description: article.summary, publishedTime: new Date(article.date).toISOString() } } : {};
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { locale, slug } = await params;
  const lang = locale === "en" ? "en" : "id";
  const published = (await getPublishedContent("ARTICLE", lang)).map(fromPublishedContent);
  const article = published.find((item) => item.slug === slug) ?? getArticle(lang, slug);
  if (!article) notFound();
  const related = (published.length ? published : getArticles(lang)).filter(({ slug: otherSlug }) => otherSlug !== slug).slice(0, 2);
  return <PublicPageFrame locale={lang}><main className="public-page article-page"><Link className="public-back" href={`/${lang}/insights`}><ArrowLeft size={15}/>{lang === "id" ? "Semua artikel" : "All articles"}</Link><article><header className="article-header"><p className="eyebrow">{article.category} / {article.readMinutes} {lang === "id" ? "MENIT BACA" : "MIN READ"}</p><h1>{article.title}</h1><p>{article.summary}</p><time dateTime={article.date}>{new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${article.date}T12:00:00`))}</time></header><div className="article-layout"><nav className="article-toc" aria-label={lang === "id" ? "Daftar isi" : "Table of contents"}><p className="eyebrow">{lang === "id" ? "DALAM ARTIKEL" : "IN THIS ARTICLE"}</p>{article.sections.map((section, index) => <a href={`#section-${index + 1}`} key={section.heading}>{section.heading}</a>)}<ArticleShare locale={lang}/></nav><div className="article-body">{article.sections.map((section, index) => <section id={`section-${index + 1}`} key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}</div></div></article><section className="related-articles"><div><p className="eyebrow">{lang === "id" ? "LANJUTKAN MEMBACA" : "KEEP READING"}</p><h2>{lang === "id" ? "Artikel terkait" : "Related articles"}</h2></div><div>{related.map((item) => <Link href={`/${lang}/insights/${item.slug}`} key={item.slug}><span>{item.category}</span><strong>{item.title}</strong><ArrowUpRight size={15}/></Link>)}</div></section></main></PublicPageFrame>;
}
