# PRD — Portfolio Website & CMS

**Proyek:** Portfolio Website & CMS  
**Path Folder Target:** `C:/Users/arief.fahlevi/OpenBot/Agents/agent-e7812478-a27c-40b1-a5f9-8b2113601f61/portfolio-cms`  
**Versi:** 1.0  
**Tanggal:** 2026-12-01  
**Penyusun:** Business Analyst (Engineering Squad)

---

## 1. Latar Belakang & Tujuan Bisnis

### Problem Statement
Pemilik portofolio (freelancer/kreatif/profesional) membutuhkan cara mudah untuk menampilkan karya/proyek secara online sekaligus mengelolanya tanpa menulis kode. Saat ini tidak ada sistem terpusat yang memungkinkan upload, edit, dan publikasi portofolio secara mandiri.

### Tujuan Bisnis
- Menyediakan website publik yang menampilkan portofolio secara profesional dan responsif.
- Menyediakan CMS (Content Management System) bagi pemilik untuk mengelola (upload, edit, hapus, publish/unpublish) item portofolio.
- Meminimalkan ketergantungan teknis: pemilik dapat mengelola konten lewat UI tanpa coding.

### Business Outcomes (KPI)
- Pemilik dapat menambahkan item portofolio baru dalam < 3 menit.
- Halaman publik load < 2 detik pada koneksi 3G.
- 100% item portofolio mendukung gambar thumbnail + deskripsi + tautan.

---

## 2. Persona & Stakeholder

| Peran | Deskripsi |
|---|---|
| **Owner / Admin** | Pemilik portofolio; memiliki akses penuh ke CMS untuk mengelola konten. |
| **Visitor (Publik)** | Pengunjung anonim yang melihat portofolio publik. |

---

## 3. Ruang Lingkup

### In-Scope (Must Have)
1. **Halaman Publik (Portfolio Site)**
   - Landing/hero section dengan intro singkat pemilik.
   - Grid/list item portofolio (thumbnail, judul, kategori, deskripsi singkat).
   - Halaman detail item portofolio (galeri gambar, deskripsi lengkap, tautan eksternal, tags).
   - Filter/pencarian berdasarkan kategori dan tag.
   - Responsif (mobile, tablet, desktop).
2. **CMS (Admin)**
   - Login admin (autentikasi).
   - Dashboard ringkas (jumlah item, status publish).
   - CRUD item portofolio: judul, deskripsi, kategori, tags, gambar (upload multi), tautan eksternal, status (draft/published).
   - Upload & manajemen media (gambar) dengan preview.
   - Pengaturan profil (nama, bio, foto, link sosial).
3. **Manajemen Media**
   - Upload gambar (JPG/PNG/WebP), batas ukuran, kompresi otomatis, thumbnail.
4. **SEO Dasar**
   - Meta title/description per halaman, Open Graph tags, sitemap, robots.txt.

### Should Have
- Dark/light mode.
- Form kontak (kirim pesan ke owner).
- Analytics sederhana (page views).

### Could Have
- Multi-bahasa (i18n).
- Export portofolio ke PDF.

### Non-Goals (Won't)
- Multi-user / multi-tenant (hanya satu owner).
- E-commerce / pembayaran.
- Blog/artikel (di luar portofolio).
- Komentar pengunjung.

---

## 4. User Stories

### Owner
- **US-01** Sebagai Owner, saya ingin login ke CMS agar hanya saya yang dapat mengelola konten.
- **US-02** Sebagai Owner, saya ingin membuat item portofolio baru (judul, deskripsi, gambar, kategori, tags, tautan) agar karya saya tampil di situs.
- **US-03** Sebagai Owner, saya ingin mengedit item portofolio yang sudah ada agar informasi tetap akurat.
- **US-04** Sebagai Owner, saya ingin menghapus item portofolio agar item yang tidak relevan tidak tampil.
- **US-05** Sebagai Owner, saya ingin mengatur status draft/published agar saya bisa menyiapkan konten sebelum publikasi.
- **US-06** Sebagai Owner, saya ingin mengunggah dan mengelola gambar dengan preview agar visual portofolio menarik.
- **US-07** Sebagai Owner, saya ingin mengatur profil (nama, bio, foto, link sosial) agar identitas saya tampil konsisten.

### Visitor
- **US-08** Sebagai Visitor, saya ingin melihat grid portofolio agar dapat menjelajahi karya dengan cepat.
- **US-09** Sebagai Visitor, saya ingin melihat detail item (galeri, deskripsi, tautan) agar memahami karya secara mendalam.
- **US-10** Sebagai Visitor, saya ingin memfilter/mencari berdasarkan kategori/tag agar menemukan karya yang relevan.
- **US-11** Sebagai Visitor, saya ingin situs responsif agar nyaman di perangkat mobile.

---

## 5. Acceptance Criteria (Given-When-Then)

- **AC-01 (Login):** Given pengguna belum login, When mengakses `/admin`, Then diarahkan ke halaman login; login dengan kredensial valid memberikan akses; kredensial invalid menampilkan error tanpa membocorkan detail.
- **AC-02 (Create Item):** Given Owner login, When mengisi form item portofolio dengan data valid dan submit, Then item tersimpan sebagai draft dan muncul di daftar CMS.
- **AC-03 (Publish):** Given item berstatus draft, When Owner mengubah status ke published, Then item muncul di situs publik.
- **AC-04 (Upload Media):** Given Owner mengunggah gambar JPG/PNG/WebP ≤ 5MB, When upload berhasil, Then thumbnail dan preview ditampilkan; file > 5MB atau format tidak didukung ditolak dengan pesan jelas.
- **AC-05 (Public Grid):** Given terdapat item published, When Visitor membuka halaman utama, Then grid portofolio tampil dengan thumbnail, judul, kategori; item draft tidak tampil.
- **AC-06 (Detail):** Given Visitor mengklik item, When halaman detail terbuka, Then galeri gambar, deskripsi lengkap, tags, dan tautan eksternal tampil.
- **AC-07 (Filter/Search):** Given daftar portofolio, When Visitor memilih kategori/tag atau mengetik kata kunci, Then daftar terfilter sesuai.
- **AC-08 (Responsive):** Given akses dari mobile (≤375px), tablet (768px), desktop (≥1280px), When halaman dirender, Then tidak ada horizontal overflow dan layout rapi.
- **AC-09 (Delete):** Given Owner memilih hapus item, When konfirmasi diberikan, Then item dan media terkait dihapus; tanpa konfirmasi item tetap ada.
- **AC-10 (SEO):** Given item published, When crawler mengakses, Then meta title/description dan OG tags sesuai item.

---

## 6. Aturan Bisnis Inti

- Hanya satu akun Owner (admin) yang dapat login ke CMS.
- Item dengan status `draft` tidak pernah tampil di situs publik.
- Penghapusan item bersifat permanen (hard delete) beserta media terkait; wajib konfirmasi.
- Gambar yang diunggah otomatis dikompresi dan dibuat thumbnail; format yang diterima: JPG, PNG, WebP; maks 5MB per file; maks 10 gambar per item.
- Slug item dibuat otomatis dari judul dan bersifat unik.
- Semua waktu disimpan dalam UTC, ditampilkan sesuai zona waktu browser.

---

## 7. Matriks Hak Akses (RBAC)

| Aksi | Owner | Visitor |
|---|---|---|
| Lihat situs publik | ✓ | ✓ |
| Login CMS | ✓ | ✗ |
| CRUD item portofolio | ✓ | ✗ |
| Upload/hapus media | ✓ | ✗ |
| Edit profil | ✓ | ✗ |
| Lihat dashboard | ✓ | ✗ |

---

## 8. Asumsi & Risiko

### Asumsi
- Satu owner, tidak multi-tenant.
- Hosting menyediakan storage untuk media (lokal/cloud).
- Owner memiliki koneksi internet stabil untuk upload.

### Risiko & Mitigasi
| Risiko | Mitigasi |
|---|---|
| Upload file berbahaya | Validasi MIME & ekstensi server-side, batas ukuran, simpan di direktori non-executable. |
| Brute-force login | Rate limiting + lockout sementara. |
| Kehilangan data media | Backup berkala, validasi integritas. |
| SEO buruk | Meta tags + sitemap + semantic HTML. |

---

## 9. Metrik Keberhasilan

- Waktu tambah item baru < 3 menit.
- LCP halaman publik < 2.5s.
- 0 insiden keamanan (akses tidak sah) dalam 90 hari pertama.
- Semua acceptance criteria (AC-01..AC-10) lolos UAT.

---

## 10. Poin Keputusan Terbuka
- Stack teknologi final (framework frontend/backend, database) → diserahkan ke Software Engineer (TSD).
- Hosting/infra & CI/CD → diserahkan ke DevOps.
- Desain visual (palet, tipografi) → diserahkan ke UI Engineer (DESIGN.md).
path: C:\Users\arief.fahlevi\OpenBot\Agents\agent-e7812478-a27c-40b1-a5f9-8b2113601f61\portfolio-cms\docs\PRD.md