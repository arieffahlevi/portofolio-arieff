# FSD — Portfolio Website & CMS (Functional Specification Document)

**Proyek:** Portfolio Website & CMS  
**Path Folder Target:** `C:/Users/arief.fahlevi/OpenBot/Agents/agent-e7812478-a27c-40b1-a5f9-8b2113601f61/portfolio-cms`  
**Dokumen Acuan:** `docs/PRD.md`  
**Versi:** 1.0  
**Tanggal:** 2026-12-01  
**Penyusun:** Business Analyst (Engineering Squad)

---

## 1. Arsitektur Informasi & Halaman

### Halaman Publik
| Route | Nama | Deskripsi |
|---|---|---|
| `/` | Home / Portfolio Grid | Hero intro + grid item published. |
| `/portfolio/:slug` | Detail Item | Galeri, deskripsi, tags, tautan. |
| `/about` | Tentang | Profil owner (bio, foto, link sosial). |
| `/contact` | Kontak (Should) | Form kirim pesan. |

### Halaman CMS (Admin, auth required)
| Route | Nama | Deskripsi |
|---|---|---|
| `/admin/login` | Login | Form email+password. |
| `/admin` | Dashboard | Ringkasan: total item, published, draft, media count. |
| `/admin/portfolio` | Daftar Item | Tabel item + aksi edit/hapus/publish. |
| `/admin/portfolio/new` | Tambah Item | Form create. |
| `/admin/portfolio/:id/edit` | Edit Item | Form edit. |
| `/admin/media` | Media Library | Grid media + upload + hapus. |
| `/admin/profile` | Profil | Edit profil owner. |
| `/admin/settings` | Pengaturan (Could) | SEO global, dll. |

---

## 2. Spesifikasi Fungsional per Fitur

### 2.1 Autentikasi Admin
- Login dengan email + password.
- Session/token dengan expiry (mis. 24 jam inaktif) + refresh.
- Logout menghapus session.
- Rate limit: 5 percobaan gagal → lockout 15 menit.
- Password disimpan dengan Argon2id/bcrypt (cost memadai).

### 2.2 CRUD Item Portofolio
**Field item:**
| Field | Tipe | Wajib | Aturan |
|---|---|---|---|
| id | UUID | auto | PK |
| title | string | ya | 3–120 karakter |
| slug | string | auto | unik, dari title (lowercase, kebab-case) |
| description | text/markdown | ya | 10–5000 karakter |
| shortDescription | string | tidak | ≤ 200 karakter |
| category | enum/string | ya | dari daftar kategori (max 40 char) |
| tags | string[] | tidak | max 10, masing-masing ≤ 30 char |
| images | media[] | ya | min 1, max 10 |
| coverImageId | UUID | ya | referensi ke media |
| externalLink | URL | tidak | valid URL http/https |
| status | enum | ya | `draft` \| `published` |
| order | int | tidak | urutan tampil (default 0) |
| createdAt | datetime | auto | UTC |
| updatedAt | datetime | auto | UTC |
| publishedAt | datetime | auto | saat pertama publish |

**Aksi:** Create, Read (list+detail), Update, Delete (hard delete + cascade media).  
**Validasi:** server-side ketat (schema); client-side untuk UX.  
**Edge cases:** slug duplikat → tambah suffix `-2`, `-3`; penghapusan item menghapus file media terkait; update status draft→published set publishedAt.

### 2.3 Manajemen Media
**Field media:**
| Field | Tipe | Aturan |
|---|---|---|
| id | UUID | PK |
| filename | string | nama asli |
| mimeType | string | `image/jpeg`, `image/png`, `image/webp` |
| size | int | ≤ 5MB (5*1024*1024) |
| url | string | path/URL file |
| thumbnailUrl | string | auto generated |
| width/height | int | auto |
| createdAt | datetime | UTC |

**Proses upload:**
1. Validasi tipe & ukuran di client (preview) dan server (authoritative).
2. Simpan file ke storage, generate thumbnail (mis. 400x400 crop) dan kompresi.
3. Simpan metadata ke DB.
4. Kembalikan URL + thumbnail.

**Edge cases:** file > 5MB → reject 413; tipe tidak didukung → 415; upload gagal parsial → rollback file; nama file dengan karakter khusus → sanitasi.

### 2.4 Profil Owner
**Field:** name, bio, avatar (media), socialLinks (array {platform, url}), email (kontak publik).  
**Validasi:** name 1–80 char; bio ≤ 1000 char; URL valid; email format valid.

### 2.5 Kategori
- Daftar kategori (string) yang dapat dikelola owner (CRUD sederhana) atau predefined. Disarankan: CRUD ringan di CMS (tambah/hapus). Item referensi kategori by name (atau id jika normalisasi). Untuk kesederhanaan: kategori sebagai string pada item + daftar kategori unik diturunkan; namun untuk filter konsisten, sediakan tabel `categories` (id, name, slug).

### 2.6 Filter & Pencarian (Publik)
- Filter by category (single).
- Filter by tag (multi).
- Search teks (title + description + tags) — case-insensitive, partial match.
- Sort: terbaru (default), oldest, title A-Z.
- Paginasi: 12 item per halaman (configurable).

### 2.7 Form Kontak (Should Have)
- Field: name, email, subject, message.
- Validasi: email valid, message 10–2000 char.
- Kirim notifikasi email ke owner (atau simpan ke tabel `messages` + notifikasi).
- Rate limit per IP: 5/jam.

### 2.8 SEO
- Meta title/description per halaman (default dari profil/global, override per item).
- Open Graph tags (og:title, og:description, og:image, og:url).
- Sitemap XML (`/sitemap.xml`) daftar item published + halaman statis.
- `robots.txt` (allow all, sitemap link).
- Semantic HTML + alt text gambar.

---

## 3. Matriks Hak Akses (RBAC) — Detail

| Endpoint / Aksi | Owner | Visitor (anon) |
|---|---|---|
| GET / (publik) | ✓ | ✓ |
| GET /portfolio/:slug | ✓ | ✓ |
| GET /about | ✓ | ✓ |
| POST /admin/login | ✓ | ✓ |
| GET/POST/PUT/DELETE /api/admin/* | ✓ | ✗ (401/403) |
| GET /api/portfolio (published only) | ✓ | ✓ |
| GET /api/portfolio/:slug | ✓ | ✓ (hanya published) |
| POST /api/contact | ✓ | ✓ (rate limited) |

Middleware: auth guard untuk `/admin/*` dan `/api/admin/*`; ownership check (single owner, semua resource milik owner).

---

## 4. Aturan Validasi Input per Field (Ringkas)

Lihat tabel field di 2.2 & 2.3. Tambahan:
- Semua input string: trim whitespace; tolak karakter kontrol.
- URL: validasi skema http/https, max 2048 char.
- Email: RFC 5322 basic regex + verifikasi DNS (opsional).
- File: validasi magic bytes (bukan hanya ekstensi) untuk tipe gambar.

---

## 5. Skenario Sukses, Gagal & Edge Cases

### Sukses
- Owner login → dashboard tampil.
- Create item valid → item tersimpan draft, redirect ke daftar.
- Upload gambar valid → preview + thumbnail.
- Publish item → tampil di situs publik.
- Visitor filter → daftar terfilter.

### Gagal
- Login invalid → error "Email atau password salah" (tanpa detail).
- Create tanpa gambar → error validasi field images.
- Upload file > 5MB → error "Ukuran file melebihi 5MB".
- Upload tipe tidak didukung → error "Format tidak didukung".
- Akses /admin tanpa login → redirect login.
- Item draft diakses publik via slug → 404.

### Edge Cases
- Slug duplikat → suffix.
- Submit ganda → idempotency / disable button + server dedup.
- Jaringan gagal saat upload → retry, pesan jelas, tidak simpan parsial.
- Gambar sangat besar dimensi → kompresi otomatis, batas dimensi max (mis. 4096px).
- Teks sangat panjang → truncation di grid, full di detail.
- List kosong → empty state dengan CTA "Tambah portofolio".
- Paginasi halaman terakhir kosong → redirect ke halaman valid.

---

## 6. Aturan Notifikasi, Audit Log & Privasi

- **Audit log:** catat aksi admin (login, create/update/delete item, upload/delete media, edit profil) dengan timestamp, IP, user-agent. Retensi 90 hari.
- **Notifikasi:** email ke owner saat pesan kontak masuk (Should). Toast in-app untuk aksi sukses/gagal.
- **Privasi:** data pengunjung (IP pada form kontak) disimpan minimal dan dihapus sesuai retensi; tidak ada tracking pihak ketiga tanpa persetujuan; cookie session HttpOnly/Secure/SameSite.

---

## 7. Kebutuhan Non-Fungsional

### Performa
- LCP halaman publik < 2.5s; TTI < 3.5s.
- Gambar: lazy loading, responsive srcset, WebP, kompresi.
- API response < 300ms p95 untuk list/detail.
- Pagination untuk list besar.

### Keamanan
- HTTPS wajib (TLS 1.2+).
- Security headers: CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy.
- Input validation server-side; parameterized queries (anti SQL injection).
- File upload: validasi MIME/magic bytes, simpan di storage non-executable, nama file acak.
- Rate limiting pada login & contact.
- Proteksi CSRF untuk form admin (jika cookie-based session).
- Tidak ada secret di kode/git; gunakan env vars.

### Ketersediaan
- Uptime target 99.5% (single instance acceptable untuk v1).
- Health check endpoint `/healthz` & `/readyz`.

### Retensi & Privasi Data
- Audit log retensi 90 hari.
- Pesan kontak retensi 180 hari.
- Media orphan (tidak terpakai) dibersihkan berkala.
- Backup DB + media harian, retensi 30 hari.

### Aksesibilitas
- WCAG 2.1 AA: kontras, keyboard nav, screen reader, focus management.

### Responsivitas
- Breakpoints: mobile ≤640px, tablet 641–1024px, desktop ≥1025px.

---

## 8. Kontrak API (High-Level)

Base URL: `/api`  
Format: JSON, error standar `{ error: { code, message, details? } }`.

### Publik
- `GET /api/portfolio?category=&tag=&q=&sort=&page=&limit=` → list published.
- `GET /api/portfolio/:slug` → detail published.
- `GET /api/categories` → list kategori.
- `GET /api/profile` → profil owner (publik).
- `POST /api/contact` → kirim pesan.

### Admin (auth required)
- `POST /api/admin/login` → { token }
- `POST /api/admin/logout`
- `GET /api/admin/dashboard` → stats.
- `GET /api/admin/portfolio` → list semua (incl. draft).
- `POST /api/admin/portfolio` → create.
- `GET /api/admin/portfolio/:id`
- `PUT /api/admin/portfolio/:id` → update.
- `DELETE /api/admin/portfolio/:id`
- `POST /api/admin/media` → upload (multipart).
- `DELETE /api/admin/media/:id`
- `GET/PUT /api/admin/profile`
- `GET/POST/DELETE /api/admin/categories`

### Status codes
200 OK, 201 Created, 204 No Content, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 413 Payload Too Large, 415 Unsupported Media Type, 422 Unprocessable Entity, 429 Too Many Requests, 500 Internal Server Error.

---

## 9. Skema Database (High-Level)

Tabel:
- `users` (id, email, passwordHash, role, createdAt)
- `profiles` (id, userId, name, bio, avatarMediaId, socialLinks JSON, updatedAt)
- `categories` (id, name, slug, createdAt)
- `portfolio_items` (id, title, slug, description, shortDescription, categoryId, tags JSON, coverMediaId, externalLink, status, order, createdAt, updatedAt, publishedAt)
- `media` (id, filename, mimeType, size, url, thumbnailUrl, width, height, createdAt)
- `portfolio_item_media` (portfolioItemId, mediaId, order) — many-to-many
- `messages` (id, name, email, subject, message, createdAt, readAt)
- `audit_logs` (id, userId, action, entityType, entityId, ip, userAgent, createdAt)

Indeks: portfolio_items(slug unique), portfolio_items(status), media(mimeType), audit_logs(createdAt).

---

## 10. Edge Cases Kritis (Ringkas)
1. Upload gagal parsial → rollback file + DB.
2. Slug duplikat → suffix.
3. Submit ganda → disable + dedup.
4. Item draft diakses publik → 404.
5. Media orphan cleanup.
6. Paginasi out of range → redirect.
7. File dengan magic bytes tidak sesuai ekstensi → reject.
8. Concurrent edit (optimistic locking via updatedAt) → 409.

---

## 11. UAT Checklist (Ringkas)
- [ ] Login valid/invalid & lockout.
- [ ] CRUD item + status draft/published.
- [ ] Upload gambar valid/invalid (size, type).
- [ ] Hapus item + konfirmasi + cascade media.
- [ ] Grid publik hanya published.
- [ ] Detail, filter, search, sort, pagination.
- [ ] Responsif mobile/tablet/desktop.
- [ ] Profil edit tampil di /about.
- [ ] SEO meta tags + sitemap.
- [ ] Audit log tercatat.

---

## 12. Poin Keputusan Terbuka
- Stack teknologi (framework, DB, storage) → Software Engineer (TSD).
- Hosting & CI/CD → DevOps.
- Desain visual → UI Engineer (DESIGN.md).
- Apakah form kontak wajib v1 atau Should Have → konfirmasi pengguna.
path: C:\Users\arief.fahlevi\OpenBot\Agents\agent-e7812478-a27c-40b1-a5f9-8b2113601f61\portfolio-cms\docs\FSD.md