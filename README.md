# NUSADIKA — Sistem Informasi Akademik Terintegrasi

*Connecting Knowledge, Building the Future.*

Platform akademik digital dengan identitas Indonesia untuk Admin, Dosen, dan Mahasiswa. NUSADIKA adalah nama ciptaan untuk identitas aplikasi, bukan istilah baku bahasa Indonesia.

Proyek akhir Sistem Basis Data, Kelompok 1. Next.js (App Router, JSX), Tailwind CSS, PostgreSQL, `pg` dengan SQL manual (tanpa ORM).

Dokumen acuan: [`prd.md`](prd.md) (kebutuhan), [`schema.md`](schema.md) (database), [`design.md`](design.md) (UI/UX).

## Menjalankan dari awal

Kebutuhan: Node.js 20.9 atau lebih baru, PostgreSQL 12 atau lebih baru, pgAdmin 4.

### 1. Database (pgAdmin)

1. Buat database `academia_db` (Encoding `UTF8`, Template `template0`).
2. Buka Query Tool pada `academia_db`, lalu jalankan berurutan:
   `database/schema.sql` → `database/indexes.sql` → `database/seed.sql`.
   **Peringatan:** `schema.sql` menghapus dan membangun ulang tabel NUSADIKA.
3. Buat user aplikasi (ganti password-nya):

```sql
CREATE ROLE academia_app LOGIN PASSWORD 'GANTI_DENGAN_PASSWORD_KUAT';
GRANT CONNECT ON DATABASE academia_db TO academia_app;
GRANT USAGE ON SCHEMA public TO academia_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO academia_app;
```

Jika `schema.sql` dijalankan ulang, ulangi kedua perintah `GRANT` terakhir.

### 2. Aplikasi

```bash
npm install
cp .env.example .env.local   # lewati bila .env.local sudah ada
```

Isi `.env.local`: password pada `DATABASE_URL`, dan `SESSION_SECRET` (`openssl rand -base64 48`).

```bash
npm run dev
```

Buka http://localhost:3000.

## Akun demo (data fiktif)

Password semua akun: `password123`

| Role | Email |
|---|---|
| Admin | `admin@academia.test` |
| Dosen | `rina.kartikasari@academia.test` |
| Mahasiswa | `kevin.ardiansyah25@academia.test` |

## Struktur

| Folder | Isi |
|---|---|
| `src/app/` | Halaman dan Route Handlers (`src/app/api`) |
| `src/proxy.js` | Pemeriksaan sesi dan role sebelum halaman dirender |
| `src/components/` | `layout/`, `ui/`, `features/` |
| `src/lib/db`, `src/lib/repositories` | Pool, transaksi, seluruh SQL aplikasi |
| `src/lib/auth`, `src/lib/api`, `src/lib/validation` | Sesi dan RBAC, format response, validasi |
| `database/` | Skrip SQL, diambil dari blok kode `schema.md`. `queries.sql` dan `testing.sql` dijalankan per blok |

## Status

- [x] Tahap 1: fondasi, database, autentikasi, layout (P-01–P-03)
- [x] Tahap 2: CRUD mahasiswa, dosen, mata kuliah (P-11–P-14, P-21, P-31)
- [x] Tahap 3: KRS dan persetujuan (P-15, P-16, P-32, P-33)
- [x] Tahap 4: nilai (P-17, P-22, P-23, P-34)
- [x] Tahap 5: dashboard, laporan, pengguna, profil (P-10, P-18, P-19, P-20, P-30, P-40)
- [ ] Tahap 6: pengujian
