"use client";

import { useState } from "react";
import { Copy, Share2 } from "lucide-react";

export function ArticleShare({ locale }: { locale: "id" | "en" }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); setCopied(true); window.setTimeout(() => setCopied(false), 2200); }
    } catch { setCopied(false); }
  }
  return <button className="article-share" type="button" onClick={share}>{copied ? <Copy size={14}/> : <Share2 size={14}/>} {copied ? (locale === "id" ? "Tautan disalin" : "Link copied") : (locale === "id" ? "Bagikan artikel" : "Share article")}</button>;
}
