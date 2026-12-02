# TSD — Portfolio Website & CMS

**Proyek:** Portfolio Website & CMS
**Path folder target:** `portfolio-cms/`
**Dokumen acuan:** `docs/PRD.md`, `docs/FSD.md`, `docs/DESIGN.md`
**Stack:** Frontend Nuxt 3 · Backend Express.js · Database PostgreSQL · Storage Cloudflare R2
**Bahasa:** Bilingual ID & EN (default ID, switcher EN)

---

## 1. Arsitektur Umum

- **Monorepo sederhana:**
  - `apps/web` — Nuxt 3 (SSR/SSG) frontend publik + CMS admin.
  - `apps/api` — Express.js REST API (Node 20).
  - `packages/shared` — tipe/Zod schemas bersama.
  - `db/migrations` — SQL migrations (node-pg-migrate).
- **Reverse proxy:** Nginx (DevOps) — `/api/*` → api, `/*` → web.
- **Auth:** JWT access (15m) + refresh (7d) HttpOnly cookie; RBAC owner/admin.
- **Storage:** Cloudflare R2 (S3-compatible) via `@aws-sdk/client-s3`; presigned URL upload + public read.
- **i18n:** `@nuxtjs/i18n` (ID default, EN), backend mengembalikan field bilingual (`title_id`, `title_en`).

## 2. Struktur Folder/Modul

```
portfolio-cms/
├── apps/
│   ├── web/                 # Nuxt 3
│   │   ├── pages/           # public + /admin/*
│   │   ├── components/      # UI dari UI Engineer
│   │   ├── composables/     # useApi, useAuth, useI18n
│   │   ├── stores/          # Pinia
│   │   └── i18n/locales/    # id.json, en.json
│   └── api/                 # Express.js
│       ├── src/
│       │   ├── routes/      # auth, portfolio, media, profile, category
│       │   ├── controllers/
│       │   ├── services/
│       │   ├── repositories/
│       │   ├── middlewares/ # auth, validate, errorHandler, rateLimit
│       │   ├── validators/   # Zod schemas
│       │   └── lib/         # db, r2, jwt, logger
│       └── tests/
├── packages/shared/         # zod schemas & types
├── db/migrations/
└── docs/
```

## 3. Database Schema (PostgreSQL)

Tabel utama (semua timestamp UTC):

- `users(id UUID PK, email, password_hash, role ENUM('owner','admin'), created_at, updated_at)`
- `profiles(id UUID PK, user_id FK, name, bio_id TEXT, bio_en TEXT, avatar_url, social_links JSONB, updated_at)`
- `categories(id UUID PK, slug UNIQUE, name_id, name_en, sort_order, created_at)`
- `portfolio_items(id UUID PK, slug UNIQUE, title_id, title_en, description_id TEXT, description_en TEXT, category_id FK, cover_url, status ENUM('draft','published'), published_at, created_at, updated_at, created_by FK users)`
- `media(id UUID PK, portfolio_item_id FK NULL, file_key, url, mime_type, size_bytes, alt_id, alt_en, created_at)`
- `contacts(id UUID PK, name, email, message, read BOOLEAN, created_at)`
- `audit_logs(id BIGSERIAL PK, user_id FK NULL, action, resource, resource_id, meta JSONB, created_at)`

Indeks: `portfolio_items(status, published_at DESC)`, `portfolio_items(category_id)`, `media(portfolio_item_id)`, `contacts(created_at DESC)`, `audit_logs(created_at DESC)`.

Migrations reversible via `node-pg-migrate` (up/down).

## 4. Kontrak API (REST, prefix `/api/v1`)

Format error standar: `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }`.

**Auth**
- `POST /auth/login` — body `{email,password}` → `{accessToken, user}` + refresh cookie
- `POST /auth/refresh` — cookie refresh → `{accessToken}`
- `POST /auth/logout` — clear cookie
- `GET /auth/me` — bearer → `{user}`

**Portfolio Items**
- `GET /portfolio` — query `lang, category, q, page, limit, status` (public: published only; admin: all)
- `GET /portfolio/:slug`
- `POST /portfolio` (admin) — body bilingual + category
- `PATCH /portfolio/:id` (admin)
- `DELETE /portfolio/:id` (admin) — soft? hard delete + cascade media
- `POST /portfolio/:id/publish` (admin)

**Media**
- `POST /media/presign` (admin) — `{filename, contentType, size}` → `{uploadUrl, key, publicUrl}`
- `POST /media/confirm` (admin) — `{key, portfolioItemId?, alt_id, alt_en}`
- `DELETE /media/:id` (admin) — delete R2 object + row

**Profile**
- `GET /profile` (public)
- `PATCH /profile` (admin) — bilingual bio, social links, avatar

**Categories**
- `GET /categories` (public)
- `POST/PATCH/DELETE /categories` (admin)

**Contact**
- `POST /contact` (public) — rate limited
- `GET /contact` (admin) — paginated
- `PATCH /contact/:id/read` (admin)

**Health:** `GET /health`

Pagination: `?page=1&limit=20` → response `{data, meta:{page,limit,total,totalPages}}`.

## 5. Integrasi Cloudflare R2

- Env: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_BASE_URL`.
- Upload flow: presigned PUT URL (expiry 5m), client upload langsung ke R2, lalu confirm ke API untuk simpan metadata.
- Validasi: mime type whitelist (image/jpeg,png,webp,gif,svg), max 10MB per file.
- Public read via `R2_PUBLIC_BASE_URL/{key}`.

## 6. Frontend (Nuxt 3)

- SSR untuk halaman publik (SEO), CSR untuk admin.
- `@nuxtjs/i18n`: defaultLocale `id`, locales id/en, strategy `prefix_except_default`.
- State: Pinia stores (auth, portfolio, profile).
- Data fetching: `useFetch`/`$fetch` dengan base URL dari runtime config.
- Auth guard via middleware `auth.ts` (redirect ke /admin/login).
- Komponen UI dari UI Engineer (design tokens di `assets/css/tokens.css`).

## 7. Bilingual (ID & EN)

- DB menyimpan field `_id` dan `_en` untuk konten teks.
- API menerima/mengembalikan kedua field; query `?lang=` memilih field untuk response ringkas (opsional).
- Nuxt i18n menangani UI strings; konten dinamis dari API bilingual.

## 8. Keamanan

- Helmet, CORS whitelist, rate limit (express-rate-limit) pada auth & contact.
- Zod validation di setiap route (middleware).
- Parameterized queries via `pg`/`knex` (no raw concat).
- RBAC middleware: `requireAuth`, `requireRole('owner'|'admin')`, ownership check pada mutasi.
- Error handler tidak bocorkan stack trace (production).
- Secrets hanya via env; `.env.example` tanpa nilai.

## 9. Testing

- Unit: services, validators, helpers (Vitest).
- Integration/API: Supertest + test DB (PostgreSQL test instance).
- Coverage target ≥70% pada service layer.

## 10. Environment Variables

```
DATABASE_URL=postgresql://...
JWT_SECRET=
JWT_REFRESH_SECRET=
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=
R2_PUBLIC_BASE_URL=
CORS_ORIGIN=
NODE_ENV=
PORT=4000
```

## 11. Risiko & Belum Dapat Diuji Lokal

- R2 upload memerlukan kredensial Cloudflare nyata (uji dengan MinIO lokal sebagai S3-compatible fallback).
- Email notifikasi kontak (jika di-scope) memerlukan provider SMTP; out of scope awal.
- OAuth social login tidak di-scope (email/password only).
