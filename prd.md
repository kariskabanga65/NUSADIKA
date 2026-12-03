# PRD — NUSADIKA: Academic Information System

**Product Requirements Document (PRD)**
Proyek Akhir Mata Kuliah Sistem Basis Data — **Kelompok 1: Sistem Informasi Akademik (SIAKAD)**

| Atribut | Keterangan |
|---|---|
| Nama produk | NUSADIKA |
| Nama lengkap | NUSADIKA — Academic Information System |
| Jenis aplikasi | Sistem Informasi Akademik berbasis web |
| Versi dokumen | 1.0 (Draft untuk review kelompok & dosen) |
| Tanggal | 3 Desember 2026 |
| Status | Draft — menunggu verifikasi terhadap dokumen PDF dosen (lihat §1.1) |
| Dokumen turunan | `schema.md` (desain database), `design.md` (desain UI/UX) — **belum dibuat** |

---

## Daftar Isi

1. [Analisis Dokumen Referensi](#1-analisis-dokumen-referensi)
2. [Identitas Produk](#2-identitas-produk)
3. [Keputusan Teknologi dan Technology Constraints](#3-keputusan-teknologi-dan-technology-constraints)
4. [Tujuan Produk dan Ruang Lingkup](#4-tujuan-produk-dan-ruang-lingkup)
5. [User Roles dan Permissions](#5-user-roles-dan-permissions)
6. [Functional Requirements](#6-functional-requirements)
7. [Business Rules](#7-business-rules)
8. [Non-Functional Requirements](#8-non-functional-requirements)
9. [User Stories](#9-user-stories)
10. [User Flows](#10-user-flows)
11. [Application Modules dan Navigasi](#11-application-modules-dan-navigasi)
12. [API Requirements](#12-api-requirements)
13. [Database Requirements](#13-database-requirements)
14. [Database Testing Requirements](#14-database-testing-requirements)
15. [UI/UX Requirements](#15-uiux-requirements)
16. [Security Requirements](#16-security-requirements)
17. [Project Constraints](#17-project-constraints)
18. [Acceptance Criteria dan Success Metrics](#18-acceptance-criteria-dan-success-metrics)
19. [Requirement Traceability Matrix](#19-requirement-traceability-matrix)
20. [Assumptions dan Open Questions](#20-assumptions-dan-open-questions)
21. [Final Quality Check](#21-final-quality-check)
22. [Glosarium](#22-glosarium)

### Konvensi Penanda

| Penanda | Arti |
|---|---|
| **[RESMI]** | Ketentuan yang berasal dari dosen (sebagaimana dikutip dalam brief proyek). |
| **[KEPUTUSAN TIM]** | Keputusan desain/teknologi yang diambil kelompok. |
| **[ASUMSI A-xxx]** | Aturan yang belum diberikan dosen; dipakai sementara, **bukan** ketentuan resmi. Daftar lengkap di §20. |
| **[VERIFIKASI-PDF]** | Harus dicocokkan dengan PDF dosen sebelum dokumen difinalkan. |
| **Must / Should / Could** | Prioritas MoSCoW: Must Have = wajib untuk demo; Should Have = penting, dikerjakan bila Must selesai; Could Have = opsional. |

---

## 1. Analisis Dokumen Referensi

### 1.1 Status Dokumen Sumber

Dua dokumen yang ditetapkan sebagai referensi utama adalah:

1. *Panduan Proyek Akhir.pdf*
2. *Pertemuan 14 — Database Testing & Final Project Kickoff.pdf*

> **Catatan transparansi:** Kedua PDF **tidak tersedia** saat PRD versi ini disusun; yang tersedia hanya brief proyek. Karena itu, ketentuan dosen pada dokumen ini diambil dari bagian-bagian brief yang mengutip panduan dosen. Butir yang belum dapat dipastikan ditandai **[VERIFIKASI-PDF]**. Sebelum PRD difinalkan, kelompok wajib mencocokkan tabel §1.2 dan §1.3 dengan kedua PDF dan memperbarui dokumen ini.

### 1.2 Ketentuan yang Sudah Diketahui dari Brief

| No | Aspek | Ketentuan | Sumber | Implikasi pada PRD |
|---|---|---|---|---|
| 1 | Tema proyek | Kelompok 1 — Sistem Informasi Akademik | [RESMI] | Tema tidak diubah; seluruh fitur berfokus pada SIAKAD. |
| 2 | Entitas utama | Mahasiswa, Mata Kuliah, KRS, Nilai | [RESMI] | Menjadi inti modul (§11) dan entitas database (§13). Users, Dosen, Detail KRS ditambahkan sebagai entitas pendukung **[KEPUTUSAN TIM]**. |
| 3 | Stack teknologi pada PPT | React + Node.js/Express + PostgreSQL | [RESMI] | Tim memakai Next.js Route Handlers, bukan Express. Perbedaan dijelaskan di §3.3 dan perlu konfirmasi dosen. |
| 4 | Database | PostgreSQL | [RESMI] | Dipenuhi. |
| 5 | Database testing | Empat jenis: Data Validation, Data Integrity, Query Testing, Basic Query Performance (EXPLAIN ANALYZE) | [RESMI] | Rencana uji di §14. |
| 6 | Kebutuhan database | CRUD, PK/FK, NOT NULL, UNIQUE, CHECK, JOIN, agregasi, transaksi | Brief §13 (kemungkinan dari panduan) | Diturunkan ke §13. Detail angka minimum [VERIFIKASI-PDF]. |
| 7 | Aplikasi web terhubung database melalui backend/API | Integrasi web–PostgreSQL | [RESMI] | REST API di §12. |
| 8 | Data | Data dummy untuk demonstrasi dan pengujian | Brief | §13.5. |

### 1.3 Ketentuan yang Wajib Diverifikasi dari PDF

Tabel ini diisi oleh kelompok setelah membaca kedua PDF. Kolom "Dampak bila berbeda" menunjukkan bagian PRD yang harus direvisi.

| No | Aspek | Isi di PDF | Dampak bila berbeda |
|---|---|---|---|
| V-01 | Batas minimum ruang lingkup (mis. jumlah tabel minimum, jumlah relasi, jumlah fitur) | [VERIFIKASI-PDF] | §4.3, §13 |
| V-02 | Fitur minimum aplikasi web (mis. CRUD, pencarian, laporan, login) | [VERIFIKASI-PDF] | §6, §18 |
| V-03 | Tahapan pengerjaan dan tenggat tiap tahap | [VERIFIKASI-PDF] | §17 |
| V-04 | Struktur laporan akhir | [VERIFIKASI-PDF] | Lampiran laporan (di luar PRD) |
| V-05 | Format dokumentasi database testing (kolom tabel uji, bukti screenshot) | [VERIFIKASI-PDF] | §14 |
| V-06 | Deliverables (laporan, source code, file SQL/backup, video demo, presentasi) | [VERIFIKASI-PDF] | §17.3, §18 |
| V-07 | Komponen dan bobot penilaian | [VERIFIKASI-PDF] | Prioritas MoSCoW (§6) |
| V-08 | Apakah Express.js wajib, atau hanya contoh stack | [VERIFIKASI-PDF] | §3.3, §17 |
| V-09 | Apakah diwajibkan view, stored procedure, function, atau trigger | [VERIFIKASI-PDF] | §13.3 |
| V-10 | Apakah ERD, normalisasi (hingga 3NF), dan kamus data diwajibkan | [VERIFIKASI-PDF] | `schema.md` |

### 1.4 Ringkasan Analisis

- Inti sistem ditentukan dosen: **Mahasiswa → KRS → Mata Kuliah → Nilai**. Alur bisnis utama adalah mahasiswa mengambil mata kuliah melalui KRS, KRS diproses, lalu dosen memberi nilai pada mata kuliah yang diambil.
- Penilaian berfokus pada mata kuliah **Sistem Basis Data**, sehingga kualitas desain database (constraint, relasi, transaksi, query, pengujian) lebih diutamakan daripada banyaknya fitur. PRD ini sengaja membatasi fitur agar setiap fitur memperlihatkan konsep basis data dengan jelas.
- Entitas **Dosen** dan **Users** ditambahkan karena dibutuhkan oleh dua dari tiga role pengguna dan oleh aturan "dosen hanya menilai mata kuliah yang diampu". **Detail KRS** dibutuhkan untuk memecah relasi many-to-many antara KRS dan Mata Kuliah.

---

## 2. Identitas Produk

### 2.1 Deskripsi

NUSADIKA adalah platform web untuk mengelola informasi akademik secara terintegrasi: data mahasiswa, dosen, mata kuliah, Kartu Rencana Studi (KRS), dan nilai. Tujuan utamanya adalah menyediakan pengelolaan data akademik yang terstruktur, mudah digunakan, dan menjaga integritas data melalui constraint database serta validasi server.

### 2.2 Target Pengguna

| Role | Deskripsi | Kebutuhan utama |
|---|---|---|
| Administrator | Staf akademik yang mengelola data induk dan memproses KRS | CRUD data induk, pemrosesan KRS, laporan |
| Dosen | Pengajar yang mengampu mata kuliah | Melihat peserta mata kuliah, menginput dan memperbarui nilai |
| Mahasiswa | Peserta didik | Mengajukan KRS, memantau status, melihat nilai |

### 2.3 Value Proposition

1. **Satu sumber data**: data akademik tersimpan terpusat di PostgreSQL dengan relasi yang terjaga.
2. **Akses sesuai peran**: setiap role hanya melihat dan mengubah data sesuai kewenangannya, dan aturan ini divalidasi di server.
3. **Alur KRS yang jelas**: status KRS mengikuti siklus yang terdefinisi (§6.6, BR-015).
4. **Laporan berbasis query**: rekap dihasilkan dari query JOIN dan agregasi SQL, sehingga dapat diuji.

### 2.4 Data Demonstrasi

Seluruh data adalah **data dummy** (fiktif). Tidak ada data pribadi nyata yang digunakan. Rincian kebutuhan seed data ada di §13.5.

---

## 3. Keputusan Teknologi dan Technology Constraints

### 3.1 Stack Teknologi [KEPUTUSAN TIM]

| Lapisan | Teknologi | Keterangan |
|---|---|---|
| Frontend | Next.js, React, JavaScript (JSX), Tailwind CSS | Tanpa TypeScript. |
| Backend | Next.js App Router + Route Handlers (`app/api/**/route.js`) | REST API, pemrosesan di sisi server. |
| Database | PostgreSQL | Dikelola melalui pgAdmin. |
| Database driver | `pg` (node-postgres) | Koneksi melalui `Pool`. |
| Metode akses data | Raw SQL / query SQL manual dengan parameter (`$1, $2, …`) | **Tanpa ORM.** |
| Repository | Satu repository (monorepo tunggal Next.js) | Frontend dan backend dalam satu proyek. |

### 3.2 Larangan Teknologi

| Tidak digunakan | Alasan |
|---|---|
| ORM apa pun (Prisma, Sequelize, Drizzle, TypeORM, Knex sebagai query builder) | Proyek menilai kemampuan SQL manual. |
| Laravel / PHP | Di luar stack yang dipilih. |
| Multi-repository (repo frontend dan backend terpisah) | Ketentuan tim: satu repository. |
| Database selain PostgreSQL | Ketentuan dosen. |

Library pendukung yang **diperbolehkan** karena bukan ORM: `pg`, library hashing password (mis. `bcryptjs`), dan library penandatanganan token sesi (mis. `jose`). Pilihan final ditetapkan saat implementasi.

### 3.3 Perbedaan dengan Stack pada Panduan Dosen

| Aspek | PPT dosen | NUSADIKA | Penjelasan |
|---|---|---|---|
| Frontend | React | Next.js (berbasis React) | Next.js adalah framework di atas React; komponen UI tetap ditulis dengan React/JSX. |
| Backend | Node.js + Express.js | Node.js runtime + **Next.js Route Handlers** | Route Handlers **bukan** Express.js. Keduanya berjalan di Node.js dan sama-sama dapat menyediakan REST API (method HTTP, URL, JSON), tetapi routing, middleware, dan struktur foldernya berbeda. NUSADIKA tidak memakai Express sama sekali. |
| Database | PostgreSQL | PostgreSQL | Sama. |
| Akses DB | Tidak disebutkan di brief | `pg` + raw SQL | Konsisten dengan fokus mata kuliah. |

**Alasan memilih Next.js Route Handlers:** satu repository dan satu proses server untuk frontend dan API, sehingga konfigurasi lebih sederhana untuk proyek kelompok berskala kecil.

**Risiko:** jika panduan dosen mewajibkan Express secara eksplisit, keputusan ini tidak memenuhi ketentuan. **Tindakan:** konfirmasi kepada dosen (OQ-001, V-08). Rencana cadangan: lapisan query SQL ditulis dalam modul terpisah (mis. `lib/db/` dan `lib/repositories/`) yang tidak bergantung pada Next.js, sehingga dapat dipindah ke server Express bila diminta tanpa menulis ulang SQL.

### 3.4 Arsitektur Tingkat Tinggi

```mermaid
flowchart LR
    U["Browser<br/>Admin / Dosen / Mahasiswa"] -->|HTTP| FE["Next.js App Router<br/>Halaman React + Tailwind"]
    FE -->|fetch JSON| API["Route Handlers<br/>/app/api/**/route.js"]
    API --> AUTH["Lapisan Auth & RBAC<br/>verifikasi sesi + role"]
    AUTH --> VAL["Validasi input server-side"]
    VAL --> REPO["Modul query SQL<br/>parameterized, raw SQL"]
    REPO -->|pg Pool| DB[("PostgreSQL<br/>dikelola via pgAdmin")]
```

Prinsip lapisan:

1. **Route Handler** hanya menerima request, memanggil auth, validasi, dan modul query, lalu membentuk response.
2. **Auth & RBAC** dijalankan di setiap Route Handler yang dilindungi (bukan hanya di tampilan).
3. **Modul query** berisi seluruh SQL; tidak ada SQL yang disusun dengan penggabungan string dari input pengguna.
4. **Database** menjadi pertahanan terakhir integritas data melalui PK, FK, UNIQUE, NOT NULL, dan CHECK.

---

## 4. Tujuan Produk dan Ruang Lingkup

### 4.1 Tujuan Produk

| ID | Tujuan | Indikator keberhasilan (terverifikasi saat demo/uji) |
|---|---|---|
| G-01 | Mempermudah pengelolaan data mahasiswa | Admin dapat menambah, melihat, mengedit, menghapus, mencari, dan memfilter mahasiswa melalui UI. |
| G-02 | Mempermudah pengelolaan data dosen | Admin dapat menjalankan CRUD dan pencarian dosen melalui UI. |
| G-03 | Mempermudah pengelolaan data mata kuliah | Admin dapat menjalankan CRUD mata kuliah lengkap dengan SKS, semester, dan dosen pengampu. |
| G-04 | Memfasilitasi pengambilan mata kuliah melalui KRS | Mahasiswa dapat menyusun dan mengajukan KRS; admin dapat menyetujui atau menolak. |
| G-05 | Memfasilitasi pengelolaan dan penyajian nilai | Dosen dapat menginput/memperbarui nilai mata kuliah yang diampu; mahasiswa dapat melihat nilainya sendiri. |
| G-06 | Menyediakan laporan/ringkasan akademik | Tersedia rekap mahasiswa, mata kuliah, peserta, KRS, dan nilai yang dihasilkan dari query JOIN dan agregasi. |
| G-07 | Menjaga konsistensi dan integritas data | Seluruh skenario Data Validation dan Data Integrity Testing (§14) dapat dijalankan dan hasilnya didokumentasikan. |
| G-08 | Mengintegrasikan aplikasi web dengan PostgreSQL melalui backend/API | Seluruh operasi data pada UI berjalan melalui endpoint `/api/*` yang membaca dan menulis ke PostgreSQL. |

### 4.2 Dalam Ruang Lingkup (In Scope)

- Autentikasi dan otorisasi berbasis tiga role.
- CRUD mahasiswa, dosen, mata kuliah; pengelolaan status akun pengguna.
- Siklus KRS: draft → diajukan → disetujui/ditolak.
- Input, pembaruan, dan penyajian nilai (angka dan huruf).
- Dashboard per role dan laporan rekap.
- Database testing empat kategori.

### 4.3 Di Luar Ruang Lingkup (Out of Scope)

Fitur berikut **tidak** dikerjakan agar ruang lingkup realistis. Fitur dapat ditambahkan hanya jika diwajibkan dosen (V-01, V-02).

| Fitur | Alasan dikeluarkan |
|---|---|
| Jadwal kuliah, ruang kelas, presensi | Tidak termasuk entitas utama panduan. |
| Pembayaran UKT/keuangan | Di luar tema. |
| Dosen Pembimbing Akademik (PA) yang menyetujui KRS | Persetujuan KRS disederhanakan ke Admin [ASUMSI A-004]. |
| Prasyarat mata kuliah | Menambah kompleksitas validasi; dicatat sebagai open question. |
| Kelas paralel (satu mata kuliah dibuka beberapa kelas) | [ASUMSI A-009]. |
| Notifikasi email/SMS, reset password via email | Membutuhkan layanan eksternal. |
| Registrasi mandiri pengguna | Akun dibuat oleh Admin. |
| Upload foto/dokumen | Tidak berkaitan dengan tujuan basis data. |
| Multi-fakultas / multi-kampus | Disederhanakan [ASUMSI A-001]. |
| Ekspor laporan ke PDF/Excel | Could Have di luar MVP; laporan cukup ditampilkan di layar. |
| Audit log lengkap | Diganti kolom pelacak sederhana (`created_at`, `updated_at`, pemroses KRS). |

---

## 5. User Roles dan Permissions

### 5.1 Definisi Role

| Role | Kode role | Cara akun dibuat | Data yang terhubung |
|---|---|---|---|
| Administrator | `ADMIN` | Seed data awal | Tidak terhubung ke mahasiswa/dosen |
| Dosen | `DOSEN` | Dibuat otomatis saat Admin menambah data dosen | Satu akun ↔ satu data dosen |
| Mahasiswa | `MAHASISWA` | Dibuat otomatis saat Admin menambah data mahasiswa | Satu akun ↔ satu data mahasiswa |

Satu akun hanya memiliki **satu role** [ASUMSI A-012].

### 5.2 Rincian Hak Akses

**A. Admin** — login/logout; dashboard administrasi dan statistik; mengelola akun pengguna (aktif/nonaktif, reset password); CRUD mahasiswa (hapus dengan memperhatikan integritas data); CRUD dosen; CRUD mata kuliah; melihat seluruh KRS; menyetujui/menolak KRS yang diajukan; melihat seluruh nilai; melihat laporan; pencarian dan filter.

**B. Dosen** — login/logout; dashboard dosen; melihat profil; melihat mata kuliah yang diampu; melihat peserta mata kuliah tersebut beserta informasi KRS-nya; menginput dan memperbarui nilai **hanya** untuk mata kuliah yang diampu; melihat rekap nilai mata kuliah yang diampu. Dosen tidak dapat mengelola data induk (mahasiswa, dosen, mata kuliah, akun) dan tidak dapat memproses KRS.

**C. Mahasiswa** — login/logout; dashboard mahasiswa; melihat profil akademik; melihat daftar mata kuliah; menyusun dan mengajukan KRS; melihat riwayat dan status KRS; melihat nilai pribadi. Mahasiswa tidak dapat melihat atau mengubah data akademik mahasiswa lain.

### 5.3 Role–Permission Matrix

Keterangan: ✅ = diizinkan penuh · 🔒 = diizinkan terbatas pada data milik sendiri / mata kuliah yang diampu · ❌ = ditolak (API mengembalikan `403`).

| Fitur / Aksi | Admin | Dosen | Mahasiswa |
|---|:---:|:---:|:---:|
| Login / Logout | ✅ | ✅ | ✅ |
| Ganti password sendiri | ✅ | ✅ | ✅ |
| Lihat profil sendiri | ✅ | 🔒 | 🔒 |
| Dashboard sesuai role | ✅ | 🔒 | 🔒 |
| Lihat daftar akun pengguna | ✅ | ❌ | ❌ |
| Aktif/nonaktifkan akun, reset password orang lain | ✅ | ❌ | ❌ |
| Lihat daftar mahasiswa | ✅ | 🔒 (hanya peserta MK yang diampu) | ❌ |
| Lihat detail mahasiswa | ✅ | 🔒 (hanya peserta MK yang diampu) | 🔒 (diri sendiri) |
| Tambah / edit / hapus mahasiswa | ✅ | ❌ | ❌ |
| Lihat daftar dosen | ✅ | ❌ | ❌ |
| Tambah / edit / hapus dosen | ✅ | ❌ | ❌ |
| Lihat daftar mata kuliah | ✅ | ✅ (read-only) | ✅ (read-only) |
| Tambah / edit / hapus mata kuliah | ✅ | ❌ | ❌ |
| Lihat mata kuliah yang diampu | — | 🔒 | — |
| Lihat peserta mata kuliah | ✅ | 🔒 (MK yang diampu) | ❌ |
| Buat / ubah draft KRS | ❌ | ❌ | 🔒 (KRS sendiri) |
| Ajukan KRS | ❌ | ❌ | 🔒 (KRS sendiri) |
| Lihat KRS | ✅ (semua) | 🔒 (rincian KRS peserta MK yang diampu) | 🔒 (KRS sendiri) |
| Setujui / tolak KRS | ✅ | ❌ | ❌ |
| Input / perbarui nilai | ❌ [ASUMSI A-011] | 🔒 (MK yang diampu, KRS disetujui) | ❌ |
| Lihat nilai | ✅ (semua) | 🔒 (MK yang diampu) | 🔒 (nilai sendiri) |
| Lihat laporan akademik | ✅ | 🔒 (rekap nilai MK yang diampu) | ❌ |

### 5.4 Prinsip Penegakan Hak Akses

1. **Server-side wajib.** Setiap Route Handler memverifikasi sesi dan role sebelum menjalankan query. Menyembunyikan menu di frontend hanya untuk kenyamanan, bukan pengamanan.
2. **Kepemilikan data dicek pada query.** Untuk Mahasiswa, filter `mahasiswa_id` diambil dari sesi, **bukan** dari parameter request. Untuk Dosen, kepemilikan mata kuliah dicek dengan membandingkan dosen pengampu dengan `dosen_id` di sesi.
3. **Default deny.** Endpoint yang tidak secara eksplisit mengizinkan suatu role akan menolak role tersebut.
4. **Pesan aman.** Akses ke data milik orang lain mengembalikan `403` atau `404` tanpa membocorkan keberadaan data (lihat NFR-010).

---

## 6. Functional Requirements

Format setiap requirement: **ID · Nama fitur · Deskripsi · Aktor · Prioritas · Acceptance criteria (AC)**.
Requirement ini menjadi acuan pengembangan; seluruh validasi yang disebut berlaku di **server**, dan bila ada, juga di UI.

### 6.1 Modul A — Authentication

| ID | Fitur | Deskripsi | Aktor | Prioritas | Acceptance criteria |
|---|---|---|---|---|---|
| FR-001 | Login | Pengguna masuk dengan email dan password. | Semua | Must | 1. Form meminta email dan password; keduanya wajib.<br>2. Kredensial valid → sesi dibuat dan pengguna diarahkan ke dashboard sesuai role.<br>3. Kredensial tidak valid → pesan umum "Email atau password salah" tanpa menyebut field mana yang salah.<br>4. Akun nonaktif tidak dapat login dan menerima pesan "Akun tidak aktif". |
| FR-002 | Validasi kredensial | Server memverifikasi email terdaftar dan mencocokkan password dengan hash yang tersimpan. | Sistem | Must | 1. Pencarian akun memakai query berparameter.<br>2. Password dicocokkan dengan fungsi compare hash; password tidak pernah dibandingkan sebagai teks biasa.<br>3. Format email divalidasi sebelum query. |
| FR-003 | Password hashing | Password disimpan dalam bentuk hash satu arah dengan salt (mis. bcrypt). | Sistem | Must | 1. Kolom password di database tidak berisi teks asli.<br>2. Hash dibuat saat akun dibuat, saat reset, dan saat ganti password.<br>3. Hash tidak pernah dikirim ke klien dalam response API mana pun. |
| FR-004 | Session management | Sesi disimpan dalam cookie `httpOnly` berisi token bertanda tangan yang memuat `user_id`, `role`, dan masa berlaku. | Sistem | Must | 1. Cookie bertanda `httpOnly`, `SameSite=Lax`, dan `Secure` saat production.<br>2. Sesi kedaluwarsa setelah durasi tertentu [ASUMSI A-013] dan pengguna diminta login ulang.<br>3. Token tidak valid/kedaluwarsa → API mengembalikan `401`. |
| FR-005 | Logout | Pengguna mengakhiri sesi. | Semua | Must | 1. Cookie sesi dihapus.<br>2. Pengguna diarahkan ke halaman login.<br>3. Request API berikutnya tanpa sesi mengembalikan `401`. |
| FR-006 | Role-based access control | Setiap halaman dan endpoint dibatasi sesuai role (§5.3). | Sistem | Must | 1. Halaman role lain tidak dapat dibuka (redirect ke dashboard sendiri atau halaman 403).<br>2. Endpoint menolak role yang tidak diizinkan dengan `403`.<br>3. Pengujian manual: memanggil endpoint admin dengan sesi mahasiswa menghasilkan `403`. |
| FR-007 | Data pengguna aktif | Sistem menyediakan identitas pengguna yang sedang login (nama, role, profil terkait). | Semua | Must | 1. Endpoint `GET /api/auth/me` mengembalikan data tanpa hash password.<br>2. Data dipakai untuk menampilkan nama dan menu sesuai role. |
| FR-008 | Ganti password | Pengguna mengganti password sendiri dengan memasukkan password lama. | Semua | Should | 1. Password lama harus benar.<br>2. Password baru memenuhi panjang minimum [ASUMSI A-014] dan berbeda dari password lama.<br>3. Hash baru tersimpan; pesan sukses tampil. |

### 6.2 Modul B — Dashboard

| ID | Fitur | Deskripsi | Aktor | Prioritas | Acceptance criteria |
|---|---|---|---|---|---|
| FR-009 | Dashboard Admin | Ringkasan statistik akademik dan aktivitas yang perlu ditindaklanjuti. | Admin | Must | 1. Menampilkan jumlah mahasiswa (aktif), dosen, mata kuliah, dan KRS per status pada periode aktif.<br>2. Menampilkan daftar KRS berstatus DIAJUKAN terbaru (maks. 5) dengan tautan ke halaman proses KRS.<br>3. Angka dihitung dari query agregasi (`COUNT`, `GROUP BY`), bukan nilai statis. |
| FR-010 | Dashboard Dosen | Ringkasan mata kuliah yang diampu dan progres penilaian. | Dosen | Must | 1. Menampilkan jumlah mata kuliah yang diampu dan total peserta (dari KRS DISETUJUI).<br>2. Per mata kuliah: jumlah peserta dan jumlah peserta yang sudah/belum dinilai.<br>3. Hanya data mata kuliah milik dosen tersebut yang tampil. |
| FR-011 | Dashboard Mahasiswa | Ringkasan akademik pribadi. | Mahasiswa | Must | 1. Menampilkan identitas (NIM, nama, program studi, angkatan).<br>2. Menampilkan status KRS periode aktif dan total SKS yang diambil.<br>3. Menampilkan IPK sementara bila FR-046 diimplementasikan; bila belum ada nilai tampil "Belum ada nilai". |

### 6.3 Modul Akun Pengguna (bagian dari Authentication, dikelola Admin)

| ID | Fitur | Deskripsi | Aktor | Prioritas | Acceptance criteria |
|---|---|---|---|---|---|
| FR-012 | Daftar akun pengguna | Admin melihat seluruh akun dengan email, role, status aktif. | Admin | Should | 1. Dapat difilter berdasarkan role dan status aktif.<br>2. Dapat dicari berdasarkan email.<br>3. Hash password tidak ditampilkan. |
| FR-013 | Aktivasi dan reset password akun | Admin mengaktifkan/menonaktifkan akun dan mengatur ulang password. | Admin | Should | 1. Akun nonaktif tidak dapat login (FR-001 AC-4).<br>2. Admin tidak dapat menonaktifkan akunnya sendiri.<br>3. Reset password menyimpan hash baru; password baru ditampilkan sekali kepada admin atau diisi manual oleh admin. |

### 6.4 Modul C — Manajemen Mahasiswa

| ID | Fitur | Deskripsi | Aktor | Prioritas | Acceptance criteria |
|---|---|---|---|---|---|
| FR-014 | Daftar mahasiswa | Menampilkan tabel mahasiswa: NIM, nama, program studi, angkatan, status. | Admin | Must | 1. Data diambil dari database dengan pagination [ASUMSI A-015: 10 baris per halaman].<br>2. Dapat diurutkan berdasarkan NIM atau nama.<br>3. Tampilan kosong menampilkan pesan "Belum ada data". |
| FR-015 | Detail mahasiswa | Menampilkan profil lengkap beserta ringkasan KRS dan nilai. | Admin; Mahasiswa (diri sendiri); Dosen (peserta MK yang diampu) | Should | 1. Admin dapat membuka detail siapa pun.<br>2. Mahasiswa hanya dapat membuka detail dirinya; akses ke ID lain → `403`.<br>3. Dosen hanya melihat identitas dasar peserta mata kuliahnya. |
| FR-016 | Tambah mahasiswa | Admin menambah data mahasiswa beserta akun login dalam satu transaksi. | Admin | Must | 1. Field wajib: NIM, nama, email, program studi, angkatan, password awal.<br>2. NIM dan email unik (BR-001, BR-003); duplikat → pesan jelas, data tidak tersimpan.<br>3. Data mahasiswa dan akun dibuat dalam satu transaksi (`BEGIN…COMMIT`); bila salah satu gagal, keduanya dibatalkan (`ROLLBACK`).<br>4. Data baru langsung muncul di daftar. |
| FR-017 | Edit mahasiswa | Admin memperbarui data mahasiswa. | Admin | Must | 1. Form terisi data lama.<br>2. Validasi sama dengan FR-016 (kecuali password).<br>3. Mengubah NIM/email menjadi milik mahasiswa lain ditolak.<br>4. Perubahan status (Aktif/Cuti/Lulus/Nonaktif) dapat dilakukan [ASUMSI A-016]. |
| FR-018 | Hapus mahasiswa | Admin menghapus mahasiswa dengan memperhatikan relasi. | Admin | Must | 1. Konfirmasi sebelum hapus.<br>2. Mahasiswa **tanpa** KRS dapat dihapus beserta akunnya (dalam satu transaksi).<br>3. Mahasiswa yang **sudah memiliki** KRS ditolak (`409`) dengan pesan "Mahasiswa memiliki riwayat KRS; ubah status menjadi Nonaktif" (BR-014). |
| FR-019 | Cari mahasiswa | Pencarian berdasarkan NIM atau nama. | Admin | Must | 1. Pencarian tidak peka huruf besar/kecil (`ILIKE` berparameter).<br>2. Dapat digabung dengan filter FR-020.<br>3. Hasil kosong menampilkan pesan "Data tidak ditemukan". |
| FR-020 | Filter mahasiswa | Filter berdasarkan program studi dan angkatan. | Admin | Must | 1. Pilihan filter diambil dari data yang ada.<br>2. Filter dapat dikombinasikan dan direset. |

### 6.5 Modul D — Manajemen Dosen

| ID | Fitur | Deskripsi | Aktor | Prioritas | Acceptance criteria |
|---|---|---|---|---|---|
| FR-021 | Daftar dosen | Menampilkan NIDN, nama, email, jumlah mata kuliah diampu. | Admin | Must | 1. Pagination sama dengan FR-014.<br>2. Jumlah mata kuliah dihitung dengan `LEFT JOIN` + `COUNT`. |
| FR-022 | Tambah dosen | Admin menambah dosen beserta akun login dalam satu transaksi. | Admin | Must | 1. Field wajib: NIDN, nama, email, password awal.<br>2. NIDN dan email unik (BR-002, BR-003).<br>3. Transaksi atomik seperti FR-016 AC-3. |
| FR-023 | Edit dosen | Admin memperbarui data dosen. | Admin | Must | 1. Validasi sama dengan FR-022 (kecuali password).<br>2. Duplikasi NIDN/email ditolak. |
| FR-024 | Hapus dosen | Admin menghapus dosen dengan memperhatikan relasi. | Admin | Must | 1. Dosen yang masih menjadi pengampu mata kuliah ditolak (`409`) dengan pesan agar pengampu dialihkan terlebih dahulu (BR-014).<br>2. Dosen tanpa relasi dihapus beserta akunnya dalam satu transaksi. |
| FR-025 | Cari dosen | Pencarian berdasarkan NIDN atau nama. | Admin | Must | 1. Perilaku sama dengan FR-019. |

### 6.6 Modul E — Manajemen Mata Kuliah

| ID | Fitur | Deskripsi | Aktor | Prioritas | Acceptance criteria |
|---|---|---|---|---|---|
| FR-026 | Daftar mata kuliah | Menampilkan kode, nama, SKS, semester, dosen pengampu. | Admin, Dosen, Mahasiswa | Must | 1. Nama dosen pengampu tampil melalui `JOIN` dengan dosen.<br>2. Dapat difilter berdasarkan semester dan dicari berdasarkan kode/nama.<br>3. Dosen dan Mahasiswa hanya mendapat tampilan read-only. |
| FR-027 | Tambah mata kuliah | Admin menambah mata kuliah dengan SKS, semester, dan dosen pengampu. | Admin | Must | 1. Field wajib: kode, nama, SKS, semester, dosen pengampu.<br>2. Kode unik (BR-004).<br>3. SKS dalam rentang 1–6 dan semester 1–8 (BR-006, [ASUMSI A-005, A-006]).<br>4. Dosen pengampu dipilih dari daftar dosen yang ada (FK valid). |
| FR-028 | Edit mata kuliah | Admin memperbarui mata kuliah, termasuk mengganti dosen pengampu. | Admin | Must | 1. Validasi sama dengan FR-027.<br>2. Perubahan SKS tidak mengubah KRS yang sudah DISETUJUI secara retroaktif dalam tampilan total SKS historis [ASUMSI A-017]. |
| FR-029 | Hapus mata kuliah | Admin menghapus mata kuliah dengan memperhatikan relasi. | Admin | Must | 1. Mata kuliah yang sudah tercantum di detail KRS ditolak (`409`) (BR-014).<br>2. Mata kuliah tanpa relasi terhapus dan hilang dari daftar. |
| FR-030 | Mata kuliah yang diampu | Dosen melihat daftar mata kuliah yang diampunya beserta jumlah peserta. | Dosen | Must | 1. Hanya mata kuliah dengan dosen pengampu = dosen yang login.<br>2. Jumlah peserta dihitung dari detail KRS dengan status KRS DISETUJUI. |

### 6.7 Modul F — Manajemen KRS

#### 6.7.1 Siklus Status KRS [ASUMSI A-004]

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Mahasiswa membuat KRS
    DRAFT --> DRAFT: Tambah / hapus mata kuliah
    DRAFT --> DIAJUKAN: Mahasiswa mengajukan
    DIAJUKAN --> DISETUJUI: Admin menyetujui
    DIAJUKAN --> DITOLAK: Admin menolak + catatan
    DITOLAK --> DRAFT: Mahasiswa merevisi
    DISETUJUI --> [*]
```

| Status | Arti | Dapat diubah oleh mahasiswa? |
|---|---|---|
| DRAFT | KRS sedang disusun | Ya |
| DIAJUKAN | Menunggu keputusan Admin | Tidak |
| DISETUJUI | KRS sah; dosen dapat memberi nilai | Tidak (final) |
| DITOLAK | Dikembalikan dengan catatan alasan | Ya, dengan mengubahnya kembali ke DRAFT |

#### 6.7.2 Alur Transaksi KRS (Detail)

1. **Menentukan periode.** Sistem membaca periode akademik aktif (tahun akademik dan semester Ganjil/Genap) dari konfigurasi [ASUMSI A-002, A-003]. Contoh: 2026/2027 Ganjil.
2. **Membuat KRS.** Mahasiswa berstatus Aktif membuka halaman KRS. Bila belum ada KRS pada periode aktif, sistem membuat satu baris KRS berstatus DRAFT (BR-016: satu KRS per mahasiswa per periode).
3. **Memilih mata kuliah.** Mahasiswa memilih satu atau lebih mata kuliah dari daftar yang tersedia (FR-031). Pilihan disimpan sebagai detail KRS.
4. **Validasi server** (FR-033), dijalankan setiap kali detail KRS disimpan dan saat pengajuan:
   - KRS milik mahasiswa yang login dan berstatus DRAFT;
   - setiap mata kuliah ada di database (FK valid, BR-010);
   - tidak ada mata kuliah ganda dalam KRS yang sama (BR-008);
   - total SKS tidak melebihi batas maksimum [ASUMSI A-007: 24 SKS];
   - KRS minimal berisi satu mata kuliah saat diajukan.
5. **Penyimpanan atomik.** Perubahan detail KRS dijalankan dalam satu transaksi database:
   `BEGIN` → kunci baris KRS (`SELECT … FOR UPDATE`) dan cek status DRAFT → hapus detail lama yang tidak dipilih → sisipkan detail baru → hitung ulang total SKS → `COMMIT`. Bila ada validasi atau constraint yang gagal → `ROLLBACK`, sehingga tidak ada KRS setengah tersimpan.
6. **Pengajuan.** Mahasiswa menekan "Ajukan". Dalam satu transaksi, sistem memvalidasi ulang (langkah 4), mengubah status menjadi DIAJUKAN, dan mencatat tanggal pengajuan.
7. **Pemrosesan Admin.** Admin membuka KRS berstatus DIAJUKAN, melihat rincian mata kuliah dan total SKS, lalu memilih:
   - **Setujui** → status DISETUJUI, dicatat siapa dan kapan memproses;
   - **Tolak** → status DITOLAK dengan catatan alasan wajib diisi.
   Perubahan status hanya sah bila status saat ini DIAJUKAN (dicek dengan `UPDATE … WHERE id = $1 AND status = 'DIAJUKAN'`; bila 0 baris terpengaruh → `409`).
8. **Revisi.** KRS DITOLAK dapat dikembalikan mahasiswa ke DRAFT, lalu langkah 3–6 diulang.
9. **Dampak ke nilai.** Hanya detail KRS pada KRS DISETUJUI yang muncul sebagai peserta mata kuliah dan dapat dinilai dosen (BR-011, BR-017).

#### 6.7.3 Requirement KRS

| ID | Fitur | Deskripsi | Aktor | Prioritas | Acceptance criteria |
|---|---|---|---|---|---|
| FR-031 | Mata kuliah tersedia | Menampilkan mata kuliah yang dapat dipilih pada KRS. | Mahasiswa | Must | 1. Menampilkan kode, nama, SKS, semester, dosen.<br>2. Mata kuliah yang sudah ada di KRS diberi tanda "Dipilih".<br>3. Dapat difilter berdasarkan semester [ASUMSI A-008: semua mata kuliah dapat diambil semua program studi]. |
| FR-032 | Menyusun KRS (draft) | Mahasiswa membuat KRS periode aktif dan memilih/menghapus mata kuliah. | Mahasiswa | Must | 1. Hanya satu KRS per periode per mahasiswa.<br>2. Total SKS diperbarui setiap kali pilihan berubah.<br>3. Draft tersimpan di database dan tetap ada setelah logout. |
| FR-033 | Validasi pilihan KRS | Server memvalidasi isi KRS sesuai §6.7.2 langkah 4. | Sistem | Must | 1. Mata kuliah ganda ditolak dengan pesan jelas.<br>2. Melebihi batas SKS ditolak dan menampilkan total SKS saat ini.<br>3. Mata kuliah yang tidak ada → `400`/`404`.<br>4. Mengubah KRS berstatus selain DRAFT → `409`. |
| FR-034 | Mengajukan KRS | Mahasiswa mengajukan KRS untuk diproses Admin. | Mahasiswa | Must | 1. Status berubah DRAFT → DIAJUKAN dan tanggal pengajuan tercatat.<br>2. KRS kosong tidak dapat diajukan.<br>3. Setelah diajukan, tombol ubah/hapus mata kuliah tidak tersedia. |
| FR-035 | Rincian KRS | Menampilkan header KRS (mahasiswa, periode, status, total SKS, catatan) dan daftar mata kuliah. | Admin, Mahasiswa (milik sendiri), Dosen (terbatas) | Must | 1. Data diambil dengan `JOIN` KRS–detail KRS–mata kuliah–dosen.<br>2. Mahasiswa membuka KRS orang lain → `403`.<br>3. Dosen hanya melihat baris mata kuliah yang diampunya. |
| FR-036 | Riwayat KRS | Mahasiswa melihat KRS dari semua periode. | Mahasiswa | Must | 1. Diurutkan dari periode terbaru.<br>2. Setiap baris menampilkan periode, total SKS, status. |
| FR-037 | Status KRS | Status KRS terlihat jelas beserta catatan penolakan. | Mahasiswa | Must | 1. Status ditampilkan dengan label/badge berbeda.<br>2. Bila DITOLAK, catatan admin tampil dan tersedia aksi "Revisi". |
| FR-038 | Daftar seluruh KRS | Admin melihat semua KRS. | Admin | Must | 1. Filter: periode, status, program studi; pencarian NIM/nama.<br>2. Kolom: NIM, nama, periode, total SKS, status, tanggal pengajuan. |
| FR-039 | Memproses KRS | Admin menyetujui atau menolak KRS berstatus DIAJUKAN. | Admin | Must | 1. Hanya KRS DIAJUKAN yang dapat diproses.<br>2. Penolakan wajib menyertakan catatan.<br>3. Pemroses dan waktu proses tercatat.<br>4. Pemrosesan ganda (dua admin bersamaan) hanya berhasil sekali; percobaan kedua → `409`. |
| FR-040 | Info KRS untuk dosen | Dosen melihat bahwa peserta tercatat melalui KRS yang disetujui, termasuk periode. | Dosen | Should | 1. Ditampilkan di halaman peserta (FR-041).<br>2. Dosen tidak dapat mengubah KRS. |

### 6.8 Modul G — Manajemen Nilai

| ID | Fitur | Deskripsi | Aktor | Prioritas | Acceptance criteria |
|---|---|---|---|---|---|
| FR-041 | Peserta mata kuliah | Menampilkan mahasiswa yang mengambil suatu mata kuliah melalui KRS DISETUJUI, beserta nilainya (jika ada). | Dosen (MK yang diampu), Admin | Must | 1. Query: detail KRS `JOIN` KRS (status DISETUJUI) `JOIN` mahasiswa `LEFT JOIN` nilai.<br>2. Dapat difilter per periode.<br>3. Dosen membuka MK yang tidak diampu → `403`. |
| FR-042 | Input nilai | Dosen memberi nilai angka untuk peserta. | Dosen | Must | 1. Nilai angka 0–100 (BR-007) [ASUMSI A-010].<br>2. Nilai huruf dihitung otomatis (FR-044).<br>3. Satu detail KRS hanya memiliki satu nilai (BR-018); input kedua diperlakukan sebagai pembaruan (FR-043) atau ditolak `409`.<br>4. Server memastikan dosen adalah pengampu MK (BR-012) dan KRS DISETUJUI (BR-017).<br>5. Mendukung input beberapa peserta sekaligus dalam satu transaksi (Should). |
| FR-043 | Perbarui nilai | Dosen mengubah nilai yang sudah diinput. | Dosen | Must | 1. Validasi sama dengan FR-042.<br>2. Waktu pembaruan tercatat (`updated_at`). |
| FR-044 | Konversi nilai huruf | Sistem mengonversi nilai angka ke huruf dan bobot. | Sistem | Must | 1. Mengikuti tabel konversi [ASUMSI A-010].<br>2. Konversi konsisten di semua tampilan (satu sumber aturan, di server atau database). |
| FR-045 | Nilai mahasiswa | Mahasiswa melihat nilai per periode (setara KHS). | Mahasiswa | Must | 1. Hanya nilai milik sendiri (`mahasiswa_id` dari sesi).<br>2. Kolom: kode, mata kuliah, SKS, nilai angka, huruf.<br>3. Mata kuliah tanpa nilai tampil "Belum dinilai". |
| FR-046 | Riwayat nilai dan IP/IPK | Mahasiswa melihat seluruh riwayat nilai, IP per periode, dan IPK. | Mahasiswa | Should | 1. IP = Σ(bobot × SKS) / Σ SKS untuk mata kuliah yang sudah dinilai, dihitung dengan agregasi SQL.<br>2. Rumus dan bobot mengikuti [ASUMSI A-010]. |
| FR-047 | Rekap nilai dosen | Dosen melihat rekap nilai per mata kuliah yang diampu. | Dosen | Must | 1. Menampilkan jumlah peserta, jumlah dinilai, rata-rata, nilai tertinggi/terendah, distribusi huruf.<br>2. Dihitung dengan `COUNT`, `AVG`, `MIN`, `MAX`, `GROUP BY`. |
| FR-048 | Nilai untuk Admin | Admin melihat seluruh nilai (read-only). | Admin | Should | 1. Filter: periode, mata kuliah, program studi.<br>2. Admin tidak memiliki aksi edit nilai [ASUMSI A-011]. |

### 6.9 Modul H — Laporan Akademik

| ID | Fitur | Deskripsi | Aktor | Prioritas | Acceptance criteria |
|---|---|---|---|---|---|
| FR-049 | Rekap mahasiswa | Jumlah mahasiswa per program studi, angkatan, dan status. | Admin | Must | 1. Dihitung dengan `GROUP BY`.<br>2. Menampilkan total keseluruhan. |
| FR-050 | Rekap mata kuliah | Daftar mata kuliah dengan SKS, dosen, dan jumlah peserta per periode. | Admin | Must | 1. Mata kuliah tanpa peserta tetap tampil dengan jumlah 0 (`LEFT JOIN`). |
| FR-051 | Rekap peserta mata kuliah | Daftar peserta untuk satu mata kuliah dan periode. | Admin, Dosen (MK diampu) | Must | 1. Menggunakan query yang sama dengan FR-041.<br>2. Menampilkan jumlah peserta. |
| FR-052 | Rekap KRS | Jumlah KRS per status dan per program studi; rata-rata SKS yang diambil. | Admin | Must | 1. Dapat difilter per periode.<br>2. Dihitung dengan agregasi. |
| FR-053 | Rekap nilai | Distribusi nilai huruf dan rata-rata nilai per mata kuliah/periode. | Admin, Dosen (MK diampu) | Must | 1. Dosen hanya mendapat rekap mata kuliah yang diampu.<br>2. Dihitung dengan agregasi. |
| FR-054 | Pencarian dan filter laporan | Semua laporan mendukung filter yang relevan (periode, program studi, angkatan, mata kuliah). | Admin, Dosen | Should | 1. Filter diteruskan sebagai parameter query, bukan disusun dengan penggabungan string.<br>2. Filter dapat direset. |

### 6.10 Modul I — Profile

| ID | Fitur | Deskripsi | Aktor | Prioritas | Acceptance criteria |
|---|---|---|---|---|---|
| FR-055 | Profil pengguna | Menampilkan profil sesuai role (Mahasiswa: NIM, prodi, angkatan, status; Dosen: NIDN, mata kuliah diampu; Admin: email). | Semua | Must | 1. Data profil read-only bagi Dosen dan Mahasiswa [ASUMSI A-018]; perubahan data dilakukan Admin.<br>2. Dari halaman profil tersedia akses ke Ganti Password (FR-008). |

**Ringkasan jumlah requirement:** 55 FR (Must: 47, Should: 8, Could: 0).

---

## 7. Business Rules

| ID | Aturan | Sumber | Penegakan |
|---|---|---|---|
| BR-001 | NIM harus unik. | [RESMI — brief] | `UNIQUE` di database + pengecekan server dengan pesan ramah. |
| BR-002 | NIDN harus unik. | [RESMI — brief] | `UNIQUE` + server. |
| BR-003 | Email pengguna harus unik (tidak peka huruf besar/kecil). | [RESMI — brief] | `UNIQUE` pada email yang dinormalisasi huruf kecil + server. |
| BR-004 | Kode mata kuliah harus unik. | [RESMI — brief] | `UNIQUE` + server. |
| BR-005 | Atribut wajib tidak boleh kosong (mis. NIM, nama, email, kode MK, nama MK, SKS, semester). | [RESMI — brief] | `NOT NULL` + validasi server (string kosong/spasi ditolak). |
| BR-006 | SKS harus bilangan bulat dalam rentang 1–6. | Rentang: [ASUMSI A-005] | `CHECK` + server. |
| BR-007 | Nilai angka berada pada rentang 0–100. | Rentang: [ASUMSI A-010] | `CHECK` + server. |
| BR-008 | Mahasiswa tidak boleh mengambil mata kuliah yang sama dua kali dalam KRS semester yang sama. | [RESMI — brief] | `UNIQUE (krs, mata_kuliah)` pada detail KRS, digabung BR-016. |
| BR-009 | KRS harus terhubung dengan mahasiswa yang terdaftar. | [RESMI — brief] | FK KRS → mahasiswa. |
| BR-010 | Detail KRS harus terhubung dengan mata kuliah yang valid. | [RESMI — brief] | FK detail KRS → mata kuliah dan → KRS. |
| BR-011 | Nilai harus terkait dengan detail KRS yang valid. | [RESMI — brief] | FK nilai → detail KRS. |
| BR-012 | Dosen hanya dapat mengelola nilai mata kuliah yang diampunya. | [RESMI — brief] | Server: cek dosen pengampu MK = dosen sesi sebelum insert/update. |
| BR-013 | Mahasiswa hanya dapat melihat informasi akademik miliknya sendiri. | [RESMI — brief] | Server: `mahasiswa_id` diambil dari sesi. |
| BR-014 | Penghapusan data harus mempertimbangkan relasi antarentitas. Data induk yang masih direferensikan tidak boleh dihapus; gunakan perubahan status sebagai alternatif. | Prinsip: [RESMI — brief]; kebijakan RESTRICT: [ASUMSI A-019] | FK `ON DELETE RESTRICT` (default) + pesan `409`. Pengecualian: detail KRS ikut terhapus bila mahasiswa menghapus mata kuliah dari KRS DRAFT. |
| BR-015 | Status KRS mengikuti alur DRAFT → DIAJUKAN → DISETUJUI/DITOLAK; DITOLAK → DRAFT. Transisi lain ditolak. | Prinsip: [RESMI — brief]; alur: [ASUMSI A-004] | `CHECK` nilai status + server memvalidasi transisi. |
| BR-016 | Satu mahasiswa hanya memiliki satu KRS per tahun akademik dan semester. | [ASUMSI A-003] | `UNIQUE (mahasiswa, tahun_akademik, semester)`. |
| BR-017 | Nilai hanya dapat diinput untuk detail KRS pada KRS berstatus DISETUJUI. | [ASUMSI A-004] | Server; opsional dipertegas trigger (keputusan di `schema.md`). |
| BR-018 | Satu detail KRS memiliki paling banyak satu nilai. | [KEPUTUSAN TIM] | `UNIQUE` pada FK nilai → detail KRS. |
| BR-019 | Total SKS dalam satu KRS tidak boleh melebihi 24 SKS. | [ASUMSI A-007] | Server, divalidasi dalam transaksi. |
| BR-020 | Hanya mahasiswa berstatus Aktif yang dapat menyusun dan mengajukan KRS. | [ASUMSI A-016] | Server. |
| BR-021 | Akun nonaktif tidak dapat login. | [KEPUTUSAN TIM] | Server pada FR-001. |
| BR-022 | Semester mata kuliah berada pada rentang 1–8; angkatan berupa tahun empat digit yang wajar (mis. 2000 s.d. tahun berjalan). | [ASUMSI A-006] | `CHECK` + server. |
| BR-023 | Role pengguna hanya salah satu dari ADMIN, DOSEN, MAHASISWA; akun DOSEN/MAHASISWA terhubung ke tepat satu data dosen/mahasiswa. | [KEPUTUSAN TIM] | `CHECK` role + FK unik dari mahasiswa/dosen ke users. |

---

## 8. Non-Functional Requirements

| ID | Kategori | Requirement | Cara verifikasi |
|---|---|---|---|
| NFR-001 | Security | Seluruh query database memakai parameter (`$1`, `$2`, …) melalui `pg`; tidak ada penggabungan string dari input pengguna ke SQL. Nama kolom untuk sorting dipilih dari daftar putih (whitelist). | Code review seluruh modul query; uji input `' OR '1'='1` pada pencarian. |
| NFR-002 | Security | Kredensial database dan secret sesi disimpan di environment variable (`.env.local`), tidak di-commit; tersedia `.env.example` tanpa nilai rahasia. | Cek `.gitignore` dan riwayat repository. |
| NFR-003 | Performance | Daftar data memakai pagination; laporan memakai agregasi di database, bukan perhitungan di JavaScript atas seluruh baris. Tidak ditetapkan target waktu respons karena belum ada dasar pengukuran; kinerja query diamati melalui EXPLAIN ANALYZE (§14.4). | Review kode; hasil uji performa. |
| NFR-004 | Performance | Koneksi database memakai satu `Pool` bersama (singleton) agar tidak membuka koneksi baru setiap request. | Review kode. |
| NFR-005 | Usability | Setiap form menampilkan label, penanda field wajib, dan pesan error per field dalam Bahasa Indonesia. Aksi destruktif (hapus, tolak KRS) membutuhkan konfirmasi. | Uji manual/demo. |
| NFR-006 | Usability | Setiap halaman daftar memiliki keadaan kosong, keadaan memuat (loading), dan keadaan error. | Uji manual. |
| NFR-007 | Reliability | Operasi yang mengubah lebih dari satu tabel (buat mahasiswa+akun, simpan detail KRS, ajukan KRS, input nilai massal) dijalankan dalam transaksi; kegagalan menghasilkan `ROLLBACK` penuh. | Uji integritas: paksa error di tengah transaksi lalu cek tidak ada data parsial. |
| NFR-008 | Maintainability | Struktur folder memisahkan halaman, Route Handler, validasi, dan modul query; penamaan konsisten (Bahasa Indonesia untuk domain, mis. `mahasiswa`, `mata_kuliah`). Skrip SQL (DDL, seed, query uji) disimpan di repository. | Review struktur repository. |
| NFR-009 | Responsiveness | Tampilan dapat dipakai pada lebar layar desktop dan mobile (≥ 360 px); tabel lebar dapat digulir horizontal; sidebar menjadi menu yang dapat dibuka/tutup di layar kecil. | Uji di DevTools beberapa ukuran layar. |
| NFR-010 | Error handling | Response error memakai format JSON seragam (§12.1). Error tak terduga mengembalikan `500` dengan pesan umum; detail teknis (stack trace, pesan PostgreSQL, nama tabel) hanya dicatat di log server. | Uji dengan memicu error constraint dan error koneksi. |
| NFR-011 | Data integrity | Integritas dijaga dua lapis: validasi server (pesan ramah) dan constraint database (PK, FK, UNIQUE, NOT NULL, CHECK) sebagai lapisan akhir. Kode error PostgreSQL dipetakan ke HTTP status (§12.1). | Data Validation & Integrity Testing (§14). |
| NFR-012 | Authentication security | Password di-hash (bcrypt, cost factor ≥ 10); pesan login gagal bersifat umum; cookie sesi `httpOnly` + `SameSite` + masa berlaku. | Cek isi tabel users di pgAdmin; inspeksi cookie di browser. |
| NFR-013 | Authorization security | Setiap Route Handler terlindungi memanggil fungsi pemeriksa sesi dan role yang sama (satu helper terpusat); kepemilikan data dicek di query. | Uji akses silang antar-role (TS-AUTHZ di §14.5). |
| NFR-014 | Compatibility | Aplikasi berjalan pada versi terbaru Chrome, Edge, dan Firefox. | Uji manual. |
| NFR-015 | Portability | Proyek dapat dijalankan dari repository dengan langkah terdokumentasi: install dependency, buat database, jalankan DDL dan seed, isi `.env.local`, jalankan aplikasi. | Anggota tim lain berhasil menjalankan dari awal mengikuti README. |

---

## 9. User Stories

### 9.1 Admin

| ID | User story | Acceptance criteria | FR terkait |
|---|---|---|---|
| US-A01 | **As an** Admin, **I want** to log in and see an academic statistics dashboard, **so that** I can monitor the academic condition at a glance. | 1. Setelah login, dashboard admin tampil.<br>2. Statistik mahasiswa, dosen, mata kuliah, dan KRS per status sesuai isi database.<br>3. KRS yang menunggu proses ditampilkan. | FR-001, FR-009 |
| US-A02 | **As an** Admin, **I want** to add, edit, and delete student records, **so that** student data stays accurate. | 1. Mahasiswa baru beserta akunnya tersimpan.<br>2. NIM/email ganda ditolak dengan pesan jelas.<br>3. Mahasiswa yang memiliki KRS tidak dapat dihapus dan sistem menyarankan ubah status. | FR-014, FR-016–FR-018 |
| US-A03 | **As an** Admin, **I want** to search and filter students by program and cohort, **so that** I can find records quickly. | 1. Pencarian NIM/nama berfungsi tanpa peka huruf besar/kecil.<br>2. Filter program studi dan angkatan dapat digabung. | FR-019, FR-020 |
| US-A04 | **As an** Admin, **I want** to manage lecturer records, **so that** courses can be assigned to the right lecturers. | 1. CRUD dosen berjalan.<br>2. NIDN ganda ditolak.<br>3. Dosen pengampu aktif tidak dapat dihapus. | FR-021–FR-025 |
| US-A05 | **As an** Admin, **I want** to manage courses with credits, semester, and lecturer, **so that** students can choose valid courses in their KRS. | 1. Kode MK unik.<br>2. SKS di luar 1–6 ditolak.<br>3. Mata kuliah yang sudah ada di KRS tidak dapat dihapus. | FR-026–FR-029 |
| US-A06 | **As an** Admin, **I want** to approve or reject submitted KRS, **so that** only valid study plans become official. | 1. Hanya KRS DIAJUKAN yang dapat diproses.<br>2. Penolakan mewajibkan catatan.<br>3. Status baru terlihat oleh mahasiswa. | FR-038, FR-039 |
| US-A07 | **As an** Admin, **I want** to view academic reports, **so that** I can summarize students, courses, KRS, and grades. | 1. Lima jenis rekap tersedia.<br>2. Angka sesuai hasil query di pgAdmin.<br>3. Filter periode berfungsi. | FR-049–FR-054 |
| US-A08 | **As an** Admin, **I want** to deactivate accounts and reset passwords, **so that** access can be controlled. | 1. Akun nonaktif tidak bisa login.<br>2. Admin tidak dapat menonaktifkan dirinya sendiri. | FR-012, FR-013 |

### 9.2 Dosen

| ID | User story | Acceptance criteria | FR terkait |
|---|---|---|---|
| US-D01 | **As a** Lecturer, **I want** to see the courses I teach, **so that** I know which classes I must grade. | 1. Hanya mata kuliah yang saya ampu tampil.<br>2. Jumlah peserta per mata kuliah tampil. | FR-010, FR-030 |
| US-D02 | **As a** Lecturer, **I want** to see students enrolled in my course, **so that** I can grade the right students. | 1. Peserta berasal dari KRS DISETUJUI.<br>2. Membuka mata kuliah dosen lain ditolak. | FR-041, FR-040 |
| US-D03 | **As a** Lecturer, **I want** to enter and update grades for my students, **so that** their academic results are recorded. | 1. Nilai 0–100 diterima; di luar rentang ditolak.<br>2. Nilai huruf muncul otomatis.<br>3. Perubahan nilai tersimpan dan waktu pembaruan tercatat. | FR-042–FR-044 |
| US-D04 | **As a** Lecturer, **I want** to see a grade recap for my course, **so that** I can evaluate class performance. | 1. Rata-rata, tertinggi, terendah, dan distribusi huruf tampil.<br>2. Jumlah peserta belum dinilai terlihat. | FR-047, FR-053 |
| US-D05 | **As a** Lecturer, **I want** to view my profile, **so that** I can confirm my data is correct. | 1. NIDN, nama, email, dan mata kuliah diampu tampil. | FR-055 |

### 9.3 Mahasiswa

| ID | User story | Acceptance criteria | FR terkait |
|---|---|---|---|
| US-M01 | **As a** Student, **I want** to see my dashboard, **so that** I know my KRS status and credits. | 1. Identitas, status KRS periode aktif, dan total SKS tampil.<br>2. Hanya data milik saya. | FR-011 |
| US-M02 | **As a** Student, **I want** to browse available courses, **so that** I can plan my study. | 1. Daftar mata kuliah dengan SKS dan dosen tampil.<br>2. Filter semester berfungsi. | FR-026, FR-031 |
| US-M03 | **As a** Student, **I want** to build and submit my KRS, **so that** I am registered for courses this semester. | 1. Mata kuliah ganda ditolak.<br>2. Total SKS > 24 ditolak.<br>3. Setelah diajukan, status menjadi DIAJUKAN dan KRS terkunci. | FR-032–FR-034 |
| US-M04 | **As a** Student, **I want** to see my KRS status and history, **so that** I know whether my plan was approved. | 1. Riwayat seluruh periode tampil.<br>2. Catatan penolakan tampil dan KRS dapat direvisi. | FR-035–FR-037 |
| US-M05 | **As a** Student, **I want** to see my grades, **so that** I can track my academic progress. | 1. Nilai per periode tampil.<br>2. Mata kuliah tanpa nilai bertanda "Belum dinilai".<br>3. Nilai mahasiswa lain tidak dapat diakses. | FR-045, FR-046 |
| US-M06 | **As a** Student, **I want** to change my password, **so that** my account stays secure. | 1. Password lama harus benar.<br>2. Password baru memenuhi panjang minimum. | FR-008 |

---

## 10. User Flows

Setiap diagram memperlihatkan jalur berhasil dan gagal. Pemeriksaan sesi dan role terjadi di server pada setiap request API.

### 10.1 Login dan Autentikasi

```mermaid
flowchart TD
    A["Buka aplikasi"] --> B{"Sesi valid?"}
    B -->|Ya| R["Arahkan ke dashboard sesuai role"]
    B -->|Tidak| C["Halaman Login"]
    C --> D["Isi email dan password"]
    D --> E{"Field lengkap dan format email valid?"}
    E -->|Tidak| E1["Tampilkan error per field"] --> D
    E -->|Ya| F["POST /api/auth/login"]
    F --> G{"Email terdaftar dan password cocok?"}
    G -->|Tidak| G1["401: Email atau password salah"] --> D
    G -->|Ya| H{"Akun aktif?"}
    H -->|Tidak| H1["403: Akun tidak aktif"] --> D
    H -->|Ya| I["Buat token sesi, set cookie httpOnly"]
    I --> J{"Role?"}
    J -->|ADMIN| K["Dashboard Admin"]
    J -->|DOSEN| L["Dashboard Dosen"]
    J -->|MAHASISWA| M["Dashboard Mahasiswa"]
```

### 10.2 Admin Mengelola Mahasiswa

```mermaid
flowchart TD
    A["Admin buka menu Mahasiswa"] --> B["GET /api/mahasiswa dengan cari, filter, halaman"]
    B --> C{"Aksi?"}
    C -->|Tambah| D["Isi form mahasiswa + password awal"]
    D --> E{"Validasi server lolos?"}
    E -->|Tidak| E1["400: tampilkan error field"] --> D
    E -->|Ya| F["BEGIN: insert users + mahasiswa"]
    F --> G{"NIM atau email unik?"}
    G -->|Tidak| G1["ROLLBACK, 409: NIM/email sudah terdaftar"] --> D
    G -->|Ya| H["COMMIT, notifikasi sukses"] --> B
    C -->|Edit| I["Ubah data di form"]
    I --> J{"Valid dan tidak duplikat?"}
    J -->|Tidak| J1["400/409: tampilkan error"] --> I
    J -->|Ya| K["UPDATE, notifikasi sukses"] --> B
    C -->|Hapus| L["Dialog konfirmasi"]
    L -->|Batal| B
    L -->|Ya| M{"Mahasiswa punya KRS?"}
    M -->|Ya| M1["409: tidak dapat dihapus, sarankan status Nonaktif"] --> B
    M -->|Tidak| N["BEGIN: hapus mahasiswa + akun, COMMIT"] --> B
```

### 10.3 Admin Mengelola Mata Kuliah

```mermaid
flowchart TD
    A["Admin buka menu Mata Kuliah"] --> B["Daftar mata kuliah + dosen pengampu"]
    B --> C{"Aksi?"}
    C -->|Tambah/Edit| D["Isi kode, nama, SKS, semester, dosen"]
    D --> E{"SKS 1-6, semester 1-8, field wajib terisi?"}
    E -->|Tidak| E1["400: tampilkan error"] --> D
    E -->|Ya| F{"Kode unik dan dosen ada?"}
    F -->|Tidak| F1["409 kode duplikat / 400 dosen tidak valid"] --> D
    F -->|Ya| G["INSERT/UPDATE, notifikasi sukses"] --> B
    C -->|Hapus| H["Konfirmasi"]
    H --> I{"Mata kuliah ada di detail KRS?"}
    I -->|Ya| I1["409: masih digunakan pada KRS"] --> B
    I -->|Tidak| J["DELETE, notifikasi sukses"] --> B
```

### 10.4 Mahasiswa Mengajukan KRS

```mermaid
flowchart TD
    A["Mahasiswa buka menu KRS"] --> B{"Status mahasiswa Aktif?"}
    B -->|Tidak| B1["Pesan: tidak dapat mengisi KRS"]
    B -->|Ya| C{"KRS periode aktif sudah ada?"}
    C -->|Tidak| D["POST /api/krs: buat KRS DRAFT"] --> E
    C -->|Ya| C1{"Status KRS?"}
    C1 -->|DIAJUKAN atau DISETUJUI| C2["Tampilkan rincian read-only"]
    C1 -->|DITOLAK| C3["Tampilkan catatan, tombol Revisi ke DRAFT"] --> E
    C1 -->|DRAFT| E["Pilih / hapus mata kuliah"]
    E --> F["PUT /api/krs/id: simpan dalam transaksi"]
    F --> G{"Mata kuliah valid, tidak ganda, total SKS maks 24?"}
    G -->|Tidak| G1["ROLLBACK, 400/409: tampilkan alasan"] --> E
    G -->|Ya| H["COMMIT, total SKS diperbarui"]
    H --> I{"Ajukan sekarang?"}
    I -->|Belum| E
    I -->|Ya| J["PATCH /api/krs/id/status = DIAJUKAN"]
    J --> K{"KRS tidak kosong dan masih DRAFT?"}
    K -->|Tidak| K1["400/409: tidak dapat diajukan"] --> E
    K -->|Ya| L["Status DIAJUKAN, KRS terkunci"]
```

### 10.5 Admin Memproses Pengajuan KRS

```mermaid
flowchart TD
    A["Admin buka menu KRS, filter status DIAJUKAN"] --> B["Pilih KRS"]
    B --> C["Lihat rincian: mahasiswa, mata kuliah, total SKS"]
    C --> D{"Keputusan?"}
    D -->|Setujui| E["PATCH status = DISETUJUI"]
    D -->|Tolak| F["Isi catatan alasan"]
    F --> F1{"Catatan terisi?"}
    F1 -->|Tidak| F2["400: catatan wajib"] --> F
    F1 -->|Ya| G["PATCH status = DITOLAK + catatan"]
    E --> H{"Status saat ini masih DIAJUKAN?"}
    G --> H
    H -->|Tidak| H1["409: KRS sudah diproses / berubah"] --> A
    H -->|Ya| I["Simpan status, pemroses, waktu proses"]
    I --> J["Kembali ke daftar, notifikasi sukses"]
```

### 10.6 Dosen Menginput Nilai

```mermaid
flowchart TD
    A["Dosen buka Mata Kuliah Saya"] --> B["Pilih mata kuliah"]
    B --> C{"Dosen adalah pengampu?"}
    C -->|Tidak| C1["403: akses ditolak"]
    C -->|Ya| D["GET peserta: KRS DISETUJUI + nilai yang ada"]
    D --> E{"Ada peserta?"}
    E -->|Tidak| E1["Pesan: belum ada peserta"]
    E -->|Ya| F["Isi / ubah nilai angka"]
    F --> G{"Nilai 0-100?"}
    G -->|Tidak| G1["400: nilai di luar rentang"] --> F
    G -->|Ya| H{"Nilai sudah ada?"}
    H -->|Belum| I["POST /api/nilai"]
    H -->|Sudah| J["PUT /api/nilai/id"]
    I --> K{"Server: pengampu valid dan KRS DISETUJUI?"}
    J --> K
    K -->|Tidak| K1["403/409: ditolak"] --> F
    K -->|Ya| L["Simpan nilai angka + huruf"]
    L --> M["Tabel peserta diperbarui"]
```

### 10.7 Mahasiswa Melihat Nilai

```mermaid
flowchart TD
    A["Mahasiswa buka menu Nilai"] --> B["GET /api/nilai: mahasiswa_id dari sesi"]
    B --> C{"Sesi valid?"}
    C -->|Tidak| C1["401: arahkan ke login"]
    C -->|Ya| D{"Ada KRS DISETUJUI?"}
    D -->|Tidak| D1["Pesan: belum ada data nilai"]
    D -->|Ya| E["Pilih periode"]
    E --> F["Tampilkan mata kuliah, SKS, nilai angka, huruf"]
    F --> G{"Mata kuliah sudah dinilai?"}
    G -->|Belum| G1["Tampil: Belum dinilai"]
    G -->|Sudah| H["Tampil nilai + IP periode dan IPK"]
```

### 10.8 Admin Melihat Laporan Akademik

```mermaid
flowchart TD
    A["Admin buka menu Laporan"] --> B["Pilih jenis laporan"]
    B --> C["Atur filter: periode, prodi, angkatan, mata kuliah"]
    C --> D{"Filter valid?"}
    D -->|Tidak| D1["400: tampilkan pesan filter tidak valid"] --> C
    D -->|Ya| E["GET /api/laporan/jenis dengan parameter"]
    E --> F{"Query berhasil?"}
    F -->|Tidak| F1["500: pesan umum, detail hanya di log server"]
    F -->|Ya| G{"Ada data?"}
    G -->|Tidak| G1["Tampilkan keadaan kosong"]
    G -->|Ya| H["Tampilkan tabel rekap dan ringkasan angka"]
```

---

## 11. Application Modules dan Navigasi

### 11.1 Daftar Modul

| Kode | Modul | Fungsi | Aktor | FR |
|---|---|---|---|---|
| M-AUTH | Authentication | Login, logout, sesi, RBAC, ganti password, manajemen akun oleh Admin | Semua | FR-001–FR-008, FR-012–FR-013 |
| M-DASH | Dashboard | Ringkasan statistik berbeda per role | Semua | FR-009–FR-011 |
| M-MHS | Mahasiswa | Data induk mahasiswa: CRUD, cari, filter | Admin | FR-014–FR-020 |
| M-DSN | Dosen | Data induk dosen: CRUD, cari | Admin | FR-021–FR-025 |
| M-MK | Mata Kuliah | Data induk mata kuliah; daftar MK diampu untuk dosen | Admin, Dosen, Mahasiswa | FR-026–FR-030 |
| M-KRS | KRS | Penyusunan, pengajuan, pemrosesan, riwayat KRS | Mahasiswa, Admin, Dosen (lihat) | FR-031–FR-040 |
| M-NIL | Nilai | Peserta, input/pembaruan nilai, konversi, KHS, rekap | Dosen, Mahasiswa, Admin (lihat) | FR-041–FR-048 |
| M-LAP | Laporan | Rekap mahasiswa, mata kuliah, peserta, KRS, nilai | Admin, Dosen (terbatas) | FR-049–FR-054 |
| M-PRF | Profile | Profil pengguna dan akses ganti password | Semua | FR-055, FR-008 |

### 11.2 Struktur Navigasi per Role

Rute halaman bersifat indikatif; rincian layout ada di `design.md`.

**Admin**

| Menu | Sub-menu | Rute indikatif |
|---|---|---|
| Dashboard | — | `/admin` |
| Data Master | Mahasiswa | `/admin/mahasiswa` |
| | Dosen | `/admin/dosen` |
| | Mata Kuliah | `/admin/mata-kuliah` |
| Akademik | KRS | `/admin/krs`, `/admin/krs/[id]` |
| | Nilai | `/admin/nilai` |
| Laporan | Mahasiswa · Mata Kuliah · KRS · Nilai | `/admin/laporan/[jenis]` |
| Pengguna | Akun | `/admin/users` |
| Profil | Profil & Ganti Password | `/profil` |

**Dosen**

| Menu | Rute indikatif |
|---|---|
| Dashboard | `/dosen` |
| Mata Kuliah Saya | `/dosen/mata-kuliah` |
| Peserta & Input Nilai | `/dosen/mata-kuliah/[id]` |
| Rekap Nilai | `/dosen/rekap-nilai` |
| Profil | `/profil` |

**Mahasiswa**

| Menu | Rute indikatif |
|---|---|
| Dashboard | `/mahasiswa` |
| Mata Kuliah | `/mahasiswa/mata-kuliah` |
| KRS Saya (periode aktif) | `/mahasiswa/krs` |
| Riwayat KRS | `/mahasiswa/krs/riwayat` |
| Nilai | `/mahasiswa/nilai` |
| Profil | `/profil` |

Akses ke rute role lain diarahkan ke dashboard role sendiri; namun pengamanan utama tetap di API (§5.4).

---

## 12. API Requirements

### 12.1 Konvensi Umum

- **Base path:** `/api`. Implementasi: Next.js Route Handlers (`app/api/<resource>/route.js`, `app/api/<resource>/[id]/route.js`).
- **Format:** JSON, `Content-Type: application/json`.
- **Autentikasi:** cookie sesi `httpOnly` (FR-004). Semua endpoint kecuali `POST /api/auth/login` mewajibkan sesi.
- **Pagination & pencarian (endpoint daftar):** `?page=1&limit=10&q=…&sort=…&order=asc|desc`. Kolom `sort` divalidasi terhadap whitelist.
- **Response sukses:**

```json
{ "success": true, "data": { }, "meta": { "page": 1, "limit": 10, "total": 42 } }
```

- **Response error:**

```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "NIM wajib diisi", "fields": { "nim": "Wajib diisi" } } }
```

| HTTP | Kode error | Kapan |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Input tidak lengkap / format salah / di luar rentang (termasuk PostgreSQL `23502` NOT NULL dan `23514` CHECK) |
| 401 | `UNAUTHENTICATED` | Tidak ada sesi / sesi kedaluwarsa / login gagal |
| 403 | `FORBIDDEN` | Role tidak diizinkan, akun nonaktif, atau data bukan milik pengguna |
| 404 | `NOT_FOUND` | Data dengan ID tidak ada |
| 409 | `CONFLICT` | Duplikat (`23505`), data masih direferensikan (`23503` saat hapus), transisi status tidak sah |
| 500 | `INTERNAL_ERROR` | Error tak terduga; pesan umum, detail hanya di log |

### 12.2 Daftar Endpoint

| # | Method | URL | Tujuan | Role |
|---|---|---|---|---|
| 1 | POST | `/api/auth/login` | Login | Publik |
| 2 | POST | `/api/auth/logout` | Logout | Semua |
| 3 | GET | `/api/auth/me` | Data pengguna aktif + profil | Semua |
| 4 | PUT | `/api/auth/password` | Ganti password sendiri | Semua |
| 5 | GET | `/api/dashboard` | Statistik dashboard sesuai role | Semua |
| 6 | GET | `/api/users` | Daftar akun | Admin |
| 7 | PATCH | `/api/users/[id]` | Aktif/nonaktif, reset password | Admin |
| 8 | GET | `/api/mahasiswa` | Daftar mahasiswa | Admin |
| 9 | POST | `/api/mahasiswa` | Tambah mahasiswa + akun | Admin |
| 10 | GET | `/api/mahasiswa/[id]` | Detail mahasiswa | Admin; Mahasiswa (diri sendiri) |
| 11 | PUT | `/api/mahasiswa/[id]` | Edit mahasiswa | Admin |
| 12 | DELETE | `/api/mahasiswa/[id]` | Hapus mahasiswa | Admin |
| 13 | GET | `/api/dosen` | Daftar dosen | Admin |
| 14 | POST | `/api/dosen` | Tambah dosen + akun | Admin |
| 15 | GET | `/api/dosen/[id]` | Detail dosen | Admin |
| 16 | PUT | `/api/dosen/[id]` | Edit dosen | Admin |
| 17 | DELETE | `/api/dosen/[id]` | Hapus dosen | Admin |
| 18 | GET | `/api/mata-kuliah` | Daftar mata kuliah (`?diampu=me` untuk dosen) | Semua |
| 19 | POST | `/api/mata-kuliah` | Tambah mata kuliah | Admin |
| 20 | GET | `/api/mata-kuliah/[id]` | Detail mata kuliah | Semua |
| 21 | PUT | `/api/mata-kuliah/[id]` | Edit mata kuliah | Admin |
| 22 | DELETE | `/api/mata-kuliah/[id]` | Hapus mata kuliah | Admin |
| 23 | GET | `/api/mata-kuliah/[id]/peserta` | Peserta + nilai | Admin; Dosen (pengampu) |
| 24 | GET | `/api/krs` | Daftar KRS (scope sesuai role) | Admin; Mahasiswa (milik sendiri) |
| 25 | POST | `/api/krs` | Buat KRS DRAFT periode aktif | Mahasiswa |
| 26 | GET | `/api/krs/[id]` | Rincian KRS | Admin; Mahasiswa (milik sendiri); Dosen (baris MK diampu) |
| 27 | PUT | `/api/krs/[id]` | Ganti daftar mata kuliah KRS DRAFT | Mahasiswa (milik sendiri) |
| 28 | PATCH | `/api/krs/[id]/status` | Transisi status KRS | Mahasiswa (ajukan/revisi); Admin (setujui/tolak) |
| 29 | GET | `/api/nilai` | Daftar nilai (scope sesuai role) | Semua (terbatas) |
| 30 | POST | `/api/nilai` | Input nilai (tunggal/massal) | Dosen (pengampu) |
| 31 | PUT | `/api/nilai/[id]` | Perbarui nilai | Dosen (pengampu) |
| 32 | GET | `/api/laporan/mahasiswa` | Rekap mahasiswa | Admin |
| 33 | GET | `/api/laporan/mata-kuliah` | Rekap mata kuliah + jumlah peserta | Admin |
| 34 | GET | `/api/laporan/krs` | Rekap KRS | Admin |
| 35 | GET | `/api/laporan/nilai` | Rekap nilai | Admin; Dosen (MK diampu) |

**Penyesuaian terhadap rancangan awal brief:**
- Ditambahkan `GET /api/dosen/[id]` dan `GET /api/mata-kuliah/[id]` untuk halaman edit/detail.
- Ditambahkan `GET /api/mata-kuliah/[id]/peserta` karena "rekap peserta" dan input nilai membutuhkan daftar peserta per mata kuliah.
- Ditambahkan `PATCH /api/krs/[id]/status` agar perubahan isi KRS (`PUT`) terpisah dari perubahan status, sehingga validasi transisi lebih jelas.
- Ditambahkan `GET /api/laporan/mata-kuliah` untuk rekap mata kuliah dan peserta.
- Ditambahkan `GET /api/dashboard`, `GET/PATCH /api/users`, dan `PUT /api/auth/password` untuk FR dashboard, manajemen akun, dan ganti password.
- **Tidak** disediakan `DELETE /api/krs/[id]` dan `DELETE /api/nilai/[id]`: KRS cukup dikosongkan/direvisi, dan nilai cukup diperbarui; penghapusan menambah risiko integritas tanpa kebutuhan yang jelas.

### 12.3 Spesifikasi Endpoint

#### Authentication

**1. `POST /api/auth/login`**
- **Body:** `{ "email": string, "password": string }`
- **Validasi:** keduanya wajib; format email valid; email dinormalisasi huruf kecil.
- **Response 200:** `{ user: { id, email, role, nama } }` + header `Set-Cookie` sesi.
- **Error:** 400 (field kosong), 401 (kredensial salah — pesan umum), 403 (akun nonaktif).

**2. `POST /api/auth/logout`**
- **Body:** tidak ada. **Response 200:** `{ message }` + cookie dihapus. **Error:** 401 bila tanpa sesi (opsional diperlakukan sukses).

**3. `GET /api/auth/me`**
- **Response 200:** `{ id, email, role, profil: {...} }` — profil berisi data mahasiswa atau dosen terkait. Tanpa hash password.
- **Error:** 401.

**4. `PUT /api/auth/password`**
- **Body:** `{ passwordLama, passwordBaru, konfirmasiPassword }`
- **Validasi:** password lama cocok; password baru ≥ panjang minimum [A-014]; konfirmasi sama.
- **Error:** 400, 401.

#### Dashboard

**5. `GET /api/dashboard`**
- **Perilaku:** isi response ditentukan oleh role sesi (FR-009/010/011).
- **Response 200 (contoh Admin):** `{ totalMahasiswaAktif, totalDosen, totalMataKuliah, krsPerStatus: { DRAFT, DIAJUKAN, DISETUJUI, DITOLAK }, krsMenunggu: [...] }`
- **Error:** 401.

#### Users

**6. `GET /api/users`** — Query: `role`, `aktif`, `q`, `page`, `limit`. Response: daftar akun tanpa hash. Error: 401, 403.

**7. `PATCH /api/users/[id]`**
- **Body:** `{ isActive?: boolean, passwordBaru?: string }`
- **Validasi:** minimal satu field; admin tidak dapat menonaktifkan dirinya sendiri; password memenuhi panjang minimum.
- **Error:** 400, 401, 403, 404.

#### Mahasiswa

**8. `GET /api/mahasiswa`** — Query: `q` (NIM/nama), `programStudi`, `angkatan`, `status`, `page`, `limit`, `sort`, `order`. Response: daftar + `meta`. Error: 400 (parameter tidak valid), 401, 403.

**9. `POST /api/mahasiswa`**
- **Body:** `{ nim, nama, email, programStudi, angkatan, status?, password }`
- **Validasi:** BR-001, BR-003, BR-005, BR-022; format NIM [A-020].
- **Proses:** transaksi insert akun (role MAHASISWA) + data mahasiswa.
- **Response 201:** data mahasiswa tanpa password.
- **Error:** 400, 401, 403, 409 (NIM/email duplikat).

**10. `GET /api/mahasiswa/[id]`**
- **Otorisasi:** Admin; Mahasiswa hanya jika `id` = `mahasiswa_id` sesi.
- **Response 200:** profil + ringkasan (jumlah KRS, total SKS lulus/IPK bila tersedia).
- **Error:** 401, 403, 404.

**11. `PUT /api/mahasiswa/[id]`** — Body: `{ nim, nama, email, programStudi, angkatan, status }`. Validasi sama dengan #9; email juga diperbarui di akun dalam transaksi. Error: 400, 401, 403, 404, 409.

**12. `DELETE /api/mahasiswa/[id]`** — Proses: cek relasi KRS; bila tidak ada, transaksi hapus mahasiswa + akun. Error: 401, 403, 404, 409 (masih memiliki KRS).

#### Dosen

**13. `GET /api/dosen`** — Query: `q` (NIDN/nama), `page`, `limit`, `sort`. Response: daftar + jumlah MK diampu. Error: 401, 403.

**14. `POST /api/dosen`** — Body: `{ nidn, nama, email, password }`. Validasi: BR-002, BR-003, BR-005; format NIDN [A-020]. Transaksi akun + dosen. Response 201. Error: 400, 401, 403, 409.

**15. `GET /api/dosen/[id]`** — Response: profil + daftar MK diampu. Error: 401, 403, 404.

**16. `PUT /api/dosen/[id]`** — Body: `{ nidn, nama, email }`. Error: 400, 401, 403, 404, 409.

**17. `DELETE /api/dosen/[id]`** — Ditolak bila masih menjadi pengampu mata kuliah. Error: 401, 403, 404, 409.

#### Mata Kuliah

**18. `GET /api/mata-kuliah`**
- **Query:** `q` (kode/nama), `semester`, `dosenId`, `diampu=me` (khusus Dosen), `page`, `limit`.
- **Response:** `{ id, kode, nama, sks, semester, dosen: { id, nama } }[]`.
- **Error:** 400, 401.

**19. `POST /api/mata-kuliah`** — Body: `{ kode, nama, sks, semester, dosenId }`. Validasi: BR-004, BR-005, BR-006, BR-022; `dosenId` harus ada. Response 201. Error: 400, 401, 403, 409.

**20. `GET /api/mata-kuliah/[id]`** — Error: 401, 404.

**21. `PUT /api/mata-kuliah/[id]`** — Body sama dengan #19. Error: 400, 401, 403, 404, 409.

**22. `DELETE /api/mata-kuliah/[id]`** — Ditolak bila sudah tercantum di detail KRS. Error: 401, 403, 404, 409.

**23. `GET /api/mata-kuliah/[id]/peserta`**
- **Query:** `tahunAkademik`, `semester` (default periode aktif).
- **Otorisasi:** Admin; Dosen hanya bila pengampu.
- **Response:** `{ mataKuliah, peserta: [{ detailKrsId, nim, nama, programStudi, nilai: { id, angka, huruf } | null }], ringkasan: { jumlahPeserta, sudahDinilai } }`
- **Error:** 401, 403, 404.

#### KRS

**24. `GET /api/krs`**
- **Query:** Admin: `tahunAkademik`, `semester`, `status`, `programStudi`, `q`, `page`; Mahasiswa: hanya `tahunAkademik`, `semester` (scope otomatis ke miliknya).
- **Response:** `{ id, mahasiswa: { nim, nama }, tahunAkademik, semester, status, totalSks, tanggalPengajuan }[]`
- **Error:** 401, 403 (Dosen).

**25. `POST /api/krs`**
- **Body:** tidak ada (periode dari konfigurasi aktif, mahasiswa dari sesi).
- **Validasi:** mahasiswa berstatus Aktif (BR-020); belum ada KRS pada periode aktif (BR-016).
- **Response 201:** KRS DRAFT kosong.
- **Error:** 401, 403, 409 (KRS periode ini sudah ada — response menyertakan `id` KRS yang ada).

**26. `GET /api/krs/[id]`**
- **Response:** header KRS + `detail: [{ id, mataKuliah: { kode, nama, sks, dosen } }]` + `catatan`, `diprosesOleh`, `diprosesAt`.
- **Error:** 401, 403, 404.

**27. `PUT /api/krs/[id]`**
- **Body:** `{ mataKuliahIds: number[] }` — daftar lengkap pilihan (menggantikan isi sebelumnya).
- **Validasi:** KRS milik sesi; status DRAFT; array tanpa duplikat; semua ID ada; total SKS ≤ 24 (BR-008, BR-010, BR-019).
- **Proses:** transaksi sesuai §6.7.2 langkah 5.
- **Response 200:** rincian KRS terbaru dengan `totalSks`.
- **Error:** 400 (duplikat, MK tidak ada, batas SKS), 401, 403, 404, 409 (status bukan DRAFT).

**28. `PATCH /api/krs/[id]/status`**
- **Body:** `{ status: "DIAJUKAN" | "DRAFT" | "DISETUJUI" | "DITOLAK", catatan?: string }`
- **Transisi sah:** Mahasiswa: DRAFT→DIAJUKAN, DITOLAK→DRAFT. Admin: DIAJUKAN→DISETUJUI, DIAJUKAN→DITOLAK (catatan wajib).
- **Validasi:** role sesuai transisi; KRS tidak kosong saat diajukan; status saat ini sesuai (update bersyarat).
- **Error:** 400 (catatan kosong, KRS kosong), 401, 403, 404, 409 (transisi tidak sah / sudah diproses).

#### Nilai

**29. `GET /api/nilai`**
- **Scope:** Mahasiswa → nilai sendiri (query `tahunAkademik`, `semester`), termasuk IP/IPK bila FR-046 dibuat; Dosen → wajib `mataKuliahId` yang diampu; Admin → filter `tahunAkademik`, `semester`, `mataKuliahId`, `programStudi`.
- **Error:** 400, 401, 403.

**30. `POST /api/nilai`**
- **Body:** `{ items: [{ detailKrsId, nilaiAngka }] }` (satu atau banyak).
- **Validasi:** 0 ≤ nilaiAngka ≤ 100; setiap detail KRS milik MK yang diampu dosen sesi; KRS DISETUJUI; belum ada nilai (BR-007, BR-011, BR-012, BR-017, BR-018).
- **Proses:** satu transaksi untuk semua item; satu item gagal → seluruhnya dibatalkan dan response menyebutkan item yang gagal.
- **Response 201:** nilai tersimpan dengan `nilaiHuruf`.
- **Error:** 400, 401, 403, 404, 409 (nilai sudah ada).

**31. `PUT /api/nilai/[id]`** — Body: `{ nilaiAngka }`. Validasi sama dengan #30 (kecuali syarat belum ada nilai). Error: 400, 401, 403, 404.

#### Laporan

Semua endpoint laporan bersifat read-only, memakai query agregasi, dan menerima filter sebagai parameter query.

**32. `GET /api/laporan/mahasiswa`** — Query: `programStudi`, `angkatan`, `status`. Response: `{ perProgramStudi: [...], perAngkatan: [...], perStatus: [...], total }`. Role: Admin.

**33. `GET /api/laporan/mata-kuliah`** — Query: `tahunAkademik`, `semester`, `semesterMk`. Response: `[{ kode, nama, sks, dosen, jumlahPeserta }]`. Role: Admin.

**34. `GET /api/laporan/krs`** — Query: `tahunAkademik`, `semester`, `programStudi`. Response: `{ perStatus: [...], perProgramStudi: [...], rataRataSks }`. Role: Admin.

**35. `GET /api/laporan/nilai`** — Query: `tahunAkademik`, `semester`, `mataKuliahId`. Response: `[{ mataKuliah, jumlahPeserta, jumlahDinilai, rataRata, min, max, distribusiHuruf }]`. Role: Admin; Dosen (otomatis dibatasi pada MK yang diampu).

Error umum endpoint laporan: 400 (filter tidak valid), 401, 403, 500.

---

## 13. Database Requirements

> Bagian ini menetapkan **kebutuhan** data. Struktur tabel final, tipe data, nama constraint, DDL, ERD, dan normalisasi akan ditetapkan di **`schema.md`**. Nama dan atribut di bawah bersifat indikatif.

### 13.1 Entitas

| Entitas | Tujuan | Atribut indikatif | Kebutuhan constraint |
|---|---|---|---|
| **Users** | Akun login dan role | id, email, password_hash, role, is_active, created_at, updated_at | PK; email `UNIQUE` + `NOT NULL`; role `CHECK` (ADMIN/DOSEN/MAHASISWA); password_hash `NOT NULL` |
| **Mahasiswa** [entitas utama] | Data induk mahasiswa | id, user_id, nim, nama, program_studi, angkatan, status, created_at, updated_at | PK; nim `UNIQUE NOT NULL`; user_id FK → users `UNIQUE`; angkatan `CHECK`; status `CHECK` |
| **Dosen** | Data induk dosen | id, user_id, nidn, nama, created_at, updated_at | PK; nidn `UNIQUE NOT NULL`; user_id FK → users `UNIQUE` |
| **Mata Kuliah** [entitas utama] | Data induk mata kuliah | id, kode, nama, sks, semester, dosen_id, created_at, updated_at | PK; kode `UNIQUE NOT NULL`; sks `CHECK` 1–6; semester `CHECK` 1–8; dosen_id FK → dosen |
| **KRS** [entitas utama] | Header rencana studi per mahasiswa per periode | id, mahasiswa_id, tahun_akademik, semester_akademik, status, tanggal_pengajuan, catatan, diproses_oleh, diproses_at, created_at, updated_at | PK; mahasiswa_id FK `NOT NULL`; status `CHECK`; `UNIQUE (mahasiswa_id, tahun_akademik, semester_akademik)`; diproses_oleh FK → users (nullable) |
| **Detail KRS** | Mata kuliah yang dipilih dalam KRS (pemecah relasi M:N KRS–Mata Kuliah) | id, krs_id, mata_kuliah_id, sks_diambil (snapshot) | PK; FK krs_id dan mata_kuliah_id `NOT NULL`; `UNIQUE (krs_id, mata_kuliah_id)` |
| **Nilai** [entitas utama] | Nilai untuk satu mata kuliah yang diambil | id, detail_krs_id, nilai_angka, nilai_huruf, dinilai_oleh, created_at, updated_at | PK; detail_krs_id FK `UNIQUE NOT NULL`; nilai_angka `CHECK` 0–100; dinilai_oleh FK → dosen |

Catatan desain untuk `schema.md`:
- Total SKS KRS dapat dihitung dengan agregasi dari detail KRS (disarankan) atau disimpan sebagai kolom turunan; pilih salah satu dan jelaskan alasannya.
- `sks_diambil` di detail KRS menjaga riwayat bila SKS mata kuliah diubah kemudian [ASUMSI A-017].
- `nilai_huruf` dapat disimpan (diisi oleh server/trigger) atau dihitung saat query; pastikan satu sumber aturan konversi (FR-044).
- Program studi disimpan sebagai atribut teks atau tabel referensi terpisah — diputuskan di `schema.md` (OQ-008).
- Periode akademik aktif dibaca dari konfigurasi aplikasi [ASUMSI A-002]; tabel periode akademik hanya ditambahkan bila diwajibkan.

### 13.2 Relasi

| Relasi | Kardinalitas | Aturan hapus (kebutuhan) |
|---|---|---|
| Users – Mahasiswa | 1 : 0..1 | Akun dihapus bersama mahasiswa dalam transaksi aplikasi |
| Users – Dosen | 1 : 0..1 | Sama seperti di atas |
| Dosen – Mata Kuliah | 1 : N (dosen mengampu banyak MK) [ASUMSI A-022] | RESTRICT |
| Mahasiswa – KRS | 1 : N (satu per periode) | RESTRICT |
| KRS – Detail KRS | 1 : N | Detail dapat dihapus selama KRS DRAFT |
| Mata Kuliah – Detail KRS | 1 : N | RESTRICT |
| Detail KRS – Nilai | 1 : 0..1 | RESTRICT |

```mermaid
erDiagram
    USERS ||--o| MAHASISWA : "memiliki akun"
    USERS ||--o| DOSEN : "memiliki akun"
    DOSEN ||--o{ MATA_KULIAH : "mengampu"
    MAHASISWA ||--o{ KRS : "mengajukan"
    KRS ||--o{ DETAIL_KRS : "berisi"
    MATA_KULIAH ||--o{ DETAIL_KRS : "dipilih dalam"
    DETAIL_KRS ||--o| NILAI : "dinilai"
```

*Diagram ini konseptual; ERD lengkap dengan atribut dibuat di `schema.md`.*

### 13.3 Kemampuan Database yang Wajib Didukung

| Kemampuan | Penerapan di NUSADIKA |
|---|---|
| CRUD | Mahasiswa, dosen, mata kuliah (penuh); KRS dan detail KRS; nilai (create/read/update). |
| PK dan FK | Semua tabel memiliki PK; relasi pada §13.2 memakai FK. |
| NOT NULL | Atribut wajib pada BR-005. |
| UNIQUE | NIM, NIDN, email, kode MK, (krs, mata_kuliah), (mahasiswa, periode), detail_krs pada nilai. |
| CHECK | SKS, semester, angkatan, nilai angka, status KRS, status mahasiswa, role. |
| JOIN | Rincian KRS (4 tabel), peserta + nilai (`LEFT JOIN`), KHS mahasiswa, laporan. |
| Agregasi | Dashboard dan laporan (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `GROUP BY`, `HAVING` bila perlu). |
| Transaksi | Tambah mahasiswa/dosen + akun; simpan dan ajukan KRS; proses KRS; input nilai massal. |
| Data integrity | Kombinasi constraint + validasi server (NFR-011). |
| Query performance testing | `EXPLAIN ANALYZE` pada query pencarian, JOIN, dan agregasi; indeks pendukung ditetapkan di `schema.md`. |
| View / function / trigger | **Opsional** — hanya bila diwajibkan dosen (V-09). Kandidat: view rekap nilai, function konversi nilai huruf, trigger `updated_at`. |

### 13.4 Kebutuhan Query Utama

| ID | Query | Dipakai oleh |
|---|---|---|
| Q-01 | Daftar mahasiswa dengan pencarian, filter, pagination | FR-014, FR-019, FR-020 |
| Q-02 | Rincian KRS: KRS ⋈ detail KRS ⋈ mata kuliah ⋈ dosen | FR-035 |
| Q-03 | Peserta MK: detail KRS ⋈ KRS (DISETUJUI) ⋈ mahasiswa ⟕ nilai | FR-041, FR-051 |
| Q-04 | Jumlah peserta per mata kuliah (mata kuliah ⟕ detail KRS, `GROUP BY`) | FR-030, FR-050 |
| Q-05 | Rekap nilai per mata kuliah (`AVG`, `MIN`, `MAX`, distribusi huruf) | FR-047, FR-053 |
| Q-06 | KHS dan IP/IPK mahasiswa | FR-045, FR-046 |
| Q-07 | Rekap mahasiswa per prodi/angkatan/status | FR-049 |
| Q-08 | Rekap KRS per status dan prodi | FR-009, FR-052 |

### 13.5 Kebutuhan Data Dummy

| Data | Jumlah minimum yang disarankan | Tujuan |
|---|---|---|
| Admin | 1–2 akun | Demo role Admin |
| Dosen | 5 | Beberapa dosen mengampu > 1 MK |
| Mahasiswa | 30, tersebar di ≥ 3 program studi dan ≥ 3 angkatan, termasuk status Aktif dan Nonaktif | Uji filter dan laporan |
| Mata kuliah | 15, semester 1–8, SKS bervariasi | Uji batas SKS |
| KRS | Mencakup keempat status dan ≥ 2 periode | Demo siklus KRS dan riwayat |
| Nilai | Sebagian peserta sudah dinilai, sebagian belum | Demo input nilai dan rekap |
| Data uji performa | Dataset terpisah yang lebih besar (dibuat dengan `generate_series`), jumlah baris dicatat saat pengujian | §14.4 |

Seluruh data fiktif. Seed disimpan sebagai file SQL di repository (mis. `database/seed.sql`). Password akun demo didokumentasikan hanya di README untuk keperluan demo.

---

## 14. Database Testing Requirements

### 14.1 Ketentuan Umum

- Empat kategori wajib sesuai panduan dosen **[RESMI]**: Data Validation, Data Integrity, Query Testing, Basic Query Performance.
- Pengujian dijalankan langsung di PostgreSQL (Query Tool pgAdmin) dan, bila relevan, melalui API.
- Kolom **Actual Result** dan **Status** sengaja dibiarkan **"Menunggu pelaksanaan"** / **"Belum diuji"**. Hasil aktual, waktu eksekusi, dan status Pass/Fail **hanya diisi setelah pengujian benar-benar dijalankan**, disertai bukti (screenshot pgAdmin atau output).
- Skrip uji disimpan di repository (mis. `database/tests/`). Pengujian yang sengaja memicu error dijalankan dalam `BEGIN … ROLLBACK` agar data dummy tidak berubah.
- Format tabel di bawah dapat disesuaikan dengan format yang diminta di PDF (V-05).

### 14.2 A. Data Validation Testing

| ID | Skenario | Langkah uji | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| TV-01 | NIM kosong (NULL) | `INSERT` mahasiswa tanpa NIM | Ditolak oleh `NOT NULL` | Menunggu pelaksanaan | Belum diuji |
| TV-02 | NIM berisi string kosong lewat API | `POST /api/mahasiswa` dengan `nim: ""` | `400 VALIDATION_ERROR`, tidak ada baris baru | Menunggu pelaksanaan | Belum diuji |
| TV-03 | Email duplikat | `INSERT` users dengan email yang sudah ada (beda huruf besar/kecil) | Ditolak oleh `UNIQUE` | Menunggu pelaksanaan | Belum diuji |
| TV-04 | NIM duplikat | `INSERT` mahasiswa dengan NIM yang sudah ada | Ditolak oleh `UNIQUE` | Menunggu pelaksanaan | Belum diuji |
| TV-05 | NIDN duplikat | `INSERT` dosen dengan NIDN yang sudah ada | Ditolak oleh `UNIQUE` | Menunggu pelaksanaan | Belum diuji |
| TV-06 | Kode MK duplikat | `INSERT` mata kuliah dengan kode yang sudah ada | Ditolak oleh `UNIQUE` | Menunggu pelaksanaan | Belum diuji |
| TV-07 | SKS negatif | `INSERT` mata kuliah dengan `sks = -1` | Ditolak oleh `CHECK` | Menunggu pelaksanaan | Belum diuji |
| TV-08 | SKS di luar rentang | `sks = 0` dan `sks = 7` | Keduanya ditolak oleh `CHECK` | Menunggu pelaksanaan | Belum diuji |
| TV-09 | Nilai di luar rentang | `nilai_angka = 101` dan `-5` | Keduanya ditolak oleh `CHECK` | Menunggu pelaksanaan | Belum diuji |
| TV-10 | Nilai batas | `nilai_angka = 0` dan `100` | Keduanya diterima | Menunggu pelaksanaan | Belum diuji |
| TV-11 | Status KRS tidak dikenal | `UPDATE` KRS `status = 'SELESAI'` | Ditolak oleh `CHECK` | Menunggu pelaksanaan | Belum diuji |
| TV-12 | Semester MK di luar rentang | `semester = 9` | Ditolak oleh `CHECK` | Menunggu pelaksanaan | Belum diuji |

### 14.3 B. Data Integrity Testing

| ID | Skenario | Langkah uji | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| TI-01 | KRS dengan mahasiswa yang tidak tersedia | `INSERT` KRS dengan `mahasiswa_id` yang tidak ada | Ditolak oleh FK | Menunggu pelaksanaan | Belum diuji |
| TI-02 | Detail KRS dengan mata kuliah yang tidak tersedia | `INSERT` detail KRS dengan `mata_kuliah_id` yang tidak ada | Ditolak oleh FK | Menunggu pelaksanaan | Belum diuji |
| TI-03 | Primary key duplikat | `INSERT` baris dengan `id` eksplisit yang sudah ada | Ditolak oleh PK | Menunggu pelaksanaan | Belum diuji |
| TI-04 | Hapus mahasiswa yang masih direferensikan KRS | `DELETE` mahasiswa yang memiliki KRS | Ditolak oleh FK (RESTRICT) | Menunggu pelaksanaan | Belum diuji |
| TI-05 | Hapus mata kuliah yang masih direferensikan detail KRS | `DELETE` mata kuliah tersebut | Ditolak oleh FK | Menunggu pelaksanaan | Belum diuji |
| TI-06 | Hapus dosen yang masih menjadi pengampu | `DELETE` dosen tersebut | Ditolak oleh FK | Menunggu pelaksanaan | Belum diuji |
| TI-07 | MK sama dua kali dalam satu KRS | `INSERT` detail KRS kedua dengan pasangan (krs, MK) yang sama | Ditolak oleh `UNIQUE` | Menunggu pelaksanaan | Belum diuji |
| TI-08 | Dua KRS untuk periode yang sama | `INSERT` KRS kedua untuk mahasiswa dan periode yang sama | Ditolak oleh `UNIQUE` | Menunggu pelaksanaan | Belum diuji |
| TI-09 | Nilai tanpa detail KRS valid | `INSERT` nilai dengan `detail_krs_id` yang tidak ada | Ditolak oleh FK | Menunggu pelaksanaan | Belum diuji |
| TI-10 | Dua nilai untuk satu detail KRS | `INSERT` nilai kedua untuk detail KRS yang sama | Ditolak oleh `UNIQUE` | Menunggu pelaksanaan | Belum diuji |
| TI-11 | Atomicity transaksi | `BEGIN`; insert users sukses; insert mahasiswa dengan NIM duplikat gagal; `ROLLBACK` | Akun users tidak tersimpan | Menunggu pelaksanaan | Belum diuji |

### 14.4 C. Query Testing

| ID | Skenario | Teknik SQL | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| TQ-01 | Menampilkan seluruh mahasiswa | `SELECT … ORDER BY nim` | Jumlah baris = jumlah mahasiswa di seed | Menunggu pelaksanaan | Belum diuji |
| TQ-02 | KRS mahasiswa tertentu | JOIN KRS–detail KRS–mata kuliah–dosen, filter NIM dan periode | Daftar MK sesuai seed; total SKS benar | Menunggu pelaksanaan | Belum diuji |
| TQ-03 | Jumlah peserta setiap mata kuliah | `LEFT JOIN` + `COUNT` + `GROUP BY`, hanya KRS DISETUJUI | MK tanpa peserta tampil 0; angka cocok dengan hitungan manual | Menunggu pelaksanaan | Belum diuji |
| TQ-04 | Rekap nilai per mata kuliah | `AVG`, `MIN`, `MAX`, `COUNT` + `GROUP BY` | Nilai cocok dengan perhitungan manual dari seed | Menunggu pelaksanaan | Belum diuji |
| TQ-05 | IP mahasiswa per periode | `SUM(bobot × sks) / SUM(sks)` | Cocok dengan perhitungan manual | Menunggu pelaksanaan | Belum diuji |
| TQ-06 | Rekap mahasiswa per prodi dan angkatan | `GROUP BY` dua kolom | Total = jumlah mahasiswa | Menunggu pelaksanaan | Belum diuji |
| TQ-07 | Rekap KRS per status | `GROUP BY status` | Total = jumlah KRS periode | Menunggu pelaksanaan | Belum diuji |
| TQ-08 | Peserta yang belum dinilai pada MK dosen tertentu | `LEFT JOIN` nilai `WHERE nilai.id IS NULL` | Daftar sesuai seed | Menunggu pelaksanaan | Belum diuji |

### 14.5 D. Basic Query Performance Testing

Setiap query dijalankan dengan `EXPLAIN ANALYZE` pada dataset uji performa (§13.5). Yang dicatat: jumlah baris data, jenis scan (Seq Scan / Index Scan / Bitmap), metode join, *planning time*, dan *execution time*. Bila indeks ditambahkan, catat hasil **sebelum dan sesudah** indeks pada dataset yang sama.

| ID | Query | Fokus pengamatan | Expected result | Actual result (rencana eksekusi & waktu) | Status |
|---|---|---|---|---|---|
| TP-01 | Pencarian mahasiswa berdasarkan NIM (`WHERE nim = $1`) | Apakah indeks UNIQUE NIM digunakan | Rencana eksekusi dan waktu tercatat; jenis scan dianalisis | Menunggu pelaksanaan | Belum diuji |
| TP-02 | Pencarian nama (`ILIKE '%…%'`) | Perilaku scan pada pola wildcard | Rencana eksekusi tercatat; keterbatasan indeks B-tree dijelaskan | Menunggu pelaksanaan | Belum diuji |
| TP-03 | JOIN rincian KRS (4 tabel) | Metode join dan penggunaan indeks FK | Rencana eksekusi tercatat | Menunggu pelaksanaan | Belum diuji |
| TP-04 | Laporan jumlah peserta per MK (agregasi) | Biaya `GROUP BY` / `HashAggregate` | Rencana eksekusi tercatat | Menunggu pelaksanaan | Belum diuji |
| TP-05 | Rekap nilai per MK | Biaya join + agregasi | Rencana eksekusi tercatat | Menunggu pelaksanaan | Belum diuji |

*Tidak ada target waktu eksekusi yang ditetapkan sebelum pengujian. Kesimpulan performa ditulis berdasarkan hasil aktual.*

### 14.6 Pengujian Pendukung Aplikasi (Tambahan)

Pengujian ini **tidak** termasuk empat kategori wajib, tetapi memverifikasi keamanan dan alur bisnis pada lapisan API.

| ID | Skenario | Expected result | Actual result | Status |
|---|---|---|---|---|
| AZ-01 | Request API tanpa sesi | `401` | Menunggu pelaksanaan | Belum diuji |
| AZ-02 | Mahasiswa memanggil `GET /api/mahasiswa` | `403` | Menunggu pelaksanaan | Belum diuji |
| AZ-03 | Mahasiswa membuka `GET /api/krs/[id]` milik mahasiswa lain | `403` | Menunggu pelaksanaan | Belum diuji |
| AZ-04 | Dosen menginput nilai untuk MK yang tidak diampu | `403`, tidak ada baris nilai baru | Menunggu pelaksanaan | Belum diuji |
| AZ-05 | Dosen menginput nilai untuk KRS berstatus DIAJUKAN | `409` | Menunggu pelaksanaan | Belum diuji |
| AZ-06 | Input `' OR '1'='1` pada parameter pencarian | Diperlakukan sebagai teks biasa; tidak ada data bocor | Menunggu pelaksanaan | Belum diuji |
| AZ-07 | Admin memproses KRS yang sudah DISETUJUI | `409` | Menunggu pelaksanaan | Belum diuji |
| AZ-08 | Mahasiswa mengajukan KRS dengan total SKS > 24 | `400`, status tetap DRAFT | Menunggu pelaksanaan | Belum diuji |

---

## 15. UI/UX Requirements

> Detail visual (komponen, tipografi, spacing, layout, ikon) akan dijabarkan di **`design.md`**. Bagian ini hanya menetapkan kebutuhan.

### 15.1 Arah Desain

**Premium Academic Dashboard** — premium, modern, elegan, profesional, minimalis, dan responsif.

| Nama warna | Hex | Peran yang disarankan |
|---|---|---|
| Deep Navy | `#101B2C` | Sidebar, header, teks judul, tombol utama |
| Warm Ivory | `#F5F2EB` | Latar belakang halaman |
| Champagne Gold | `#D6BB82` | Aksen: menu aktif, highlight, garis pemisah penting |
| Clean White | `#FFFFFF` | Kartu, tabel, form |
| Slate | `#536174` | Teks sekunder, label, ikon |

Kontras teks harus tetap terbaca: Champagne Gold dipakai sebagai aksen dan tidak dipakai untuk teks kecil di atas latar terang. Warna status (sukses, peringatan, error, info) untuk badge KRS dan pesan ditetapkan di `design.md`.

### 15.2 Kebutuhan UX

| ID | Kebutuhan |
|---|---|
| UX-01 | Setiap role memiliki dashboard dan sidebar berbeda (§11.2); menu yang tidak berwenang tidak ditampilkan. |
| UX-02 | Layout konsisten: sidebar + header (nama pengguna, role, logout) + area konten. |
| UX-03 | Tabel data memiliki pencarian, filter, pagination, keadaan kosong, dan loading. |
| UX-04 | Form menampilkan field wajib, pesan error per field, dan menonaktifkan tombol simpan selama proses. |
| UX-05 | Notifikasi singkat (toast) untuk aksi berhasil/gagal. |
| UX-06 | Konfirmasi sebelum hapus, tolak KRS, dan ajukan KRS. |
| UX-07 | Status KRS ditampilkan sebagai badge dengan warna berbeda dan label teks (tidak hanya warna). |
| UX-08 | Halaman KRS menampilkan total SKS dan sisa batas SKS secara langsung saat memilih mata kuliah. |
| UX-09 | Halaman input nilai memungkinkan pengisian beberapa peserta dalam satu tabel dan menampilkan nilai huruf hasil konversi. |
| UX-10 | Bahasa antarmuka: Bahasa Indonesia. |
| UX-11 | Responsif untuk desktop dan mobile (NFR-009). |
| UX-12 | Halaman 403 dan 404 yang informatif dengan tautan kembali ke dashboard. |

---

## 16. Security Requirements

| ID | Requirement | Penerapan | Terkait |
|---|---|---|---|
| SEC-01 | Password hashing | bcrypt dengan salt; hash tidak pernah dikirim ke klien | FR-003, NFR-012 |
| SEC-02 | Mekanisme sesi aman | Token bertanda tangan dengan secret dari env, disimpan di cookie `httpOnly`, `SameSite=Lax`, `Secure` (production), dengan masa berlaku | FR-004 |
| SEC-03 | Otorisasi server-side | Helper terpusat memeriksa sesi + role di setiap Route Handler | FR-006, NFR-013 |
| SEC-04 | Role-based access control | Matriks §5.3, prinsip default deny | §5 |
| SEC-05 | Parameterized SQL queries | Semua query `pg` memakai placeholder `$n` | NFR-001 |
| SEC-06 | Proteksi SQL injection | SEC-05 + whitelist untuk nama kolom sort/filter + validasi tipe parameter | AZ-06 |
| SEC-07 | Validasi input server-side | Tipe, panjang, format, rentang, dan enum divalidasi sebelum query; validasi frontend hanya pelengkap | NFR-011 |
| SEC-08 | Pembatasan akses data mahasiswa | `mahasiswa_id` diambil dari sesi; tidak dipercaya dari parameter | BR-013 |
| SEC-09 | Pembatasan nilai oleh dosen | Cek dosen pengampu di server sebelum insert/update nilai | BR-012 |
| SEC-10 | Pengelolaan environment variables | `DATABASE_URL`/kredensial DB dan `SESSION_SECRET` di `.env.local`; `.env*` di `.gitignore`; `.env.example` tanpa nilai rahasia | NFR-002 |
| SEC-11 | Tidak mengekspos kredensial database | Modul DB hanya diimpor di kode server; tidak ada variabel `NEXT_PUBLIC_` untuk kredensial | NFR-002 |
| SEC-12 | Error handling aman | Pesan umum ke klien; detail error PostgreSQL dan stack trace hanya di log server | NFR-010 |
| SEC-13 | Pesan login tidak membocorkan informasi | Pesan sama untuk email tidak terdaftar dan password salah | FR-001 |
| SEC-14 | Prinsip hak minimum database (Should) | Aplikasi memakai user PostgreSQL khusus aplikasi (bukan superuser `postgres`) dengan hak hanya pada database NUSADIKA | — |

---

## 17. Project Constraints

### 17.1 Batasan

| No | Batasan | Sumber |
|---|---|---|
| C-01 | Proyek merupakan tugas kelompok mata kuliah Sistem Basis Data. | [RESMI] |
| C-02 | Tema wajib Sistem Informasi Akademik (Kelompok 1). | [RESMI] |
| C-03 | Database wajib PostgreSQL. | [RESMI] |
| C-04 | Frontend menggunakan Next.js (React, JavaScript, Tailwind CSS). | [KEPUTUSAN TIM] |
| C-05 | Backend menggunakan Next.js Route Handlers. | [KEPUTUSAN TIM] — lihat §17.2 |
| C-06 | Akses database menggunakan package `pg`. | [KEPUTUSAN TIM] |
| C-07 | Database diakses dengan SQL manual. | [KEPUTUSAN TIM] |
| C-08 | Tidak menggunakan ORM. | [KEPUTUSAN TIM] |
| C-09 | Menggunakan satu repository. | [KEPUTUSAN TIM] |
| C-10 | Database dikelola menggunakan pgAdmin. | [KEPUTUSAN TIM] |
| C-11 | Menggunakan data dummy. | Brief |
| C-12 | Ruang lingkup harus realistis untuk proyek akhir (lihat §4.3 Out of Scope). | Brief |

### 17.2 Ketidaksesuaian dengan Panduan Dosen

Panduan dosen (PPT) mencantumkan **React + Node.js/Express + PostgreSQL**. NUSADIKA memakai **Next.js Route Handlers**, yang berbeda dari Express.js (penjelasan di §3.3). Jika Express diwajibkan secara eksplisit, kelompok perlu:
1. mengonfirmasi kepada dosen sebelum implementasi backend dimulai (OQ-001); dan
2. bila diminta, memindahkan Route Handlers ke server Express dengan memakai ulang modul query SQL yang sama.

### 17.3 Deliverables (Sementara)

| Deliverable | Status |
|---|---|
| `prd.md` | Dokumen ini |
| `schema.md` (ERD, kamus data, DDL, normalisasi) | Tahap berikutnya |
| `design.md` (desain UI/UX) | Tahap berikutnya |
| Source code aplikasi dalam satu repository | Tahap implementasi |
| Skrip SQL: DDL, seed, skrip pengujian | Tahap implementasi |
| Dokumentasi database testing dengan hasil aktual | Setelah pengujian |
| Laporan akhir, presentasi/demo, dan deliverable lain | [VERIFIKASI-PDF] (V-04, V-06) |

---

## 18. Acceptance Criteria dan Success Metrics

Proyek dinyatakan memenuhi PRD bila seluruh indikator **Must** berikut dapat diverifikasi saat demo atau pengujian. Tidak ada target angka (persentase, waktu respons) yang ditetapkan karena belum ada dasar pengukuran.

| ID | Indikator | Cara verifikasi | Prioritas |
|---|---|---|---|
| SM-01 | Pengguna dapat login dan diarahkan ke dashboard sesuai role | Demo login dengan tiga akun berbeda | Must |
| SM-02 | Akses lintas role ditolak di server | Uji AZ-01 s.d. AZ-04 | Must |
| SM-03 | Admin dapat menjalankan CRUD mahasiswa, dosen, dan mata kuliah | Demo + cek perubahan di pgAdmin | Must |
| SM-04 | Mahasiswa dapat menyusun dan mengajukan KRS; validasi duplikat dan batas SKS berfungsi | Demo + uji AZ-08, TI-07 | Must |
| SM-05 | Admin dapat menyetujui dan menolak KRS | Demo siklus status lengkap | Must |
| SM-06 | Dosen dapat menginput dan memperbarui nilai hanya untuk MK yang diampu | Demo + uji AZ-04 | Must |
| SM-07 | Mahasiswa dapat melihat nilai miliknya sendiri saja | Demo + uji AZ-03 | Must |
| SM-08 | Aplikasi membaca dan menyimpan data melalui PostgreSQL | Data yang dibuat di UI terlihat di pgAdmin, dan sebaliknya | Must |
| SM-09 | Query JOIN dan laporan menghasilkan data yang cocok dengan perhitungan manual | TQ-01 s.d. TQ-08 | Must |
| SM-10 | Empat kategori database testing telah dilaksanakan dan didokumentasikan dengan hasil aktual | Dokumen hasil uji §14 terisi lengkap | Must |
| SM-11 | Aplikasi dapat dijalankan dari repository mengikuti README | Anggota lain menjalankan dari awal | Must |
| SM-12 | Aplikasi dapat didemonstrasikan end-to-end: login → KRS → persetujuan → nilai → laporan | Skenario demo | Must |
| SM-13 | Fitur Should Have (ganti password, manajemen akun, IP/IPK, filter laporan) berfungsi | Demo | Should |

---

## 19. Requirement Traceability Matrix

Keterangan: rincian kolom, tipe data, dan indeks untuk setiap entitas → **To be defined in schema.md**. Rincian layar dan komponen untuk setiap modul → **To be defined in design.md**. "Demo" berarti diverifikasi melalui skenario demo SM-xx (§18).

| Requirement ID | Business Rule | Actor | Application Module | API Endpoint | Database Entity | Test Scenario |
|---|---|---|---|---|---|---|
| FR-001 | BR-021 | Semua | M-AUTH | `POST /api/auth/login` | Users | AZ-01, SM-01 |
| FR-002 | BR-003 | Sistem | M-AUTH | `POST /api/auth/login` | Users | AZ-06 |
| FR-003 | — | Sistem | M-AUTH | `POST /api/mahasiswa`, `POST /api/dosen`, `PATCH /api/users/[id]`, `PUT /api/auth/password` | Users | Inspeksi pgAdmin (SEC-01) |
| FR-004 | — | Sistem | M-AUTH | Semua endpoint terlindungi | — (cookie sesi) | AZ-01 |
| FR-005 | — | Semua | M-AUTH | `POST /api/auth/logout` | — | AZ-01 |
| FR-006 | BR-012, BR-013 | Sistem | M-AUTH | Semua endpoint terlindungi | Users | AZ-02, AZ-03, AZ-04 |
| FR-007 | BR-013 | Semua | M-AUTH, M-PRF | `GET /api/auth/me` | Users, Mahasiswa, Dosen | Demo |
| FR-008 | — | Semua | M-AUTH | `PUT /api/auth/password` | Users | SM-13 |
| FR-009 | — | Admin | M-DASH | `GET /api/dashboard` | Mahasiswa, Dosen, Mata Kuliah, KRS | TQ-07 |
| FR-010 | BR-012 | Dosen | M-DASH | `GET /api/dashboard` | Mata Kuliah, KRS, Detail KRS, Nilai | TQ-03, TQ-08 |
| FR-011 | BR-013 | Mahasiswa | M-DASH | `GET /api/dashboard` | Mahasiswa, KRS, Detail KRS, Nilai | TQ-02, TQ-05 |
| FR-012 | BR-003, BR-023 | Admin | M-AUTH | `GET /api/users` | Users | SM-13 |
| FR-013 | BR-021 | Admin | M-AUTH | `PATCH /api/users/[id]` | Users | SM-13 |
| FR-014 | — | Admin | M-MHS | `GET /api/mahasiswa` | Mahasiswa | TQ-01, TP-01 |
| FR-015 | BR-013 | Admin, Mahasiswa, Dosen | M-MHS | `GET /api/mahasiswa/[id]` | Mahasiswa, KRS, Nilai | AZ-03 |
| FR-016 | BR-001, BR-003, BR-005, BR-022, BR-023 | Admin | M-MHS | `POST /api/mahasiswa` | Users, Mahasiswa | TV-01, TV-02, TV-03, TV-04, TI-11 |
| FR-017 | BR-001, BR-003, BR-005 | Admin | M-MHS | `PUT /api/mahasiswa/[id]` | Users, Mahasiswa | TV-03, TV-04 |
| FR-018 | BR-014 | Admin | M-MHS | `DELETE /api/mahasiswa/[id]` | Mahasiswa, Users, KRS | TI-04 |
| FR-019 | — | Admin | M-MHS | `GET /api/mahasiswa?q=` | Mahasiswa | TP-01, TP-02, AZ-06 |
| FR-020 | — | Admin | M-MHS | `GET /api/mahasiswa?programStudi=&angkatan=` | Mahasiswa | TQ-06 |
| FR-021 | — | Admin | M-DSN | `GET /api/dosen` | Dosen, Mata Kuliah | Demo |
| FR-022 | BR-002, BR-003, BR-005 | Admin | M-DSN | `POST /api/dosen` | Users, Dosen | TV-03, TV-05 |
| FR-023 | BR-002, BR-003 | Admin | M-DSN | `PUT /api/dosen/[id]` | Users, Dosen | TV-05 |
| FR-024 | BR-014 | Admin | M-DSN | `DELETE /api/dosen/[id]` | Dosen, Mata Kuliah | TI-06 |
| FR-025 | — | Admin | M-DSN | `GET /api/dosen?q=` | Dosen | AZ-06 |
| FR-026 | — | Semua | M-MK | `GET /api/mata-kuliah` | Mata Kuliah, Dosen | Demo |
| FR-027 | BR-004, BR-005, BR-006, BR-022 | Admin | M-MK | `POST /api/mata-kuliah` | Mata Kuliah, Dosen | TV-06, TV-07, TV-08, TV-12 |
| FR-028 | BR-004, BR-006 | Admin | M-MK | `PUT /api/mata-kuliah/[id]` | Mata Kuliah | TV-06, TV-07, TV-08 |
| FR-029 | BR-014 | Admin | M-MK | `DELETE /api/mata-kuliah/[id]` | Mata Kuliah, Detail KRS | TI-05 |
| FR-030 | BR-012 | Dosen | M-MK | `GET /api/mata-kuliah?diampu=me` | Mata Kuliah, KRS, Detail KRS | TQ-03 |
| FR-031 | BR-010 | Mahasiswa | M-KRS | `GET /api/mata-kuliah` | Mata Kuliah | Demo |
| FR-032 | BR-009, BR-016, BR-020 | Mahasiswa | M-KRS | `POST /api/krs`, `PUT /api/krs/[id]` | KRS, Detail KRS | TI-01, TI-08 |
| FR-033 | BR-008, BR-010, BR-015, BR-019 | Sistem | M-KRS | `PUT /api/krs/[id]` | KRS, Detail KRS, Mata Kuliah | TI-02, TI-07, AZ-08 |
| FR-034 | BR-015, BR-019 | Mahasiswa | M-KRS | `PATCH /api/krs/[id]/status` | KRS | TV-11, AZ-08 |
| FR-035 | BR-013 | Admin, Mahasiswa, Dosen | M-KRS | `GET /api/krs/[id]` | KRS, Detail KRS, Mata Kuliah, Dosen | TQ-02, TP-03, AZ-03 |
| FR-036 | BR-013 | Mahasiswa | M-KRS | `GET /api/krs` | KRS | TQ-02 |
| FR-037 | BR-015 | Mahasiswa | M-KRS | `GET /api/krs/[id]`, `PATCH /api/krs/[id]/status` | KRS | Demo |
| FR-038 | — | Admin | M-KRS | `GET /api/krs` | KRS, Mahasiswa | TQ-07 |
| FR-039 | BR-015 | Admin | M-KRS | `PATCH /api/krs/[id]/status` | KRS, Users | AZ-07 |
| FR-040 | BR-012 | Dosen | M-KRS, M-NIL | `GET /api/mata-kuliah/[id]/peserta` | KRS, Detail KRS | Demo |
| FR-041 | BR-012, BR-017 | Dosen, Admin | M-NIL | `GET /api/mata-kuliah/[id]/peserta` | Detail KRS, KRS, Mahasiswa, Nilai | TQ-08, AZ-04 |
| FR-042 | BR-007, BR-011, BR-012, BR-017, BR-018 | Dosen | M-NIL | `POST /api/nilai` | Nilai, Detail KRS | TV-09, TV-10, TI-09, TI-10, AZ-04, AZ-05 |
| FR-043 | BR-007, BR-012 | Dosen | M-NIL | `PUT /api/nilai/[id]` | Nilai | TV-09 |
| FR-044 | BR-007 | Sistem | M-NIL | `POST /api/nilai`, `PUT /api/nilai/[id]` | Nilai | TQ-04 |
| FR-045 | BR-013 | Mahasiswa | M-NIL | `GET /api/nilai` | Nilai, Detail KRS, KRS, Mata Kuliah | AZ-03 |
| FR-046 | BR-013 | Mahasiswa | M-NIL | `GET /api/nilai` | Nilai, Detail KRS, KRS | TQ-05 |
| FR-047 | BR-012 | Dosen | M-NIL | `GET /api/laporan/nilai` | Nilai, Detail KRS | TQ-04, TP-05 |
| FR-048 | — | Admin | M-NIL | `GET /api/nilai` | Nilai | Demo |
| FR-049 | — | Admin | M-LAP | `GET /api/laporan/mahasiswa` | Mahasiswa | TQ-06 |
| FR-050 | — | Admin | M-LAP | `GET /api/laporan/mata-kuliah` | Mata Kuliah, Detail KRS, KRS | TQ-03, TP-04 |
| FR-051 | BR-012 | Admin, Dosen | M-LAP | `GET /api/mata-kuliah/[id]/peserta` | Detail KRS, KRS, Mahasiswa | TQ-03 |
| FR-052 | — | Admin | M-LAP | `GET /api/laporan/krs` | KRS, Detail KRS, Mahasiswa | TQ-07 |
| FR-053 | BR-012 | Admin, Dosen | M-LAP | `GET /api/laporan/nilai` | Nilai, Detail KRS, Mata Kuliah | TQ-04, TP-05 |
| FR-054 | — | Admin, Dosen | M-LAP | `GET /api/laporan/*` | Entitas laporan terkait | AZ-06 |
| FR-055 | BR-013 | Semua | M-PRF | `GET /api/auth/me` | Users, Mahasiswa, Dosen | Demo |

---

## 20. Assumptions dan Open Questions

### 20.1 Asumsi Proyek

Asumsi berikut **bukan ketentuan resmi dosen**. Asumsi dipakai agar perancangan dapat berjalan dan akan direvisi bila dosen memberikan ketentuan berbeda.

| ID | Asumsi | Alternatif bila berbeda | Dampak bila berubah |
|---|---|---|---|
| A-001 | Satu fakultas; program studi hanya atribut pengelompokan mahasiswa (mis. 3 prodi dummy). | Tabel referensi program studi/fakultas | `schema.md`, filter |
| A-002 | Periode akademik aktif ditetapkan lewat konfigurasi aplikasi (mis. `2026/2027`, `GANJIL`). | Tabel periode akademik yang dikelola Admin | Entitas baru, endpoint baru |
| A-003 | Semester akademik hanya Ganjil dan Genap (tanpa semester pendek); satu KRS per mahasiswa per periode. | Tambah semester pendek | CHECK status periode |
| A-004 | KRS disetujui/ditolak oleh Admin dengan alur DRAFT → DIAJUKAN → DISETUJUI/DITOLAK; DITOLAK → DRAFT. | Persetujuan oleh dosen PA; tanpa persetujuan | FR-039, BR-015, flow §10.5 |
| A-005 | SKS mata kuliah 1–6. | Rentang lain | CHECK SKS |
| A-006 | Semester mata kuliah 1–8; angkatan tahun empat digit mulai 2000 s.d. tahun berjalan. | Rentang lain | CHECK |
| A-007 | Batas maksimum SKS per KRS = 24, sama untuk semua mahasiswa. | Batas berdasarkan IP semester sebelumnya | BR-019, FR-033 |
| A-008 | Semua mata kuliah dapat diambil mahasiswa dari prodi mana pun; tidak ada prasyarat. | Mata kuliah per prodi; prasyarat | Validasi KRS, entitas baru |
| A-009 | Satu mata kuliah diampu satu dosen; tidak ada kelas paralel. | Tim pengajar / kelas paralel | Relasi dosen–MK menjadi M:N |
| A-010 | Nilai angka 0–100 dengan konversi: A ≥ 85 (4,00); B+ 80–84,99 (3,50); B 70–79,99 (3,00); C+ 65–69,99 (2,50); C 55–64,99 (2,00); D 40–54,99 (1,00); E < 40 (0,00). | Tabel konversi kampus | FR-044, FR-046, TQ-04/05 |
| A-011 | Admin hanya melihat nilai (read-only); nilai diinput/diubah oleh dosen pengampu. | Admin dapat mengoreksi nilai | Permission matrix, endpoint nilai |
| A-012 | Satu akun memiliki satu role. | Multi-role | Users |
| A-013 | Sesi berlaku 8 jam. | Durasi lain | FR-004 |
| A-014 | Password minimal 8 karakter. | Aturan kompleksitas lain | FR-008, FR-013 |
| A-015 | Pagination 10 baris per halaman. | Dapat dipilih pengguna | UI |
| A-016 | Status mahasiswa: Aktif, Cuti, Lulus, Nonaktif; hanya Aktif yang dapat mengisi KRS. | Status lain | BR-020, CHECK |
| A-017 | Perubahan SKS mata kuliah tidak mengubah SKS yang tercatat di KRS lama (snapshot di detail KRS). | Selalu memakai SKS terbaru | `schema.md` |
| A-018 | Dosen dan mahasiswa tidak mengedit profil sendiri, kecuali password. | Edit kontak sendiri | FR-055 |
| A-019 | Data induk yang direferensikan tidak dihapus (RESTRICT); alternatifnya perubahan status. | Soft delete / CASCADE | BR-014, TI-04–TI-06 |
| A-020 | NIM berupa angka 8–12 digit; NIDN berupa 10 digit angka. | Format kampus | Validasi FR-016/FR-022 |
| A-021 | Mata kuliah tidak memiliki kapasitas maksimum. | Tambah kapasitas + validasi kuota | Atribut MK, FR-033, concurrency |
| A-022 | Dosen dapat mengampu lebih dari satu mata kuliah. | Satu dosen satu MK | Relasi |
| A-023 | Nilai dapat diperbarui dosen kapan saja (tidak ada batas waktu/penguncian nilai). | Periode input nilai / kunci nilai | FR-043 |

### 20.2 Open Questions

| ID | Pertanyaan | Ditujukan kepada | Terkait |
|---|---|---|---|
| OQ-001 | Apakah Express.js wajib, atau Next.js Route Handlers dapat diterima sebagai backend REST API? | Dosen | §3.3, §17.2, V-08 |
| OQ-002 | Apa batas minimum ruang lingkup (jumlah tabel, relasi, fitur) yang diwajibkan? | Dosen / PDF | V-01, V-02 |
| OQ-003 | Siapa yang menyetujui KRS: Admin atau dosen PA? Apakah persetujuan diperlukan? | Dosen | A-004 |
| OQ-004 | Berapa batas maksimum SKS dan apakah bergantung pada IP? | Dosen | A-007 |
| OQ-005 | Tabel konversi nilai angka ke huruf mana yang dipakai? | Dosen | A-010 |
| OQ-006 | Apakah mata kuliah perlu kapasitas maksimum? | Dosen / tim | A-021 |
| OQ-007 | Apakah dosen boleh mengajar lebih dari satu mata kuliah dan apakah satu MK boleh diampu beberapa dosen? | Dosen / tim | A-009, A-022 |
| OQ-008 | Bagaimana struktur program studi (atribut atau tabel referensi)? | Tim (diputuskan di `schema.md`) | A-001 |
| OQ-009 | Bagaimana tahun akademik dan semester dikelola (konfigurasi atau tabel)? | Tim / dosen | A-002, A-003 |
| OQ-010 | Kebijakan penghapusan data akademik: RESTRICT, soft delete, atau CASCADE? | Dosen / tim | A-019 |
| OQ-011 | Apakah view, function, stored procedure, atau trigger diwajibkan? | Dosen / PDF | V-09 |
| OQ-012 | Apa format dan bukti yang diminta untuk dokumentasi database testing? | Dosen / PDF | V-05 |
| OQ-013 | Apakah nilai perlu dikunci setelah periode tertentu? | Dosen | A-023 |
| OQ-014 | Apakah prasyarat mata kuliah diperlukan? | Dosen | A-008 |

---

## 21. Final Quality Check

| No | Pertanyaan | Hasil | Keterangan |
|---|---|---|---|
| 1 | Apakah tema sudah sesuai Kelompok 1? | Ya | SIAKAD dengan entitas inti Mahasiswa, Mata Kuliah, KRS, Nilai (§1.2). |
| 2 | Apakah semua ketentuan tugas dosen telah dipertimbangkan? | **Sebagian** | Ketentuan yang dikutip brief sudah dipenuhi. PDF dosen tidak tersedia saat penyusunan; butir V-01–V-10 (§1.3) wajib diverifikasi. |
| 3 | Apakah ketiga role memiliki hak akses yang jelas? | Ya | §5.2–§5.4, permission matrix §5.3. |
| 4 | Apakah seluruh functional requirements memiliki acceptance criteria? | Ya | 55 FR, masing-masing dengan AC (§6). |
| 5 | Apakah business rules konsisten? | Ya | BR-001–BR-023; aturan yang belum resmi ditandai asumsi. |
| 6 | Apakah kebutuhan database sesuai dengan alur bisnis? | Ya | Entitas dan relasi (§13) mengikuti alur KRS → nilai (§6.7.2). |
| 7 | Apakah empat jenis database testing sudah tercakup? | Ya | §14.2–§14.5; hasil aktual tidak diisi sebelum pengujian. |
| 8 | Apakah kebutuhan API realistis? | Ya | 35 endpoint; penambahan dan penghapusan dari rancangan awal dijelaskan (§12.2). |
| 9 | Apakah keamanan sudah diperhatikan? | Ya | SEC-01–SEC-14, NFR-001, NFR-002, NFR-010, NFR-012, NFR-013. |
| 10 | Apakah tidak ada ORM dalam rancangan? | Ya | `pg` + SQL manual berparameter (§3). |
| 11 | Apakah menggunakan Next.js dan PostgreSQL? | Ya | §3.1. |
| 12 | Apakah tidak ada fitur yang berlebihan? | Ya | Out of scope tercatat di §4.3; tidak ada fitur Could Have dalam FR. |
| 13 | Apakah asumsi dan pertanyaan terbuka sudah dicatat? | Ya | 23 asumsi, 14 open questions (§20). |

**Ketidaksesuaian dengan dokumen dosen yang diketahui:**
1. Backend memakai Next.js Route Handlers, sedangkan PPT dosen mencantumkan Express.js (§3.3, OQ-001).
2. Isi PDF dosen belum diverifikasi langsung (§1.1); perubahan pada ketentuan minimum dapat memengaruhi §4, §6, §13, §14, dan §17.

---

## 22. Glosarium

| Istilah | Arti |
|---|---|
| SIAKAD | Sistem Informasi Akademik |
| KRS | Kartu Rencana Studi — daftar mata kuliah yang diambil mahasiswa pada satu periode |
| Detail KRS | Baris mata kuliah di dalam satu KRS |
| KHS | Kartu Hasil Studi — nilai mahasiswa pada satu periode |
| SKS | Satuan Kredit Semester |
| IP / IPK | Indeks Prestasi (per periode) / Indeks Prestasi Kumulatif |
| NIM | Nomor Induk Mahasiswa |
| NIDN | Nomor Induk Dosen Nasional |
| Dosen pengampu | Dosen yang mengajar dan menilai suatu mata kuliah |
| Periode akademik | Kombinasi tahun akademik dan semester (Ganjil/Genap) |
| RBAC | Role-Based Access Control |
| Route Handler | Fungsi pada Next.js App Router yang menangani request HTTP di `app/api/**/route.js` |
| `pg` | Driver PostgreSQL untuk Node.js (node-postgres) |
| ORM | Object-Relational Mapping — tidak digunakan pada proyek ini |
| EXPLAIN ANALYZE | Perintah PostgreSQL untuk menampilkan rencana eksekusi dan waktu aktual query |
| MoSCoW | Metode prioritas: Must, Should, Could, Won't |

---

*Akhir dokumen — `prd.md` v1.0 (Draft). Dokumen berikutnya: `schema.md`, lalu `design.md`.*
