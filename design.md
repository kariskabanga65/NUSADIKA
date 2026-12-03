# design.md — Rancangan UI/UX NUSADIKA

**NUSADIKA — Academic Information System**
*Connecting Knowledge, Building the Future.*

Proyek Akhir Mata Kuliah Sistem Basis Data — **Kelompok 1: Sistem Informasi Akademik (SIAKAD)**

| Atribut | Keterangan |
|---|---|
| Dokumen | UI/UX Design (`design.md`) |
| Versi | 1.0 (Draft untuk review kelompok & dosen) |
| Tanggal | 3 Desember 2026 |
| Acuan | `prd.md` v1.0 (kebutuhan & fitur), `schema.md` v1.0 (tabel, atribut, aturan) |
| Teknologi | Next.js App Router, JavaScript/JSX, Tailwind CSS, Lucide React |
| Status PDF dosen | *Panduan Proyek Akhir.pdf* dan *Pertemuan 14 - SRA.pdf* **tidak terlampir** — ketentuan yang bergantung pada PDF ditandai **[VERIFIKASI-PDF]** |

### Konvensi

| Penanda | Arti |
|---|---|
| `P-xx` | ID halaman (dipakai di sitemap, flow, dan mapping) |
| `C-xx` | ID komponen global |
| `FR-xxx`, `BR-xxx` | Requirement dan business rule dari `prd.md` |
| `[ASUMSI A-xxx]` | Asumsi PRD §20.1 — bukan ketentuan resmi |
| `[ASUMSI-D-xx]` | Asumsi desain baru dalam dokumen ini (§22) |
| `GET /api/...` | Endpoint dari PRD §12 yang dipakai halaman |

---

## Daftar Isi

1. [Project Overview](#1-project-overview)
2. [Design Goals](#2-design-goals)
3. [Target Users and Roles](#3-target-users-and-roles)
4. [Visual Identity](#4-visual-identity)
5. [Design Principles](#5-design-principles)
6. [Information Architecture](#6-information-architecture)
7. [Sitemap](#7-sitemap)
8. [Global Layout](#8-global-layout)
9. [Admin Dashboard Design](#9-admin-dashboard-design)
10. [Dosen Dashboard Design](#10-dosen-dashboard-design)
11. [Mahasiswa Dashboard Design](#11-mahasiswa-dashboard-design)
12. [Authentication Pages](#12-authentication-pages)
13. [Page-by-Page UI Specifications](#13-page-by-page-ui-specifications)
14. [Global UI Components](#14-global-ui-components)
15. [Design System](#15-design-system)
16. [User Flow Diagrams](#16-user-flow-diagrams)
17. [Responsive Design](#17-responsive-design)
18. [Interaction and Feedback States](#18-interaction-and-feedback-states)
19. [Accessibility Guidelines](#19-accessibility-guidelines)
20. [Database-to-UI Mapping](#20-database-to-ui-mapping)
21. [Implementation Guidelines](#21-implementation-guidelines)
22. [Design Decisions and Assumptions](#22-design-decisions-and-assumptions)

---

## 1. Project Overview

NUSADIKA adalah aplikasi web SIAKAD untuk tiga role — **Admin, Dosen, Mahasiswa** — yang mengelola data mahasiswa, dosen, mata kuliah, KRS, dan nilai di atas database PostgreSQL (`schema.md`: 7 tabel `users`, `mahasiswa`, `dosen`, `mata_kuliah`, `krs`, `detail_krs`, `nilai`, plus view `v_khs`).

Dokumen ini menerjemahkan kebutuhan PRD menjadi rancangan antarmuka yang dapat langsung diimplementasikan: struktur halaman, komponen, design system, alur interaksi, serta pemetaan setiap field UI ke kolom database.

### 1.1 Ruang Lingkup Desain

| Termasuk | Tidak termasuk |
|---|---|
| 23 halaman untuk 3 role + halaman umum (§7) | Kode program (sesuai ketentuan) |
| Design system lengkap berbasis token Tailwind | Mockup grafis resolusi tinggi (deskripsi + wireframe teks) |
| Spesifikasi state: loading, kosong, berhasil, gagal | Fitur di luar PRD (jadwal, presensi, pembayaran, notifikasi email, ekspor PDF) |
| Pemetaan database → UI | Perubahan `prd.md` / `schema.md` |

### 1.2 Catatan Konsistensi Referensi (PRD ↔ Schema)

Perbedaan berikut ditemukan saat membaca kedua dokumen. Isi referensi **tidak** diubah; desain mengikuti keputusan di kolom terakhir.

| No | Temuan | PRD | Schema | Keputusan desain |
|---|---|---|---|---|
| N-01 | Nama Admin | FR-055: profil Admin menampilkan email; response login memuat `nama` | `users` tidak memiliki kolom `nama` | Admin ditampilkan sebagai **"Administrator"** + email. Tidak menambah field nama. |
| N-02 | Nilai huruf | §13.1 menyebut atribut `nilai_huruf` | Dihitung `fn_nilai_huruf()`, tidak disimpan | UI menampilkan huruf dari response API. Pratinjau huruf saat dosen mengetik hanya indikatif; nilai resmi dari server. |
| N-03 | Total SKS | Ditampilkan di KRS | Dihitung `SUM(sks_diambil)` | Ditampilkan sebagai nilai turunan, tidak pernah berupa input. |
| N-04 | Penomoran test case | PRD §14 (TV-01–TV-12, dst.) | Schema §20 (TV-01–TV-15, dst.) | Tidak berdampak pada UI; dicatat agar PRD diselaraskan kelompok. |
| N-05 | Halaman detail mahasiswa | FR-015 (Should) ada, tetapi rute tidak tercantum di navigasi PRD §11.2 | Didukung (`GET /api/mahasiswa/[id]`) | Ditambahkan rute `P-12 /admin/mahasiswa/[id]`. |
| N-06 | Detail dosen | `GET /api/dosen/[id]` ada, rute tidak tercantum | Didukung | Ditampilkan sebagai **drawer** di halaman Dosen, bukan rute baru. |
| N-07 | Program studi | Filter prodi (FR-020) | Teks bebas `VARCHAR(100)` [ASUMSI A-001] | Input berupa **select** dari daftar tetap agar penulisan konsisten [ASUMSI-D-03]. |
| N-08 | Periode aktif | Dari konfigurasi [ASUMSI A-002] | Tidak ada tabel periode | Periode aktif ditampilkan sebagai chip read-only di top navbar; tidak ada halaman pengaturan periode. |
| N-09 | Lupa password | Out of scope (§4.3); reset oleh Admin (FR-013) | — | **Tidak ada halaman Forgot Password**; login menampilkan petunjuk menghubungi admin. |
| N-10 | Edit nilai oleh Admin | Read-only [ASUMSI A-011] | — | Halaman nilai Admin hanya untuk melihat. |

---

## 2. Design Goals

| ID | Tujuan | Ukuran keberhasilan (dapat diverifikasi saat demo) |
|---|---|---|
| DG-01 | Setiap role langsung melihat hal yang perlu ia kerjakan | Dashboard tiap role menampilkan tugas utama di area atas: Admin → KRS menunggu; Dosen → peserta belum dinilai; Mahasiswa → status KRS |
| DG-02 | Identitas visual premium dan khas, bukan template generik | Memakai palet NUSADIKA, judul serif, aksen emas tipis, dan pola "lembar akademik" (§4.5) secara konsisten |
| DG-03 | Proses KRS dan input nilai bebas kebingungan | Total SKS, batas SKS, status, dan alasan penolakan selalu terlihat; aksi yang tidak boleh dilakukan tidak ditampilkan atau dinonaktifkan dengan penjelasan |
| DG-04 | Aman terhadap kesalahan pengguna | Aksi destruktif/permanen memakai dialog konfirmasi; error server diterjemahkan menjadi pesan yang dapat ditindaklanjuti |
| DG-05 | Dapat dipakai di desktop, tablet, dan mobile | Semua fitur tersedia pada lebar ≥ 360 px (NFR-009) |
| DG-06 | Aksesibel | Kontras teks ≥ 4.5:1, navigasi keyboard penuh, fokus terlihat (§19) |
| DG-07 | Realistis diimplementasikan | Hanya Next.js + Tailwind + Lucide React; tanpa library UI besar |

---

## 3. Target Users and Roles

| Role | Persona singkat | Tujuan utama | Frekuensi | Perangkat dominan [ASUMSI-D-01] |
|---|---|---|---|---|
| **Admin** | Staf bagian akademik | Menjaga data induk, memproses KRS, memantau laporan | Harian | Desktop |
| **Dosen** | Pengajar 1–3 mata kuliah | Melihat peserta, menginput nilai | Mingguan; intensif di akhir semester | Desktop/laptop |
| **Mahasiswa** | Mahasiswa aktif | Mengisi KRS, memantau status, melihat nilai | Musiman (awal semester, rilis nilai) | Mobile & laptop |

### 3.1 Hak Akses per Halaman

Ringkasan dari PRD §5.3. ✅ = akses penuh, 🔒 = terbatas pada data sendiri / MK yang diampu, ❌ = tidak dapat diakses (redirect ke P-02).

| Halaman | Admin | Dosen | Mahasiswa |
|---|:---:|:---:|:---:|
| P-01 Login, P-02 403, P-03 404 | ✅ | ✅ | ✅ |
| P-10 – P-19 (area Admin) | ✅ | ❌ | ❌ |
| P-20 – P-23 (area Dosen) | ❌ | 🔒 | ❌ |
| P-30 – P-34 (area Mahasiswa) | ❌ | ❌ | 🔒 |
| P-40 Profil & Ganti Password | ✅ | 🔒 | 🔒 |

Menu yang tidak berwenang **tidak dirender** di sidebar. Pembatasan sebenarnya tetap di server (PRD §5.4); desain hanya mencerminkannya.

---

## 4. Visual Identity

### 4.1 Nama dan Tagline

- **Wordmark:** `NUSADIKA` — huruf kapital, font serif (Fraunces 600), *letter-spacing* lebar (0.18em).
- **Subjudul:** `ACADEMIC INFORMATION SYSTEM` — kapital kecil, tracking lebar, di bawah wordmark.
- **Nama lengkap:** NUSADIKA – Sistem Informasi Akademik Terintegrasi.
- **Pilar identitas:** INDONESIAN IDENTITY · MODERN ACADEMIC · DIGITAL INNOVATION.
- **Tagline:** *Connecting Knowledge, Building the Future.* — Plus Jakarta Sans 500, 12–14 px, Slate (di latar terang) atau Navy-200 (di latar navy).
- **Logomark** (tanpa file gambar): monogram **"N"** serif di dalam kotak navy 32×32 px radius 8 px, dengan garis emas 2 px di bawah huruf. Dapat dibuat dengan elemen teks + border, sehingga tidak perlu aset tambahan.

### 4.2 Palet Utama

| Nama | Hex | Peran |
|---|---|---|
| Deep Navy | `#101B2C` | Warna utama: sidebar, judul, tombol primer, teks utama |
| Warm Ivory | `#F5F2EB` | Latar aplikasi |
| Champagne Gold | `#D6BB82` | Aksen premium: indikator menu aktif, garis aksen, fokus di latar navy |
| Clean White | `#FFFFFF` | Permukaan: kartu, tabel, form, modal |
| Slate | `#536174` | Teks sekunder, label, ikon |

### 4.3 Aturan Penggunaan Emas

Hasil pengukuran kontras: emas di atas navy = **9.29:1** (sangat baik), tetapi emas di atas putih = **1.86:1** dan di atas ivory = **1.66:1** (gagal untuk teks). Karena itu:

1. Emas `#D6BB82` **tidak pernah** dipakai untuk teks atau ikon informatif di latar terang.
2. Di latar terang, emas hanya untuk elemen dekoratif: garis aksen 2 px, titik penanda, garis bawah judul halaman.
3. Bila butuh teks bernuansa emas di latar terang (mis. label "Periode Aktif"), gunakan **Gold-700 `#8C6D2F`** (4.83:1 di atas putih).
4. Maksimal **satu** elemen aksen emas yang menonjol per layar (selain sidebar).
5. Tanpa gradient. Satu-satunya pengecualian dekoratif: garis tipis emas di panel kiri halaman login.

### 4.4 Karakter Visual

| Arah | Wujud di NUSADIKA |
|---|---|
| Minimalist Premium | Banyak ruang kosong, sedikit warna, garis rambut (hairline) daripada kotak tebal |
| Modern Academic | Judul halaman serif ala dokumen akademik; isi data memakai sans-serif yang rapi |
| Elegant Dashboard | Statistik besar dengan angka serif; kartu putih di atas ivory |
| Clean Typography | Dua keluarga font; angka tabular untuk NIM, SKS, nilai |
| Spacious Layout | Kisi 4 px, padding halaman 32–40 px di desktop |
| Subtle Shadow | Bayangan sangat lembut; kedalaman terutama dari border hairline |
| Soft Border Radius | 8 px (kontrol), 12 px (kartu), 16 px (modal) |
| Consistent Spacing | Token spacing tunggal (§15.4) |

### 4.5 Ciri Khas (Pembeda dari Template Generik)

1. **Sidebar navy berbingkai emas tipis** — item aktif memakai bilah emas vertikal 2 px dan teks ivory; tidak ada blok warna terang.
2. **Page header akademik** — *eyebrow* huruf kapital kecil berjarak lebar (mis. `DATA MASTER`), judul serif, dan garis emas 32×2 px di bawah judul.
3. **Tabel bergaya "ledger"** — header ivory dengan teks kapital kecil, baris dipisah garis rambut, angka rata kanan dengan angka tabular.
4. **SKS Meter** — 24 segmen kecil (sesuai batas SKS [ASUMSI A-007]) yang terisi navy; segmen terakhir berubah merah bila melebihi batas.
5. **KHS bergaya transkrip** — kop sederhana (wordmark, nama, NIM, periode) di atas tabel nilai, menyerupai dokumen resmi.
6. **Angka statistik serif** — angka besar Fraunces pada kartu statistik memberi nuansa editorial.

---

## 5. Design Principles

| ID | Prinsip | Penerapan |
|---|---|---|
| PR-01 | **Role first** | Setiap role punya sidebar, dashboard, dan bahasa aksi sendiri ("Ajukan KRS" untuk mahasiswa, "Setujui" untuk admin) |
| PR-02 | **Satu tugas utama per halaman** | Setiap halaman punya satu tombol primer navy; aksi lain sekunder/ghost |
| PR-03 | **Tampilkan status, jangan sembunyikan** | Status KRS, akun, dan mahasiswa selalu dalam badge berlabel teks |
| PR-04 | **Cegah sebelum menolak** | Validasi di form sebelum kirim; opsi yang melanggar aturan (mis. melebihi 24 SKS) dinonaktifkan dengan alasan |
| PR-05 | **Konfirmasi untuk yang permanen** | Hapus, tolak KRS, ajukan KRS, nonaktifkan akun memakai dialog konfirmasi |
| PR-06 | **Pesan yang manusiawi** | Bahasa Indonesia, menyebut apa yang salah dan apa yang dapat dilakukan; tanpa kode teknis |
| PR-07 | **Data sesuai schema** | Tidak ada field tanpa kolom database; nilai turunan ditandai read-only (§20) |
| PR-08 | **Tenang dan konsisten** | Tidak ada animasi berlebih; transisi 150–200 ms; komponen sama di semua role |

---

## 6. Information Architecture

### 6.1 Struktur Navigasi per Role

**Admin**

| Grup | Menu | Ikon Lucide | Rute | Halaman |
|---|---|---|---|---|
| — | Dashboard | `LayoutDashboard` | `/admin` | P-10 |
| Data Master | Mahasiswa | `GraduationCap` | `/admin/mahasiswa` | P-11, P-12 |
| | Dosen | `Presentation` | `/admin/dosen` | P-13 |
| | Mata Kuliah | `BookOpen` | `/admin/mata-kuliah` | P-14 |
| Akademik | KRS | `ClipboardList` | `/admin/krs` | P-15, P-16 |
| | Nilai | `Award` | `/admin/nilai` | P-17 |
| Laporan | Laporan Akademik | `BarChart3` | `/admin/laporan/mahasiswa` (tab) | P-19 |
| Sistem | Pengguna | `UserCog` | `/admin/users` | P-18 |

**Dosen**

| Grup | Menu | Ikon | Rute | Halaman |
|---|---|---|---|---|
| — | Dashboard | `LayoutDashboard` | `/dosen` | P-20 |
| Pengajaran | Mata Kuliah Saya | `BookOpen` | `/dosen/mata-kuliah` | P-21, P-22 |
| | Rekap Nilai | `BarChart3` | `/dosen/rekap-nilai` | P-23 |

**Mahasiswa**

| Grup | Menu | Ikon | Rute | Halaman |
|---|---|---|---|---|
| — | Dashboard | `LayoutDashboard` | `/mahasiswa` | P-30 |
| Akademik | Mata Kuliah | `BookOpen` | `/mahasiswa/mata-kuliah` | P-31 |
| | KRS Saya | `ClipboardList` | `/mahasiswa/krs` | P-32 |
| | Riwayat KRS | `History` | `/mahasiswa/krs/riwayat` | P-33 |
| | Nilai (KHS) | `Award` | `/mahasiswa/nilai` | P-34 |

**Semua role:** Profil & Ganti Password (`/profil`, P-40) dan Keluar — diakses dari **profile dropdown** dan bagian bawah sidebar, bukan menu utama.

### 6.2 Evaluasi Halaman yang Diminta Brief

| Halaman diminta | Keputusan | Alasan |
|---|---|---|
| Forgot Password | **Tidak dibuat** | PRD §4.3: reset password via email di luar scope; reset dilakukan Admin (FR-013). Login menampilkan teks bantuan. |
| Unauthorized / Access Denied | Dibuat (P-02) | FR-006 AC-1, UX-12 |
| 404 Not Found | Dibuat (P-03) | UX-12 |
| Admin — Manajemen Nilai | Dibuat sebagai **Data Nilai (read-only)** (P-17) | FR-048; Admin tidak mengedit nilai [ASUMSI A-011] |
| Admin — Pengaturan Profil | Digabung ke **P-40 Profil** (berlaku semua role) | FR-055 + FR-008; profil read-only, hanya password yang dapat diubah [ASUMSI A-018] |
| Dosen — Daftar Mahasiswa | **Digabung** ke P-22 (tab Peserta) | PRD tidak memberi Dosen akses daftar seluruh mahasiswa; hanya peserta MK yang diampu (FR-041, §5.3) |
| Dosen — Manajemen Nilai | Digabung ke P-22 (input) dan P-23 (rekap) | Nilai selalu dikelola per mata kuliah |
| Dosen — Detail Mata Kuliah | Dibuat (P-22) | FR-041, FR-040 |
| Profil Dosen / Profil Mahasiswa | Satu rute P-40 dengan isi berbeda per role | Menghindari duplikasi halaman |
| Mahasiswa — Katalog, KRS, Riwayat, KHS, Dashboard | Semua dibuat | FR-031–FR-037, FR-045–FR-046, FR-011 |
| Admin — Detail Mahasiswa | Ditambahkan (P-12) | FR-015 (lihat N-05) |

---

## 7. Sitemap

```mermaid
flowchart TD
    ROOT["/ (redirect sesuai sesi)"] --> LOGIN["P-01 /login"]
    ROOT --> ADM["/admin"]
    ROOT --> DSN["/dosen"]
    ROOT --> MHS["/mahasiswa"]

    subgraph Umum
        LOGIN
        E403["P-02 /403"]
        E404["P-03 halaman tidak ditemukan"]
        PROF["P-40 /profil"]
    end

    subgraph Admin
        ADM["P-10 Dashboard"] --> A_MHS["P-11 Mahasiswa"]
        A_MHS --> A_MHSD["P-12 Detail Mahasiswa"]
        ADM --> A_DSN["P-13 Dosen + drawer detail"]
        ADM --> A_MK["P-14 Mata Kuliah"]
        ADM --> A_KRS["P-15 Daftar KRS"]
        A_KRS --> A_KRSD["P-16 Detail dan Proses KRS"]
        ADM --> A_NIL["P-17 Data Nilai"]
        ADM --> A_USR["P-18 Pengguna"]
        ADM --> A_LAP["P-19 Laporan: Mahasiswa, Mata Kuliah, KRS, Nilai"]
    end

    subgraph Dosen
        DSN["P-20 Dashboard"] --> D_MK["P-21 Mata Kuliah Saya"]
        D_MK --> D_MKD["P-22 Peserta dan Input Nilai"]
        DSN --> D_REK["P-23 Rekap Nilai"]
    end

    subgraph Mahasiswa
        MHS["P-30 Dashboard"] --> M_KAT["P-31 Katalog Mata Kuliah"]
        MHS --> M_KRS["P-32 Pengisian KRS"]
        MHS --> M_RIW["P-33 Riwayat KRS"]
        MHS --> M_NIL["P-34 Nilai / KHS"]
    end
```

### 7.1 Daftar Rute

| ID | Rute | Halaman | Role | FR utama | Endpoint PRD |
|---|---|---|---|---|---|
| P-01 | `/login` | Login | Publik | FR-001–FR-002 | `POST /api/auth/login` |
| P-02 | `/403` | Akses Ditolak | Semua | FR-006 | — |
| P-03 | (rute tak dikenal) | Halaman Tidak Ditemukan | Semua | UX-12 | — |
| P-10 | `/admin` | Dashboard Admin | Admin | FR-009 | `GET /api/dashboard` |
| P-11 | `/admin/mahasiswa` | Manajemen Mahasiswa | Admin | FR-014, 016–020 | `GET/POST /api/mahasiswa`, `PUT/DELETE /api/mahasiswa/[id]` |
| P-12 | `/admin/mahasiswa/[id]` | Detail Mahasiswa | Admin | FR-015 | `GET /api/mahasiswa/[id]`, `GET /api/krs`, `GET /api/nilai` |
| P-13 | `/admin/dosen` | Manajemen Dosen | Admin | FR-021–FR-025 | `GET/POST /api/dosen`, `GET/PUT/DELETE /api/dosen/[id]` |
| P-14 | `/admin/mata-kuliah` | Manajemen Mata Kuliah | Admin | FR-026–FR-029 | `GET/POST /api/mata-kuliah`, `PUT/DELETE /api/mata-kuliah/[id]` |
| P-15 | `/admin/krs` | Manajemen KRS | Admin | FR-038 | `GET /api/krs` |
| P-16 | `/admin/krs/[id]` | Detail & Proses KRS | Admin | FR-035, FR-039 | `GET /api/krs/[id]`, `PATCH /api/krs/[id]/status` |
| P-17 | `/admin/nilai` | Data Nilai | Admin | FR-048 | `GET /api/nilai` |
| P-18 | `/admin/users` | Manajemen Pengguna | Admin | FR-012–FR-013 | `GET /api/users`, `PATCH /api/users/[id]` |
| P-19 | `/admin/laporan/[jenis]` | Laporan Akademik | Admin | FR-049–FR-054 | `GET /api/laporan/*`, `GET /api/mata-kuliah/[id]/peserta` |
| P-20 | `/dosen` | Dashboard Dosen | Dosen | FR-010 | `GET /api/dashboard` |
| P-21 | `/dosen/mata-kuliah` | Mata Kuliah Saya | Dosen | FR-030 | `GET /api/mata-kuliah?diampu=me` |
| P-22 | `/dosen/mata-kuliah/[id]` | Peserta & Input Nilai | Dosen | FR-040–FR-044 | `GET /api/mata-kuliah/[id]/peserta`, `POST /api/nilai`, `PUT /api/nilai/[id]` |
| P-23 | `/dosen/rekap-nilai` | Rekap Nilai | Dosen | FR-047, FR-053 | `GET /api/laporan/nilai` |
| P-30 | `/mahasiswa` | Dashboard Mahasiswa | Mahasiswa | FR-011 | `GET /api/dashboard` |
| P-31 | `/mahasiswa/mata-kuliah` | Katalog Mata Kuliah | Mahasiswa | FR-026, FR-031 | `GET /api/mata-kuliah` |
| P-32 | `/mahasiswa/krs` | Pengisian KRS | Mahasiswa | FR-031–FR-034, FR-037 | `GET/POST /api/krs`, `PUT /api/krs/[id]`, `PATCH /api/krs/[id]/status` |
| P-33 | `/mahasiswa/krs/riwayat` | Riwayat KRS | Mahasiswa | FR-035–FR-036 | `GET /api/krs`, `GET /api/krs/[id]` |
| P-34 | `/mahasiswa/nilai` | Nilai / KHS | Mahasiswa | FR-045–FR-046 | `GET /api/nilai` |
| P-40 | `/profil` | Profil & Ganti Password | Semua | FR-055, FR-008 | `GET /api/auth/me`, `PUT /api/auth/password` |

Total: **23 halaman** — 3 umum (P-01–P-03), 10 Admin, 4 Dosen, 5 Mahasiswa, dan 1 bersama (P-40). P-03 ditangani mekanisme *not-found* Next.js, sehingga rute eksplisitnya 22.

---

## 8. Global Layout

### 8.1 Kerangka Aplikasi (Setelah Login)

```text
┌──────────────┬──────────────────────────────────────────────────────────────┐
│  SIDEBAR     │  TOP NAVBAR  (64 px, putih, border bawah hairline)           │
│  264 px      │  [≡] Breadcrumb ............ [Periode 2026/2027 · Ganjil] [👤▾]│
│  Deep Navy   ├──────────────────────────────────────────────────────────────┤
│              │  KONTEN  (latar Warm Ivory, padding 32–40 px)                │
│  [A] NUSADIKA│                                                              │
│  ───         │  EYEBROW KECIL                                               │
│  Dashboard   │  Judul Halaman (serif)                     [Aksi sekunder]   │
│              │  ── (garis emas 32×2)                      [Aksi primer]     │
│  DATA MASTER │  Deskripsi singkat satu kalimat                              │
│ ▌Mahasiswa   │                                                              │
│  Dosen       │  ┌──────────────────────────────────────────────────────┐   │
│  Mata Kuliah │  │ Toolbar: Search · Filter · Reset                      │   │
│              │  ├──────────────────────────────────────────────────────┤   │
│  AKADEMIK    │  │ Data Table / Kartu / Form                             │   │
│  KRS         │  │                                                        │   │
│  Nilai       │  ├──────────────────────────────────────────────────────┤   │
│              │  │ Pagination                                            │   │
│  ─────────   │  └──────────────────────────────────────────────────────┘   │
│  (A) Nama    │                                                              │
│  Role · ⎋    │  Lebar konten maksimum 1280 px, rata tengah                  │
└──────────────┴──────────────────────────────────────────────────────────────┘
```

### 8.2 Area Layout

| Area | Spesifikasi |
|---|---|
| **Sidebar** (C-01) | Desktop 264 px tetap; tablet rail 72 px (ikon saja) dapat dibuka; mobile drawer. Latar Deep Navy. Berisi logo, menu per role, dan mini-profil + tombol Keluar di bawah. |
| **Top navbar** (C-02) | Tinggi 64 px, latar putih, border bawah `border-hairline`. Kiri: tombol menu (tablet/mobile) + breadcrumb. Kanan: chip periode aktif (`Calendar` + "2026/2027 · Ganjil", teks Gold-700, hanya Mahasiswa & Admin & Dosen) + profile dropdown. |
| **Page header** | Eyebrow (12 px kapital, Slate, tracking 0.12em) → H1 serif → garis emas 32×2 px → deskripsi (14 px Slate). Aksi halaman di kanan (desktop) atau di bawah judul (mobile). |
| **Konten** | Latar Warm Ivory. Kartu putih radius 12 px, border hairline, shadow-xs. Jarak antarseksi 32 px (desktop) / 24 px (mobile). |
| **Toast region** | Kanan bawah (desktop), atas tengah (mobile). |

### 8.3 Layout Halaman Autentikasi (Tanpa Sidebar)

Split screen 50:50 di desktop:
- **Panel kiri** (Deep Navy): wordmark NUSADIKA besar, tagline, satu kalimat deskripsi, dan motif garis emas tipis (tiga garis horizontal 1 px dengan panjang berbeda) di sudut bawah. Tanpa foto atau ilustrasi.
- **Panel kanan** (Warm Ivory): kartu form putih lebar 400 px di tengah.
- Tablet: panel kiri menjadi strip atas 160 px. Mobile: hanya logo kecil di atas kartu form.

### 8.4 Layout Halaman Error (403/404)

Tanpa sidebar bila pengguna belum login; dengan sidebar bila sudah login. Konten di tengah: ikon besar dalam lingkaran ivory-200, kode (serif 48 px), judul, deskripsi, dan tombol kembali.

---

## 9. Admin Dashboard Design

**Tujuan:** memberi gambaran kondisi akademik periode aktif dan mengarahkan Admin ke pekerjaan yang tertunda (KRS menunggu). Rincian state ada di P-10 (§13).

```text
DASHBOARD
Selamat datang, Administrator
──
Ringkasan akademik periode 2026/2027 Ganjil

┌──────────────┐┌──────────────┐┌──────────────┐┌──────────────────────┐
│ GraduationCap││ Presentation ││ BookOpen     ││ ▔▔▔ (garis emas)     │
│ Mahasiswa    ││ Dosen        ││ Mata Kuliah  ││ KRS Menunggu         │
│ Aktif        ││              ││              ││ Persetujuan          │
│  28          ││  5           ││  15          ││  5                   │
│              ││              ││              ││ Tinjau sekarang →    │
└──────────────┘└──────────────┘└──────────────┘└──────────────────────┘

┌─────────────────────────────────────────┐┌───────────────────────────┐
│ Status KRS Periode Aktif                ││ Akses Cepat               │
│ ███████████▒▒▒▒░░░░▓▓  (bar tersegmen)  ││ + Tambah Mahasiswa        │
│ ● Disetujui 14 ● Diajukan 5             ││ + Tambah Mata Kuliah      │
│ ● Draft 3      ● Ditolak 3              ││ → Laporan Akademik        │
└─────────────────────────────────────────┘└───────────────────────────┘

┌────────────────────────────────────────────────────────────────────┐
│ KRS Menunggu Persetujuan                              Lihat semua →│
│ NIM        Nama               Prodi        SKS  Diajukan     Aksi  │
│ 2024110007 Galih Saputra M.   Sistem Inf.   9   24 Agu 2026  Tinjau│
│ …maks. 5 baris                                                      │
└────────────────────────────────────────────────────────────────────┘
```

| Elemen | Data (dari `GET /api/dashboard`) | Catatan |
|---|---|---|
| 4 kartu statistik | `totalMahasiswaAktif`, `totalDosen`, `totalMataKuliah`, `krsPerStatus.DIAJUKAN` | Kartu ke-4 adalah satu-satunya kartu beraksen emas (PR-02) |
| Bar status KRS | `krsPerStatus` (4 nilai) | Bar horizontal CSS (lebar proporsional), bukan library chart; legenda berisi angka |
| Akses cepat | Tautan ke P-11 (buka modal tambah), P-14, P-19 | Bukan data |
| Tabel KRS menunggu | `krsMenunggu` (maks. 5) | Tombol "Tinjau" → P-16 |

---

## 10. Dosen Dashboard Design

**Tujuan:** menunjukkan mata kuliah yang diampu dan sisa pekerjaan penilaian. Rincian di P-20.

```text
DASHBOARD
Selamat datang, Dr. Rina Kartikasari, M.Kom.
──
Mata kuliah yang Anda ampu pada periode 2026/2027 Ganjil

┌────────────────┐┌────────────────┐┌──────────────────────┐
│ Mata Kuliah    ││ Total Peserta  ││ ▔▔▔ Belum Dinilai     │
│ Diampu   3     ││  9             ││  0                    │
└────────────────┘└────────────────┘└──────────────────────┘

MATA KULIAH SAYA
┌─────────────────────────────┐ ┌─────────────────────────────┐
│ INF101 · 3 SKS · Smt 1      │ │ INF301 · 3 SKS · Smt 3      │
│ Pengantar Teknologi Inform. │ │ Sistem Basis Data           │
│ Peserta 5                   │ │ Peserta 4                   │
│ Dinilai ██████████ 5/5      │ │ Dinilai ██████████ 4/4      │
│            [Kelola Nilai →] │ │            [Kelola Nilai →] │
└─────────────────────────────┘ └─────────────────────────────┘
```

| Elemen | Data | Catatan |
|---|---|---|
| 3 kartu statistik | jumlah MK diampu, total peserta (KRS DISETUJUI), total belum dinilai | Kartu "Belum Dinilai" beraksen emas bila > 0; bila 0, tampil teks "Semua peserta sudah dinilai" dengan ikon `CheckCircle2` hijau |
| Kartu per MK | kode, nama, SKS, semester, peserta, sudah dinilai | Progress bar navy di atas track ivory-200; tombol → P-22 |

---

## 11. Mahasiswa Dashboard Design

Angka pada wireframe berasal dari data seed `schema.md` (mahasiswa 2025120001).

**Tujuan:** menjawab tiga pertanyaan mahasiswa: *Siapa saya secara akademik? Bagaimana KRS saya? Bagaimana nilai saya?* Rincian di P-30.

```text
DASHBOARD
Halo, Kevin Ardiansyah
──
┌───────────────────────────────────────────────────────────────┐
│ (KA)  Kevin Ardiansyah                         ● AKTIF         │
│       2025120001 · Teknik Informatika · Angkatan 2025          │
└───────────────────────────────────────────────────────────────┘
┌──────────────────────────────┐┌──────────────┐┌──────────────┐
│ ▔▔▔ KRS 2026/2027 Ganjil      ││ SKS Diambil  ││ IPK          │
│ [● Disetujui]                 ││  9           ││  2.25        │
│ 3 mata kuliah · 9 SKS         ││ dari maks 24 ││ IP periode   │
│ [Lihat KRS →]                 ││ ▮▮▮▮▮▮▮▮▮░░░ ││ ini 2.50     │
└──────────────────────────────┘└──────────────┘└──────────────┘
┌───────────────────────────────────────────────────────────────┐
│ Nilai Terbaru                                   Lihat KHS →    │
│ INF301 Sistem Basis Data        3 SKS   68.00   [C+]           │
│ INF302 Analisis & Perancangan…  3 SKS   —       Belum dinilai  │
└───────────────────────────────────────────────────────────────┘
```

Kartu KRS berubah sesuai status (CTA berbeda per status):

| Status KRS periode aktif | Badge | Teks | CTA |
|---|---|---|---|
| Belum ada | — | "Anda belum mengisi KRS periode ini." | **Isi KRS** (primer) → P-32 |
| DRAFT | Draft | "KRS belum diajukan." | **Lanjutkan KRS** |
| DIAJUKAN | Menunggu | "Menunggu persetujuan bagian akademik." | Lihat KRS (sekunder) |
| DISETUJUI | Disetujui | "n mata kuliah · x SKS" | Lihat KRS (sekunder) |
| DITOLAK | Ditolak | Kutipan catatan admin (maks. 2 baris) | **Revisi KRS** (primer) |
| Mahasiswa tidak AKTIF | (badge status mahasiswa) | "Status Anda [Cuti/Nonaktif/Lulus]; pengisian KRS tidak tersedia." | — |

IPK & IP ditampilkan bila FR-046 (Should) diimplementasikan; bila belum ada nilai: "Belum ada nilai".

---

## 12. Authentication Pages

### 12.1 P-01 Login

| Aspek | Spesifikasi |
|---|---|
| Tujuan | Masuk ke aplikasi dan diarahkan ke dashboard sesuai role (FR-001) |
| Akses | Publik. Bila sesi masih valid → redirect otomatis ke dashboard role |
| Layout | Split screen (§8.3). Kartu form: logomark, judul serif "Masuk ke NUSADIKA", subjudul "Gunakan akun yang diberikan bagian akademik." |
| Komponen | Form Input email (`Mail`), Form Input password dengan tombol tampil/sembunyi (`Eye`/`EyeOff`), Button primer lebar penuh "Masuk", teks bantuan, Alert error inline |
| Informasi | Wordmark, tagline, teks bantuan: "Lupa password? Hubungi bagian akademik untuk reset." (FR-013, N-09) |
| Aksi | Masuk; tekan Enter pada field mana pun = submit |
| Interaksi | Tombol berubah "Memproses…" dengan `Loader2` berputar, field dinonaktifkan; setelah 200 → redirect `/admin`, `/dosen`, atau `/mahasiswa`. Bila pengguna tadinya diarahkan ke login dari halaman terlindungi, kembali ke halaman itu bila sesuai role |
| Loading | Hanya pada tombol (tidak ada skeleton) |
| Empty state | Tidak berlaku |
| Berhasil | Redirect tanpa toast |
| Gagal | 401 → Alert merah di atas form: "Email atau password salah." (pesan umum, SEC-13). 403 → "Akun Anda tidak aktif. Hubungi bagian akademik." 500/jaringan → "Tidak dapat terhubung. Coba lagi." Field password dikosongkan, fokus kembali ke password |
| Validasi | Email wajib + format email; password wajib. Pesan per field muncul setelah field ditinggalkan (blur) atau saat submit. Email otomatis diubah ke huruf kecil dan di-*trim* sebelum dikirim (`ck_users_email_lower`) |
| Responsif | Desktop split 50:50; tablet strip navy atas; mobile kartu form penuh lebar dengan padding 16 px, input tinggi 48 px dan font 16 px (mencegah zoom iOS) |

### 12.2 Forgot Password — Tidak Dibuat

Sesuai PRD §4.3 dan FR-013, reset password dilakukan Admin di P-18. Penggantinya adalah teks bantuan di P-01. Jika kelak dibutuhkan, diperlukan endpoint dan layanan email baru yang belum ada di PRD.

### 12.3 P-02 Akses Ditolak (403)

| Aspek | Spesifikasi |
|---|---|
| Tujuan | Memberi tahu pengguna bahwa halaman tidak sesuai role-nya (FR-006 AC-1) |
| Akses | Semua pengguna yang login |
| Layout | Layout error (§8.4) di dalam kerangka aplikasi role pengguna |
| Komponen | Ikon `ShieldAlert` 40 px dalam lingkaran ivory-200, kode "403" serif, judul "Akses ditolak", deskripsi "Halaman ini tidak tersedia untuk peran Anda.", tombol primer "Kembali ke Dashboard" |
| Interaksi | Tombol → dashboard role. Tidak menyebut halaman apa yang dicoba dibuka (tidak membocorkan struktur) |
| State lain | Tidak ada loading/empty/form |
| Responsif | Konten terpusat; tombol lebar penuh di mobile |

### 12.4 P-03 Halaman Tidak Ditemukan (404)

| Aspek | Spesifikasi |
|---|---|
| Tujuan | Menangani URL yang tidak ada atau data (mis. ID KRS) yang tidak ditemukan |
| Komponen | Ikon `Compass`, kode "404", judul "Halaman tidak ditemukan", deskripsi "Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.", tombol "Kembali ke Dashboard" (bila login) atau "Ke Halaman Masuk" |
| Catatan | Untuk API `404` pada halaman detail (mis. P-16 dengan ID tidak valid), tampilkan state yang sama di area konten tanpa meninggalkan kerangka aplikasi |

---

## 13. Page-by-Page UI Specifications

Setiap halaman memakai format 12 aspek: **(1) Tujuan · (2) Akses · (3) Layout · (4) Komponen · (5) Informasi · (6) Aksi · (7) Interaksi · (8) Loading · (9) Empty state · (10) Berhasil/Gagal · (11) Validasi · (12) Responsif**. Halaman P-01–P-03 sudah dijelaskan di §12.

Aturan umum yang berlaku di semua halaman (tidak diulang di setiap tabel):
- Sidebar, top navbar, dan breadcrumb sesuai role (§8).
- Pesan error API dipetakan sesuai §18.3; `401` → redirect ke P-01 dengan toast "Sesi berakhir, silakan masuk kembali."; `403` → P-02.
- Pencarian memakai debounce 400 ms; filter dan halaman tersimpan di query string URL (`?q=&prodi=&page=`) sehingga dapat dibagikan dan bertahan saat *refresh*.
- Tanggal ditampilkan format Indonesia, mis. "24 Agu 2026, 09.00 WITA"; angka nilai 2 desimal dengan koma desimal ditampilkan sesuai `id-ID` (68,00) [ASUMSI-D-06].

---

### 13.1 Area Admin

#### P-10 Dashboard Admin

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Ringkasan statistik akademik dan antrean KRS yang perlu diproses (FR-009) |
| 2. Akses | Admin |
| 3. Layout | Page header → grid 4 kartu statistik → baris 2 kolom (Status KRS 2/3 lebar, Akses Cepat 1/3) → tabel KRS menunggu (§9) |
| 4. Komponen | C-04 Statistic Card ×4, bar tersegmen (div proporsional), C-05 Data Table (versi ringkas, tanpa pagination), C-14 Status Badge, Button ghost "Lihat semua" |
| 5. Informasi | Mahasiswa aktif, dosen, mata kuliah, KRS per status periode aktif, 5 KRS DIAJUKAN terbaru (NIM, nama, prodi, total SKS, tanggal pengajuan) |
| 6. Aksi | Klik kartu KRS Menunggu / "Lihat semua" → P-15 terfilter `status=DIAJUKAN`; "Tinjau" → P-16; akses cepat → P-11 (modal tambah terbuka), P-14, P-19 |
| 7. Interaksi | Kartu statistik dapat diklik (seluruh kartu = tautan) dengan hover border navy-300 |
| 8. Loading | Skeleton 4 kartu (angka berupa blok abu), skeleton bar, 5 baris skeleton tabel |
| 9. Empty state | Tidak ada KRS menunggu → panel tabel berisi ikon `CheckCircle2` + "Tidak ada KRS yang menunggu persetujuan." Semua angka 0 tetap ditampilkan sebagai 0 |
| 10. Berhasil/Gagal | Gagal memuat → C-17 Error State di area konten dengan tombol "Coba lagi" |
| 11. Validasi | Tidak ada form |
| 12. Responsif | Desktop: 4 kartu sebaris. Tablet: 2×2. Mobile: 2×2 kartu ringkas (ikon disembunyikan), akses cepat menjadi deret tombol, tabel KRS menjadi list kartu |

#### P-11 Manajemen Mahasiswa

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Menampilkan, menambah, mengedit, menghapus, mencari, dan memfilter mahasiswa (FR-014, FR-016–FR-020) |
| 2. Akses | Admin |
| 3. Layout | Page header (eyebrow `DATA MASTER`, judul "Mahasiswa", tombol primer **+ Tambah Mahasiswa**) → kartu berisi toolbar (search, filter Program Studi, filter Angkatan, filter Status, tombol Reset) → tabel → pagination |
| 4. Komponen | C-06 Search Input ("Cari NIM atau nama…"), C-07 Filter Dropdown ×3, C-05 Data Table, C-08 Pagination, C-11 Modal Dialog (form), C-12 Confirmation Dialog, C-13 Toast, C-14 Status Badge |
| 5. Informasi (kolom tabel) | NIM · Nama · Program Studi · Angkatan · Status (badge) · Aksi. Sumber: `mahasiswa.nim, nama, program_studi, angkatan, status` |
| 6. Aksi | Tambah (modal), Detail (`Eye` → P-12), Edit (`Pencil` → modal), Hapus (`Trash2` → konfirmasi), sort NIM/Nama (klik header), ubah halaman |
| 7. Interaksi | **Form Tambah** (modal lebar 560 px, 2 kolom di desktop): NIM, Nama Lengkap, Email, Program Studi (select), Angkatan (select tahun), Status (select, default AKTIF), Password Awal + Konfirmasi. Tombol "Simpan" (primer) & "Batal". **Form Edit**: sama tanpa password; data terisi. Menutup modal dengan perubahan belum tersimpan → konfirmasi "Buang perubahan?". **Hapus**: dialog "Hapus mahasiswa *Nama (NIM)*? Akun login juga akan dihapus. Tindakan ini tidak dapat dibatalkan." Tombol danger "Hapus" |
| 8. Loading | Skeleton 10 baris; saat filter berubah, tabel lama diredupkan (opacity 60%) + progress tipis di atas tabel, bukan skeleton penuh |
| 9. Empty state | Belum ada data: ikon `GraduationCap`, "Belum ada data mahasiswa", tombol "Tambah Mahasiswa". Hasil pencarian kosong: "Tidak ada mahasiswa yang cocok dengan pencarian." + tombol "Reset filter" |
| 10. Berhasil/Gagal | Tambah/edit berhasil → modal tertutup, toast sukses "Mahasiswa *Nama* berhasil disimpan.", baris baru disorot ivory 2 detik. `409` duplikat → error di field NIM/Email ("NIM sudah terdaftar."), modal tetap terbuka. Hapus `409` (punya KRS) → dialog berubah menjadi pesan: "Mahasiswa ini memiliki riwayat KRS sehingga tidak dapat dihapus. Ubah status menjadi Nonaktif?" dengan tombol "Ubah ke Nonaktif" (membuka form edit dengan status terpilih) |
| 11. Validasi | NIM: wajib, 8–12 digit angka. Nama: wajib, ≤ 100 karakter, tidak hanya spasi. Email: wajib, format email, ≤ 100, otomatis huruf kecil. Program Studi: wajib (pilihan tetap). Angkatan: wajib, 2000–tahun berjalan. Status: AKTIF/CUTI/LULUS/NONAKTIF. Password awal: wajib saat tambah, min. 8 karakter [ASUMSI A-014], konfirmasi harus sama |
| 12. Responsif | Desktop: tabel penuh. Tablet: kolom Angkatan digabung ke bawah Program Studi. Mobile: tabel → **list kartu** (NIM tebal + badge status, nama, prodi · angkatan; menu `MoreVertical` berisi Detail/Edit/Hapus); filter di bottom sheet "Filter"; modal form menjadi layar penuh |

#### P-12 Detail Mahasiswa

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Melihat profil lengkap mahasiswa beserta ringkasan KRS dan nilai (FR-015) |
| 2. Akses | Admin (mahasiswa lain tidak memiliki akses ke rute ini; mahasiswa melihat dirinya di P-30/P-40) |
| 3. Layout | Breadcrumb "Mahasiswa / Nama" → kartu profil (avatar inisial, nama, NIM, badge status, prodi, angkatan, email, status akun) dengan tombol "Edit" → tab **Riwayat KRS** · **Nilai** |
| 4. Komponen | Kartu profil, Tabs, C-05 Data Table, C-14 Badge, C-15 Empty State |
| 5. Informasi | `mahasiswa.*`, `users.email`, `users.is_active`; tab KRS: periode, status, jumlah MK, total SKS (link ke P-16); tab Nilai: data seperti P-34 |
| 6. Aksi | Edit (modal sama dengan P-11), Kembali, buka KRS |
| 7. Interaksi | Tab disimpan di query string (`?tab=nilai`) |
| 8. Loading | Skeleton kartu profil + tabel |
| 9. Empty state | Tab KRS kosong: "Mahasiswa belum pernah mengisi KRS." Tab Nilai kosong: "Belum ada nilai." |
| 10. Berhasil/Gagal | ID tidak ditemukan → state 404 (P-03) di area konten |
| 11. Validasi | Lihat P-11 untuk form edit |
| 12. Responsif | Kartu profil bertumpuk vertikal di mobile; tab dapat digulir horizontal |

#### P-13 Manajemen Dosen

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | CRUD dan pencarian dosen (FR-021–FR-025) |
| 2. Akses | Admin |
| 3. Layout | Sama dengan P-11: header + "+ Tambah Dosen", toolbar (search NIDN/nama), tabel, pagination. Detail dibuka sebagai **drawer kanan** 480 px (N-06) |
| 4. Komponen | C-06, C-05, C-08, C-11 (form), C-12, C-13, Drawer (varian C-11) |
| 5. Informasi | NIDN · Nama · Email · Jumlah MK Diampu · Aksi. Drawer: profil + daftar MK diampu (kode, nama, SKS, semester) |
| 6. Aksi | Tambah, Detail (drawer), Edit, Hapus |
| 7. Interaksi | Form: NIDN, Nama Lengkap (termasuk gelar), Email, Password Awal + Konfirmasi (tambah saja). Hapus dosen yang masih mengampu → `409`: "Dosen masih mengampu *n* mata kuliah. Ganti dosen pengampu terlebih dahulu." dengan tautan ke P-14 terfilter dosen tersebut |
| 8. Loading | Skeleton tabel; skeleton isi drawer |
| 9. Empty state | "Belum ada data dosen" + tombol tambah; pencarian kosong seperti P-11 |
| 10. Berhasil/Gagal | Seperti P-11; duplikat NIDN/email → error field |
| 11. Validasi | NIDN wajib, tepat 10 digit angka. Nama wajib ≤ 100. Email wajib, format, huruf kecil. Password min. 8 + konfirmasi |
| 12. Responsif | Mobile: list kartu; drawer menjadi layar penuh |

#### P-14 Manajemen Mata Kuliah

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | CRUD mata kuliah, termasuk SKS, semester, dan dosen pengampu (FR-026–FR-029) |
| 2. Akses | Admin |
| 3. Layout | Header + "+ Tambah Mata Kuliah"; toolbar: search kode/nama, filter Semester (1–8), filter Dosen; tabel; pagination |
| 4. Komponen | C-06, C-07, C-05, C-08, C-11, C-12, C-13, C-10 Select Input (dosen, dengan pencarian sederhana) |
| 5. Informasi | Kode · Nama Mata Kuliah · SKS (rata kanan) · Semester · Dosen Pengampu · Aksi |
| 6. Aksi | Tambah, Edit, Hapus |
| 7. Interaksi | Form: Kode (otomatis kapital), Nama, SKS (stepper 1–6), Semester (select 1–8), Dosen Pengampu (select dari `GET /api/dosen`). Edit SKS menampilkan catatan kecil: "Perubahan SKS tidak mengubah SKS pada KRS yang sudah tercatat." [ASUMSI A-017]. Hapus MK yang sudah diambil → `409`: "Mata kuliah sudah tercantum pada KRS mahasiswa dan tidak dapat dihapus." |
| 8. Loading | Skeleton tabel; select dosen menampilkan "Memuat dosen…" |
| 9. Empty state | "Belum ada mata kuliah"; bila belum ada dosen sama sekali, tombol tambah MK dinonaktifkan dengan tooltip "Tambahkan dosen terlebih dahulu" |
| 10. Berhasil/Gagal | Toast sukses; kode duplikat → error field "Kode mata kuliah sudah digunakan." |
| 11. Validasi | Kode wajib, pola 2–4 huruf + 3–4 angka (mis. INF301). Nama wajib ≤ 100. SKS wajib 1–6. Semester wajib 1–8. Dosen wajib |
| 12. Responsif | Mobile: kartu (kode + SKS di baris atas, nama, "Smt 3 · Nama dosen") |

#### P-15 Manajemen KRS (Daftar)

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Melihat seluruh KRS dan menemukan KRS yang perlu diproses (FR-038) |
| 2. Akses | Admin |
| 3. Layout | Header (eyebrow `AKADEMIK`, judul "Kartu Rencana Studi") → **tab status** (Semua · Diajukan (5) · Disetujui · Ditolak · Draft) → toolbar (search NIM/nama, filter Periode, filter Program Studi) → tabel → pagination |
| 4. Komponen | Tabs dengan hitungan, C-06, C-07, C-05, C-14, C-08 |
| 5. Informasi | NIM · Nama · Program Studi · Periode · Total SKS · Status · Diajukan · Aksi |
| 6. Aksi | Klik baris atau "Tinjau" → P-16 |
| 7. Interaksi | Tab default **Diajukan** bila ada KRS menunggu, selain itu Semua. Periode default = periode aktif |
| 8. Loading | Skeleton tabel; angka di tab berupa skeleton kecil |
| 9. Empty state | Tab Diajukan kosong: "Tidak ada KRS yang menunggu persetujuan." Tab lain: "Belum ada KRS dengan status ini pada periode terpilih." |
| 10. Berhasil/Gagal | Error state dengan "Coba lagi" |
| 11. Validasi | Tidak ada form |
| 12. Responsif | Tab menjadi select di mobile; tabel menjadi kartu (nama + badge, NIM, periode · SKS) |

#### P-16 Detail dan Proses KRS

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Meninjau rincian KRS dan menyetujui/menolak (FR-035, FR-039) |
| 2. Akses | Admin |
| 3. Layout | Breadcrumb "KRS / NIM" → kartu ringkasan (mahasiswa, prodi, periode, badge status, tanggal pengajuan, total SKS dengan SKS Meter) → tabel mata kuliah → **panel keputusan** (hanya bila DIAJUKAN) menempel di bawah (sticky) → riwayat proses (diproses oleh, waktu, catatan) |
| 4. Komponen | Kartu ringkasan, C-16 SKS Meter, C-05 Table, Button primer "Setujui", Button danger-outline "Tolak", C-12 Confirmation Dialog, Textarea catatan |
| 5. Informasi | `krs.*`, `mahasiswa.nim/nama/program_studi`, detail: kode, nama MK, SKS diambil, dosen; `diproses_oleh` (email admin), `diproses_at`, `catatan` |
| 6. Aksi | Setujui; Tolak (wajib catatan); Kembali |
| 7. Interaksi | **Setujui** → dialog "Setujui KRS *Nama* (x SKS)?" → `PATCH status=DISETUJUI`. **Tolak** → dialog berisi textarea "Alasan penolakan" (wajib) → `PATCH status=DITOLAK, catatan`. Setelah berhasil, panel keputusan hilang, badge berubah, riwayat proses terisi |
| 8. Loading | Skeleton; tombol dialog "Memproses…" |
| 9. Empty state | KRS tanpa MK (DRAFT kosong) → "Belum ada mata kuliah dipilih." |
| 10. Berhasil/Gagal | Sukses → toast "KRS disetujui." / "KRS ditolak." `409` (sudah diproses admin lain/berubah) → toast error "KRS ini sudah diproses atau statusnya berubah." lalu data dimuat ulang |
| 11. Validasi | Catatan penolakan wajib, tidak hanya spasi, maks. 500 karakter [ASUMSI-D-04] |
| 12. Responsif | Panel keputusan menjadi bar bawah tetap (2 tombol sama lebar) di mobile; tabel MK menjadi list |

Status selain DIAJUKAN menampilkan banner informasi (bukan tombol): DRAFT "Mahasiswa belum mengajukan KRS ini."; DISETUJUI/DITOLAK "Diproses oleh … pada …".

#### P-17 Data Nilai (Read-only)

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Admin melihat seluruh nilai untuk pemantauan (FR-048) |
| 2. Akses | Admin (tanpa aksi edit [ASUMSI A-011]) |
| 3. Layout | Header + catatan kecil `Info`: "Nilai diinput dan diperbarui oleh dosen pengampu." → toolbar (Periode, Mata Kuliah, Program Studi, search NIM/nama) → tabel → pagination |
| 4. Komponen | C-07, C-06, C-05, Grade Chip (C-14 varian), C-08 |
| 5. Informasi | Periode · NIM · Nama · Kode MK · Mata Kuliah · SKS · Nilai Angka · Huruf · Dinilai oleh |
| 6. Aksi | Filter, cari, buka detail mahasiswa (klik NIM → P-12) |
| 7. Interaksi | Toggle "Tampilkan yang belum dinilai" (default mati) |
| 8–10 | Skeleton; empty "Belum ada nilai untuk filter ini."; error state |
| 11. Validasi | — |
| 12. Responsif | Tabel digulir horizontal dengan kolom NIM tetap (*sticky*) di mobile |

#### P-18 Manajemen Pengguna

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Melihat akun, mengaktifkan/menonaktifkan, dan mereset password (FR-012–FR-013) |
| 2. Akses | Admin |
| 3. Layout | Header (eyebrow `SISTEM`, judul "Pengguna") → toolbar (search email, filter Role, filter Status Akun) → tabel → pagination |
| 4. Komponen | C-05, C-06, C-07, Toggle switch, C-11 Modal reset password, C-12, Role Badge |
| 5. Informasi | Email · Nama (dari mahasiswa/dosen; "Administrator" untuk admin, N-01) · Role · Status Akun · Dibuat |
| 6. Aksi | Aktifkan/Nonaktifkan (toggle), Reset Password (`KeyRound`) |
| 7. Interaksi | Toggle → dialog konfirmasi "Nonaktifkan akun *email*? Pengguna tidak dapat masuk sampai diaktifkan kembali." Toggle pada baris akun sendiri **dinonaktifkan** dengan tooltip "Anda tidak dapat menonaktifkan akun sendiri." Reset → modal: Password Baru + Konfirmasi + tombol tampil/sembunyi |
| 8–9 | Skeleton; empty "Tidak ada akun yang cocok." |
| 10. Berhasil/Gagal | Toast "Akun dinonaktifkan." / "Password berhasil direset." Gagal → toggle kembali ke posisi semula + toast error |
| 11. Validasi | Password baru min. 8 karakter, konfirmasi sama |
| 12. Responsif | Kartu di mobile; toggle tetap terlihat di kanan kartu |

Pembuatan akun dosen/mahasiswa tidak dilakukan di sini, tetapi melalui P-11/P-13 (akun dibuat bersama data profil, FR-016, FR-022).

#### P-19 Laporan Akademik

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Menampilkan rekap mahasiswa, mata kuliah (dan peserta), KRS, dan nilai (FR-049–FR-054) |
| 2. Akses | Admin |
| 3. Layout | Header (eyebrow `LAPORAN`, judul "Laporan Akademik") → tab rute: **Mahasiswa · Mata Kuliah · KRS · Nilai** (`/admin/laporan/[jenis]`) → filter bar → baris kartu ringkasan → tabel rekap |
| 4. Komponen | Tabs, C-07, C-04 (versi kecil), C-05, bar proporsional di dalam sel tabel, Drawer peserta |
| 5. Informasi | **Mahasiswa**: total, per status, tabel per prodi × angkatan. **Mata Kuliah**: kode, nama, SKS, dosen, jumlah peserta (bar) — klik baris membuka drawer **Peserta** (FR-051). **KRS**: jumlah per status, per prodi, rata-rata SKS. **Nilai**: per MK: peserta, dinilai, rata-rata, min, max, distribusi A/B/C/D-E (bar bertumpuk kecil) |
| 6. Aksi | Ganti tab, atur filter (Periode, Program Studi, Angkatan, Mata Kuliah), Reset filter, buka drawer peserta |
| 7. Interaksi | Filter langsung memuat ulang (tanpa tombol "Terapkan") dan tersimpan di URL |
| 8. Loading | Skeleton kartu + tabel |
| 9. Empty state | "Tidak ada data untuk filter ini." + Reset filter |
| 10. Berhasil/Gagal | Error state "Laporan gagal dimuat." + Coba lagi |
| 11. Validasi | Kombinasi filter tidak valid tidak mungkin dipilih karena opsi berasal dari data |
| 12. Responsif | Tabel digulir horizontal; kartu ringkasan 2 kolom di mobile; drawer menjadi layar penuh |

Ekspor PDF/Excel **tidak** disediakan (PRD §4.3).

---

### 13.2 Area Dosen

#### P-20 Dashboard Dosen

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Ringkasan mata kuliah diampu dan progres penilaian (FR-010) |
| 2. Akses | Dosen |
| 3. Layout | Lihat §10 |
| 4. Komponen | C-04 ×3, kartu MK dengan progress bar, Button |
| 5. Informasi | Jumlah MK, total peserta, belum dinilai; per MK: kode, nama, SKS, semester, peserta, dinilai |
| 6. Aksi | "Kelola Nilai" → P-22 |
| 7. Interaksi | Kartu MK dengan peserta belum dinilai menampilkan badge "x belum dinilai" (warning) |
| 8. Loading | Skeleton kartu |
| 9. Empty state | Tidak mengampu MK: ikon `BookOpen`, "Anda belum ditetapkan sebagai pengampu mata kuliah. Hubungi bagian akademik." MK tanpa peserta: "Belum ada peserta pada periode ini." |
| 10–11 | Error state; tanpa form |
| 12. Responsif | Kartu MK 3 kolom (desktop) → 2 (tablet) → 1 (mobile) |

#### P-21 Mata Kuliah Saya

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Daftar mata kuliah yang diampu (FR-030) |
| 2. Akses | Dosen (hanya MK dengan `dosen_id` = dosen sesi) |
| 3. Layout | Header → filter Periode (default aktif) → tabel |
| 4. Komponen | C-07, C-05, Badge |
| 5. Informasi | Kode · Nama · SKS · Semester · Peserta · Sudah Dinilai · Aksi |
| 6. Aksi | "Peserta & Nilai" → P-22 |
| 7–11 | Skeleton; empty seperti P-20; error state; tanpa form |
| 12. Responsif | Kartu di mobile |

#### P-22 Detail Mata Kuliah — Peserta & Input Nilai

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Melihat peserta MK (melalui KRS disetujui) dan menginput/memperbarui nilai (FR-040–FR-044) |
| 2. Akses | Dosen pengampu MK tersebut; MK lain → P-02 |
| 3. Layout | Breadcrumb "Mata Kuliah Saya / INF301" → kartu info MK (kode, nama, SKS, semester, periode select) + ringkasan (peserta, dinilai, rata-rata) → toolbar (search NIM/nama, filter "Belum dinilai") → **tabel input nilai** → **save bar** menempel di bawah saat ada perubahan |
| 4. Komponen | C-05 Table dengan sel input angka, Grade Chip, C-06, toggle filter, Save bar (Button primer "Simpan Nilai (n)" + ghost "Batalkan"), C-12, C-13 |
| 5. Informasi (kolom) | No · NIM · Nama · Program Studi · **Nilai Angka** (input) · Huruf · Status ("Tersimpan" / "Belum dinilai" / "Diubah") · Terakhir diperbarui |
| 6. Aksi | Ketik nilai, Simpan semua perubahan, Batalkan perubahan, ganti periode |
| 7. Interaksi | Input angka lebar 96 px, rata kanan, `inputmode="decimal"`. **Enter** atau **↓** pindah ke baris berikutnya. Baris berubah ditandai garis kiri emas 2 px + status "Diubah". Huruf pratinjau muncul langsung (N-02). Simpan: nilai baru dikirim dengan `POST /api/nilai` (batch), nilai yang diubah dengan `PUT /api/nilai/[id]` per baris; setelah respons, huruf resmi dari server menggantikan pratinjau. Meninggalkan halaman dengan perubahan belum disimpan → dialog "Ada nilai yang belum disimpan. Tinggalkan halaman?" |
| 8. Loading | Skeleton tabel; tombol "Menyimpan…"; input dikunci selama menyimpan |
| 9. Empty state | "Belum ada peserta pada periode ini. Peserta muncul setelah KRS mahasiswa disetujui." |
| 10. Berhasil/Gagal | Berhasil → toast "n nilai tersimpan.", status baris "Tersimpan". Batch POST gagal sebagian → tidak ada yang tersimpan (transaksi, PRD #30); baris bermasalah diberi error inline. `403`/`409` → toast "Nilai tidak dapat disimpan: KRS belum disetujui atau Anda bukan pengampu." |
| 11. Validasi | Angka 0–100, maksimal 2 desimal; koma atau titik diterima lalu dinormalisasi; kosong = tidak dikirim (tidak menghapus nilai yang ada — penghapusan nilai tidak tersedia, PRD §12.2) |
| 12. Responsif | Tablet: kolom Prodi & Terakhir diperbarui disembunyikan. Mobile: list kartu per peserta (nama, NIM, input nilai besar 48 px, huruf); save bar tetap di bawah layar |

#### P-23 Rekap Nilai

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Rekap nilai per mata kuliah yang diampu (FR-047, FR-053) |
| 2. Akses | Dosen (otomatis terbatas MK diampu) |
| 3. Layout | Header → filter Periode & Mata Kuliah → kartu per MK: ringkasan angka (peserta, dinilai, rata-rata, terendah, tertinggi) + distribusi huruf (bar horizontal A, B+, B, C+, C, D, E) |
| 4. Komponen | C-07, C-04 kecil, bar distribusi (div proporsional + angka) |
| 5. Informasi | Dari `GET /api/laporan/nilai` |
| 6. Aksi | Filter; "Kelola Nilai" → P-22 |
| 7–11 | Skeleton; empty "Belum ada nilai untuk ditampilkan."; error state; tanpa form |
| 12. Responsif | Kartu satu kolom di mobile; bar tetap horizontal |

---

### 13.3 Area Mahasiswa

#### P-30 Dashboard Mahasiswa

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Identitas akademik, status KRS periode aktif, dan ringkasan nilai (FR-011) |
| 2. Akses | Mahasiswa (data milik sendiri) |
| 3. Layout | Lihat §11 |
| 4. Komponen | Kartu identitas, C-04, C-16 SKS Meter, kartu status KRS, tabel ringkas nilai |
| 5. Informasi | NIM, nama, prodi, angkatan, status; status KRS & total SKS; IPK/IP (bila FR-046); 5 nilai terbaru |
| 6. Aksi | CTA KRS sesuai status (§11), "Lihat KHS" |
| 7. Interaksi | — |
| 8. Loading | Skeleton per kartu |
| 9. Empty state | Belum ada nilai: "Nilai akan tampil setelah dosen menginput." |
| 10. Berhasil/Gagal | Error state per kartu (kegagalan satu kartu tidak menyembunyikan kartu lain) |
| 11. Validasi | — |
| 12. Responsif | Satu kolom di mobile dengan urutan: identitas → KRS → SKS/IPK → nilai |

#### P-31 Katalog Mata Kuliah

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Melihat daftar mata kuliah (FR-026, FR-031) |
| 2. Akses | Mahasiswa (read-only) |
| 3. Layout | Header → search kode/nama + filter Semester → grid kartu MK |
| 4. Komponen | C-06, C-07, kartu MK |
| 5. Informasi | Kode, nama, SKS, semester, dosen pengampu; label "Ada di KRS Anda" bila sudah dipilih |
| 6. Aksi | "Isi KRS" (header, bila KRS periode aktif DRAFT/belum ada) → P-32 |
| 7–11 | Skeleton kartu; empty "Tidak ada mata kuliah yang cocok."; error state; tanpa form |
| 12. Responsif | Grid 3 → 2 → 1 kolom |

Katalog sengaja **tidak** memuat tombol tambah ke KRS per kartu; pemilihan dilakukan di P-32 agar validasi SKS terpusat di satu layar.

#### P-32 Pengisian KRS

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Menyusun, menyimpan draft, mengajukan, dan merevisi KRS periode aktif (FR-031–FR-034, FR-037) |
| 2. Akses | Mahasiswa berstatus AKTIF (BR-020); status lain melihat state "tidak tersedia" |
| 3. Layout | Header ("KRS 2026/2027 Ganjil" + badge status) → **banner status** → dua kolom: kiri (2/3) **Daftar Mata Kuliah** dengan checkbox, search, filter semester; kanan (1/3, sticky) **Rencana Studi**: daftar MK terpilih, SKS Meter, total SKS, tombol "Simpan Draft" (sekunder) dan "Ajukan KRS" (primer) |
| 4. Komponen | Checkbox list/table, C-06, C-07, C-16 SKS Meter, Alert banner, C-12, C-13 |
| 5. Informasi | MK: kode, nama, SKS, semester, dosen. Ringkasan: jumlah MK, total SKS / 24, status, catatan penolakan |
| 6. Aksi | Pilih/hapus MK, Simpan Draft, Ajukan KRS, Revisi KRS (bila DITOLAK), Mulai Isi KRS (bila belum ada) |
| 7. Interaksi | **Belum ada KRS**: empty state dengan tombol "Mulai Isi KRS" → `POST /api/krs`. **DRAFT**: centang MK; total & meter diperbarui langsung; MK yang akan membuat total > 24 dinonaktifkan dengan tooltip "Melebihi batas 24 SKS (sisa x SKS)". Indikator "Perubahan belum disimpan". **Simpan Draft** → `PUT /api/krs/[id]` dengan daftar lengkap. **Ajukan KRS** → dialog berisi daftar MK & total SKS, "Setelah diajukan, KRS tidak dapat diubah sampai diproses." → simpan (bila ada perubahan) lalu `PATCH status=DIAJUKAN`. **DIAJUKAN/DISETUJUI**: seluruh checkbox tersembunyi, tampil tabel read-only. **DITOLAK**: banner merah berisi catatan admin + tombol "Revisi KRS" → `PATCH status=DRAFT` → kembali ke mode DRAFT |
| 8. Loading | Skeleton dua kolom; tombol "Menyimpan…"/"Mengajukan…" |
| 9. Empty state | Belum ada KRS (lihat 7). DRAFT tanpa pilihan: panel kanan "Belum ada mata kuliah dipilih." dan tombol Ajukan nonaktif |
| 10. Berhasil/Gagal | Simpan → toast "Draft KRS tersimpan." Ajukan → banner berubah "Menunggu persetujuan", toast sukses. `400` (SKS/duplikat/MK tidak ada) → alert di panel kanan dengan pesan server. `409` (status berubah) → toast + muat ulang. Mahasiswa tidak AKTIF → halaman menampilkan "Pengisian KRS tidak tersedia untuk status *Cuti*." |
| 11. Validasi | Minimal 1 MK untuk mengajukan; total ≤ 24 SKS [ASUMSI A-007]; satu MK satu kali (dijamin checkbox); validasi final tetap di server |
| 12. Responsif | Tablet: panel kanan pindah ke atas sebagai ringkasan ringkas. Mobile: list MK satu kolom; **bar ringkasan bawah tetap** ("3 MK · 10/24 SKS" + tombol "Tinjau") yang membuka bottom sheet Rencana Studi berisi tombol Simpan/Ajukan |

Banner per status:

| Status | Warna | Isi |
|---|---|---|
| DRAFT | Info | "KRS belum diajukan. Simpan dan ajukan sebelum batas waktu." [batas waktu: OQ-D04] |
| DIAJUKAN | Warning | "KRS diajukan pada 24 Agu 2026 dan menunggu persetujuan." |
| DISETUJUI | Success | "KRS disetujui pada 26 Agu 2026." |
| DITOLAK | Danger | "KRS ditolak: *catatan*." + tombol Revisi KRS |

#### P-33 Riwayat KRS

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Melihat KRS semua periode (FR-035, FR-036) |
| 2. Akses | Mahasiswa (milik sendiri) |
| 3. Layout | Header → daftar periode berbentuk **timeline vertikal** (periode terbaru di atas); setiap item: periode, badge status, jumlah MK, total SKS, tombol "Lihat rincian" |
| 4. Komponen | Timeline list (garis vertikal hairline + titik; titik emas untuk periode aktif), Accordion rincian (tabel MK), C-14 |
| 5. Informasi | `krs.tahun_akademik`, `semester_akademik`, `status`, total SKS, `tanggal_pengajuan`, `catatan`; rincian: kode, nama, SKS, dosen |
| 6. Aksi | Buka/tutup rincian; periode aktif berstatus DRAFT/DITOLAK → tautan ke P-32 |
| 7. Interaksi | Accordion memuat `GET /api/krs/[id]` saat pertama dibuka |
| 8. Loading | Skeleton 3 item timeline |
| 9. Empty state | "Belum ada riwayat KRS." + tombol "Isi KRS" (bila AKTIF) |
| 10–11 | Error state; tanpa form |
| 12. Responsif | Timeline tetap satu kolom; tabel rincian menjadi list |

#### P-34 Nilai / Kartu Hasil Studi

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Melihat nilai per periode (KHS) dan IP/IPK (FR-045, FR-046) |
| 2. Akses | Mahasiswa (milik sendiri) |
| 3. Layout | Header → kartu ringkasan (IPK, total SKS lulus, jumlah MK dinilai) → **selector periode** (tab/segmented) → **dokumen KHS**: kop (wordmark NUSADIKA, "Kartu Hasil Studi", nama, NIM, prodi, periode) → tabel nilai → footer IP periode |
| 4. Komponen | C-04, segmented control, tabel bergaya transkrip, Grade Chip |
| 5. Informasi | Kode · Mata Kuliah · SKS · Nilai Angka · Huruf · Bobot; IP periode; IPK. MK tanpa nilai: "Belum dinilai" (tidak dihitung dalam IP) |
| 6. Aksi | Ganti periode |
| 7. Interaksi | Hanya periode dengan KRS DISETUJUI yang muncul |
| 8. Loading | Skeleton dokumen |
| 9. Empty state | "Belum ada nilai. Nilai tampil setelah KRS disetujui dan dosen menginput nilai." |
| 10–11 | Error state; tanpa form |
| 12. Responsif | Kop menjadi bertumpuk; kolom Bobot disembunyikan di mobile (tetap terlihat di ringkasan IP) |

Cetak/unduh KHS tidak disediakan (bukan bagian PRD); lihat OQ-D05.

---

### 13.4 Halaman Bersama

#### P-40 Profil & Ganti Password

| Aspek | Spesifikasi |
|---|---|
| 1. Tujuan | Melihat profil dan mengganti password sendiri (FR-055, FR-008) |
| 2. Akses | Semua role; isi berbeda per role |
| 3. Layout | Dua kartu: **Profil** (read-only) dan **Keamanan** (form ganti password) |
| 4. Komponen | Description list (label–nilai), avatar inisial, Role Badge, C-09 Form Input password ×3, Button |
| 5. Informasi | Admin: "Administrator", email, role. Dosen: nama, NIDN, email, daftar MK diampu. Mahasiswa: nama, NIM, prodi, angkatan, status, email |
| 6. Aksi | Simpan password baru |
| 7. Interaksi | Catatan di kartu profil: "Perubahan data profil dilakukan oleh bagian akademik." [ASUMSI A-018]. Setelah password diganti, form dikosongkan |
| 8. Loading | Skeleton kartu profil; tombol "Menyimpan…" |
| 9. Empty state | Dosen tanpa MK: "Belum mengampu mata kuliah." |
| 10. Berhasil/Gagal | Sukses → toast "Password berhasil diganti." Password lama salah → error field "Password lama tidak sesuai." |
| 11. Validasi | Password lama wajib; baru min. 8 karakter dan berbeda dari lama; konfirmasi sama |
| 12. Responsif | Kartu bertumpuk di tablet/mobile |

---

## 14. Global UI Components

Semua komponen dibuat sendiri dengan Tailwind + Lucide React (tanpa library UI). Nama token mengacu pada §15.

| ID | Komponen | Fungsi | Tampilan | Perilaku |
|---|---|---|---|---|
| C-01 | **Sidebar** | Navigasi utama per role | Latar `navy-900`; logo di atas (logomark + wordmark ivory); label grup 11 px kapital `navy-300` tracking 0.12em; item 40 px tinggi, ikon 20 px + label 14 px `navy-200`; hover `navy-800`; **aktif**: latar `navy-800`, teks `ivory`, bilah emas 2 px di kiri; bagian bawah: avatar inisial + nama + role + tombol `LogOut` | Desktop tetap 264 px. Tablet: rail 72 px (hanya ikon, tooltip label), tombol `PanelLeft` membuka penuh sebagai overlay. Mobile: drawer dari kiri (lebar 288 px, backdrop navy 40%), tertutup saat menu dipilih, `Esc`, atau klik backdrop. `aria-current="page"` pada item aktif |
| C-02 | **Top Navbar** | Konteks halaman & akun | Tinggi 64 px, putih, border bawah hairline | Kiri: tombol menu (`Menu`, tablet/mobile) + breadcrumb. Kanan: chip periode aktif + C-19. Tetap (*sticky*) saat konten digulir |
| C-03 | **Breadcrumb** | Posisi halaman | 13 px; item sebelumnya `slate` dengan pemisah `ChevronRight` 14 px; item terakhir `navy-900` 500 | Item sebelumnya berupa tautan. Mobile: hanya tombol `ChevronLeft` + nama induk ("‹ Mahasiswa") |
| C-04 | **Statistic Card** | Angka ringkasan | Putih, radius 12, border hairline, padding 20–24; ikon 20 px dalam kotak 36 px `ivory-200`; label 13 px slate; angka Fraunces 32 px `navy-900` tabular; teks pendukung 12 px. Varian **accent**: garis emas 2 px di sisi atas | Bila dapat diklik: seluruh kartu tautan, hover border `navy-300`, fokus ring. Varian kecil (laporan): angka 24 px |
| C-05 | **Data Table** | Menampilkan data tabular | Wadah putih radius 12 border hairline; header `ivory-100`, 12 px kapital `slate` tracking 0.06em, tinggi 44 px; baris 56 px, border bawah hairline; teks 14 px; angka rata kanan `tabular-nums`; kolom aksi rata kanan berisi tombol ikon 32 px | Hover baris `ivory-50`. Header yang dapat diurutkan menampilkan `ArrowUpDown` → `ArrowUp`/`ArrowDown`. Baris dapat diklik hanya bila punya halaman detail. Mobile: berubah menjadi list kartu (daftar utama) atau scroll horizontal dengan kolom pertama sticky (laporan/nilai). Menggunakan elemen `<table>` semantik di desktop |
| C-06 | **Search Input** | Pencarian teks | Tinggi 40 px, ikon `Search` di kiri, placeholder `slate`, tombol `X` muncul bila terisi | Debounce 400 ms; `Esc` mengosongkan; mengubah `?q=` dan mengembalikan ke halaman 1 |
| C-07 | **Filter Dropdown** | Filter kategori | Tombol 40 px bergaris dengan label ("Program Studi: Semua") + `ChevronDown`; menu putih radius 8 shadow-md | Pilihan tunggal; filter aktif ditandai titik navy dan label berubah ("Program Studi: Sistem Informasi"); tombol "Reset" muncul bila ada filter aktif. Mobile: semua filter dikumpulkan dalam bottom sheet "Filter" (`SlidersHorizontal`) |
| C-08 | **Pagination** | Navigasi halaman data | Teks kiri "Menampilkan 1–10 dari 30"; kanan tombol `ChevronLeft`, nomor halaman (maks. 5 terlihat + elipsis), `ChevronRight`; halaman aktif `navy-900` teks putih | Mobile: hanya "Halaman 2 dari 3" + tombol sebelumnya/berikutnya. Tombol nonaktif di ujung |
| C-09 | **Form Input** | Input teks/angka/password | Label 13 px 500 `navy-900` di atas; tanda `*` untuk wajib; input 40 px (mobile 48 px), border `slate-400`, radius 8; teks bantuan 12 px slate di bawah; error: border `danger`, ikon `AlertCircle`, pesan 12 px `danger` | Fokus: ring 2 px `navy-700` + offset 2 px. Password memiliki tombol `Eye`/`EyeOff`. Angka memakai `inputmode` sesuai (numeric/decimal). Error ditautkan via `aria-describedby` |
| C-10 | **Select Input** | Pilihan dari daftar | Sama dengan input + `ChevronDown`; untuk daftar panjang (dosen) tersedia kolom pencarian di dalam menu | Memakai `<select>` native untuk daftar pendek (prodi, semester, status) agar ramah mobile; menu kustom ber-search untuk dosen |
| C-11 | **Modal Dialog** | Form tambah/edit, reset password | Backdrop navy 40%; panel putih radius 16, shadow-lg, lebar 480/560/720; header (judul serif 20 px + `X`), body ber-scroll, footer tombol rata kanan | Fokus terkunci di modal; `Esc` menutup (dengan konfirmasi bila form berubah); fokus kembali ke pemicu saat ditutup. Mobile: layar penuh dengan footer tetap. Varian **Drawer** (kanan, 480 px) untuk detail dosen dan peserta laporan |
| C-12 | **Confirmation Dialog** | Konfirmasi aksi permanen | Modal 420 px; ikon dalam lingkaran (danger `Trash2`/warning `AlertTriangle`/info `Send`); judul; deskripsi menyebut objek (nama/NIM); tombol "Batal" (sekunder) + aksi (danger/primer) | Fokus awal pada "Batal" untuk aksi destruktif; tombol aksi menampilkan spinner saat proses; dialog tetap terbuka bila gagal dan menampilkan pesan error |
| C-13 | **Toast Notification** | Umpan balik singkat | Putih, radius 12, shadow-md, garis kiri 3 px warna status, ikon status, judul 14 px 600 + pesan 13 px, tombol `X` | Sukses/info hilang 4 detik (jeda saat hover); error tetap sampai ditutup. Maks. 3 bertumpuk. Region `aria-live="polite"` (sukses) / `assertive` (error) |
| C-14 | **Status Badge** | Status berlabel | Pill tinggi 24 px, 12 px 500, titik 6 px di kiri, latar tint + teks gelap warna status (§15.8) | Selalu berisi teks (bukan warna saja). Varian: KRS, mahasiswa, akun, role, **Grade Chip** (huruf nilai) |
| C-15 | **Empty State** | Saat data kosong | Di tengah area: ikon 32 px dalam lingkaran 64 px `ivory-200`, judul 16 px 600, deskripsi 14 px slate (maks. 2 baris), tombol aksi opsional | Dua varian: "belum ada data" (dengan aksi buat) dan "hasil filter kosong" (dengan Reset filter) |
| C-16 | **SKS Meter** | Visual total SKS vs batas | 24 segmen 8×6 px (gap 2 px) [ASUMSI A-007]; terisi `navy-900`, kosong `ivory-300` (dekoratif; informasi utama ada pada label angka); label "10 / 24 SKS" | Segmen berlebih ditampilkan `danger` (hanya terjadi bila data server melebihi batas). `role="meter"` dengan `aria-valuenow/max` |
| C-17 | **Error State** | Gagal memuat data | Seperti empty state dengan ikon `AlertTriangle` warna danger, judul "Data gagal dimuat", deskripsi umum, tombol "Coba lagi" | Tidak menampilkan detail teknis; tombol memicu ulang request |
| C-18 | **Loading Skeleton** | Penanda memuat | Blok `ivory-200` radius 6 dengan animasi *pulse* lembut | Bentuk meniru konten akhir (baris tabel, kartu). Dinonaktifkan animasinya bila `prefers-reduced-motion`. Untuk aksi tombol dipakai spinner `Loader2` |
| C-19 | **Profile Dropdown** | Akun & keluar | Tombol avatar inisial 32 px (navy, teks ivory) + nama (desktop) + `ChevronDown`; menu 240 px: nama, email, Role Badge, garis, "Profil" (`CircleUser`), "Ganti Password" (`KeyRound`), garis, "Keluar" (`LogOut`, warna danger) | Navigasi keyboard (panah atas/bawah, `Esc`). "Keluar" → `POST /api/auth/logout` → P-01 dengan toast "Anda telah keluar." |

---

## 15. Design System

### 15.1 Color Tokens

**Brand & netral**

| Token | Hex | Penggunaan |
|---|---|---|
| `navy-900` | `#101B2C` | Brand utama, sidebar, teks judul, tombol primer |
| `navy-800` | `#1A2840` | Hover tombol primer, item sidebar aktif/hover |
| `navy-700` | `#26364F` | Ring fokus di latar terang |
| `navy-300` | `#A9B3C2` | Label grup sidebar, border hover kartu |
| `navy-200` | `#C9D0DA` | Teks menu sidebar non-aktif |
| `ivory` | `#F5F2EB` | Latar aplikasi |
| `ivory-50` | `#FAF8F4` | Hover baris tabel |
| `ivory-100` | `#F0ECE3` | Header tabel |
| `ivory-200` | `#E9E3D7` | Skeleton, lingkaran ikon, track progress |
| `ivory-300` | `#DCD4C4` | Segmen kosong SKS Meter |
| `gold` | `#D6BB82` | Aksen: bilah aktif, garis judul, fokus di latar navy |
| `gold-700` | `#8C6D2F` | Teks bernuansa emas di latar terang (chip periode) |
| `white` | `#FFFFFF` | Permukaan |
| `slate` | `#536174` | Teks sekunder, ikon |
| `slate-400` | `#7D8796` | Border input (3.63:1 di putih, memenuhi ≥ 3:1 untuk komponen UI); tidak untuk teks |
| `border-hairline` | `#E4DED2` | Garis pemisah dekoratif, border kartu |

**Semantik** (teks di atas latar tint; semua ≥ 5:1)

| Status | Teks / ikon | Latar tint | Kontras |
|---|---|---|---|
| `success` | `#2F6B4F` | `#E6F0EA` | 5.40:1 |
| `warning` | `#8A5A12` | `#F8EDD9` | 5.10:1 |
| `danger` | `#A23B3B` | `#F6E3E1` | 5.27:1 |
| `info` | `#2D5B88` | `#E3ECF5` | 5.93:1 |
| `neutral` | `#536174` | `#EEF0F3` | 5.52:1 |

Kontras teks utama: `navy-900` di atas ivory 15.46:1, di atas putih 17.28:1; `slate` di atas ivory 5.64:1, di atas putih 6.31:1.

### 15.2 Typography

| Peran | Font | Alasan |
|---|---|---|
| Display & judul | **Fraunces** (serif, variable) | Nuansa akademik/editorial yang elegan; tersedia di Google Fonts sehingga dapat dimuat lewat `next/font` tanpa file tambahan |
| UI & isi | **Plus Jakarta Sans** (sans-serif) | Sangat terbaca di ukuran kecil, modern, dan dirancang oleh desainer Indonesia — cocok dengan konteks kampus Indonesia |
| Angka | Plus Jakarta Sans dengan `tabular-nums` | NIM, SKS, nilai rata dan sejajar |

Fallback: `Georgia, serif` untuk Fraunces; `system-ui, sans-serif` untuk Plus Jakarta Sans.

### 15.3 Font Hierarchy, Size, Weight

| Token | Font | Size / line-height | Weight | Penggunaan |
|---|---|---|---|---|
| `display` | Fraunces | 40/48 (mobile 32/40) | 600 | Wordmark & judul login |
| `h1` | Fraunces | 28/36 (mobile 24/32) | 600 | Judul halaman |
| `h2` | Fraunces | 20/28 | 600 | Judul seksi, judul modal |
| `stat` | Fraunces | 32/40 | 600 | Angka statistik |
| `h3` | Plus Jakarta Sans | 16/24 | 600 | Judul kartu |
| `body` | Plus Jakarta Sans | 14/22 | 400 | Teks umum, sel tabel |
| `body-strong` | Plus Jakarta Sans | 14/22 | 600 | Nama di tabel, nilai penting |
| `small` | Plus Jakarta Sans | 13/20 | 400–500 | Label form, breadcrumb, deskripsi |
| `caption` | Plus Jakarta Sans | 12/16 | 500 | Teks bantuan, badge |
| `eyebrow` | Plus Jakarta Sans | 12/16, kapital, tracking 0.12em | 600 | Eyebrow halaman, header tabel (0.06em) |
| `input-mobile` | Plus Jakarta Sans | 16/24 | 400 | Input pada layar < 768 px |

Hanya bobot 400, 500, 600 yang dimuat (menghemat ukuran font).

### 15.4 Spacing Scale (basis 4 px)

| Token | px | Penggunaan umum |
|---|---|---|
| 1 | 4 | Jarak ikon–teks kecil |
| 2 | 8 | Gap dalam badge, antartombol ikon |
| 3 | 12 | Gap label–input, padding sel horizontal mobile |
| 4 | 16 | Padding sel tabel, padding halaman mobile |
| 5 | 20 | Padding kartu kecil |
| 6 | 24 | Padding kartu, jarak antarseksi mobile, padding halaman tablet |
| 8 | 32 | Jarak antarseksi desktop, padding halaman desktop |
| 10 | 40 | Padding halaman layar lebar (≥ 1280) |
| 12 | 48 | Jarak header halaman ke konten pada halaman kosong |
| 16 | 64 | Tinggi top navbar |

### 15.5 Border Radius

| Token | Nilai | Elemen |
|---|---|---|
| `radius-sm` | 6 px | Skeleton, chip kecil |
| `radius-md` | 8 px | Tombol, input, dropdown menu |
| `radius-lg` | 12 px | Kartu, tabel, toast |
| `radius-xl` | 16 px | Modal, drawer (sisi dalam) |
| `radius-full` | 9999 px | Badge, avatar |

### 15.6 Shadow

| Token | Nilai | Elemen |
|---|---|---|
| `shadow-xs` | `0 1px 2px rgba(16,27,44,0.06)` | Kartu, tabel |
| `shadow-sm` | `0 2px 8px rgba(16,27,44,0.06)` | Kartu hover, save bar |
| `shadow-md` | `0 8px 24px rgba(16,27,44,0.10)` | Dropdown, toast |
| `shadow-lg` | `0 16px 48px rgba(16,27,44,0.18)` | Modal, drawer |

Kedalaman utama berasal dari border hairline; bayangan hanya penguat.

### 15.7 Button Variants

| Varian | Tampilan | Penggunaan |
|---|---|---|
| **Primary** | Latar `navy-900`, teks putih; hover `navy-800`; aktif sedikit gelap | Satu aksi utama per layar (Simpan, Ajukan KRS, Setujui) |
| **Secondary** | Latar putih, border `slate-400`, teks `navy-900`; hover `ivory-50` | Aksi pendukung (Simpan Draft, Batal) |
| **Ghost** | Tanpa latar/border, teks `navy-900`; hover `ivory-100` | Tautan aksi ringan (Lihat semua, Reset) |
| **Danger** | Latar `danger`, teks putih | Konfirmasi hapus |
| **Danger outline** | Putih, border & teks `danger` | Tolak KRS (sebelum konfirmasi) |
| **Icon button** | 32 px (tabel) / 40 px, ikon `slate`, hover `ivory-100` | Aksi baris; wajib tooltip + `aria-label` |

| Ukuran | Tinggi | Padding horizontal | Teks |
|---|---|---|---|
| sm | 32 px | 12 px | 13 px |
| md (default) | 40 px | 16 px | 14 px |
| lg | 48 px | 20 px | 15 px (login, mobile) |

State: **disabled** opacity 50% + kursor *not-allowed* + alasan via tooltip bila relevan; **loading** spinner `Loader2` 16 px menggantikan ikon kiri, label berubah ("Menyimpan…"), tombol nonaktif. Target sentuh minimum 44×44 px di mobile.

### 15.8 Input Variants

| State | Border | Latar | Lainnya |
|---|---|---|---|
| Default | `slate-400` | putih | Placeholder `slate` (teks placeholder tetap ≥ 4.5:1) |
| Hover | `slate` | putih | — |
| Focus | `navy-700` + ring 2 px | putih | — |
| Error | `danger` | putih | Ikon & pesan danger |
| Disabled | `border-hairline` | `ivory-100` | Teks `slate` |
| Read-only | tanpa border | `ivory-50` | Untuk nilai turunan (total SKS, huruf) |

Jenis: teks, email, password (toggle tampil), angka (stepper untuk SKS), textarea (catatan penolakan, min. 3 baris), select native, select ber-search, checkbox (KRS), toggle switch (status akun).

### 15.9 Table Styles

| Elemen | Gaya |
|---|---|
| Wadah | Putih, radius 12, border hairline, shadow-xs, `overflow-x-auto` |
| Header | `ivory-100`, eyebrow 12 px `slate`, tinggi 44 px |
| Baris | 56 px (desktop) / 48 px (padat: input nilai), border bawah hairline |
| Kolom angka | Rata kanan, `tabular-nums` (SKS, nilai, total) |
| Kolom kode/NIM | `body-strong`, `tabular-nums` |
| Zebra | Tidak dipakai (hairline cukup) |
| Baris disorot | Latar `ivory-50` 2 detik setelah dibuat/diubah |
| Baris berubah (input nilai) | Garis kiri emas 2 px |
| Kolom sticky | Kolom pertama pada scroll horizontal mobile, dengan bayangan tepi kanan |

### 15.10 Badge / Status Variants

| Domain | Nilai (schema) | Label UI | Varian |
|---|---|---|---|
| Status KRS (`krs.status`) | DRAFT | Draft | neutral |
| | DIAJUKAN | Menunggu | warning |
| | DISETUJUI | Disetujui | success |
| | DITOLAK | Ditolak | danger |
| Status mahasiswa (`mahasiswa.status`) | AKTIF | Aktif | success |
| | CUTI | Cuti | warning |
| | LULUS | Lulus | info |
| | NONAKTIF | Nonaktif | neutral |
| Status akun (`users.is_active`) | true / false | Aktif / Nonaktif | success / neutral |
| Role (`users.role`) | ADMIN / DOSEN / MAHASISWA | Admin / Dosen / Mahasiswa | Admin: latar navy-900 teks gold; Dosen & Mahasiswa: outline navy |
| Grade Chip (`fn_nilai_huruf`) | A, B+, B | — | outline navy |
| | C+, C | — | neutral |
| | D, E | — | danger |
| Nilai kosong | — | Belum dinilai | teks `slate` miring tanpa badge |

### 15.11 Icon Guidelines (Lucide React)

- Satu sumber ikon: **lucide-react**. Stroke width **1.75**; ukuran 16 px (dalam tombol/badge), 20 px (menu, kartu), 32–40 px (empty/error state).
- Warna ikon mengikuti teks di sebelahnya; ikon dekoratif diberi `aria-hidden`.
- Ikon tanpa label teks wajib memiliki `aria-label` dan tooltip.

| Konsep | Ikon |
|---|---|
| Dashboard | `LayoutDashboard` |
| Mahasiswa | `GraduationCap` |
| Dosen | `Presentation` |
| Mata kuliah | `BookOpen` |
| KRS | `ClipboardList` |
| Riwayat | `History` |
| Nilai | `Award` |
| Laporan | `BarChart3` |
| Pengguna | `UserCog` |
| Profil / password / keluar | `CircleUser` / `KeyRound` / `LogOut` |
| Periode | `CalendarDays` |
| Tambah / edit / hapus / detail | `Plus` / `Pencil` / `Trash2` / `Eye` |
| Cari / filter / urut | `Search` / `SlidersHorizontal` / `ArrowUpDown` |
| Setujui / tolak / ajukan | `Check` / `X` / `Send` |
| Sukses / peringatan / error / info | `CheckCircle2` / `AlertTriangle` / `XCircle` / `Info` |
| Loading | `Loader2` (berputar) |
| 403 / 404 | `ShieldAlert` / `Compass` |
| Menu / panel | `Menu` / `PanelLeft` / `MoreVertical` |

### 15.12 Responsive Breakpoints

Menggunakan breakpoint bawaan Tailwind.

| Nama | Lebar | Kategori NUSADIKA |
|---|---|---|
| (default) | < 640 px | Mobile |
| `sm` | ≥ 640 px | Mobile lebar |
| `md` | ≥ 768 px | Tablet |
| `lg` | ≥ 1024 px | Desktop (sidebar tetap) |
| `xl` | ≥ 1280 px | Desktop lebar (padding 40 px) |
| `2xl` | ≥ 1536 px | Konten tetap maks. 1280 px, rata tengah |

---

## 16. User Flow Diagrams

### 16.1 Login Berdasarkan Role

```mermaid
flowchart TD
    A["Buka NUSADIKA"] --> B{"Sesi valid?"}
    B -->|Ya| R{"Role?"}
    B -->|Tidak| C["P-01 Login"]
    C --> D["Isi email dan password"]
    D --> E{"Validasi form lolos?"}
    E -->|Tidak| E1["Pesan error per field"] --> D
    E -->|Ya| F["POST /api/auth/login, tombol Memproses"]
    F --> G{"Respons"}
    G -->|401| G1["Alert: Email atau password salah"] --> D
    G -->|403| G2["Alert: Akun tidak aktif"] --> D
    G -->|200| R
    R -->|ADMIN| R1["P-10 Dashboard Admin"]
    R -->|DOSEN| R2["P-20 Dashboard Dosen"]
    R -->|MAHASISWA| R3["P-30 Dashboard Mahasiswa"]
```

### 16.2 Admin Menambahkan Data Mahasiswa

```mermaid
flowchart TD
    A["P-11 Mahasiswa"] --> B["Klik Tambah Mahasiswa"]
    B --> C["Modal form: NIM, nama, email, prodi, angkatan, status, password awal"]
    C --> D{"Validasi klien lolos?"}
    D -->|Tidak| D1["Error per field, fokus ke field pertama"] --> C
    D -->|Ya| E["POST /api/mahasiswa"]
    E --> F{"Respons"}
    F -->|"409 NIM/email duplikat"| F1["Error pada field terkait, modal tetap terbuka"] --> C
    F -->|"400 validasi server"| F2["Tampilkan pesan server per field"] --> C
    F -->|201| G["Modal tertutup, toast sukses"]
    G --> H["Tabel dimuat ulang, baris baru disorot"]
```

### 16.3 Admin Mengelola Dosen dan Mata Kuliah

```mermaid
flowchart TD
    A["Admin"] --> B{"Pilih menu"}
    B -->|Dosen| C["P-13 Dosen"]
    B -->|Mata Kuliah| M["P-14 Mata Kuliah"]
    C --> C1{"Aksi"}
    C1 -->|"Tambah/Edit"| C2["Form NIDN, nama, email"] --> C3{"Valid dan unik?"}
    C3 -->|Tidak| C4["Error field"] --> C2
    C3 -->|Ya| C5["Toast sukses"]
    C1 -->|Hapus| C6["Dialog konfirmasi"] --> C7{"Masih mengampu MK?"}
    C7 -->|Ya| C8["409: arahkan ganti pengampu di P-14"] --> M
    C7 -->|Tidak| C5
    M --> M1{"Aksi"}
    M1 -->|"Tambah/Edit"| M2["Form kode, nama, SKS 1-6, semester 1-8, dosen"] --> M3{"Valid dan kode unik?"}
    M3 -->|Tidak| M4["Error field"] --> M2
    M3 -->|Ya| M5["Toast sukses"]
    M1 -->|Hapus| M6["Dialog konfirmasi"] --> M7{"Sudah ada di KRS?"}
    M7 -->|Ya| M8["409: tidak dapat dihapus"]
    M7 -->|Tidak| M5
```

### 16.4 Mahasiswa Mengisi KRS

```mermaid
flowchart TD
    A["P-32 KRS Saya"] --> B{"Status mahasiswa AKTIF?"}
    B -->|Tidak| B1["State: pengisian KRS tidak tersedia"]
    B -->|Ya| C{"KRS periode aktif?"}
    C -->|Belum ada| C1["Klik Mulai Isi KRS, POST /api/krs"] --> D
    C -->|DRAFT| D["Mode pilih mata kuliah"]
    C -->|DITOLAK| C2["Banner catatan, klik Revisi KRS"] --> C3["PATCH status DRAFT"] --> D
    C -->|"DIAJUKAN / DISETUJUI"| C4["Tampilan read-only"]
    D --> E["Centang mata kuliah, SKS Meter diperbarui"]
    E --> F{"Total melebihi 24 SKS?"}
    F -->|Ya| F1["Checkbox lain dinonaktifkan dengan tooltip"] --> E
    F -->|Tidak| G{"Aksi"}
    G -->|Simpan Draft| H["PUT /api/krs/id"] --> H1["Toast Draft tersimpan"] --> E
    G -->|Ajukan KRS| I["Dialog konfirmasi daftar MK dan total SKS"]
    I -->|Batal| E
    I -->|Ajukan| J["Simpan perubahan lalu PATCH status DIAJUKAN"]
    J --> K["Lanjut ke validasi sistem 16.5"]
```

### 16.5 Sistem Memvalidasi Proses KRS

```mermaid
flowchart TD
    A["Request simpan atau ajukan KRS"] --> B["Server: BEGIN transaksi, kunci baris KRS"]
    B --> C{"KRS milik mahasiswa sesi dan status DRAFT?"}
    C -->|Tidak| X1["ROLLBACK, 409"] --> U1["UI: toast status berubah, muat ulang"]
    C -->|Ya| D{"Ada mata kuliah ganda?"}
    D -->|Ya| X2["ROLLBACK, 400"] --> U2["UI: alert di panel Rencana Studi"]
    D -->|Tidak| E{"Semua mata kuliah terdaftar?"}
    E -->|Tidak| X2
    E -->|Ya| F{"Total SKS 1 sampai 24?"}
    F -->|Tidak| X2
    F -->|Ya| G["Simpan detail KRS, ubah status bila diajukan"]
    G --> H["COMMIT"]
    H --> U3["UI: badge Menunggu, banner diajukan, toast sukses"]
    U3 --> I["Admin memproses di P-16"]
    I --> J{"Keputusan"}
    J -->|Setujui| K["Status DISETUJUI, MK muncul sebagai peserta di P-22"]
    J -->|"Tolak + catatan"| L["Status DITOLAK, mahasiswa melihat catatan di P-32"]
```

### 16.6 Dosen Mengelola Nilai

```mermaid
flowchart TD
    A["P-20 Dashboard Dosen"] --> B["Pilih mata kuliah, P-22"]
    B --> C{"Dosen pengampu MK ini?"}
    C -->|Tidak| C1["P-02 Akses ditolak"]
    C -->|Ya| D["Muat peserta dari KRS DISETUJUI"]
    D --> E{"Ada peserta?"}
    E -->|Tidak| E1["Empty state"]
    E -->|Ya| F["Ketik nilai angka, pratinjau huruf"]
    F --> G{"0 sampai 100, maks 2 desimal?"}
    G -->|Tidak| G1["Error inline pada sel"] --> F
    G -->|Ya| H["Baris ditandai Diubah, save bar muncul"]
    H --> I["Klik Simpan Nilai"]
    I --> J["POST nilai baru, PUT nilai yang diubah"]
    J --> K{"Respons"}
    K -->|Berhasil| L["Status Tersimpan, huruf resmi dari server, toast"]
    K -->|"403/409"| M["Toast: KRS belum disetujui atau bukan pengampu"]
    K -->|400| N["Error inline pada baris terkait"] --> F
```

### 16.7 Mahasiswa Melihat Hasil Nilai

```mermaid
flowchart TD
    A["P-30 Dashboard"] --> B["Klik Lihat KHS"]
    B --> C["P-34 GET /api/nilai milik sendiri"]
    C --> D{"Ada KRS DISETUJUI?"}
    D -->|Tidak| D1["Empty state: belum ada nilai"]
    D -->|Ya| E["Pilih periode"]
    E --> F["Dokumen KHS: kode, MK, SKS, angka, huruf, bobot"]
    F --> G{"Semua MK sudah dinilai?"}
    G -->|Belum| G1["Baris Belum dinilai, tidak dihitung dalam IP"]
    G -->|Sudah| H["IP periode dan IPK ditampilkan"]
    G1 --> H
```

### 16.8 Admin Melihat Laporan Akademik

```mermaid
flowchart TD
    A["P-19 Laporan Akademik"] --> B{"Pilih tab"}
    B -->|Mahasiswa| C1["Rekap per prodi, angkatan, status"]
    B -->|Mata Kuliah| C2["Jumlah peserta per MK"]
    B -->|KRS| C3["KRS per status dan prodi"]
    B -->|Nilai| C4["Rata-rata, min, max, distribusi huruf"]
    C1 --> D["Atur filter, URL diperbarui"]
    C2 --> D
    C3 --> D
    C4 --> D
    D --> E{"Respons"}
    E -->|Gagal| E1["Error state, Coba lagi"]
    E -->|Kosong| E2["Empty state, Reset filter"]
    E -->|Ada data| F["Kartu ringkasan dan tabel rekap"]
    F --> G{"Klik baris di tab Mata Kuliah?"}
    G -->|Ya| H["Drawer peserta mata kuliah"]
```

---

## 17. Responsive Design

### 17.1 Perilaku per Ukuran Layar

| Aspek | Desktop (≥ 1024 px) | Tablet (768–1023 px) | Mobile (< 768 px) |
|---|---|---|---|
| Sidebar | Tetap 264 px | Rail ikon 72 px + tombol `PanelLeft` membuka penuh (overlay) | Tersembunyi; drawer dari tombol `Menu` di top navbar |
| Top navbar | Breadcrumb lengkap, chip periode, nama + avatar | Breadcrumb lengkap, chip periode, avatar | Tombol menu, judul singkat/"‹ Induk", avatar; chip periode pindah ke bawah judul halaman |
| Padding konten | 32 px (40 px ≥ 1280) | 24 px | 16 px |
| Page header | Judul kiri, aksi kanan | Sama | Aksi pindah ke bawah judul; tombol primer lebar penuh |
| Kartu statistik | 4 kolom (Admin), 3 kolom (Dosen) | 2 kolom | 2 kolom ringkas (tanpa ikon) |
| Data table daftar utama | Tabel penuh | Tabel; kolom sekunder digabung/disembunyikan | **List kartu** + menu `MoreVertical` |
| Tabel laporan / nilai admin | Tabel penuh | Scroll horizontal | Scroll horizontal, kolom pertama sticky |
| Filter | Dropdown sebaris di toolbar | Sebaris (membungkus ke baris kedua bila perlu) | Tombol "Filter (n)" membuka bottom sheet |
| Modal form | Dialog tengah 560 px | Dialog tengah | Layar penuh, footer tetap |
| Drawer | Panel kanan 480 px | Panel kanan 480 px | Layar penuh |
| KRS (P-32) | Dua kolom, panel Rencana Studi sticky | Ringkasan di atas daftar MK | Bar ringkasan bawah tetap + bottom sheet |
| Input nilai (P-22) | Tabel dengan input per sel | Tabel, kolom sekunder disembunyikan | Kartu per peserta, input 48 px |
| Toast | Kanan bawah | Kanan bawah | Atas tengah, lebar penuh − 32 px |

### 17.2 Prinsip

1. Tidak ada fitur yang hanya tersedia di desktop; semua aksi CRUD, KRS, dan input nilai dapat dilakukan di mobile.
2. Target sentuh minimal 44×44 px pada mobile; jarak antar-target ≥ 8 px.
3. Konten tidak boleh menggulir horizontal di level halaman; hanya tabel yang boleh (di dalam wadahnya sendiri).
4. Uji minimal pada lebar 360, 768, 1024, dan 1440 px (NFR-009).

---

## 18. Interaction and Feedback States

### 18.1 Matriks State

| State | Indikator | Contoh |
|---|---|---|
| **Idle** | Tampilan normal | — |
| **Loading awal** | C-18 Skeleton berbentuk konten | Tabel 10 baris skeleton |
| **Loading ulang** (filter/halaman) | Konten lama diredupkan 60% + garis progres tipis navy di atas wadah | Ganti filter prodi |
| **Mengirim** | Tombol spinner + label progresif, input terkunci | "Menyimpan…" |
| **Berhasil** | Toast sukses + perubahan terlihat (baris disorot, badge berubah) | "KRS disetujui." |
| **Gagal validasi** | Error per field, fokus ke field error pertama | "NIM harus 8–12 digit angka." |
| **Gagal bisnis** (`409`) | Pesan kontekstual di dialog/field + saran | "Mahasiswa memiliki riwayat KRS…" |
| **Gagal sistem** (`500`/jaringan) | Toast error (aksi) atau C-17 Error State (muat data) | "Terjadi kesalahan. Coba lagi." |
| **Kosong** | C-15 Empty State | "Belum ada data dosen" |
| **Tidak berwenang** | Redirect P-02 | — |
| **Belum tersimpan** | Indikator "Perubahan belum disimpan" + dialog saat keluar halaman | P-22, P-32, modal form |
| **Disabled dengan alasan** | Kontrol redup + tooltip penjelasan | Checkbox MK yang melebihi SKS |

### 18.2 Transisi dan Animasi

- Durasi 150 ms (hover, fokus) dan 200 ms (modal, drawer, toast); easing `ease-out`.
- Modal: fade + skala 98% → 100%. Drawer: geser dari kanan. Toast: geser dari bawah/atas.
- Tidak ada animasi angka berjalan, parallax, atau efek dekoratif.
- Semua animasi dimatikan bila `prefers-reduced-motion: reduce`.

### 18.3 Pemetaan Error API → Pesan UI

| HTTP / kode | Konteks | Pesan UI | Tempat |
|---|---|---|---|
| 400 `VALIDATION_ERROR` + `fields` | Form | Pesan per field dari server | Di bawah field |
| 400 tanpa `fields` | KRS/nilai | `error.message` dari server | Alert di panel terkait |
| 401 | Semua | "Sesi berakhir, silakan masuk kembali." | Toast + redirect P-01 |
| 403 | Akses halaman | — | Redirect P-02 |
| 403 | Aksi (mis. nilai) | "Anda tidak memiliki izin untuk tindakan ini." | Toast error |
| 404 | Halaman detail | — | State 404 di area konten |
| 409 duplikat | Form | "NIM/NIDN/Email/Kode sudah terdaftar." | Di field terkait |
| 409 masih direferensikan | Hapus | Pesan kontekstual + saran (lihat P-11, P-13, P-14) | Dialog konfirmasi |
| 409 status berubah | KRS | "Status KRS sudah berubah. Data dimuat ulang." | Toast + muat ulang |
| 500 / jaringan | Semua | "Terjadi kesalahan. Coba lagi beberapa saat lagi." | Toast / Error State |

Pesan tidak pernah menampilkan nama constraint, nama tabel, atau stack trace (PRD NFR-010).

### 18.4 Microcopy

- Bahasa Indonesia baku yang ramah; kalimat aktif; tanpa singkatan selain SKS, NIM, NIDN, KRS, KHS, IP/IPK.
- Tombol berupa kata kerja yang spesifik: "Simpan Mahasiswa", "Ajukan KRS", "Setujui KRS", bukan "OK"/"Submit".
- Dialog destruktif menyebut objek dan akibatnya ("Akun login juga akan dihapus").

---

## 19. Accessibility Guidelines

| ID | Pedoman | Penerapan |
|---|---|---|
| A11Y-01 | Kontras teks ≥ 4.5:1, komponen UI ≥ 3:1 (WCAG 2.1 AA) | Token §15.1 telah diukur; emas tidak dipakai untuk teks di latar terang; border input `slate-400` (3.63:1 di putih) |
| A11Y-02 | Warna bukan satu-satunya penanda | Badge selalu berlabel teks; baris "Diubah" juga memiliki teks status; SKS Meter disertai label angka |
| A11Y-03 | Navigasi keyboard penuh | Urutan Tab logis; semua aksi dapat dicapai keyboard; `Esc` menutup modal/drawer/dropdown; tautan "Lewati ke konten" di awal halaman |
| A11Y-04 | Fokus terlihat | Ring 2 px `navy-700` + offset 2 px di latar terang; ring `gold` di sidebar navy (7.94:1) |
| A11Y-05 | Struktur semantik | Satu `h1` per halaman; landmark `nav`, `main`, `header`; tabel memakai `<table>`, `<th scope>`, `<caption>` (dapat disembunyikan visual) |
| A11Y-06 | Form aksesibel | Label terlihat untuk setiap input (placeholder bukan pengganti label); `aria-invalid` + `aria-describedby` untuk error; field wajib ditandai teks/`*` dan `aria-required` |
| A11Y-07 | Pengumuman dinamis | Toast di region `aria-live`; hasil pencarian mengumumkan jumlah ("12 mahasiswa ditemukan") |
| A11Y-08 | Modal | `role="dialog"`, `aria-modal`, fokus terkunci dan kembali ke pemicu |
| A11Y-09 | Ikon | Ikon dekoratif `aria-hidden`; tombol ikon memiliki `aria-label` |
| A11Y-10 | Zoom & teks | Tata letak tetap berfungsi pada zoom 200%; ukuran memakai `rem` |
| A11Y-11 | Gerak | Hormati `prefers-reduced-motion` |
| A11Y-12 | Bahasa | `lang="id"` pada dokumen |

---

## 20. Database-to-UI Mapping

### 20.1 Tabel `users`

| Kolom | Tipe | UI | Komponen | Halaman | Validasi UI |
|---|---|---|---|---|---|
| `id` | BIGINT | Tidak ditampilkan (kunci internal) | — | — | — |
| `email` | VARCHAR(100) | Email | Input email | P-01, P-11/P-13 (form), P-18, P-40 | Wajib, format email, ≤ 100, huruf kecil otomatis |
| `password_hash` | VARCHAR(255) | **Tidak pernah ditampilkan**; diisi lewat field "Password Awal/Baru" (teks asli dikirim ke API, di-hash server) | Input password | P-01, P-11, P-13, P-18, P-40 | Min. 8 karakter + konfirmasi |
| `role` | VARCHAR(10) | Role | Role Badge, filter | P-18, C-19, P-40 | Tidak dapat diubah via UI (ditentukan saat akun dibuat) |
| `is_active` | BOOLEAN | Status Akun | Toggle + Badge | P-18 | Tidak boleh menonaktifkan diri sendiri |
| `created_at` | TIMESTAMPTZ | Dibuat | Teks tanggal | P-18 | — |
| `updated_at` | TIMESTAMPTZ | — | — | — | — |

### 20.2 Tabel `mahasiswa`

| Kolom | UI | Komponen | Halaman | Validasi UI (mengikuti constraint schema) |
|---|---|---|---|---|
| `nim` | NIM | Input teks `inputmode=numeric` | P-11, P-12, P-15, P-22, P-30, P-34, P-40 | Wajib, `^[0-9]{8,12}$` (`ck_mahasiswa_nim`), unik |
| `nama` | Nama Lengkap | Input teks | Semua daftar & profil | Wajib, ≤ 100, tidak hanya spasi |
| `program_studi` | Program Studi | Select (daftar tetap [ASUMSI-D-03]) | P-11 (form & filter), P-19 | Wajib |
| `angkatan` | Angkatan | Select tahun (2000 – tahun berjalan) | P-11, P-12, P-30 | Wajib, 2000–tahun berjalan |
| `status` | Status | Select + Status Badge | P-11, P-12, P-30, P-32 | AKTIF/CUTI/LULUS/NONAKTIF |
| `user_id` | — (relasi ke email) | — | — | Dibuat otomatis bersama akun |

### 20.3 Tabel `dosen`

| Kolom | UI | Komponen | Halaman | Validasi UI |
|---|---|---|---|---|
| `nidn` | NIDN | Input teks numeric | P-13, P-40 | Wajib, tepat 10 digit, unik |
| `nama` | Nama Lengkap (dengan gelar) | Input teks | P-13, P-14, P-16, P-20, P-31, P-40 | Wajib, ≤ 100 |
| `user_id` | — (relasi ke email) | — | — | Dibuat bersama akun |

### 20.4 Tabel `mata_kuliah`

| Kolom | UI | Komponen | Halaman | Validasi UI |
|---|---|---|---|---|
| `kode` | Kode | Input teks (otomatis kapital) | P-14, P-16, P-21, P-22, P-31, P-32, P-34 | Wajib, `^[A-Z]{2,4}[0-9]{3,4}$`, unik |
| `nama` | Nama Mata Kuliah | Input teks | sama | Wajib, ≤ 100 |
| `sks` | SKS | Stepper angka | P-14, P-31, P-32 | Wajib, 1–6 |
| `semester` | Semester | Select 1–8 | P-14, P-31, P-32 (filter) | Wajib, 1–8 |
| `dosen_id` | Dosen Pengampu (nama) | Select ber-search | P-14 | Wajib, dari daftar dosen |

### 20.5 Tabel `krs`

| Kolom | UI | Komponen | Halaman | Catatan |
|---|---|---|---|---|
| `tahun_akademik` + `semester_akademik` | Periode ("2026/2027 · Ganjil") | Teks, filter, chip | P-15, P-16, P-32, P-33 | Tidak diinput pengguna; periode aktif dari konfigurasi [A-002] |
| `status` | Status KRS | Badge, tab, banner | P-10, P-15, P-16, P-30, P-32, P-33 | Diubah hanya lewat aksi (Ajukan, Setujui, Tolak, Revisi) |
| `tanggal_pengajuan` | Diajukan | Teks tanggal | P-15, P-16, P-32, P-33 | — |
| `catatan` | Alasan penolakan | Textarea (Admin), banner (Mahasiswa) | P-16, P-32, P-33 | Wajib saat menolak, ≤ 500 [ASUMSI-D-04] |
| `diproses_oleh` | Diproses oleh (email admin) | Teks | P-16 | — |
| `diproses_at` | Diproses pada | Teks tanggal | P-16 | — |
| (turunan) total SKS | Total SKS | Teks read-only + SKS Meter | P-15, P-16, P-30, P-32, P-33 | `SUM(detail_krs.sks_diambil)` |

### 20.6 Tabel `detail_krs`

| Kolom | UI | Komponen | Halaman | Catatan |
|---|---|---|---|---|
| `mata_kuliah_id` | Mata kuliah terpilih | Checkbox (P-32), baris tabel | P-16, P-32, P-33 | Unik per KRS (dijamin checkbox + UNIQUE) |
| `sks_diambil` | SKS | Angka read-only | P-16, P-32, P-33, P-34 | Disalin server dari `mata_kuliah.sks` |

### 20.7 Tabel `nilai` dan Objek Turunan

| Kolom / objek | UI | Komponen | Halaman | Catatan |
|---|---|---|---|---|
| `nilai_angka` | Nilai Angka | Input desimal (Dosen), teks (lainnya) | P-17, P-22, P-30, P-34 | 0–100, maks. 2 desimal |
| `fn_nilai_huruf()` | Huruf | Grade Chip | P-17, P-22, P-23, P-30, P-34 | Read-only; pratinjau di P-22 bersifat indikatif |
| `fn_nilai_bobot()` | Bobot | Angka | P-34 | Read-only |
| `dinilai_oleh` | Dinilai oleh | Teks | P-17 | — |
| `updated_at` | Terakhir diperbarui | Teks tanggal | P-22 | FR-043 |
| View `v_khs` | KHS, IP/IPK, rekap | Tabel, kartu | P-23, P-30, P-34, P-19 | — |

### 20.8 Field yang Sengaja Tidak Ada di UI

| Field | Alasan |
|---|---|
| Nama Admin | Tidak ada kolom di `users` (N-01) |
| Foto profil, alamat, nomor HP, tanggal lahir | Tidak ada di schema; tidak dibutuhkan PRD |
| Kapasitas kelas, jadwal, ruang | Tidak ada di schema [ASUMSI A-021], di luar scope |
| Pengaturan periode akademik | Tidak ada tabel periode [ASUMSI A-002] |
| Konversi nilai yang dapat diubah | Konversi tetap di function [ASUMSI A-010] |

---

## 21. Implementation Guidelines

### 21.1 Struktur Rute (Next.js App Router)

```text
app/
├── (auth)/login/                 P-01 (layout split screen)
├── (app)/                        layout dengan sidebar + top navbar
│   ├── admin/                    P-10
│   │   ├── mahasiswa/            P-11
│   │   │   └── [id]/             P-12
│   │   ├── dosen/                P-13
│   │   ├── mata-kuliah/          P-14
│   │   ├── krs/                  P-15
│   │   │   └── [id]/             P-16
│   │   ├── nilai/                P-17
│   │   ├── users/                P-18
│   │   └── laporan/[jenis]/      P-19
│   ├── dosen/                    P-20
│   │   ├── mata-kuliah/          P-21
│   │   │   └── [id]/             P-22
│   │   └── rekap-nilai/          P-23
│   ├── mahasiswa/                P-30
│   │   ├── mata-kuliah/          P-31
│   │   ├── krs/                  P-32
│   │   │   └── riwayat/          P-33
│   │   └── nilai/                P-34
│   ├── profil/                   P-40
│   └── 403/                      P-02
├── not-found                     P-03
└── api/…                         Route Handlers (PRD §12)

components/
├── layout/    Sidebar, TopNavbar, Breadcrumb, PageHeader, ProfileDropdown
├── ui/        Button, Input, Select, Modal, Drawer, ConfirmDialog, Toast,
│              Badge, DataTable, Pagination, SearchInput, FilterDropdown,
│              EmptyState, ErrorState, Skeleton, StatCard, SksMeter
└── features/  Komponen khusus halaman (FormMahasiswa, KrsPlanner, GradeTable, …)
```

Struktur di atas adalah pedoman penamaan; detail file ditentukan saat implementasi.

### 21.2 Pedoman Teknis

| Aspek | Pedoman |
|---|---|
| Library | Hanya `lucide-react` sebagai tambahan UI. Toast, modal, dropdown, dan tabel dibuat sendiri dengan Tailwind. Tidak memakai library komponen besar (MUI, Ant Design, Chakra) atau library chart; bar statistik dibuat dari elemen dengan lebar persentase |
| Font | `next/font/google` untuk Fraunces (600) dan Plus Jakarta Sans (400, 500, 600), dipasang sebagai CSS variable dan didaftarkan sebagai `font-serif` / `font-sans` di Tailwind |
| Token | Daftarkan warna, radius, shadow §15 sebagai token tema Tailwind (blok `@theme` pada Tailwind v4 atau `theme.extend` pada v3) sehingga kelas seperti `bg-navy-900`, `text-slate`, `border-hairline` konsisten |
| Proteksi rute | Middleware/layout server memeriksa sesi & role sebelum render; role salah → `/403`. Sidebar hanya merender menu role. Pemeriksaan tetap diulang di setiap Route Handler (PRD §5.4) |
| Pengambilan data | Halaman daftar membaca filter dari `searchParams`; mutasi memanggil Route Handler lalu memuat ulang data (`router.refresh()` atau fetch ulang) |
| Komponen klien | Hanya bagian interaktif (form, tabel input nilai, KRS planner, dropdown) yang menjadi Client Component; kerangka halaman tetap Server Component |
| Format | `Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Makassar' })` untuk tanggal; `Intl.NumberFormat('id-ID')` untuk angka |
| Validasi | Aturan validasi klien disalin dari §20 dan menjadi satu modul bersama; server tetap sumber kebenaran |
| Konstanta | Batas SKS (24), daftar program studi, tabel konversi pratinjau huruf, dan periode aktif disimpan sebagai konstanta/konfigurasi tunggal |
| Aksesibilitas | Gunakan elemen native (`button`, `select`, `table`, `dialog` bila memungkinkan) sebelum membuat elemen kustom |

### 21.3 Urutan Implementasi yang Disarankan

1. Token & font → layout (Sidebar, Top Navbar, PageHeader) → komponen `ui/`.
2. P-01 Login + proteksi rute + P-02/P-03.
3. Area Admin: P-11, P-13, P-14 (CRUD) → P-15/P-16 (KRS) → P-10.
4. Area Mahasiswa: P-32 → P-30 → P-33, P-34, P-31.
5. Area Dosen: P-22 → P-20, P-21, P-23.
6. P-17, P-18, P-19, P-40.
7. Uji responsif (360/768/1024/1440) dan aksesibilitas keyboard.

---

## 22. Design Decisions and Assumptions

### 22.1 Keputusan Desain

| ID | Keputusan | Alasan |
|---|---|---|
| DD-01 | Judul serif (Fraunces) + isi sans (Plus Jakarta Sans) | Membedakan dari template dashboard generik sambil tetap terbaca |
| DD-02 | Emas hanya sebagai garis/aksen, tidak untuk teks di latar terang | Kontras emas di latar terang < 2:1 |
| DD-03 | Tidak ada halaman Forgot Password | Di luar scope PRD; reset oleh Admin |
| DD-04 | Dosen tidak punya halaman "Daftar Mahasiswa" terpisah | Akses dosen terbatas pada peserta MK yang diampu (PRD §5.3) |
| DD-05 | Nilai Admin read-only | [ASUMSI A-011] |
| DD-06 | Pemilihan MK hanya di P-32, bukan dari katalog | Validasi SKS terpusat; katalog cukup informatif |
| DD-07 | Input nilai massal dalam satu tabel dengan save bar | Dosen biasanya menilai satu kelas sekaligus; sesuai `POST /api/nilai` batch |
| DD-08 | Tabel daftar utama menjadi kartu di mobile, laporan tetap tabel scroll | Daftar utama perlu aksi per baris; laporan perlu perbandingan kolom |
| DD-09 | Detail dosen sebagai drawer, detail mahasiswa sebagai halaman | Detail mahasiswa punya tab KRS & nilai; detail dosen ringkas |
| DD-10 | Tanpa library chart | Visual laporan cukup bar proporsional; menghindari dependensi besar |
| DD-11 | Periode aktif hanya ditampilkan, tidak dapat diubah dari UI | Tidak ada tabel periode di schema |

### 22.2 Asumsi Desain

| ID | Asumsi |
|---|---|
| ASUMSI-D-01 | Admin dan Dosen dominan memakai desktop; Mahasiswa banyak memakai ponsel |
| ASUMSI-D-02 | Jumlah data per tabel kecil–menengah (puluhan–ribuan baris); pagination 10 baris per halaman [A-015] cukup |
| ASUMSI-D-03 | Program studi dipilih dari daftar tetap (Sistem Informasi, Teknik Informatika, Ilmu Komputer — sesuai seed) yang dikelola sebagai konstanta |
| ASUMSI-D-04 | Catatan penolakan KRS maksimal 500 karakter (kolom `TEXT` tidak membatasi; batas hanya untuk kenyamanan UI) |
| ASUMSI-D-05 | Pratinjau huruf di P-22 memakai tabel konversi yang sama dengan `fn_nilai_huruf` [A-010] |
| ASUMSI-D-06 | Format angka Indonesia (koma desimal) untuk tampilan; input nilai menerima koma maupun titik |
| ASUMSI-D-07 | Zona waktu tampilan WITA (Asia/Makassar) |

Asumsi PRD yang dipakai desain: A-001, A-002, A-004, A-005, A-006, A-007, A-010, A-011, A-014, A-015, A-016, A-017, A-018, A-021.

### 22.3 Open Questions

| ID | Pertanyaan | Dampak pada desain |
|---|---|---|
| OQ-D01 | Apakah PDF dosen mensyaratkan halaman/fitur UI tertentu (mis. lupa password, cetak KHS, grafik)? [VERIFIKASI-PDF] | Penambahan halaman/komponen |
| OQ-D02 | Daftar resmi program studi? | Opsi select (ASUMSI-D-03) |
| OQ-D03 | Siapa yang menyetujui KRS — Admin atau dosen PA? (PRD OQ-003) | Bila dosen PA: P-15/P-16 pindah/duplikasi ke area Dosen |
| OQ-D04 | Apakah ada batas waktu pengisian KRS? | Banner P-32 dapat menampilkan tenggat; butuh data/konfigurasi baru |
| OQ-D05 | Perlukah KHS dapat dicetak/diunduh? | Saat ini tidak ada (bukan PRD); bila perlu, cukup gaya cetak (print stylesheet) pada P-34 |
| OQ-D06 | Batas SKS dan konversi nilai resmi? (PRD OQ-004, OQ-005) | SKS Meter (24 segmen) dan pratinjau huruf |
| OQ-D07 | Apakah Admin perlu mengoreksi nilai? (A-011) | P-17 menjadi dapat diedit |

### 22.4 Pemeriksaan Konsistensi Akhir

| Pemeriksaan | Hasil | Bukti |
|---|---|---|
| Semua fitur PRD memiliki rancangan UI | ✔ | FR-001–FR-055 terpetakan ke halaman di tabel §22.5 |
| Semua halaman sesuai role | ✔ | §3.1, §6.1; menu tidak berwenang tidak dirender |
| Seluruh form sesuai atribut database | ✔ | §20; tidak ada field tanpa kolom; nilai turunan read-only |
| User flow sesuai aturan bisnis | ✔ | §16 mencerminkan BR-008, BR-012, BR-015, BR-017, BR-019, BR-020 |
| Tidak ada fitur tanpa dasar | ✔ | Forgot password, ekspor, cetak KHS, edit nilai admin, pengaturan periode tidak dibuat (§6.2, §20.8) |
| Dapat diimplementasikan dengan teknologi yang ditentukan | ✔ | §21: Next.js App Router, JSX, Tailwind, Lucide; tanpa library UI besar |
| Catatan perbedaan PRD ↔ schema | ✔ | §1.2 (N-01–N-10) |

### 22.5 Keterlacakan FR → Halaman

| FR | Halaman |
|---|---|
| FR-001–FR-002 | P-01 |
| FR-003–FR-004 | (server) — dicerminkan oleh P-01 dan redirect sesi |
| FR-005 | C-19 Profile Dropdown, C-01 Sidebar |
| FR-006 | P-02, sidebar per role |
| FR-007 | C-19, P-40 |
| FR-008 | P-40 |
| FR-009 | P-10 |
| FR-010 | P-20 |
| FR-011 | P-30 |
| FR-012–FR-013 | P-18 |
| FR-014, FR-016–FR-020 | P-11 |
| FR-015 | P-12 |
| FR-021–FR-025 | P-13 |
| FR-026 | P-14, P-31 |
| FR-027–FR-029 | P-14 |
| FR-030 | P-21, P-20 |
| FR-031–FR-034 | P-32 |
| FR-035 | P-16, P-33 |
| FR-036 | P-33 |
| FR-037 | P-32, P-30 |
| FR-038 | P-15 |
| FR-039 | P-16 |
| FR-040–FR-044 | P-22 |
| FR-045–FR-046 | P-34, P-30 |
| FR-047 | P-23 |
| FR-048 | P-17 |
| FR-049–FR-054 | P-19 (FR-051 juga P-22), P-23 |
| FR-055 | P-40 |

---

*Akhir dokumen — `design.md` v1.0 (Draft). Acuan implementasi frontend NUSADIKA.*
