import assert from "node:assert/strict";
import { createHmac, randomBytes, scryptSync } from "node:crypto";
import { readFile, unlink } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const { Client } = pg;
const baseUrl = process.env.ADMIN_E2E_BASE_URL || "http://localhost:3000";
const host = new URL(baseUrl).hostname;
if (!new Set(["localhost", "127.0.0.1", "::1"]).has(host)) throw new Error("Admin workflow tests only run against localhost.");

for (const file of [".env.local", ".env"]) {
  try {
    const contents = await readFile(file, "utf8");
    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
    }
  } catch {}
}

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required for isolated admin workflow tests.");
const db = new Client({ connectionString: process.env.DATABASE_URL });
let dbConnected = false;
const suffix = randomBytes(5).toString("hex");
const prefix = `qa-${Date.now()}-${suffix}`;
const testEmail = `${prefix}@example.invalid`;
const updatedTestEmail = `${prefix}-updated@example.invalid`;
const rateLimitEmail = `${prefix}-rate@example.invalid`;
const parallelRateLimitEmail = `${prefix}-parallel@example.invalid`;
const parallelRateLimitAddresses = Array.from({ length: 14 }, (_, index) => `198.51.100.${100 + index}`);
const testPassword = randomBytes(24).toString("base64url");
const testUserId = `qa-user-${suffix}`;
const testUserIds = [testUserId];
const testRoleIds = [];
const testEntityIds = [];
const uploadedUrls = [];
const pageSnapshots = new Map();
let cookie = "";

function report(name) {
  console.log(`PASS ${name}`);
}

async function request(url, options = {}, expectedStatus) {
  const headers = new Headers(options.headers);
  if (cookie) headers.set("cookie", cookie);
  if (options.method && options.method !== "GET" && !headers.has("origin")) headers.set("origin", baseUrl);
  const response = await fetch(new URL(url, baseUrl), { ...options, headers });
  const text = await response.text();
  let body;
  try { body = text ? JSON.parse(text) : {}; } catch { body = { raw: text.slice(0, 300) }; }
  if (expectedStatus !== undefined) assert.equal(response.status, expectedStatus, `${options.method || "GET"} ${url}: ${JSON.stringify(body)}`);
  return { response, body };
}

async function postJson(url, data, status = 200) {
  return request(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) }, status);
}

function contentPayload(kind, slug, title, status = "DRAFT", imageUrl = "") {
  const testimonial = kind === "TESTIMONIAL";
  return {
    kind, slug, status, category: `QA ${prefix}`, sortOrder: 0,
    clientPublicationConsent: testimonial,
    sourceTranslation: { title, summary: `Ringkasan ${title}`, body: `Deskripsi ${title}`, altText: `Gambar ${title}` },
    englishTranslation: { title: `English ${title}`, summary: `Summary ${title}`, body: `Description ${title}`, altText: `Image ${title}` },
    authorName: testimonial ? "Klien Uji Terisolasi" : "",
    images: imageUrl ? [{ url: imageUrl, altText: `Gambar ${title}`, caption: `Ringkasan ${title}` }] : [],
  };
}

async function main() {
  await db.connect();
  dbConnected = true;
  const ready = await fetch(new URL("/id/admin/login", baseUrl));
  assert.equal(ready.status, 200, "Local admin login page must be available");
  const { rows } = await db.query('SELECT "id" FROM "Role" WHERE "name" = $1', ["SUPER_ADMIN"]);
  assert.ok(rows[0]?.id, "Existing SUPER_ADMIN role must exist");
  const salt = randomBytes(16);
  const hash = scryptSync(testPassword, salt, 64);
  await db.query(
    'INSERT INTO "User" ("id", "email", "name", "passwordHash", "isActive", "sessionVersion", "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,true,0,now(),now())',
    [testUserId, testEmail, "Isolated Admin QA", `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`],
  );
  await db.query('INSERT INTO "UserRole" ("userId", "roleId") VALUES ($1,$2)', [testUserId, rows[0].id]);

  const login = await request("/api/admin/session", { method: "POST", headers: { "content-type": "application/json", origin: baseUrl }, body: JSON.stringify({ email: testEmail, password: testPassword }) }, 200);
  const setCookie = login.response.headers.get("set-cookie") ?? "";
  const match = setCookie.match(/ruang_reka_admin=([^;]+)/);
  assert.ok(match, "Login must set the protected admin session cookie");
  cookie = `ruang_reka_admin=${match[1]}`;
  report("isolated admin login and session cookie");

  let superAdminCookie = cookie;
  const restrictedUserId = `qa-viewer-${suffix}`;
  const restrictedRoleId = `qa-role-${suffix}`;
  const restrictedEmail = `${prefix}-viewer@example.invalid`;
  const restrictedPassword = randomBytes(24).toString("base64url");
  const dashboardPermission = await db.query('SELECT "id" FROM "Permission" WHERE "key" = $1', ["dashboard:read"]);
  assert.ok(dashboardPermission.rows[0]?.id, "Dashboard read permission must exist");
  const viewerSalt = randomBytes(16);
  const viewerHash = scryptSync(restrictedPassword, viewerSalt, 64);
  await db.query('INSERT INTO "Role" ("id", "name", "createdAt", "updatedAt") VALUES ($1,$2,now(),now())', [restrictedRoleId, `QA_VIEWER_${suffix}`]);
  await db.query('INSERT INTO "RolePermission" ("roleId", "permissionId") VALUES ($1,$2)', [restrictedRoleId, dashboardPermission.rows[0].id]);
  await db.query('INSERT INTO "User" ("id", "email", "name", "passwordHash", "isActive", "sessionVersion", "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,true,0,now(),now())', [restrictedUserId, restrictedEmail, "Isolated QA Viewer", `scrypt:${viewerSalt.toString("hex")}:${viewerHash.toString("hex")}`]);
  await db.query('INSERT INTO "UserRole" ("userId", "roleId") VALUES ($1,$2)', [restrictedUserId, restrictedRoleId]);
  testUserIds.push(restrictedUserId);
  testRoleIds.push(restrictedRoleId);
  testEntityIds.push(restrictedUserId);

  const restrictedLogin = await request("/api/admin/session", { method: "POST", headers: { "content-type": "application/json", origin: baseUrl }, body: JSON.stringify({ email: restrictedEmail, password: restrictedPassword }) }, 200);
  const restrictedSetCookie = restrictedLogin.response.headers.get("set-cookie") ?? "";
  const restrictedMatch = restrictedSetCookie.match(/ruang_reka_admin=([^;]+)/);
  assert.ok(restrictedMatch, "Restricted user login must set a session cookie");
  cookie = `ruang_reka_admin=${restrictedMatch[1]}`;
  await request("/api/admin/content", {}, 403);
  const restrictedCookie = cookie;

  const permissionKeys = ["dashboard:read", "content:manage", "leads:manage", "chat:manage", "settings:manage", "users:manage", "audit:read"];
  const permissionRows = await db.query('SELECT "id", "key" FROM "Permission" WHERE "key" = ANY($1::text[])', [permissionKeys]);
  assert.equal(permissionRows.rows.length, permissionKeys.length, "All seeded permissions must exist");
  const permissionIds = new Map(permissionRows.rows.map(({ id, key }) => [key, id]));
  const roleChecks = [
    { key: "dashboard:read", allowed: "/id/admin", denied: "/api/admin/content", expected: 200 },
    { key: "content:manage", allowed: "/api/admin/content?kind=RENOVATION", denied: "/api/admin/leads", expected: 200 },
    { key: "leads:manage", allowed: "/api/admin/leads", denied: "/api/admin/content", expected: 200 },
    { key: "chat:manage", allowed: "/api/admin/conversations", alsoAllowed: "/api/admin/knowledge", denied: "/api/admin/leads", expected: 200 },
    { key: "settings:manage", allowed: "/api/admin/pages", denied: "/api/admin/content", expected: 200 },
    { key: "users:manage", allowed: "/api/admin/access", denied: "/api/admin/content", expected: 200 },
    { key: "audit:read", allowed: "/api/admin/activity", denied: "/api/admin/access", expected: 200 },
  ];
  for (const check of roleChecks) {
    const grants = [...new Set([permissionIds.get("dashboard:read"), permissionIds.get(check.key)])];
    await db.query('DELETE FROM "RolePermission" WHERE "roleId" = $1', [restrictedRoleId]);
    await db.query('INSERT INTO "RolePermission" ("roleId", "permissionId") SELECT $1, unnest($2::text[])', [restrictedRoleId, grants]);
    cookie = restrictedCookie;
    await request(check.allowed, {}, check.expected);
    if (check.alsoAllowed) await request(check.alsoAllowed, {}, check.expected);
    await request(check.denied, {}, 403);
  }
  report("server-side RBAC matrix for all permissions and protected admin modules");

  cookie = superAdminCookie;
  await request("/api/admin/access", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "user", id: restrictedUserId, name: "Isolated QA Viewer", email: restrictedEmail, password: randomBytes(24).toString("base64url"), isActive: true, roleIds: [restrictedRoleId] }) }, 200);
  cookie = `ruang_reka_admin=${restrictedMatch[1]}`;
  await request("/api/admin/content", {}, 401);
  cookie = superAdminCookie;
  report("password-reset session revocation");

  await postJson("/api/admin/access", { kind: "self", email: updatedTestEmail, currentPassword: "wrong-current-password", password: "" }, 401);
  const foreignOrigin = await request("/api/admin/access", { method: "POST", headers: { "content-type": "application/json", origin: "https://attacker.example" }, body: JSON.stringify({ kind: "self", email: updatedTestEmail, currentPassword: testPassword }) }, 403);
  assert.equal(foreignOrigin.body.ok, undefined, "Foreign origin must not change Super Admin credentials");
  const updatedTestPassword = randomBytes(24).toString("base64url");
  const credentialUpdate = await postJson("/api/admin/access", { kind: "self", email: updatedTestEmail, currentPassword: testPassword, password: updatedTestPassword });
  assert.equal(credentialUpdate.body.sessionRevoked, true, "Credential update must revoke existing sessions");
  assert.match(credentialUpdate.response.headers.get("set-cookie") ?? "", /Max-Age=0/i, "Current session cookie must be cleared");
  cookie = superAdminCookie;
  await request("/api/admin/access", {}, 401);
  await postJson("/api/admin/session", { email: testEmail, password: testPassword }, 401);
  const updatedLogin = await postJson("/api/admin/session", { email: updatedTestEmail, password: updatedTestPassword });
  const updatedCookie = updatedLogin.response.headers.get("set-cookie")?.match(/ruang_reka_admin=([^;]+)/)?.[1];
  assert.ok(updatedCookie, "Updated credentials must create a fresh admin session");
  cookie = `ruang_reka_admin=${updatedCookie}`;
  const persistedCredentials = await db.query('SELECT "email", "sessionVersion" FROM "User" WHERE "id" = $1', [testUserId]);
  assert.equal(persistedCredentials.rows[0]?.email, updatedTestEmail, "New email must be persisted on the same Super Admin account");
  const unchangedRole = await db.query('SELECT count(*)::int AS count FROM "UserRole" WHERE "userId" = $1 AND "roleId" = $2', [testUserId, rows[0].id]);
  assert.equal(unchangedRole.rows[0].count, 1, "Self-service update must preserve the Super Admin role");
  superAdminCookie = cookie;
  report("Super Admin self-service email/password update, reauthentication, role preservation, and session revocation");

  const uploadBytes = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+nm9sAAAAASUVORK5CYII=", "base64");
  const uploadForm = new FormData();
  uploadForm.set("image", new Blob([uploadBytes], { type: "image/png" }), "qa-pixel.png");
  const uploaded = await request("/api/admin/media", { method: "POST", body: uploadForm }, 200);
  assert.ok(typeof uploaded.body.url === "string" && uploaded.body.url.startsWith("/uploads/"));
  uploadedUrls.push(uploaded.body.url);
  const uploadedImage = await fetch(new URL(uploaded.body.url, baseUrl));
  assert.equal(uploadedImage.status, 200);
  const invalidImage = new FormData();
  invalidImage.set("image", new Blob(["not an image"], { type: "image/png" }), "invalid.png");
  await request("/api/admin/media", { method: "POST", body: invalidImage }, 415);
  report("image upload signature validation and local storage");

  const portfolioSlug = `${prefix}-portfolio-published`;
  const portfolio = await postJson("/api/admin/content", contentPayload("RENOVATION", portfolioSlug, "Hunian QA Terbit", "PUBLISHED"), 201);
  testEntityIds.push(portfolio.body.item.id);
  assert.equal(portfolio.body.translationFallback, false);
  const createAudit = await db.query('SELECT "action" FROM "AuditLog" WHERE "entityId" = $1 AND "userId" = $2', [portfolio.body.item.id, testUserId]);
  assert.ok(createAudit.rows.some((entry) => entry.action === "CONTENT_CREATED"), "Content mutation must be recorded in audit log");
  const edited = contentPayload("RENOVATION", portfolioSlug, "Hunian QA Diperbarui", "PUBLISHED");
  const update = await request(`/api/admin/content/${portfolio.body.item.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(edited) }, 200);
  assert.equal(update.body.item.translations.find((row) => row.locale === "en").title, "English Hunian QA Diperbarui");
  const localPublic = await fetch(new URL(`/id/portfolio/${portfolioSlug}`, baseUrl));
  const englishPublic = await fetch(new URL(`/en/portfolio/${portfolioSlug}`, baseUrl));
  const [localHtml, englishHtml] = await Promise.all([localPublic.text(), englishPublic.text()]);
  assert.equal(localPublic.status, 200, `Indonesian public page returned ${localPublic.status}: ${localHtml.slice(0, 280)}`);
  assert.equal(englishPublic.status, 200, `English public page returned ${englishPublic.status}: ${englishHtml.slice(0, 280)}`);
  assert.match(localHtml, /Hunian QA Diperbarui/);
  assert.match(englishHtml, /English Hunian QA Diperbarui/);
  report("portfolio create, update, and ID/EN public synchronization");

  const raceSlug = `${prefix}-concurrent-create`;
  const concurrentCreates = await Promise.all([
    request("/api/admin/content", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(contentPayload("RENOVATION", raceSlug, "Konten QA bersamaan A")) }),
    request("/api/admin/content", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(contentPayload("RENOVATION", raceSlug, "Konten QA bersamaan B")) }),
  ]);
  assert.deepEqual(concurrentCreates.map(({ response }) => response.status).sort(), [201, 409], "A concurrent duplicate slug must create one row and reject the conflicting request");
  const racedItem = concurrentCreates.find(({ response }) => response.status === 201).body.item;
  testEntityIds.push(racedItem.id);
  const racedRows = await db.query('SELECT count(*)::int AS total FROM "ContentItem" WHERE "slug" = $1', [raceSlug]);
  assert.equal(racedRows.rows[0].total, 1, "Concurrent duplicate content creation must leave exactly one row");
  await request(`/api/admin/content/${racedItem.id}`, { method: "DELETE" }, 200);
  report("concurrent duplicate content creation is conflict-safe");

  const fallbackSlug = `${prefix}-fallback`;
  const fallback = contentPayload("RENOVATION", fallbackSlug, "Konten Fallback Uji");
  fallback.englishTranslation = { title: "", summary: "", body: "", altText: "" };
  const fallbackResult = await postJson("/api/admin/content", fallback, 201);
  testEntityIds.push(fallbackResult.body.item.id);
  assert.equal(fallbackResult.body.translationFallback, true);
  assert.equal(fallbackResult.body.item.translations.find((row) => row.locale === "en").title, "Konten Fallback Uji");
  report("CMS bilingual save works without AI Gateway");

  const draftIds = [];
  for (let index = 0; index < 10; index += 1) {
    const created = await postJson("/api/admin/content", contentPayload("RENOVATION", `${prefix}-draft-${index}`, `Portfolio QA ${index}`), 201);
    draftIds.push(created.body.item.id); testEntityIds.push(created.body.item.id);
  }
  const list = await request(`/api/admin/content?kind=RENOVATION&page=1&pageSize=10&q=${encodeURIComponent(prefix)}&status=DRAFT`, {}, 200);
  const secondPage = await request(`/api/admin/content?kind=RENOVATION&page=2&pageSize=10&q=${encodeURIComponent(prefix)}&status=DRAFT`, {}, 200);
  assert.equal(list.body.total, 11); assert.equal(list.body.items.length, 10); assert.equal(secondPage.body.items.length, 1);
  const invalidConsent = contentPayload("TESTIMONIAL", `${prefix}-no-consent`, "Testimoni tanpa izin", "PUBLISHED");
  invalidConsent.clientPublicationConsent = false;
  await postJson("/api/admin/content", invalidConsent, 422);
  report("CMS search, status filter, pagination, and testimonial consent validation");

  const galleryRecords = [];
  for (let index = 1; index <= 11; index += 1) {
    const payload = contentPayload("GALLERY", `${prefix}-gallery-${index}`, `Galeri QA ${index}`, "PUBLISHED", uploaded.body.url);
    payload.sortOrder = index;
    const gallery = await postJson("/api/admin/content", payload, 201);
    galleryRecords.push(gallery.body.item.id);
    testEntityIds.push(gallery.body.item.id);
  }
  const galleryDbCount = await db.query('SELECT COUNT(*)::int AS count FROM "ContentItem" WHERE "id" = ANY($1::text[]) AND "kind" = \'GALLERY\' AND "status" = \'PUBLISHED\'', [galleryRecords]);
  assert.equal(galleryDbCount.rows[0].count, 11, "All QA gallery records must be persisted in PostgreSQL");
  const galleryPageOne = await fetch(new URL("/id/gallery?page=1", baseUrl));
  const galleryPageTwo = await fetch(new URL("/id/gallery?page=2", baseUrl));
  const [galleryHtmlOne, galleryHtmlTwo] = await Promise.all([galleryPageOne.text(), galleryPageTwo.text()]);
  assert.equal(galleryPageOne.status, 200); assert.equal(galleryPageTwo.status, 200);
  assert.match(galleryHtmlOne, /Galeri QA 1/); assert.match(galleryHtmlTwo, /Galeri QA 11/);
  // The page metadata includes "visual concepts" even when only uploaded cards are shown.
  // Assert against the rendered concept-card markup instead of the document-wide SEO text.
  assert.doesNotMatch(galleryHtmlOne, /class="reference-gallery-image" role="img"/);
  const testimonialSlug = `${prefix}-testimonial`;
  const testimonial = await postJson("/api/admin/content", contentPayload("TESTIMONIAL", testimonialSlug, "Cerita QA", "PUBLISHED"), 201);
  testEntityIds.push(testimonial.body.item.id);
  const testimonialPage = await fetch(new URL("/en/testimonials", baseUrl));
  assert.equal(testimonialPage.status, 200); assert.match(await testimonialPage.text(), /English Cerita QA/);
  report("gallery and consented testimonial public synchronization");

  const archive = await request(`/api/admin/content/${fallbackResult.body.item.id}`, { method: "DELETE" }, 200);
  assert.equal(archive.body.ok, true);
  const archivedItem = await db.query('SELECT "status" FROM "ContentItem" WHERE "id" = $1', [fallbackResult.body.item.id]);
  assert.equal(archivedItem.rows[0].status, "ARCHIVED");
  report("content archive action");

  const articleIds = [];
  for (let index = 1; index <= 3; index += 1) {
    const articlePayload = contentPayload("ARTICLE", `${prefix}-article-${index}`, `Artikel QA ${index}`, index < 3 ? "PUBLISHED" : "DRAFT");
    articlePayload.category = "Perencanaan QA";
    articlePayload.sourceTranslation.body = `Paragraf pertama artikel ${index}.\n\nParagraf kedua artikel ${index}.`;
    articlePayload.englishTranslation.body = `First paragraph article ${index}.\n\nSecond paragraph article ${index}.`;
    const article = await postJson("/api/admin/content", articlePayload, 201);
    articleIds.push(article.body.item.id); testEntityIds.push(article.body.item.id);
  }
  const articleCount = await db.query('SELECT COUNT(*)::int AS total FROM "ContentItem" WHERE "id" = ANY($1::text[]) AND "kind" = \'ARTICLE\'', [articleIds]);
  assert.equal(articleCount.rows[0].total, 3);
  const updatedArticlePayload = contentPayload("ARTICLE", `${prefix}-article-1`, "Artikel QA Diubah", "PUBLISHED");
  updatedArticlePayload.sourceTranslation.body = "Paragraf yang sudah diubah.";
  await request(`/api/admin/content/${articleIds[0]}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(updatedArticlePayload) }, 200);
  const articleIdPage = await fetch(new URL("/id/insights", baseUrl));
  const articleEnPage = await fetch(new URL("/en/insights", baseUrl));
  const [articleIdHtml, articleEnHtml] = await Promise.all([articleIdPage.text(), articleEnPage.text()]);
  assert.match(articleIdHtml, /Artikel QA Diubah/); assert.match(articleEnHtml, /English Artikel QA Diubah/);
  assert.doesNotMatch(articleIdHtml, new RegExp(`${prefix}-article-3`));
  const articleDetail = await fetch(new URL(`/id/insights/${prefix}-article-1`, baseUrl));
  assert.equal(articleDetail.status, 200); assert.match(await articleDetail.text(), /Paragraf yang sudah diubah/);
  await request(`/api/admin/content/${articleIds[1]}`, { method: "DELETE" }, 200);
  report("article CMS create, database persistence, update, publish/draft visibility, localized list/detail, and archive");

  for (const locale of ["id", "en"]) {
    const snapshot = await db.query('SELECT "content" FROM "SitePageContent" WHERE "pageKey" = \'footer\' AND "locale" = $1', [locale]);
    pageSnapshots.set(`footer:${locale}`, snapshot.rows[0]?.content ?? null);
    const label = locale === "id" ? "Footer QA Padang" : "QA Footer Padang";
    await request("/api/admin/pages", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ pageKey: "footer", locale, content: { ...(snapshot.rows[0]?.content ?? {}), contactTitle: label } }) }, 200);
    const stored = await db.query('SELECT "content" FROM "SitePageContent" WHERE "pageKey" = \'footer\' AND "locale" = $1', [locale]);
    assert.equal(stored.rows[0].content.contactTitle, label);
    const publicFooter = await fetch(new URL(`/${locale}`, baseUrl));
    assert.match(await publicFooter.text(), new RegExp(label));
  }
  report("footer CMS ID/EN save, PostgreSQL persistence, and public rendering");

  for (const locale of ["id", "en"]) {
    const snapshot = await db.query('SELECT "content" FROM "SitePageContent" WHERE "pageKey" = \'pricing\' AND "locale" = $1', [locale]);
    pageSnapshots.set(`pricing:${locale}`, snapshot.rows[0]?.content ?? null);
    const label = locale === "id" ? `Harga QA ${prefix}` : `QA Pricing ${prefix}`;
    const content = { ...(snapshot.rows[0]?.content ?? {}), "hero.title": label, "technical.1.1": `${label} · Denah` };
    await request("/api/admin/pages", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ pageKey: "pricing", locale, content }) }, 200);
    const stored = await db.query('SELECT "content" FROM "SitePageContent" WHERE "pageKey" = \'pricing\' AND "locale" = $1', [locale]);
    assert.equal(stored.rows[0].content["technical.1.1"], `${label} · Denah`);
    const publicPage = await fetch(new URL(`/${locale}/pricing`, baseUrl));
    assert.equal(publicPage.status, 200);
    const html = await publicPage.text();
    assert.match(html, new RegExp(label));
  }
  report("pricing page CMS ID/EN section fields, PostgreSQL persistence, and public rendering");

  const knowledgePayload = {
    source: `QA ${prefix} knowledge`, isActive: true,
    sourceTranslation: { question: "Apa cakupan uji QA?", answer: "Ini data uji terisolasi." },
    englishTranslation: { question: "What is covered by this QA?", answer: "This is isolated test data." },
  };
  const knowledge = await postJson("/api/admin/knowledge", knowledgePayload, 201);
  testEntityIds.push(knowledge.body.item.id);
  const knowledgeUpdate = { ...knowledgePayload, englishTranslation: { question: "What does the QA cover?", answer: "Updated isolated test data." } };
  const updatedKnowledge = await request(`/api/admin/knowledge/${knowledge.body.item.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(knowledgeUpdate) }, 200);
  assert.equal(updatedKnowledge.body.item.translations.find((row) => row.locale === "en").question, "What does the QA cover?");
  const searchedKnowledge = await request(`/api/admin/knowledge?q=${encodeURIComponent(prefix)}&status=ACTIVE&pageSize=10`, {}, 200);
  assert.equal(searchedKnowledge.body.total, 1);
  await request(`/api/admin/knowledge/${knowledge.body.item.id}`, { method: "DELETE" }, 200);
  report("knowledge base create, update, search, filter, and deactivate");

  const leadId = `qa-lead-${suffix}`;
  await db.query(
    'INSERT INTO "Lead" ("id", "name", "email", "phone", "service", "projectLocation", "status", "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,now(),now())',
    [leadId, "Isolated QA Client", testEmail, "+10000000000", "QA renovation", "QA Padang", "NEW"],
  );
  testEntityIds.push(leadId);
  const leads = await request(`/api/admin/leads?q=${encodeURIComponent(testEmail)}&status=NEW&pageSize=5`, {}, 200);
  assert.equal(leads.body.total, 1); assert.equal(leads.body.items[0].id, leadId);
  await request(`/api/admin/leads/${leadId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status: "CONTACTED" }) }, 200);
  report("consultation list search, status filter, and status update");

  const conversationId = `qa-conversation-${suffix}`;
  await db.query('INSERT INTO "Conversation" ("id", "leadId", "status", "locale", "channel", "summary", "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,now(),now())', [conversationId, leadId, "OPEN", "id", "web", prefix]);
  await db.query('INSERT INTO "ChatMessage" ("id", "conversationId", "sender", "body", "createdAt") VALUES ($1,$2,$3,$4,now())', [`qa-message-${suffix}`, conversationId, "user", `Pesan uji ${prefix}`]);
  testEntityIds.push(conversationId);
  const conversations = await request(`/api/admin/conversations?q=${encodeURIComponent(testEmail)}&status=OPEN&page=1`, {}, 200);
  assert.equal(conversations.body.total, 1);
  const detail = await request(`/api/admin/conversations/${conversationId}`, {}, 200);
  assert.equal(detail.body.messages.length, 1);
  await request(`/api/admin/conversations/${conversationId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status: "RESOLVED" }) }, 200);
  await request(`/api/admin/conversations/${conversationId}`, { method: "DELETE" }, 200);
  report("conversation search, detail, status update, and delete");

  const rateHeaders = { "content-type": "application/json", "x-real-ip": "198.51.100.57" };
  for (let attempt = 0; attempt < 10; attempt += 1) {
    await request("/api/admin/session", { method: "POST", headers: rateHeaders, body: JSON.stringify({ email: rateLimitEmail, password: "wrong-password" }) }, 401);
  }
  await request("/api/admin/session", { method: "POST", headers: rateHeaders, body: JSON.stringify({ email: rateLimitEmail, password: "wrong-password" }) }, 429);
  report("login account rate limit after ten invalid attempts");

  const parallelResults = await Promise.all(parallelRateLimitAddresses.map(async (address) => {
    const response = await fetch(new URL("/api/admin/session", baseUrl), {
      method: "POST",
      headers: { "content-type": "application/json", origin: baseUrl, "x-real-ip": address },
      body: JSON.stringify({ email: parallelRateLimitEmail, password: "wrong-password" }),
    });
    return response.status;
  }));
  assert.equal(parallelResults.filter((status) => status === 401).length, 10, "The account bucket must allow exactly ten parallel invalid attempts");
  assert.equal(parallelResults.filter((status) => status === 429).length, 4, "Further parallel attempts from distinct addresses must be blocked by the shared account bucket");
  assert.ok(parallelResults.every((status) => status === 401 || status === 429), `Unexpected parallel login status: ${parallelResults.join(",")}`);
  report("parallel account rate limit across fourteen distinct client addresses");

  const badOrigin = await fetch(new URL(`/api/admin/content/${fallbackResult.body.item.id}`, baseUrl), { method: "DELETE", headers: { cookie, origin: "https://invalid.example" } });
  assert.equal(badOrigin.status, 403, "Admin mutations must reject foreign origins");
  await request("/api/admin/session", { method: "DELETE" }, 200);
  cookie = "";
  report("logout");
}

async function cleanup() {
  if (!dbConnected) return;
  await db.query("BEGIN");
  try {
    for (const [pageLocale, content] of pageSnapshots) {
      const [pageKey, locale] = pageLocale.split(":");
      if (content === null) await db.query('DELETE FROM "SitePageContent" WHERE "pageKey" = $1 AND "locale" = $2', [pageKey, locale]);
      else await db.query('UPDATE "SitePageContent" SET "content" = $3 WHERE "pageKey" = $1 AND "locale" = $2', [pageKey, locale, JSON.stringify(content)]);
    }
    await db.query('DELETE FROM "AuditLog" WHERE "entityId" = ANY($1::text[]) OR "userId" = ANY($2::text[])', [testEntityIds, testUserIds]);
    await db.query('DELETE FROM "Conversation" WHERE "summary" = $1 OR "leadId" IN (SELECT "id" FROM "Lead" WHERE "email" = $2)', [prefix, testEmail]);
    await db.query('DELETE FROM "Lead" WHERE "email" = $1', [testEmail]);
    await db.query('DELETE FROM "ContentItem" WHERE "slug" LIKE $1', [`${prefix}%`]);
    await db.query('DELETE FROM "KnowledgeEntry" WHERE "source" LIKE $1', [`QA ${prefix}%`]);
    await db.query('DELETE FROM "MediaAsset" WHERE "publicUrl" = ANY($1::text[])', [uploadedUrls]);
    await db.query('DELETE FROM "User" WHERE "id" = ANY($1::text[])', [testUserIds]);
    await db.query('DELETE FROM "Role" WHERE "id" = ANY($1::text[])', [testRoleIds]);
    const rateLimitKeys = [
      createHmac("sha256", process.env.ADMIN_AUTH_SECRET).update(`account:${rateLimitEmail}`).digest("hex"),
      createHmac("sha256", process.env.ADMIN_AUTH_SECRET).update(`account:${testEmail}`).digest("hex"),
      createHmac("sha256", process.env.ADMIN_AUTH_SECRET).update(`account:${updatedTestEmail}`).digest("hex"),
      createHmac("sha256", process.env.ADMIN_AUTH_SECRET).update("address:198.51.100.57").digest("hex"),
      createHmac("sha256", process.env.ADMIN_AUTH_SECRET).update(`account:${parallelRateLimitEmail}`).digest("hex"),
      ...parallelRateLimitAddresses.map((address) => createHmac("sha256", process.env.ADMIN_AUTH_SECRET).update(`address:${address}`).digest("hex")),
    ];
    await db.query('DELETE FROM "AuthRateLimit" WHERE "key" = ANY($1::text[])', [rateLimitKeys]);
    const remaining = await db.query(`
      SELECT
        (SELECT count(*)::int FROM "ContentItem" WHERE "slug" LIKE $1) AS content,
        (SELECT count(*)::int FROM "KnowledgeEntry" WHERE "source" LIKE $2) AS knowledge,
        (SELECT count(*)::int FROM "Lead" WHERE "email" = $3) AS leads,
        (SELECT count(*)::int FROM "Conversation" WHERE "summary" = $4) AS conversations,
        (SELECT count(*)::int FROM "User" WHERE "id" = ANY($5::text[])) AS users,
        (SELECT count(*)::int FROM "Role" WHERE "id" = ANY($6::text[])) AS roles,
        (SELECT count(*)::int FROM "AuditLog" WHERE "userId" = ANY($5::text[]) OR "entityId" = ANY($7::text[])) AS audit,
        (SELECT count(*)::int FROM "MediaAsset" WHERE "publicUrl" = ANY($8::text[])) AS media
    `, [`${prefix}%`, `QA ${prefix}%`, testEmail, prefix, testUserIds, testRoleIds, testEntityIds, uploadedUrls]);
    assert.ok(Object.values(remaining.rows[0]).every((count) => count === 0), "All isolated QA database rows must be removed");
    await db.query("COMMIT");
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  }
  for (const url of uploadedUrls) {
    if (!url.startsWith("/uploads/")) continue;
    const root = path.resolve("public/uploads");
    const filePath = path.resolve("public", url.slice(1));
    if (!filePath.startsWith(root + path.sep)) throw new Error("Refusing to remove a file outside public/uploads.");
    try { await unlink(filePath); } catch (error) { if (error?.code !== "ENOENT") throw error; }
  }
}

try {
  await main();
} finally {
  await cleanup();
  if (dbConnected) await db.end();
  console.log("CLEANUP isolated records, admin user, audit rows, media metadata, and uploaded files");
}
