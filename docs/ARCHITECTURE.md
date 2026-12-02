# Architecture — Portfolio Website & CMS

**Proyek:** Portfolio Website & CMS
**Path Folder Target:** `C:/Users/arief.fahlevi/OpenBot/Agents/agent-e7812478-a27c-40b1-a5f9-8b2113601f61/portfolio-cms`
**Dokumen Acuan:** `docs/PRD.md`, `docs/FSD.md`
**Versi:** 1.0
**Tanggal:** 2026-12-01
**Penyusun:** Enterprise Architect (Engineering Squad)

---

## 1. Keputusan Teknologi (ADRs)

### ADR-001: Frontend Nuxt 3 (Vue 3)
- **Status:** Accepted
- **Konteks:** Butuh SSR/SSG untuk SEO & performa publik, plus SPA untuk CMS.
- **Keputusan:** Nuxt 3 dengan hybrid rendering: SSG/SSR untuk halaman publik, SPA mode untuk `/admin/*`.
- **Konsekuensi:** Satu codebase, i18n via `@nuxtjs/i18n`, image optimization via `@nuxt/image`.

### ADR-002: Backend Express.js (Node.js)
- **Status:** Accepted
- **Konteks:** API REST sederhana, single owner, butuh ekosistem matang.
- **Keputusan:** Express.js (Node 20 LTS) dengan TypeScript, validasi Zod, ORM Prisma.
- **Konsekuensi:** Mudah di-deploy, middleware chain jelas, type-safety dengan Prisma.

### ADR-003: Database PostgreSQL
- **Status:** Accepted
- **Konteks:** Data relasional (item, media, kategori, audit).
- **Keputusan:** PostgreSQL 16, akses via Prisma ORM, migrasi versioned.
- **Konsekuensi:** ACID, indeks, full-text search (pg_trgm) untuk pencarian.

### ADR-004: Storage Cloudflare R2
- **Status:** Accepted
- **Konteks:** Media gambar butuh CDN global, biaya egress rendah.
- **Keputusan:** Cloudflare R2 (S3-compatible) untuk original + thumbnail; public bucket via custom domain/CDN.
- **Konsekuensi:** Upload via presigned URL atau server-side; thumbnail generated server-side (sharp).

### ADR-005: Bilingual (ID & EN)
- **Status:** Accepted
- **Konteks:** PRD menyebut i18n (Could), kini wajib.
- **Keputusan:** `@nuxtjs/i18n` dengan locale `id` (default) dan `en`; URL prefix `/id`, `/en` (atau default tanpa prefix untuk id); konten DB disimpan per-locale untuk field teks (title, description, dll.) via tabel terjemahan, atau JSONB locale map. Pilih JSONB `translations` pada `portfolio_items` dan `profiles` untuk kesederhanaan.
- **Konsekuensi:** Form CMS menyediakan tab ID/EN; fallback ke default locale bila kosong.

---

## 2. Arsitektur Sistem (C4 - Container)

```
┌──────────────────────────────────────────────────────┐
│  Visitor/Owner Browser                               │
└──────────────┬───────────────────────┬───────────────┘
               │ HTTPS                 │ HTTPS
┌──────────────▼──────────┐ ┌─────────▼──────────────┐
│  Nuxt 3 (SSR/SSG)       │ │  Express API (Node)    │
│  - Public pages (SSR)   │ │  - REST /api           │
│  - Admin SPA (/admin)   │ │  - Auth (JWT)          │
│  - i18n ID/EN           │ │  - Validation (Zod)    │
└──────────────┬──────────┘ └──────┬──────┬──────────┘
               │ fetch /api        │      │
               └───────────────────┘      │
                                          │
            ┌─────────────────────────────┼────────────┐
            │                             │            │
   ┌────────▼────────┐        ┌──────────▼──────┐  ┌─▼────────────┐
   │ PostgreSQL 16   │        │ Cloudflare R2   │  │ Email (SMTP) │
   │ (Prisma)        │        │ media bucket    │  │ (optional)   │
   └─────────────────┘        └─────────────────┘  └──────────────┘
```

### Komponen
- **Web (Nuxt):** rendering, routing, i18n, form admin, SEO meta.
- **API (Express):** bisnis logic, auth, validasi, upload processing, DB access, R2 client.
- **DB (Postgres):** data persisten.
- **R2:** objek media (original + thumbnail).
- **Email:** notifikasi kontak (Should Have).

---

## 3. Struktur Folder (Monorepo sederhana)

```
portfolio-cms/
├── apps/
│   ├── web/          # Nuxt 3
│   └── api/          # Express + Prisma
├── packages/
│   └── shared/       # tipe TS, zod schemas, i18n keys
├── docs/
├── docker-compose.yml
└── README.md
```

---

## 4. Alur Data Utama

### Upload Media
1. Owner pilih file di CMS → client validasi tipe/size.
2. POST multipart `/api/admin/media` → Express validasi magic bytes, kompresi (sharp) → thumbnail 400x400.
3. Upload original + thumbnail ke R2; simpan metadata ke Postgres (url, thumbnailUrl, dimensi).
4. Response URL publik.

### Publish Item
1. Owner set status published → API set publishedAt (jika null), audit log.
2. Nuxt SSR/SSG revalidate (ISR) atau fetch on demand → tampil di publik.

### Bilingual Content
- Field teks: `title`, `shortDescription`, `description`, `bio`, `name` (profil) disimpan sebagai JSONB `{ id, en }`.
- API mengembalikan berdasarkan query `?locale=id|en` atau header `Accept-Language`; default `id`.
- Admin form menyediakan tab ID/EN.

---

## 5. Keamanan (non-fungsional)

- HTTPS termination di reverse proxy/CDN.
- JWT access token (short-lived, 15m) + refresh token (httpOnly cookie, 7d) dengan rotasi.
- Rate limit: login 5/15m per IP; contact 5/jam per IP.
- Helmet security headers; CSP ketat (self + R2 domain).
- Validasi magic bytes upload; nama file acak (UUID); storage non-executable (R2 private/public split).
- Parameterized queries via Prisma (anti SQLi).
- CSRF: SameSite cookie + double-submit token untuk form admin.
- Secret via env vars; never commit.

---

## 6. Performa & Skalabilitas

- Nuxt SSR dengan cache (stale-while-revalidate) untuk halaman publik; ISR untuk detail item.
- Gambar: `@nuxt/image` dengan R2 source, srcset, lazy load, WebP.
- DB indeks: slug (unique), status, createdAt; pg_trgm untuk search.
- Pagination 12/halaman.
- Single instance v1; horizontal scale via stateless API (JWT) + shared Postgres/R2.

---

## 7. Observability & Operasional

- Health: `/healthz`, `/readyz`.
- Logging terstruktur (pino) JSON; audit log di DB.
- Backup DB harian (pg_dump) + R2 versioning; retensi 30 hari.
- CI/CD: GitHub Actions → build → test → deploy (DevOps).

---

## 8. R2 Layout

```
bucket: portfolio-media
├── originals/{uuid}.{ext}
└── thumbnails/{uuid}.webp
```
Public access via custom domain `media.<domain>` (R2 public bucket) atau presigned GET. Rekomendasi: public bucket + custom domain untuk performa.

---

## 9. API Versioning & Kontrak

- Base `/api/v1` (versioning prefix).
- Error standar `{ error: { code, message, details? } }`.
- OpenAPI spec (swagger) generated dari Zod/Prisma (opsional v1.1).

---

## 10. Risiko Arsitektur & Mitigasi

| Risiko | Mitigasi |
|---|---|
| R2 egress/cost | Public bucket + cache; thumbnail kecil. |
| Bilingual complexity | JSONB + fallback; form tabs. |
| SSR cold start | Nuxt Nitro server; cache. |
| Single owner auth | JWT + lockout; no multi-tenant. |

---

## 11. Handoff

- **UI Engineer:** desain komponen (Nuxt), i18n UI, admin forms, aksesibilitas.
- **Software Engineer:** implementasi API Express, Prisma schema/migrasi, R2 client, auth, upload pipeline.
- **Security Engineer:** audit auth, upload, headers, secret handling.
- **Code Reviewer & QA:** review + test.
- **DevOps:** infra, CI/CD, backup, monitoring.