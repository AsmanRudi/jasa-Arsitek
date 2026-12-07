INSERT INTO "SitePageContent" ("id", "pageKey", "locale", "content", "updatedAt")
VALUES
  ('seed-public-navigation-id', 'navigation', 'id', '{"home.label":"BERANDA","design.label":"DESAIN RENOVASI","construction.label":"HASIL KONSTRUKSI","pricing.label":"HARGA","gallery.label":"GALERI","testimonials.label":"TESTIMONI KLIEN","contact.label":"KONTAK"}'::jsonb, CURRENT_TIMESTAMP),
  ('seed-public-navigation-en', 'navigation', 'en', '{"home.label":"HOME","design.label":"RENOVATION DESIGN","construction.label":"BUILT WORK","pricing.label":"PRICING","gallery.label":"GALLERY","testimonials.label":"CLIENT STORIES","contact.label":"CONTACT"}'::jsonb, CURRENT_TIMESTAMP)
ON CONFLICT ("pageKey", "locale") DO NOTHING;
