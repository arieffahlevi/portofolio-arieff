# Deployment — Portfolio Website & CMS

Slug peserta: `portofolio-arieff`.

Domain di VPS Traefik (`kece.in`):

- Situs: https://web-portofolio-arieff.kece.in
- Panel: https://cms-portofolio-arieff.kece.in
- API: https://api-portofolio-arieff.kece.in

Panel memakai image yang sama dengan situs, karena halaman kelola ada di aplikasi Nuxt (`/admin`). Tidak ada aplikasi CMS terpisah.

## Berkas

- `docker-compose.yml` untuk VPS. Tidak membuka port host. Jaringan `traefik` harus sudah ada di server.
- `.github/workflows/ci.yml` memeriksa typecheck, tes, build, dan berkas Compose.
- `.github/workflows/deploy.yml` menjalankan CI lalu membuka sesi SSH. Perintah jarak jauh dikunci oleh server (`ForceCommand`).
- `.env.example` hanya nama variabel. Nilai rahasia ada di `.env` pada VPS, tidak di git.

## Variabel di VPS

Isi `.env` di folder aplikasi. Jangan salin ke git.

| Nama | Kegunaan |
| --- | --- |
| POSTGRES_PASSWORD | Kata sandi database. Wajib diganti dari nilai lokal. |
| JWT_SECRET | Tanda tangan token masuk. |
| JWT_REFRESH_SECRET | Tanda tangan token perpanjang sesi. |
| OWNER_EMAIL | Surel pemilik, dipakai sekali jika belum ada akun. |
| OWNER_PASSWORD | Kata sandi pemilik, dipakai sekali jika belum ada akun. |
| CORS_ORIGIN | Asal situs dan panel yang boleh memanggil API. |
| R2_ACCOUNT_ID | Akun Cloudflare untuk berkas. |
| R2_ACCESS_KEY_ID | Kunci akses R2. |
| R2_SECRET_ACCESS_KEY | Rahasia akses R2. |
| R2_BUCKET | Nama wadah berkas. |
| R2_PUBLIC_BASE_URL | Alamat publik berkas. |
| NODE_ENV | Mode server. Produksi: `production`. |
| PORT | Port dalam kontainer API, `4000`. |
| HOST | Antarmuka dengar, `0.0.0.0`. |
| NUXT_PUBLIC_API_BASE | Pangkal API di peramban. Tetap `/api/v1` supaya sesi tidak berbagi domain `kece.in`. |

`COOKIE_DOMAIN` tidak dipakai.

Situs dan panel meneruskan `/api` ke kontainer API di jaringan dalam. Peramban tetap di domain masing-masing.

## CI/CD

Secrets GitHub yang perlu diisi (bukan di chat):

- `VPS_HOST` = `187.124.141.133`
- `VPS_USER` = `deployer`
- `VPS_PORT` = `22`
- `VPS_SSH_KEY` = isi kunci privat deploy
- `VPS_KNOWN_HOSTS` = hasil `ssh-keyscan -H 187.124.141.133`

Environment GitHub: `production`.

Deploy otomatis pada push ke `main` hanya jika variable `ENABLE_AUTO_DEPLOY` bernilai `true`. Tanpa itu, buka Actions, Deploy, Run workflow.

## Lokal

`docker compose up` di komputer ini butuh jaringan Docker bernama `traefik`. Berkas Compose tidak lagi memetakan `localhost:3000` atau `localhost:4000`. Kontainer yang sudah jalan tidak diubah oleh dokumen ini.

## Cek setelah Admin VPS mendaftarkan

1. Actions, Deploy, Run workflow.
2. Buka ketiga domain di atas.
3. API sehat jika `https://api-portofolio-arieff.kece.in/api/v1/health` menjawab status ok.
