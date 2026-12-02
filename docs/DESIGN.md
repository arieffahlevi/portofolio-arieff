# DESIGN.md — Portfolio Website & CMS (UI/UX)

**Proyek:** Portfolio Website & CMS
**Path Folder Target:** `C:/Users/arief.fahlevi/OpenBot/Agents/agent-e7812478-a27c-40b1-a5f9-8b2113601f61/portfolio-cms`
**Dokumen Acuan:** `docs/PRD.md`, `docs/FSD.md`
**Stack Frontend:** Nuxt 3 (Vue 3, TypeScript), Tailwind CSS, Nuxt i18n (ID/EN), Nuxt Image
**Versi:** 1.0
**Tanggal:** 2026-12-01
**Penyusun:** UI Engineer (Engineering Squad)

---

## 1. Prinsip Desain
- **Minimal, konten-first:** portofolio adalah bintangnya; UI tidak bersaing dengan karya.
- **Konsisten & reusable:** semua nilai dari design tokens, tidak ada magic values.
- **Aksesibel (WCAG 2.1 AA):** kontras, keyboard, screen reader, focus management.
- **Responsif:** mobile-first, breakpoint mobile ≤640px, tablet 641–1024px, desktop ≥1025px.
- **Bilingual ID & EN:** semua teks UI melalui i18n keys; locale default `id`, fallback `en`; switcher di header.

## 2. Design Tokens (Tailwind)

### Warna (semantic, Light/Dark)
| Token | Light | Dark | Kegunaan |
|---|---|---|---|
| `bg` | `#FFFFFF` | `#0B0F14` | background halaman |
| `surface` | `#F7F8FA` | `#151A21` | kartu/panel |
| `surface-2` | `#EDF0F4` | `#1E2530` | input/hover |
| `text` | `#111827` | `#F3F4F6` | teks utama |
| `text-muted` | `#6B7280` | `#9CA3AF` | teks sekunder |
| `border` | `#E5E7EB` | `#2A3140` | garis |
| `primary` | `#2563EB` | `#60A5FA` | CTA/aksen |
| `primary-foreground` | `#FFFFFF` | `#0B0F14` | teks di atas primary |
| `destructive` | `#DC2626` | `#F87171` | hapus/error |
| `warning` | `#D97706` | `#FBBF24` | peringatan |
| `success` | `#16A34A` | `#4ADE80` | sukses |

Kontras semua pasangan teks/bg ≥ 4.5:1 (AA). Dark mode via class `dark` pada `<html>` (Nuxt Color Mode).

### Tipografi
- Font sans: `Inter` (UI/body), display: `Inter` (weight 600–700).
- Skala: `xs 12 / sm 14 / base 16 / lg 18 / xl 20 / 2xl 24 / 3xl 30 / 4xl 36`.
- Line-height: 1.5 body, 1.2 heading. Letter-spacing heading -0.01em.

### Spacing & Radius & Elevation
- Spacing scale: 4px base (Tailwind default: 1,2,3,4,6,8,12,16).
- Radius: `sm 6px`, `md 10px`, `lg 14px`, `xl 20px`, `full 9999px`.
- Shadow: `sm 0 1px 2px rgba(0,0,0,.06)`, `md 0 4px 12px rgba(0,0,0,.08)`, `lg 0 12px 32px rgba(0,0,0,.12)`.
- z-index: base 0, dropdown 20, sticky 30, modal 40, toast 50.

### Ikon
- `lucide-vue-next` (konsisten, tree-shakeable). Ukuran default 20px.

## 3. Struktur Komponen (Nuxt)

```
frontend/
  app.vue
  layouts/
    default.vue        # publik: header+footer
    admin.vue          # CMS: sidebar+topbar
    auth.vue           # login
  pages/
    index.vue
    about.vue
    contact.vue
    portfolio/[slug].vue
    admin/
      login.vue
      index.vue
      portfolio/index.vue
      portfolio/new.vue
      portfolio/[id]/edit.vue
      media.vue
      profile.vue
  components/
    ui/                # Button, Input, Card, Badge, Modal, Toast, Skeleton, EmptyState, Pagination
    portfolio/         # PortfolioCard, PortfolioGrid, PortfolioGallery, TagList, CategoryFilter
    layout/            # AppHeader, AppFooter, LocaleSwitcher, ThemeToggle, Sidebar
  composables/
    useApi.ts, useAuth.ts, useLocale.ts
  i18n/
    id.json, en.json
  assets/css/main.css
```

Komponen UI presentasional (props/slots/callbacks) terpisah dari logika data; composable `useApi` menangani fetch + state.

## 4. Kontrak Komponen (Props/Events) Ringkas
- `PortfolioCard`: props `{ item: PortfolioItem }`; emit `click`.
- `PortfolioGrid`: props `{ items, loading, empty }`; slot `empty`.
- `CategoryFilter`: props `{ categories, selected }`; emit `update:selected`.
- `SearchInput`: v-model, debounce 300ms, emit `search`.
- `Pagination`: props `{ page, total, pageSize }`; emit `update:page`.
- `MediaUploader`: props `{ maxFiles, maxSizeMB, accept }`; emit `uploaded(files)`, `error`.
- `ConfirmDialog`: props `{ title, description, danger }`; emit `confirm`, `cancel`.
- `Toast`: composable `useToast().show({ type, title, message })`.

## 5. UI States Wajib
Setiap view/komponen menangani: `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading` (skeleton), `empty` (dengan CTA), `error` (network/server + retry), `success` (toast), `partial` (teks panjang → truncation + tooltip/expand), `validation error` (inline).

- Grid publik: skeleton 12 card placeholder; empty state "Belum ada portofolio" + (admin only) CTA.
- Upload: progress bar per file, preview thumbnail, error per file.
- Form: disabled submit saat invalid/loading; inline error di bawah field; `aria-invalid`, `aria-describedby`.

## 6. Bilingual (i18n)
- Library: `@nuxtjs/i18n` dengan strategi `prefix_except_default` (default `id` tanpa prefix, `/en/...` untuk EN) ATAU `no_prefix` + cookie. Pilih `prefix_except_default` agar URL SEO-friendly & shareable.
- Locale files: `i18n/id.json`, `i18n/en.json`. Semua string UI (label, placeholder, helper, error, empty state, toast) dari keys; tidak ada hardcoded text di template.
- Locale switcher di header (dropdown bendera + kode), persist ke cookie `i18n_redirected` + localStorage.
- Format tanggal/angka via `Intl` dengan locale aktif.
- SEO: `hreflang` alternates di `<head>` per halaman; sitemap memuat kedua locale.
- Admin CMS boleh default ID; tetap bilingual untuk konsistensi.

## 7. Responsivitas & Layout
- Mobile-first. Grid portofolio: 1 kolom (mobile), 2 (tablet), 3–4 (desktop) via CSS Grid `auto-fill minmax(280px,1fr)`.
- Admin: sidebar collapse ke drawer di mobile; tabel horizontal scroll / card view di mobile.
- Gambar: `NuxtImg` dengan `sizes` responsive, format WebP, lazy loading, dimensi eksplisit (hindari CLS).
- Tidak ada horizontal overflow; gunakan `overflow-x-auto` hanya untuk tabel.

## 8. Aksesibilitas (WCAG 2.1 AA)
- HTML semantik: `header`, `nav`, `main`, `article`, `button`, `label`, `dialog`.
- Keyboard: Tab/Shift+Tab/Enter/Space/Escape/Arrow. Focus ring jelas (`ring-2 ring-primary`).
- Modal/drawer: focus trap, restore focus on close, `aria-modal`, `role="dialog"`.
- Form: label-input association, `aria-required`, `aria-invalid`, `aria-describedby` error.
- Gambar: alt text wajib (dari title/deskripsi); dekoratif `alt=""`.
- Skip link "Lewati ke konten utama" di top.
- `prefers-reduced-motion`: disable animasi non-esensial.
- Dark mode: kontras tetap AA.

## 9. Animasi & Micro-interactions
- Transisi 150–250ms ease-out untuk hover/focus; card lift subtle (`translateY(-2px)` + shadow).
- Page transition Nuxt `fade` 200ms (respect reduced-motion).
- Upload progress & skeleton shimmer.

## 10. Halaman & User Flow (ringkas)
1. Visitor: Home → filter/search → klik card → Detail (galeri, deskripsi, tags, link) → kembali. Empty state dengan CTA (admin).
2. Owner: Login → Dashboard → (New/Edit item → upload media → preview → save draft/publish) → Media Library → Profile.
3. Error/recovery: invalid login → error inline + lockout info; upload gagal → retry per file; 404 item → halaman not found dengan link home.

## 11. Dark/Light Mode
- Toggle di header (sun/moon), persist cookie. Default mengikuti `prefers-color-scheme`.
- Semua token via CSS variables + Tailwind `dark:` variants.

## 12. Verifikasi UI
- Lint: `eslint` + `@nuxt/eslint`; typecheck: `nuxt typecheck`.
- Visual: cek 375px, 768px, 1280px; keyboard nav; teks ekstrem (judul 120 char, deskripsi panjang); empty state.
- Kontras: axe-core / Lighthouse a11y ≥ 90.

## 13. Deliverables UI
- `docs/DESIGN.md` (file ini).
- Komponen di `frontend/components/ui/*`, `frontend/components/portfolio/*`, `frontend/components/layout/*`.
- i18n files `frontend/i18n/id.json`, `frontend/i18n/en.json`.
- Mockup statis (HTML) opsional di `frontend/mockups/` untuk review sebelum implementasi penuh.

---

**Handoff ke Software Engineer:** Kontrak props/state/event di §4; endpoint & schema di FSD §8–9. Sambungkan `useApi` ke `/api/*`; auth token via cookie httpOnly (koordinasi BE). i18n keys menjadi kontrak teks; BE mengembalikan error code (bukan teks) agar FE memetakan ke i18n.