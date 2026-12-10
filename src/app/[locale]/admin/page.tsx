import type { Metadata } from "next";
import { AdminDashboardPreview } from "@/components/admin-dashboard-preview";
import { getPrismaClient } from "@/lib/db";
import { hasUsableAIProvider } from "@/lib/ai-providers";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminSessionCookie, readAdminSession } from "@/lib/admin-session";
import { siteImages } from "@/features/public/site-images";

export const metadata: Metadata = { title: "Admin Studio", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  let configuration = {
    whatsapp: Boolean((process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6282388587200").replace(/\D/g, "")),
    ai: Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN || process.env.OPENAI_API_KEY),
    translation: Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN),
    imageStorage: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
  };

  if (!process.env.DATABASE_URL) {
    redirect(`/${locale}/admin/login`);
  }

  try {
    const prisma = getPrismaClient();
    const session = await readAdminSession((await cookies()).get(adminSessionCookie)?.value, process.env.ADMIN_AUTH_SECRET);
    if (!session || !session.userId) redirect(`/${locale}/admin/login`);
    const user = await prisma.user.findUnique({ where: { id: session.userId }, include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } } });
    const permissions = [...new Set(user?.roles.flatMap(({ role }) => role.permissions.map(({ permission }) => permission.key)) ?? [])];
    const isSuperAdmin = Boolean(user?.roles.some(({ role }) => role.name === "SUPER_ADMIN"));
    if (!user?.isActive || user.sessionVersion !== session.sessionVersion || (!isSuperAdmin && !permissions.includes("dashboard:read"))) redirect(`/${locale}/admin/login`);
    const [chatbotProviderReady, translationProviderReady] = await Promise.all([
      hasUsableAIProvider("chatbot"),
      hasUsableAIProvider("translation"),
    ]);
    configuration = { ...configuration, ai: chatbotProviderReady, translation: translationProviderReady };
    if (!isSuperAdmin) {
      const activityRows = permissions.includes("audit:read")
        ? await prisma.auditLog.findMany({ take: 6, orderBy: { createdAt: "desc" }, select: { id: true, action: true, entityType: true, createdAt: true, user: { select: { name: true } } } })
        : [];
      const activities = activityRows.map((event) => ({
        id: event.id,
        title: `${event.action.replaceAll("_", " ")} · ${event.entityType}`,
        detail: [event.user?.name, new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", { dateStyle: "medium", timeStyle: "short" }).format(event.createdAt)].filter(Boolean).join(" · "),
      }));
      return <AdminDashboardPreview locale={locale} databaseState="connected" configuration={configuration} permissions={permissions} activities={activities} />;
    }
    const [renovationCount, publishedRenovations, newLeadsCount, openLeadsCount, testimonialCount, pendingTestimonials, recentContent, recentLeads, auditEvents] = await Promise.all([
      prisma.contentItem.count({ where: { kind: "RENOVATION", status: { not: "ARCHIVED" } } }),
      prisma.contentItem.count({ where: { kind: "RENOVATION", status: "PUBLISHED" } }),
      prisma.lead.count({ where: { status: "NEW" } }),
      prisma.lead.count({ where: { status: { in: ["NEW", "CONTACTED", "QUALIFIED"] } } }),
      prisma.contentItem.count({ where: { kind: "TESTIMONIAL", status: "PUBLISHED", clientPublicationConsent: true } }),
      prisma.contentItem.count({ where: { kind: "TESTIMONIAL", status: "DRAFT" } }),
      prisma.contentItem.findMany({
        where: { kind: "RENOVATION", status: { not: "ARCHIVED" } },
        orderBy: { updatedAt: "desc" },
        take: 3,
        include: {
          translations: { where: { locale: { in: [locale, "id", "en"] } } },
          media: { orderBy: { position: "asc" }, take: 1, include: { media: true } },
        },
      }),
      prisma.lead.findMany({ where: { status: { in: ["NEW", "CONTACTED", "QUALIFIED"] } }, orderBy: { createdAt: "desc" }, take: 3 }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 3, select: { id: true, action: true, entityType: true, createdAt: true, user: { select: { name: true } } } }),
    ]);

    const dashboardData = {
      renovationCount,
      publishedRenovations,
      newLeadsCount,
      openLeadsCount,
      testimonialCount,
      pendingTestimonials,
      projects: recentContent.map((content) => {
        const translation = content.translations.find((entry) => entry.locale === locale) ?? content.translations[0];
        return {
          id: content.id,
          name: translation?.title ?? content.slug,
          type: content.category ?? "Studio Ruang Arsitek",
          state: content.status === "PUBLISHED" ? "Terbit" : "Konsep",
          image: content.media[0]?.media.publicUrl ?? siteImages.admin.featured,
          changedAt: new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", { dateStyle: "medium" }).format(content.updatedAt),
        };
      }),
      leads: recentLeads.map((lead) => ({
        name: lead.name,
        service: lead.service ?? (locale === "en" ? "Consultation request" : "Permintaan konsultasi"),
        location: lead.projectLocation ?? "—",
        createdAt: new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", { dateStyle: "medium" }).format(lead.createdAt),
      })),
      activities: auditEvents.map((event) => ({
        id: event.id,
        title: `${event.action === "CONTENT_CREATED" ? "Konten ditambahkan" : event.action === "CONTENT_UPDATED" ? "Konten diperbarui" : event.action === "CONTENT_ARCHIVED" ? "Konten diarsipkan" : event.action} · ${event.entityType === "RENOVATION" ? "Portofolio" : event.entityType === "GALLERY" ? "Galeri" : event.entityType === "TESTIMONIAL" ? "Testimoni" : event.entityType}`,
        detail: [event.user?.name, new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", { dateStyle: "medium", timeStyle: "short" }).format(event.createdAt)].filter(Boolean).join(" · "),
      })),
    };

    return <AdminDashboardPreview locale={locale} databaseState="connected" data={dashboardData} configuration={configuration} />;
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error && typeof error.digest === "string" && error.digest.startsWith("NEXT_REDIRECT")) throw error;
    console.error("Unable to load admin dashboard data.", error);
    return <AdminDashboardPreview locale={locale} databaseState="unavailable" configuration={configuration} />;
  }
}
