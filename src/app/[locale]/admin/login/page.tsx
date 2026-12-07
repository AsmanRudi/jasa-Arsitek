import type { Metadata } from "next";
import { AdminLoginPreview } from "@/components/admin-login-preview";

export const metadata: Metadata = { title: "Login Admin", robots: { index: false, follow: false } };

export default async function AdminLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <AdminLoginPreview locale={locale} />;
}
