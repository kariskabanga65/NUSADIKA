# schema.md — Desain Database NUSADIKA

**NUSADIKA — Academic Information System**
Proyek Akhir Mata Kuliah Sistem Basis Data — **Kelompok 1: Sistem Informasi Akademik (SIAKAD)**

| Atribut | Keterangan |
|---|---|
| Dokumen | Database Design (`schema.md`) |
| Versi | 1.0 (Draft untuk review kelompok & dosen) |
| Tanggal | 3 Desember 2026 |
| Acuan kebutuhan | `prd.md` v1.0 |
| DBMS | PostgreSQL (minimal versi 12; seluruh skrip telah dijalankan pada PostgreSQL 16) |
| Tools | pgAdmin 4 (Query Tool) |
| Akses aplikasi | Next.js Route Handlers + package `pg` (node-postgres), raw SQL berparameter, **tanpa ORM** |
| Dokumen terkait | `prd.md` (kebutuhan), `design.md` (UI/UX — belum dibuat) |

---

## Daftar Isi

1. [Analisis Dokumen Referensi](#1-analisis-dokumen-referensi)
2. [Ketentuan Teknologi Database](#2-ketentuan-teknologi-database)
3. [Database Design Objectives](#3-database-design-objectives)
4. [Entity Identification](#4-entity-identification)
5. [Entity Description](#5-entity-description)
6. [Entity Relationship Diagram](#6-entity-relationship-diagram-erd)
7. [Relational Schema](#7-relational-schema)
8. [Attribute Specification](#8-attribute-specification)
9. [Primary Key dan Foreign Key](#9-primary-key-dan-foreign-key)
10. [Database Constraints](#10-database-constraints)
11. [Normalization](#11-normalization)
12. [Business Rules Implementation](#12-business-rules-implementation)
13. [SQL DDL](#13-sql-ddl--data-definition-language)
14. [SQL DML](#14-sql-dml--data-manipulation-language)
15. [Sample Data / Seed Data](#15-sample-data--seed-data)
16. [SQL JOIN Queries](#16-sql-join-queries)
17. [Aggregation and Reporting Queries](#17-aggregation-and-reporting-queries)
18. [KRS Transaction](#18-krs-transaction)
19. [Indexing Strategy](#19-indexing-strategy)
20. [Database Testing](#20-database-testing)
21. [Database Integrity and Security](#21-database-integrity-and-security)
22. [Database Implementation Structure](#22-database-implementation-structure)
23. [Consistency with PRD](#23-consistency-with-prd)
24. [Assumptions and Open Questions](#24-assumptions-and-open-questions)
25. [Final Validation](#25-final-validation)

### Konvensi Penanda

| Penanda | Arti |
|---|---|
| **[RESMI]** | Ketentuan dosen sebagaimana dikutip pada brief/PRD. |
| **[PRD]** | Diturunkan dari `prd.md` (FR, BR, NFR). |
| **[KEPUTUSAN DESAIN]** | Keputusan desain database oleh kelompok. |
| **[ASUMSI A-xxx]** | Asumsi PRD §20.1 — **bukan** ketentuan resmi dosen. |
| **[VERIFIKASI-PDF]** | Harus dicocokkan dengan PDF dosen sebelum final. |

---

## 1. Analisis Dokumen Referensi

### 1.1 Status Dokumen

| Dokumen | Prioritas | Status saat penyusunan |
|---|---|---|
| `prd.md` | Acuan kebutuhan sistem dan business rules | Tersedia dan dianalisis penuh |
| `Panduan Proyek Akhir.pdf` | Acuan ketentuan akademik dan deliverables | **Tidak terlampir** |
| `Pertemuan 14 - SRA.pdf` | Acuan database testing dan materi kuliah | **Tidak terlampir** |

> **Catatan transparansi:** kedua PDF tidak tersedia. Ketentuan dosen yang dipakai diambil dari kutipan pada brief schema dan PRD (misalnya batas sekitar 4–6 tabel dan empat jenis database testing). Butir yang bergantung pada PDF ditandai **[VERIFIKASI-PDF]**.

### 1.2 Ketidaksesuaian Antardokumen dan Keputusannya

Ketidaksesuaian diidentifikasi **sebelum** rancangan ditetapkan:

| No | Temuan | Sumber A | Sumber B | Keputusan |
|---|---|---|---|---|
| K-01 | Jumlah tabel | Brief: "sekitar 4–6 tabel sesuai batas minimum panduan" [RESMI] | PRD membutuhkan 7 entitas (Users, Mahasiswa, Dosen, Mata Kuliah, KRS, Detail KRS, Nilai) | Memakai **7 tabel**. Empat tabel inti panduan tetap ada; tiga tabel tambahan diperlukan secara teknis (§4.2). Brief menyebut 4–6 sebagai *batas minimum*, sehingga 7 tabel tidak melanggar, tetapi perlu dikonfirmasi apakah 4–6 adalah batas atas [VERIFIKASI-PDF, OQ-S01]. |
| K-02 | Penulisan role | Brief: "admin, dosen, atau mahasiswa" | PRD §5.1: `ADMIN`, `DOSEN`, `MAHASISWA` | Memakai huruf kapital sesuai PRD (acuan kebutuhan utama). Maknanya sama. |
| K-03 | Penyimpanan nilai huruf | PRD §13.1 mencantumkan atribut `nilai_huruf` pada Nilai | PRD §13.1 juga membuka opsi "dihitung saat query" | **Tidak disimpan.** Nilai huruf dan bobot dihitung oleh function `fn_nilai_huruf` / `fn_nilai_bobot` agar tabel `nilai` bebas dependensi transitif (3NF, §11). |
| K-04 | Total SKS KRS | PRD §13.1: dihitung atau kolom turunan | — | **Dihitung** dengan `SUM(detail_krs.sks_diambil)`; tidak ada kolom `total_sks`. |
| K-05 | Tipe waktu | Brief menyarankan `TIMESTAMP` | Aplikasi web dengan zona waktu WITA (UTC+8) | Memakai `TIMESTAMPTZ` (`TIMESTAMP WITH TIME ZONE`) agar waktu pengajuan/proses KRS tidak ambigu saat server dan klien berbeda zona. |
| K-06 | Nama PDF Pertemuan 14 | PRD: "Pertemuan 14 - Database Testing & Final Project Kickoff.pdf" | Brief schema: "Pertemuan 14 - SRA.pdf" | Dianggap dokumen yang sama; perlu dipastikan kelompok. |
| K-07 | Stack backend | PPT dosen: Node.js/Express | PRD: Next.js Route Handlers | Tidak berdampak pada desain database (SQL dan `pg` tetap sama). Konfirmasi tetap diperlukan (PRD OQ-001). |
| K-08 | Pengujian aplikasi (AZ-01–AZ-08 di PRD) | PRD §14.6 | Brief schema hanya meminta 4 kategori database testing | AZ-xx tetap di PRD (lapisan API). Dokumen ini fokus pada 4 kategori pengujian database. |

### 1.3 Ringkasan Kebutuhan dari PRD yang Memengaruhi Desain

- Tiga role dengan akun login (FR-001–FR-008) → tabel `users`.
- Alur KRS DRAFT → DIAJUKAN → DISETUJUI/DITOLAK (FR-031–FR-040, BR-015) → tabel `krs` dengan status dan jejak pemrosesan.
- Dosen hanya menilai mata kuliah yang diampu (BR-012) → relasi `mata_kuliah.dosen_id` dan `nilai.dinilai_oleh`.
- Satu KRS per mahasiswa per periode (BR-016) dan tanpa MK ganda (BR-008) → constraint UNIQUE komposit.
- Penghapusan aman (BR-014) → FK `ON DELETE RESTRICT`.
- Laporan berbasis JOIN dan agregasi (FR-049–FR-054) → query di §16–§17 dan view `v_khs`.

---

## 2. Ketentuan Teknologi Database

| Aspek | Ketentuan |
|---|---|
| DBMS | PostgreSQL (≥ 12 karena memakai `GENERATED ... AS IDENTITY` dan `EXECUTE FUNCTION`) |
| Manajemen | pgAdmin 4 — untuk membuat, mengelola, dan menguji database. pgAdmin **bukan** bagian aplikasi yang diakses pengguna akhir. |
| Bahasa | PostgreSQL SQL (DDL/DML) dan PL/pgSQL hanya untuk fungsi trigger dan demo transaksi |
| Akses aplikasi | `pg` (node-postgres) dengan query berparameter `$1, $2, …` |
| Larangan | Tanpa ORM (Prisma, Sequelize, Drizzle, dll.), tanpa Laravel, tanpa sintaks MySQL/SQLite (`AUTO_INCREMENT`, backtick, `ENUM` inline MySQL, `DATETIME`, dll.) |
| Repository | Satu repository; seluruh skrip SQL di folder `database/` (§22) |

---

## 3. Database Design Objectives

| No | Tujuan | Cara dicapai |
|---|---|---|
| 1 | Memenuhi kebutuhan NUSADIKA | Setiap tabel dipetakan ke FR/BR PRD (§23) |
| 2 | Struktur relasional benar | PK pada semua tabel, FK untuk setiap relasi (§9) |
| 3 | Minim redundansi | Normalisasi hingga 3NF (§11); email hanya di `users`, nama hanya di `mahasiswa`/`dosen` |
| 4 | Integritas referensial | FK `RESTRICT`; tanpa CASCADE pada data akademik |
| 5 | Mendukung CRUD | Contoh DML §14 |
| 6 | Mendukung transaksi KRS | Transaksi dengan penguncian baris §18 |
| 7 | Mendukung pengelolaan nilai | `nilai` 1:0..1 terhadap `detail_krs`; otorisasi dalam query §18.6 |
| 8 | Mendukung JOIN | §16 |
| 9 | Mendukung agregasi/laporan | §17, view `v_khs` |
| 10 | Dapat diuji di PostgreSQL | `testing.sql`, 4 kategori (§20) |
| 11 | Mudah dipahami/dipelihara | Nama constraint eksplisit (`pk_`, `fk_`, `uq_`, `ck_`), komentar SQL |
| 12 | Realistis | 7 tabel, 1 view, 3 function, 6 trigger `updated_at`; tidak ada tabel yang tidak dipakai PRD |

---

## 4. Entity Identification

### 4.1 Evaluasi Entitas Usulan

| No | Entitas | Diperlukan? | Alasan | Asal |
|---|---|---|---|---|
| 1 | `users` | Ya | Login, password hash, role, status aktif untuk ketiga role (FR-001–FR-013). Admin tidak memiliki data mahasiswa/dosen sehingga akun harus berdiri sendiri. | Tambahan teknis |
| 2 | `mahasiswa` | Ya | Entitas utama panduan. | [RESMI] |
| 3 | `dosen` | Ya | Role Dosen dan aturan "dosen hanya menilai MK yang diampu" (BR-012) membutuhkan entitas dosen yang direferensikan mata kuliah. | Tambahan teknis |
| 4 | `mata_kuliah` | Ya | Entitas utama panduan. | [RESMI] |
| 5 | `krs` | Ya | Entitas utama panduan (header KRS per periode). | [RESMI] |
| 6 | `detail_krs` | Ya | Relasi KRS–Mata Kuliah bersifat many-to-many; tabel penghubung wajib agar tidak ada kelompok atribut berulang (1NF). | Tambahan teknis |
| 7 | `nilai` | Ya | Entitas utama panduan. | [RESMI] |

**Kesimpulan:** 7 tabel = 4 tabel inti panduan + 3 tabel pendukung yang masing-masing diperlukan oleh FR/BR PRD.

### 4.2 Alasan Tabel Tambahan dan Alternatif yang Ditolak

| Alternatif | Alasan ditolak |
|---|---|
| Menggabungkan `users` ke `mahasiswa` dan `dosen` (kolom email/password di masing-masing) | Admin tidak memiliki tempat; logika login harus mencari di dua tabel; keunikan email lintas tabel tidak dapat dijamin dengan satu UNIQUE. |
| Menghapus `dosen` dan menyimpan nama dosen sebagai teks di `mata_kuliah` | BR-012 tidak dapat ditegakkan (tidak ada identitas dosen yang terhubung ke akun); nama dosen berulang (redundansi). |
| Menyimpan daftar MK di kolom `krs` (mis. `mk1, mk2, …` atau array) | Melanggar 1NF; tidak dapat diberi FK ke `mata_kuliah`; tidak dapat diberi UNIQUE anti-duplikat. |
| Menyatukan `nilai` ke `detail_krs` (kolom `nilai_angka` nullable) | Layak secara teknis, tetapi: (1) Nilai adalah entitas utama panduan; (2) MK yang belum dinilai akan berisi NULL; (3) jejak penilai dan waktu penilaian (`dinilai_oleh`, `created_at`, `updated_at`) terpisah dari waktu pengambilan MK. Relasi 1:0..1 dijaga dengan UNIQUE. |

### 4.3 Tabel yang Sengaja Tidak Dibuat

| Kandidat | Alasan tidak dibuat | Bila dibutuhkan |
|---|---|---|
| `program_studi` | [ASUMSI A-001] Prodi hanya atribut pengelompokan; tidak ada atribut lain (kaprodi, fakultas) yang bergantung padanya, sehingga tidak ada dependensi transitif. | Tambah tabel referensi + FK `mahasiswa.program_studi_id` (OQ-S02) |
| `periode_akademik` | [ASUMSI A-002] Periode aktif dari konfigurasi aplikasi; periode tercatat di `krs`. | Tambah tabel + FK dari `krs` |
| `sessions` | PRD FR-004 memakai token bertanda tangan di cookie (stateless). | Tambah tabel bila memilih sesi server-side |
| `konversi_nilai` | [ASUMSI A-010] Tabel konversi tetap → function IMMUTABLE cukup. | Tabel referensi bila konversi harus dapat diubah admin |
| `kelas` / `jadwal` | Di luar ruang lingkup PRD §4.3. | — |

### 4.4 Objek Database Pendukung (bukan tabel)

| Objek | Jenis | Fungsi |
|---|---|---|
| `fn_nilai_huruf(NUMERIC)` | Function SQL IMMUTABLE | Konversi nilai angka → huruf (FR-044) |
| `fn_nilai_bobot(NUMERIC)` | Function SQL IMMUTABLE | Konversi nilai angka → bobot (IP/IPK, FR-046) |
| `fn_set_updated_at()` + 6 trigger | Function trigger PL/pgSQL | Mengisi `updated_at` otomatis saat UPDATE |
| `v_khs` | View | Gabungan KRS disetujui + detail + MK + nilai untuk KHS, rekap nilai, IP/IPK |

Jika panduan dosen membatasi penggunaan view/function/trigger [VERIFIKASI-PDF V-09 PRD], seluruh objek ini dapat dihapus: konversi diganti `CASE` di query, `updated_at` diisi backend, dan `v_khs` diganti JOIN eksplisit (§16).

---

## 5. Entity Description

### 5.1 `users`

| Aspek | Keterangan |
|---|---|
| Tujuan | Menyimpan akun login seluruh pengguna |
| Fungsi dalam sistem | Autentikasi (FR-001–FR-005), RBAC (FR-006), manajemen akun (FR-012–FR-013), pencatat pemroses KRS |
| Primary key | `id` |
| Foreign key | — |
| Atribut penting | `email`, `password_hash`, `role`, `is_active` |
| Relasi | 1:0..1 ke `mahasiswa`, 1:0..1 ke `dosen`, 1:N ke `krs` (sebagai pemroses) |
| Constraint | UNIQUE `email`; CHECK email huruf kecil dan berformat email; CHECK `role` ∈ {ADMIN, DOSEN, MAHASISWA}; CHECK panjang hash ≥ 50 |

### 5.2 `mahasiswa`

| Aspek | Keterangan |
|---|---|
| Tujuan | Data induk mahasiswa |
| Fungsi | CRUD mahasiswa (FR-014–FR-020), pemilik KRS, profil dan dashboard mahasiswa |
| Primary key | `id` |
| Foreign key | `user_id` → `users.id` |
| Atribut penting | `nim`, `nama`, `program_studi`, `angkatan`, `status` |
| Relasi | N:1 ke `users` (efektif 1:1 karena UNIQUE), 1:N ke `krs` |
| Constraint | UNIQUE `nim`, UNIQUE `user_id`; CHECK format NIM 8–12 digit; CHECK nama/prodi tidak kosong; CHECK angkatan 2000–2100; CHECK status ∈ {AKTIF, CUTI, LULUS, NONAKTIF} |

### 5.3 `dosen`

| Aspek | Keterangan |
|---|---|
| Tujuan | Data induk dosen |
| Fungsi | CRUD dosen (FR-021–FR-025), pengampu mata kuliah, penilai |
| Primary key | `id` |
| Foreign key | `user_id` → `users.id` |
| Atribut penting | `nidn`, `nama` |
| Relasi | 1:1 ke `users`, 1:N ke `mata_kuliah`, 1:N ke `nilai` (sebagai penilai) |
| Constraint | UNIQUE `nidn`, UNIQUE `user_id`; CHECK NIDN 10 digit; CHECK nama tidak kosong |

### 5.4 `mata_kuliah`

| Aspek | Keterangan |
|---|---|
| Tujuan | Data induk mata kuliah |
| Fungsi | CRUD mata kuliah (FR-026–FR-030), pilihan KRS, dasar peserta dan nilai |
| Primary key | `id` |
| Foreign key | `dosen_id` → `dosen.id` |
| Atribut penting | `kode`, `nama`, `sks`, `semester`, `dosen_id` |
| Relasi | N:1 ke `dosen`, 1:N ke `detail_krs` |
| Constraint | UNIQUE `kode`; CHECK format kode (2–4 huruf kapital + 3–4 angka); CHECK `sks` 1–6; CHECK `semester` 1–8 |

### 5.5 `krs`

| Aspek | Keterangan |
|---|---|
| Tujuan | Header Kartu Rencana Studi satu mahasiswa pada satu periode |
| Fungsi | Siklus KRS (FR-031–FR-039), riwayat KRS, rekap KRS |
| Primary key | `id` |
| Foreign key | `mahasiswa_id` → `mahasiswa.id`; `diproses_oleh` → `users.id` |
| Atribut penting | `tahun_akademik`, `semester_akademik`, `status`, `tanggal_pengajuan`, `catatan`, `diproses_oleh`, `diproses_at` |
| Relasi | N:1 ke `mahasiswa`, N:0..1 ke `users`, 1:N ke `detail_krs` |
| Constraint | UNIQUE (`mahasiswa_id`, `tahun_akademik`, `semester_akademik`); CHECK format tahun "YYYY/YYYY" berurutan; CHECK semester ∈ {GANJIL, GENAP}; CHECK status; CHECK konsistensi baris (lihat §10.3) |

### 5.6 `detail_krs`

| Aspek | Keterangan |
|---|---|
| Tujuan | Mata kuliah yang dipilih pada satu KRS |
| Fungsi | Rincian KRS (FR-035), peserta MK (FR-041), dasar nilai |
| Primary key | `id` |
| Foreign key | `krs_id` → `krs.id`; `mata_kuliah_id` → `mata_kuliah.id` |
| Atribut penting | `sks_diambil` (salinan SKS saat diambil) |
| Relasi | N:1 ke `krs`, N:1 ke `mata_kuliah`, 1:0..1 ke `nilai` |
| Constraint | UNIQUE (`krs_id`, `mata_kuliah_id`); CHECK `sks_diambil` 1–6 |

### 5.7 `nilai`

| Aspek | Keterangan |
|---|---|
| Tujuan | Nilai satu mata kuliah yang diambil mahasiswa |
| Fungsi | Input/pembaruan nilai (FR-042–FR-043), KHS (FR-045), IP/IPK (FR-046), rekap (FR-047, FR-053) |
| Primary key | `id` |
| Foreign key | `detail_krs_id` → `detail_krs.id`; `dinilai_oleh` → `dosen.id` |
| Atribut penting | `nilai_angka` |
| Relasi | 0..1:1 ke `detail_krs`, N:1 ke `dosen` |
| Constraint | UNIQUE `detail_krs_id`; CHECK `nilai_angka` 0–100 |

---

## 6. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o| MAHASISWA : "memiliki akun"
    USERS ||--o| DOSEN : "memiliki akun"
    USERS |o--o{ KRS : "memproses"
    DOSEN ||--o{ MATA_KULIAH : "mengampu"
    MAHASISWA ||--o{ KRS : "menyusun"
    KRS ||--o{ DETAIL_KRS : "berisi"
    MATA_KULIAH ||--o{ DETAIL_KRS : "dipilih pada"
    DETAIL_KRS ||--o| NILAI : "dinilai dengan"
    DOSEN ||--o{ NILAI : "menginput"

    USERS {
        bigint id PK
        varchar email UK "huruf kecil"
        varchar password_hash "bcrypt"
        varchar role "ADMIN DOSEN MAHASISWA"
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    MAHASISWA {
        bigint id PK
        bigint user_id FK, UK
        varchar nim UK
        varchar nama
        varchar program_studi
        smallint angkatan
        varchar status "AKTIF CUTI LULUS NONAKTIF"
        timestamptz created_at
        timestamptz updated_at
    }
    DOSEN {
        bigint id PK
        bigint user_id FK, UK
        varchar nidn UK
        varchar nama
        timestamptz created_at
        timestamptz updated_at
    }
    MATA_KULIAH {
        bigint id PK
        varchar kode UK
        varchar nama
        smallint sks "1 sampai 6"
        smallint semester "1 sampai 8"
        bigint dosen_id FK
        timestamptz created_at
        timestamptz updated_at
    }
    KRS {
        bigint id PK
        bigint mahasiswa_id FK "UK komposit dengan periode"
        varchar tahun_akademik "contoh 2026/2027"
        varchar semester_akademik "GANJIL GENAP"
        varchar status "DRAFT DIAJUKAN DISETUJUI DITOLAK"
        timestamptz tanggal_pengajuan
        text catatan
        bigint diproses_oleh FK
        timestamptz diproses_at
        timestamptz created_at
        timestamptz updated_at
    }
    DETAIL_KRS {
        bigint id PK
        bigint krs_id FK "UK komposit dengan mata_kuliah_id"
        bigint mata_kuliah_id FK
        smallint sks_diambil
        timestamptz created_at
    }
    NILAI {
        bigint id PK
        bigint detail_krs_id FK, UK
        numeric nilai_angka "0 sampai 100"
        bigint dinilai_oleh FK
        timestamptz created_at
        timestamptz updated_at
    }
```

### 6.1 Penjelasan Relasi

| Relasi | Kardinalitas | Alasan bisnis | Implementasi |
|---|---|---|---|
| USERS – MAHASISWA | 1 : 0..1 | Setiap mahasiswa punya tepat satu akun; akun admin/dosen tidak punya data mahasiswa | `mahasiswa.user_id` FK + UNIQUE + NOT NULL |
| USERS – DOSEN | 1 : 0..1 | Setiap dosen punya tepat satu akun | `dosen.user_id` FK + UNIQUE + NOT NULL |
| USERS – KRS (pemroses) | 0..1 : N | Admin yang menyetujui/menolak KRS dicatat (FR-039 AC-3); KRS DRAFT/DIAJUKAN belum diproses | `krs.diproses_oleh` FK nullable |
| DOSEN – MATA_KULIAH | 1 : N | Satu dosen mengampu banyak MK; satu MK diampu satu dosen [ASUMSI A-009, A-022] | `mata_kuliah.dosen_id` FK NOT NULL |
| MAHASISWA – KRS | 1 : N | Satu KRS per periode; mahasiswa baru mungkin belum punya KRS | `krs.mahasiswa_id` FK NOT NULL + UNIQUE komposit periode |
| KRS – DETAIL_KRS | 1 : N | KRS berisi beberapa MK; KRS DRAFT baru boleh kosong | `detail_krs.krs_id` FK NOT NULL |
| MATA_KULIAH – DETAIL_KRS | 1 : N | Satu MK diambil banyak mahasiswa | `detail_krs.mata_kuliah_id` FK NOT NULL |
| DETAIL_KRS – NILAI | 1 : 0..1 | Satu MK yang diambil maksimal punya satu nilai; boleh belum dinilai | `nilai.detail_krs_id` FK + UNIQUE + NOT NULL |
| DOSEN – NILAI | 1 : N | Mencatat dosen yang menginput nilai (jejak audit sederhana) | `nilai.dinilai_oleh` FK NOT NULL |

Relasi KRS ↔ MATA_KULIAH secara konseptual adalah **many-to-many** dan dipecah oleh DETAIL_KRS.

---

## 7. Relational Schema

```text
USERS(
  id PK,
  email UNIQUE,
  password_hash,
  role,
  is_active,
  created_at,
  updated_at
)

MAHASISWA(
  id PK,
  user_id FK -> USERS.id UNIQUE,
  nim UNIQUE,
  nama,
  program_studi,
  angkatan,
  status,
  created_at,
  updated_at
)

DOSEN(
  id PK,
  user_id FK -> USERS.id UNIQUE,
  nidn UNIQUE,
  nama,
  created_at,
  updated_at
)

MATA_KULIAH(
  id PK,
  kode UNIQUE,
  nama,
  sks,
  semester,
  dosen_id FK -> DOSEN.id,
  created_at,
  updated_at
)

KRS(
  id PK,
  mahasiswa_id FK -> MAHASISWA.id,
  tahun_akademik,
  semester_akademik,
  status,
  tanggal_pengajuan,
  catatan,
  diproses_oleh FK -> USERS.id,
  diproses_at,
  created_at,
  updated_at,
  UNIQUE (mahasiswa_id, tahun_akademik, semester_akademik)
)

DETAIL_KRS(
  id PK,
  krs_id FK -> KRS.id,
  mata_kuliah_id FK -> MATA_KULIAH.id,
  sks_diambil,
  created_at,
  UNIQUE (krs_id, mata_kuliah_id)
)

NILAI(
  id PK,
  detail_krs_id FK -> DETAIL_KRS.id UNIQUE,
  nilai_angka,
  dinilai_oleh FK -> DOSEN.id,
  created_at,
  updated_at
)
```

### 7.1 Ketergantungan Fungsional (FD) yang Relevan

| Relasi | Candidate key | FD utama |
|---|---|---|
| USERS | `id`, `email` | `id → email, password_hash, role, is_active, …`; `email → id` |
| MAHASISWA | `id`, `nim`, `user_id` | `nim → nama, program_studi, angkatan, status, user_id` |
| DOSEN | `id`, `nidn`, `user_id` | `nidn → nama, user_id` |
| MATA_KULIAH | `id`, `kode` | `kode → nama, sks, semester, dosen_id` |
| KRS | `id`, (`mahasiswa_id`, `tahun_akademik`, `semester_akademik`) | `(mahasiswa_id, tahun_akademik, semester_akademik) → status, tanggal_pengajuan, catatan, diproses_oleh, diproses_at` |
| DETAIL_KRS | `id`, (`krs_id`, `mata_kuliah_id`) | `(krs_id, mata_kuliah_id) → sks_diambil` |
| NILAI | `id`, `detail_krs_id` | `detail_krs_id → nilai_angka, dinilai_oleh` |

Catatan:
- `nama_dosen` **tidak** ada di MATA_KULIAH karena `dosen_id → nama` akan menjadi dependensi transitif; nama diambil lewat JOIN.
- `nilai_huruf` **tidak** ada di NILAI karena `nilai_angka → nilai_huruf` akan menjadi dependensi transitif (K-03).
- `sks_diambil` di DETAIL_KRS **bukan** duplikasi `mata_kuliah.sks`: nilainya adalah fakta historis saat MK diambil dan ditentukan oleh `(krs_id, mata_kuliah_id)`, bukan oleh `mata_kuliah_id` saja, karena SKS mata kuliah dapat berubah setelahnya [ASUMSI A-017].

---

## 8. Attribute Specification

Konvensi umum:
- Nama tabel dan kolom: `snake_case`, Bahasa Indonesia untuk istilah domain.
- Semua PK bertipe `BIGINT GENERATED ALWAYS AS IDENTITY`; semua FK bertipe `BIGINT` (sama dengan kolom referensinya).
- Kolom kode berbasis enumerasi memakai `VARCHAR` + `CHECK` (lebih mudah diubah daripada tipe `ENUM`).
- `SMALLINT` untuk bilangan kecil (SKS, semester, angkatan); `NUMERIC(5,2)` untuk nilai agar presisi desimal tepat (tanpa galat pembulatan `REAL`/`FLOAT`).

### 8.1 `users`

| Attribute | Data Type | Constraint | Description |
|---|---|---|---|
| id | BIGINT | PK, GENERATED ALWAYS AS IDENTITY | ID akun |
| email | VARCHAR(100) | NOT NULL, UNIQUE, CHECK huruf kecil, CHECK format email | Email login |
| password_hash | VARCHAR(255) | NOT NULL, CHECK panjang ≥ 50 | Hash bcrypt (60 karakter); password asli tidak disimpan |
| role | VARCHAR(10) | NOT NULL, CHECK ∈ {ADMIN, DOSEN, MAHASISWA} | Role akun |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | Akun nonaktif tidak dapat login (BR-021) |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Waktu dibuat |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now(), diisi trigger | Waktu diubah |

### 8.2 `mahasiswa`

| Attribute | Data Type | Constraint | Description |
|---|---|---|---|
| id | BIGINT | PK, IDENTITY | ID mahasiswa |
| user_id | BIGINT | NOT NULL, UNIQUE, FK → users(id) RESTRICT | Akun login mahasiswa |
| nim | VARCHAR(12) | NOT NULL, UNIQUE, CHECK `^[0-9]{8,12}$` | Nomor Induk Mahasiswa [ASUMSI A-020]; disimpan sebagai teks karena dapat diawali nol dan tidak dihitung |
| nama | VARCHAR(100) | NOT NULL, CHECK tidak kosong | Nama lengkap |
| program_studi | VARCHAR(100) | NOT NULL, CHECK tidak kosong | Nama program studi [ASUMSI A-001] |
| angkatan | SMALLINT | NOT NULL, CHECK 2000–2100 | Tahun masuk; batas "≤ tahun berjalan" divalidasi backend |
| status | VARCHAR(10) | NOT NULL, DEFAULT 'AKTIF', CHECK ∈ {AKTIF, CUTI, LULUS, NONAKTIF} | Status akademik [ASUMSI A-016] |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Waktu dibuat |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now(), diisi trigger | Waktu diubah |

### 8.3 `dosen`

| Attribute | Data Type | Constraint | Description |
|---|---|---|---|
| id | BIGINT | PK, IDENTITY | ID dosen |
| user_id | BIGINT | NOT NULL, UNIQUE, FK → users(id) RESTRICT | Akun login dosen |
| nidn | VARCHAR(10) | NOT NULL, UNIQUE, CHECK `^[0-9]{10}$` | Nomor Induk Dosen Nasional [ASUMSI A-020] |
| nama | VARCHAR(100) | NOT NULL, CHECK tidak kosong | Nama lengkap dan gelar |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Waktu dibuat |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now(), diisi trigger | Waktu diubah |

### 8.4 `mata_kuliah`

| Attribute | Data Type | Constraint | Description |
|---|---|---|---|
| id | BIGINT | PK, IDENTITY | ID mata kuliah |
| kode | VARCHAR(10) | NOT NULL, UNIQUE, CHECK `^[A-Z]{2,4}[0-9]{3,4}$` | Kode MK, mis. `INF301` |
| nama | VARCHAR(100) | NOT NULL, CHECK tidak kosong | Nama mata kuliah |
| sks | SMALLINT | NOT NULL, CHECK 1–6 | Bobot SKS [ASUMSI A-005] |
| semester | SMALLINT | NOT NULL, CHECK 1–8 | Semester kurikulum [ASUMSI A-006] |
| dosen_id | BIGINT | NOT NULL, FK → dosen(id) RESTRICT | Dosen pengampu |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Waktu dibuat |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now(), diisi trigger | Waktu diubah |

### 8.5 `krs`

| Attribute | Data Type | Constraint | Description |
|---|---|---|---|
| id | BIGINT | PK, IDENTITY | ID KRS |
| mahasiswa_id | BIGINT | NOT NULL, FK → mahasiswa(id) RESTRICT, bagian UNIQUE komposit | Pemilik KRS |
| tahun_akademik | VARCHAR(9) | NOT NULL, CHECK format `YYYY/YYYY`, CHECK tahun kedua = tahun pertama + 1 | Contoh `2026/2027` [ASUMSI A-002] |
| semester_akademik | VARCHAR(6) | NOT NULL, CHECK ∈ {GANJIL, GENAP} | Semester periode [ASUMSI A-003] |
| status | VARCHAR(10) | NOT NULL, DEFAULT 'DRAFT', CHECK ∈ {DRAFT, DIAJUKAN, DISETUJUI, DITOLAK} | Status siklus KRS (BR-015) |
| tanggal_pengajuan | TIMESTAMPTZ | NULL; wajib terisi bila status ≠ DRAFT (CHECK) | Waktu pengajuan terakhir |
| catatan | TEXT | NULL; wajib terisi bila DITOLAK (CHECK) | Alasan penolakan |
| diproses_oleh | BIGINT | NULL, FK → users(id) RESTRICT; wajib bila DISETUJUI/DITOLAK | Admin pemroses |
| diproses_at | TIMESTAMPTZ | NULL; wajib bila DISETUJUI/DITOLAK | Waktu pemrosesan |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Waktu dibuat |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now(), diisi trigger | Waktu diubah |

### 8.6 `detail_krs`

| Attribute | Data Type | Constraint | Description |
|---|---|---|---|
| id | BIGINT | PK, IDENTITY | ID detail |
| krs_id | BIGINT | NOT NULL, FK → krs(id) RESTRICT, bagian UNIQUE (krs_id, mata_kuliah_id) | KRS induk |
| mata_kuliah_id | BIGINT | NOT NULL, FK → mata_kuliah(id) RESTRICT | Mata kuliah yang diambil |
| sks_diambil | SMALLINT | NOT NULL, CHECK 1–6 | Salinan SKS saat diambil [ASUMSI A-017] |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Waktu MK ditambahkan (tidak ada UPDATE pada tabel ini, sehingga tanpa `updated_at`) |

### 8.7 `nilai`

| Attribute | Data Type | Constraint | Description |
|---|---|---|---|
| id | BIGINT | PK, IDENTITY | ID nilai |
| detail_krs_id | BIGINT | NOT NULL, UNIQUE, FK → detail_krs(id) RESTRICT | MK yang dinilai |
| nilai_angka | NUMERIC(5,2) | NOT NULL, CHECK 0–100 | Nilai angka [ASUMSI A-010] |
| dinilai_oleh | BIGINT | NOT NULL, FK → dosen(id) RESTRICT | Dosen yang terakhir menginput/memperbarui |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Waktu input pertama |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now(), diisi trigger | Waktu pembaruan terakhir (FR-043) |

**Atribut turunan (tidak disimpan):** `nilai_huruf = fn_nilai_huruf(nilai_angka)`, `bobot = fn_nilai_bobot(nilai_angka)`, `total_sks KRS = SUM(sks_diambil)`, `IP/IPK = SUM(bobot × sks) / SUM(sks)`.

---

## 9. Primary Key dan Foreign Key

### 9.1 Strategi Primary Key

- **Surrogate key** `id BIGINT GENERATED ALWAYS AS IDENTITY` pada semua tabel: standar SQL, dikelola PostgreSQL, tidak bergantung pada data bisnis yang dapat berubah (NIM, email, kode MK tetap disimpan sebagai **UNIQUE** = *alternate key*).
- `ALWAYS` (bukan `BY DEFAULT`) mencegah aplikasi mengisi ID secara manual sehingga sequence tidak pernah bentrok. Pengisian manual hanya mungkin dengan `OVERRIDING SYSTEM VALUE` (dipakai pada test TI-03).
- `BIGINT` dipilih untuk konsistensi seluruh PK/FK; untuk skala proyek ini `INTEGER` juga cukup, tetapi `BIGINT` menghindari ketidakcocokan tipe antar-FK.
- Seed data merujuk baris lewat **natural key** (email, NIM, NIDN, kode MK), bukan ID angka, sehingga seed tetap benar walaupun ID berbeda.

### 9.2 Daftar Foreign Key

| Constraint | Kolom | Referensi | ON DELETE | ON UPDATE | Alasan |
|---|---|---|---|---|---|
| `fk_mahasiswa_user` | mahasiswa.user_id | users.id | RESTRICT | RESTRICT | Akun tidak boleh hilang selama data mahasiswa ada; penghapusan dilakukan aplikasi dalam transaksi (mahasiswa dulu, lalu akun) |
| `fk_dosen_user` | dosen.user_id | users.id | RESTRICT | RESTRICT | Sama seperti di atas |
| `fk_mata_kuliah_dosen` | mata_kuliah.dosen_id | dosen.id | RESTRICT | RESTRICT | Dosen pengampu tidak boleh dihapus sebelum MK dialihkan (FR-024) |
| `fk_krs_mahasiswa` | krs.mahasiswa_id | mahasiswa.id | RESTRICT | RESTRICT | Riwayat KRS adalah data akademik; mahasiswa dengan KRS dinonaktifkan, bukan dihapus (FR-018, BR-014) |
| `fk_krs_pemroses` | krs.diproses_oleh | users.id | RESTRICT | RESTRICT | Jejak siapa yang memproses KRS harus tetap valid |
| `fk_detail_krs_krs` | detail_krs.krs_id | krs.id | RESTRICT | RESTRICT | Detail dihapus eksplisit oleh aplikasi hanya saat KRS DRAFT |
| `fk_detail_krs_mk` | detail_krs.mata_kuliah_id | mata_kuliah.id | RESTRICT | RESTRICT | MK yang sudah diambil tidak boleh dihapus (FR-029) |
| `fk_nilai_detail` | nilai.detail_krs_id | detail_krs.id | RESTRICT | RESTRICT | Nilai tidak boleh kehilangan konteks KRS (BR-011) |
| `fk_nilai_dosen` | nilai.dinilai_oleh | dosen.id | RESTRICT | RESTRICT | Jejak penilai harus tetap valid |

### 9.3 Mengapa Tidak Memakai CASCADE

- `ON DELETE CASCADE` pada `krs → detail_krs → nilai` berarti satu `DELETE mahasiswa` dapat menghapus seluruh riwayat KRS dan nilai tanpa peringatan. Untuk data akademik, kehilangan ini tidak dapat dipulihkan.
- Dengan `RESTRICT`, database **menolak** penghapusan dan aplikasi menampilkan pesan `409` dengan saran mengubah status (PRD FR-018 AC-3). Ini juga menjadi dasar Data Integrity Testing TI-04–TI-07.
- `ON UPDATE RESTRICT` aman karena PK memakai IDENTITY ALWAYS yang tidak pernah diubah.
- `RESTRICT` dipilih daripada `NO ACTION` (default) agar pengecekan dilakukan seketika dan maksudnya terbaca jelas di DDL; untuk constraint non-deferrable hasilnya praktis sama.

---

## 10. Database Constraints

### 10.1 NOT NULL

Semua kolom wajib bisnis: `users(email, password_hash, role, is_active)`, `mahasiswa(user_id, nim, nama, program_studi, angkatan, status)`, `dosen(user_id, nidn, nama)`, `mata_kuliah(kode, nama, sks, semester, dosen_id)`, `krs(mahasiswa_id, tahun_akademik, semester_akademik, status)`, `detail_krs(krs_id, mata_kuliah_id, sks_diambil)`, `nilai(detail_krs_id, nilai_angka, dinilai_oleh)`, serta seluruh `created_at`/`updated_at`.
Kolom yang sengaja **nullable**: `krs.tanggal_pengajuan`, `krs.catatan`, `krs.diproses_oleh`, `krs.diproses_at` (bergantung status, dijaga CHECK §10.3).

Karena `NOT NULL` tidak menolak string kosong, kolom teks wajib juga diberi `CHECK (btrim(kolom) <> '')`.

### 10.2 UNIQUE

| Constraint | Kolom | Business rule |
|---|---|---|
| `uq_users_email` | users(email) | BR-003 |
| `uq_mahasiswa_nim` | mahasiswa(nim) | BR-001 |
| `uq_mahasiswa_user` | mahasiswa(user_id) | BR-023 (1 akun ↔ 1 mahasiswa) |
| `uq_dosen_nidn` | dosen(nidn) | BR-002 |
| `uq_dosen_user` | dosen(user_id) | BR-023 |
| `uq_mata_kuliah_kode` | mata_kuliah(kode) | BR-004 |
| `uq_krs_mhs_periode` | krs(mahasiswa_id, tahun_akademik, semester_akademik) | BR-016 |
| `uq_detail_krs_krs_mk` | detail_krs(krs_id, mata_kuliah_id) | BR-008 |
| `uq_nilai_detail` | nilai(detail_krs_id) | BR-018 |

Email tidak peka huruf besar/kecil dijamin dengan menggabungkan `uq_users_email` dan `ck_users_email_lower` (email wajib disimpan huruf kecil; backend melakukan `toLowerCase()` sebelum INSERT/SELECT).

### 10.3 CHECK

| Constraint | Aturan | Business rule |
|---|---|---|
| `ck_users_role` | role ∈ {ADMIN, DOSEN, MAHASISWA} | BR-023 |
| `ck_users_email_lower`, `ck_users_email_fmt` | email huruf kecil dan berpola `x@y.z` | BR-003, BR-005 |
| `ck_users_hash_len` | panjang hash ≥ 50 (mencegah password teks pendek tersimpan tidak sengaja) | FR-003 |
| `ck_mahasiswa_nim` | NIM 8–12 digit angka | BR-005, [A-020] |
| `ck_mahasiswa_angkatan` | 2000–2100 | BR-022 |
| `ck_mahasiswa_status` | status ∈ {AKTIF, CUTI, LULUS, NONAKTIF} | BR-020, [A-016] |
| `ck_dosen_nidn` | NIDN 10 digit | BR-005, [A-020] |
| `ck_mata_kuliah_kode` | 2–4 huruf kapital + 3–4 angka | BR-004 |
| `ck_mata_kuliah_sks`, `ck_detail_krs_sks` | 1–6 | BR-006 |
| `ck_mata_kuliah_semester` | 1–8 | BR-022 |
| `ck_krs_tahun_fmt`, `ck_krs_tahun_urut` | `YYYY/YYYY`, tahun kedua = tahun pertama + 1 | [A-002] |
| `ck_krs_semester` | GANJIL/GENAP | [A-003] |
| `ck_krs_status` | DRAFT/DIAJUKAN/DISETUJUI/DITOLAK | BR-015 |
| `ck_krs_pengajuan` | status ≠ DRAFT ⇒ `tanggal_pengajuan` terisi | BR-015 |
| `ck_krs_diproses` | status DISETUJUI/DITOLAK ⇒ `diproses_oleh` dan `diproses_at` terisi | FR-039 |
| `ck_krs_catatan_tolak` | status DITOLAK ⇒ `catatan` terisi | FR-039 AC-2 |
| `ck_nilai_rentang` | 0–100 | BR-007 |
| `ck_*_nama`, `ck_mahasiswa_prodi` | teks tidak kosong | BR-005 |

Seluruh CHECK di atas hanya memeriksa **kolom pada baris yang sama**. Sesuai ketentuan, tidak ada CHECK yang membaca tabel lain.

### 10.4 Aturan yang Tidak Dapat Menjadi Constraint Tabel

| Aturan | Mengapa bukan CHECK | Mekanisme |
|---|---|---|
| Transisi status KRS (DRAFT→DIAJUKAN, DIAJUKAN→DISETUJUI/DITOLAK, DITOLAK→DRAFT) | Butuh status **lama**; CHECK hanya melihat nilai baru | Backend: `UPDATE … WHERE id = $1 AND status = '<status lama>'` (0 baris ⇒ `409`) |
| Total SKS per KRS ≤ 24 (BR-019) | Agregasi lintas baris `detail_krs` | Transaksi + `SELECT … FOR UPDATE` pada baris KRS (§18) |
| Detail KRS hanya boleh diubah saat KRS DRAFT | Membaca `krs.status` (tabel lain) | Transaksi backend (§18) |
| Nilai hanya untuk KRS DISETUJUI (BR-017) | Membaca `krs.status` | Syarat di dalam `INSERT … SELECT` (§18.6) |
| Dosen hanya menilai MK yang diampu (BR-012) | Membaca `mata_kuliah.dosen_id` | Syarat di dalam `INSERT/UPDATE … SELECT` (§18.6) |
| Mahasiswa hanya melihat data sendiri (BR-013) | Aturan akses per pengguna aplikasi | Backend: `mahasiswa_id` dari sesi pada setiap query |
| Role akun sesuai tabel profil (MAHASISWA ↔ mahasiswa) | Membaca `users.role` | Transaksi backend saat membuat akun + test TI-14 |
| `diproses_oleh` harus admin | Membaca `users.role` | Backend + test TI-14 |
| Hanya mahasiswa AKTIF yang mengisi KRS (BR-020) | Membaca `mahasiswa.status` | Backend/transaksi |
| Angkatan ≤ tahun berjalan | Nilai `now()` berubah; CHECK harus deterministik | Backend |

Trigger **dapat** menegakkan beberapa aturan di atas (mis. menolak INSERT nilai bila KRS belum DISETUJUI). Desain ini tidak memakainya karena seluruh penulisan data melewati satu backend yang sudah memvalidasi, dan trigger validasi menambah kompleksitas debugging. Bila dosen mewajibkan trigger, kandidat paling bernilai adalah trigger penjaga BR-017 dan BR-019.

---

## 11. Normalization

### 11.1 Bentuk Awal (Unnormalized Form)

Bayangkan formulir KRS kertas yang disalin apa adanya ke satu tabel:

| no_krs | nim | nama_mhs | prodi | email_mhs | periode | status | mata_kuliah_diambil | dosen | nilai |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2025120001 | Kevin Ardiansyah | Teknik Informatika | kevin.ardiansyah25@… | 2026/2027 GANJIL | DISETUJUI | INF301 Sistem Basis Data (3); INF302 APS (3); INF303 Jarkom (3) | Rina K.; Dewi A.; Hendra G. | 68 (C+); –; – |

Masalah: kolom `mata_kuliah_diambil`, `dosen`, dan `nilai` berisi **banyak nilai** (tidak atomik); periode menggabungkan dua informasi; data mahasiswa dan MK berulang di setiap KRS.

### 11.2 First Normal Form (1NF)

Syarat: nilai atomik, tanpa kelompok berulang, setiap baris dapat diidentifikasi.

Penerapan: pecah satu baris per mata kuliah yang diambil, dan pisahkan periode menjadi `tahun_akademik` + `semester_akademik`.

| nim | nama_mhs | prodi | email_mhs | tahun_akademik | semester_akademik | status_krs | kode_mk | nama_mk | sks | nidn | nama_dosen | nilai_angka | nilai_huruf |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2025120001 | Kevin Ardiansyah | Teknik Informatika | kevin… | 2026/2027 | GANJIL | DISETUJUI | INF301 | Sistem Basis Data | 3 | 0412058501 | Rina K. | 68 | C+ |
| 2025120001 | Kevin Ardiansyah | Teknik Informatika | kevin… | 2026/2027 | GANJIL | DISETUJUI | INF302 | APS | 3 | 0507118903 | Dewi A. | NULL | NULL |

Candidate key: (`nim`, `tahun_akademik`, `semester_akademik`, `kode_mk`). Semua nilai kini atomik → **1NF terpenuhi**, tetapi redundansi tinggi.

### 11.3 Second Normal Form (2NF)

Syarat: 1NF dan tidak ada atribut non-key yang bergantung pada **sebagian** candidate key.

Ketergantungan parsial yang ditemukan:

| Bagian key | Atribut yang bergantung | Tabel hasil pemisahan |
|---|---|---|
| `nim` | nama_mhs, prodi, email_mhs | **MAHASISWA** |
| `kode_mk` | nama_mk, sks, nidn, nama_dosen | **MATA_KULIAH** (sementara) |
| (`nim`, `tahun_akademik`, `semester_akademik`) | status_krs | **KRS** |
| key lengkap | nilai_angka, nilai_huruf | **DETAIL_KRS + NILAI** |

Setelah dipisah, setiap atribut non-key bergantung pada **seluruh** key tabelnya → **2NF terpenuhi**.

### 11.4 Third Normal Form (3NF)

Syarat: 2NF dan tidak ada ketergantungan transitif (non-key → non-key).

| Ketergantungan transitif | Masalah | Penyelesaian |
|---|---|---|
| `kode_mk → nidn → nama_dosen` | Nama dosen berulang di setiap MK; ganti nama harus diubah di banyak baris | Pisahkan **DOSEN**(nidn, nama); MATA_KULIAH hanya menyimpan `dosen_id` |
| `nim → email_mhs` dan kebutuhan login admin/dosen | Kredensial tersebar di beberapa tabel; admin tidak punya tempat | Pisahkan **USERS**(email, password_hash, role); MAHASISWA/DOSEN menyimpan `user_id` |
| `nilai_angka → nilai_huruf` | Huruf dapat tidak konsisten dengan angka (update anomaly) | Hapus `nilai_huruf`; hitung dengan `fn_nilai_huruf()` |
| `krs → total_sks` (bila disimpan) | Total dapat berbeda dari jumlah detail | Tidak disimpan; dihitung `SUM(sks_diambil)` |

Hasil akhir (3NF):

```text
USERS(id, email, password_hash, role, is_active)
MAHASISWA(id, user_id, nim, nama, program_studi, angkatan, status)
DOSEN(id, user_id, nidn, nama)
MATA_KULIAH(id, kode, nama, sks, semester, dosen_id)
KRS(id, mahasiswa_id, tahun_akademik, semester_akademik, status, tanggal_pengajuan, catatan, diproses_oleh, diproses_at)
DETAIL_KRS(id, krs_id, mata_kuliah_id, sks_diambil)
NILAI(id, detail_krs_id, nilai_angka, dinilai_oleh)
```

Pemeriksaan 3NF per tabel: semua atribut non-key pada tabel di atas bergantung langsung pada key-nya (lihat FD §7.1); tidak ada atribut non-key yang menentukan atribut non-key lain. `program_studi` disimpan sebagai teks dan tidak menentukan atribut lain, sehingga tidak menimbulkan dependensi transitif [ASUMSI A-001].

### 11.5 Ringkasan Alasan Pemisahan Tabel

| Tabel | Alasan dipisah |
|---|---|
| `users` | Kredensial dan role satu tempat untuk tiga jenis pengguna; email unik global |
| `mahasiswa` | Menghilangkan dependensi parsial `nim → nama, prodi` dari data KRS |
| `dosen` | Menghilangkan dependensi transitif `kode_mk → nidn → nama_dosen`; dasar BR-012 |
| `krs` | Atribut yang bergantung pada (mahasiswa, periode) — status dan jejak proses — disimpan sekali per KRS |
| `detail_krs` | Memecah many-to-many KRS–MK; tempat UNIQUE anti-duplikat |
| `nilai` | Fakta penilaian yang opsional (0..1) per detail dengan penilai dan waktu sendiri |

---

## 12. Business Rules Implementation

| No | Aturan (brief) | BR PRD | Constraint | FK | Unique index | Transaction | Trigger | Backend |
|---|---|---|---|---|---|---|---|---|
| 1 | NIM unik | BR-001 | `ck_mahasiswa_nim` (format) | — | `uq_mahasiswa_nim` | — | — | Pesan ramah untuk error `23505` |
| 2 | NIDN unik | BR-002 | `ck_dosen_nidn` | — | `uq_dosen_nidn` | — | — | Pesan ramah |
| 3 | Email unik | BR-003 | `ck_users_email_lower` | — | `uq_users_email` | — | — | Normalisasi huruf kecil |
| 4 | Kode MK unik | BR-004 | `ck_mata_kuliah_kode` | — | `uq_mata_kuliah_kode` | — | — | Ubah ke huruf kapital |
| 5 | Mahasiswa wajib terdaftar (punya akun) | BR-023 | NOT NULL `user_id` | `fk_mahasiswa_user` | `uq_mahasiswa_user` | Buat akun + mahasiswa dalam 1 transaksi | — | Set role MAHASISWA |
| 6 | Dosen wajib terdaftar | BR-023 | NOT NULL `user_id` | `fk_dosen_user` | `uq_dosen_user` | Sama | — | Set role DOSEN |
| 7 | KRS punya mahasiswa valid | BR-009 | NOT NULL | `fk_krs_mahasiswa` | — | — | — | `mahasiswa_id` dari sesi |
| 8 | Detail KRS punya KRS dan MK valid | BR-010 | NOT NULL | `fk_detail_krs_krs`, `fk_detail_krs_mk` | — | Validasi jumlah MK ditemukan | — | — |
| 9 | Tidak ada MK ganda pada KRS yang sama | BR-008 | — | — | `uq_detail_krs_krs_mk` | — | — | Cek array pilihan tanpa duplikat |
| 10 | Nilai terhubung ke detail KRS valid | BR-011, BR-018 | NOT NULL | `fk_nilai_detail` | `uq_nilai_detail` | — | — | — |
| 11 | Nilai dalam rentang | BR-007 | `ck_nilai_rentang` | — | — | — | — | Validasi input 0–100 |
| 12 | Dosen hanya menilai MK yang diampu | BR-012 | — | `fk_nilai_dosen` (jejak) | — | INSERT/UPDATE bersyarat | Opsional | `dosen_id` dari sesi dalam syarat query |
| 13 | Mahasiswa hanya melihat data sendiri | BR-013 | — | — | — | — | — | `WHERE mahasiswa_id = <sesi>` |
| 14 | Total SKS ≤ batas | BR-019 | `ck_*_sks` per MK | — | — | `FOR UPDATE` + validasi `SUM` | Opsional | Konstanta batas 24 [A-007] |
| + | Satu KRS per periode | BR-016 | — | — | `uq_krs_mhs_periode` | `ON CONFLICT DO NOTHING` | — | — |
| + | Alur status KRS | BR-015 | `ck_krs_status`, `ck_krs_pengajuan`, `ck_krs_diproses`, `ck_krs_catatan_tolak` | — | — | UPDATE bersyarat status lama | — | Validasi transisi per role |
| + | Penghapusan aman | BR-014 | — | Semua FK `RESTRICT` | — | Hapus anak → induk | — | Tangkap `23503` → `409` |
| + | Nilai hanya untuk KRS disetujui | BR-017 | — | — | — | INSERT bersyarat | Opsional | — |

---

## 13. SQL DDL — Data Definition Language

### 13.1 Membuat Database melalui pgAdmin

1. Buka **pgAdmin 4**, lalu sambungkan ke server PostgreSQL lokal (masukkan password superuser yang Anda buat saat instalasi; jangan disimpan di repository).
2. Pada panel **Object Explorer**, klik kanan **Databases → Create → Database…**
3. Isi **Database** = `academia_db`. Pada tab **Definition**, pilih **Encoding** = `UTF8` dan **Template** = `template0`. Klik **Save**.

Alternatif dengan SQL (jalankan di Query Tool yang terhubung ke database bawaan `postgres`, **bukan** `academia_db`; perintah ini tidak dapat dijalankan di dalam transaksi):

```sql
CREATE DATABASE academia_db
    WITH ENCODING 'UTF8'
         TEMPLATE template0;
```

### 13.2 Membuka Query Tool

1. Di Object Explorer, klik `academia_db` (pastikan database ini yang terpilih).
2. Menu **Tools → Query Tool** (atau klik kanan `academia_db` → **Query Tool**).
3. Pastikan judul tab Query Tool menampilkan `academia_db/...`.
4. Buka file dengan ikon **Open File** (atau tempel isi skrip), lalu tekan **F5** / tombol ▶ **Execute**. Untuk menjalankan sebagian, blok (highlight) kodenya lalu tekan F5.
5. Hasil query muncul di tab **Data Output**; pesan, NOTICE, dan error di tab **Messages**.

### 13.3 Urutan Menjalankan Skrip

| Urutan | File | Isi | Wajib? |
|---|---|---|---|
| 1 | `database/schema.sql` | Tabel, constraint, function, trigger, view | Ya |
| 2 | `database/indexes.sql` | Index tambahan | Ya |
| 3 | `database/seed.sql` | Data dummy | Ya (untuk demo/pengujian) |
| 4 | `database/queries.sql` | Contoh DML, JOIN, laporan, transaksi | Dijalankan per blok |
| 5 | `database/testing.sql` | Database testing | Dijalankan per blok |

`schema.sql` diawali blok **RESET** (`DROP … IF EXISTS`), sehingga urutan 1 → 2 → 3 dapat diulang kapan saja untuk membangun ulang database dari nol. Urutan `CREATE TABLE` mengikuti dependensi FK: `users` → `mahasiswa`, `dosen` → `mata_kuliah` → `krs` → `detail_krs` → `nilai`.

### 13.4 Skrip `database/schema.sql`

```sql
-- =====================================================================
-- NUSADIKA — Academic Information System
-- File   : database/schema.sql
-- Isi    : Struktur tabel, constraint, function, dan trigger (DDL)
-- DBMS   : PostgreSQL (diuji pada PostgreSQL 16)
-- Urutan : jalankan SETELAH database academia_db dibuat dan Query Tool
--          dibuka pada database tersebut (lihat schema.md §13.1).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. RESET (membangun ulang database dari nol)
--    PERINGATAN: menghapus seluruh tabel NUSADIKA beserta datanya.
--    Hanya untuk database pengembangan/demo.
-- ---------------------------------------------------------------------
DROP VIEW     IF EXISTS v_khs;
DROP TABLE    IF EXISTS nilai;
DROP TABLE    IF EXISTS detail_krs;
DROP TABLE    IF EXISTS krs;
DROP TABLE    IF EXISTS mata_kuliah;
DROP TABLE    IF EXISTS dosen;
DROP TABLE    IF EXISTS mahasiswa;
DROP TABLE    IF EXISTS users;
DROP FUNCTION IF EXISTS fn_set_updated_at();
DROP FUNCTION IF EXISTS fn_nilai_huruf(NUMERIC);
DROP FUNCTION IF EXISTS fn_nilai_bobot(NUMERIC);

-- ---------------------------------------------------------------------
-- 1. TABEL users
--    Akun login untuk ketiga role. Email disimpan dalam huruf kecil
--    sehingga UNIQUE berlaku tanpa membedakan huruf besar/kecil.
-- ---------------------------------------------------------------------
CREATE TABLE users (
    id             BIGINT       GENERATED ALWAYS AS IDENTITY,
    email          VARCHAR(100) NOT NULL,
    password_hash  VARCHAR(255) NOT NULL,
    role           VARCHAR(10)  NOT NULL,
    is_active      BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT pk_users             PRIMARY KEY (id),
    CONSTRAINT uq_users_email       UNIQUE (email),
    CONSTRAINT ck_users_email_lower CHECK (email = lower(email)),
    CONSTRAINT ck_users_email_fmt   CHECK (email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
    CONSTRAINT ck_users_role        CHECK (role IN ('ADMIN', 'DOSEN', 'MAHASISWA')),
    CONSTRAINT ck_users_hash_len    CHECK (char_length(password_hash) >= 50)
);
COMMENT ON TABLE  users               IS 'Akun login NUSADIKA (ADMIN, DOSEN, MAHASISWA)';
COMMENT ON COLUMN users.password_hash IS 'Hash bcrypt; password asli tidak pernah disimpan';

-- ---------------------------------------------------------------------
-- 2. TABEL mahasiswa  (entitas utama)
-- ---------------------------------------------------------------------
CREATE TABLE mahasiswa (
    id             BIGINT       GENERATED ALWAYS AS IDENTITY,
    user_id        BIGINT       NOT NULL,
    nim            VARCHAR(12)  NOT NULL,
    nama           VARCHAR(100) NOT NULL,
    program_studi  VARCHAR(100) NOT NULL,
    angkatan       SMALLINT     NOT NULL,
    status         VARCHAR(10)  NOT NULL DEFAULT 'AKTIF',
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT pk_mahasiswa          PRIMARY KEY (id),
    CONSTRAINT uq_mahasiswa_nim      UNIQUE (nim),
    CONSTRAINT uq_mahasiswa_user     UNIQUE (user_id),
    CONSTRAINT fk_mahasiswa_user     FOREIGN KEY (user_id) REFERENCES users (id)
                                     ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_mahasiswa_nim      CHECK (nim ~ '^[0-9]{8,12}$'),
    CONSTRAINT ck_mahasiswa_nama     CHECK (btrim(nama) <> ''),
    CONSTRAINT ck_mahasiswa_prodi    CHECK (btrim(program_studi) <> ''),
    CONSTRAINT ck_mahasiswa_angkatan CHECK (angkatan BETWEEN 2000 AND 2100),
    CONSTRAINT ck_mahasiswa_status   CHECK (status IN ('AKTIF', 'CUTI', 'LULUS', 'NONAKTIF'))
);
COMMENT ON TABLE mahasiswa IS 'Data induk mahasiswa; satu baris terhubung ke tepat satu akun users';

-- ---------------------------------------------------------------------
-- 3. TABEL dosen
-- ---------------------------------------------------------------------
CREATE TABLE dosen (
    id          BIGINT       GENERATED ALWAYS AS IDENTITY,
    user_id     BIGINT       NOT NULL,
    nidn        VARCHAR(10)  NOT NULL,
    nama        VARCHAR(100) NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT pk_dosen       PRIMARY KEY (id),
    CONSTRAINT uq_dosen_nidn  UNIQUE (nidn),
    CONSTRAINT uq_dosen_user  UNIQUE (user_id),
    CONSTRAINT fk_dosen_user  FOREIGN KEY (user_id) REFERENCES users (id)
                              ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_dosen_nidn  CHECK (nidn ~ '^[0-9]{10}$'),
    CONSTRAINT ck_dosen_nama  CHECK (btrim(nama) <> '')
);
COMMENT ON TABLE dosen IS 'Data induk dosen; satu baris terhubung ke tepat satu akun users';

-- ---------------------------------------------------------------------
-- 4. TABEL mata_kuliah  (entitas utama)
-- ---------------------------------------------------------------------
CREATE TABLE mata_kuliah (
    id          BIGINT       GENERATED ALWAYS AS IDENTITY,
    kode        VARCHAR(10)  NOT NULL,
    nama        VARCHAR(100) NOT NULL,
    sks         SMALLINT     NOT NULL,
    semester    SMALLINT     NOT NULL,
    dosen_id    BIGINT       NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT pk_mata_kuliah          PRIMARY KEY (id),
    CONSTRAINT uq_mata_kuliah_kode     UNIQUE (kode),
    CONSTRAINT fk_mata_kuliah_dosen    FOREIGN KEY (dosen_id) REFERENCES dosen (id)
                                       ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_mata_kuliah_kode     CHECK (kode ~ '^[A-Z]{2,4}[0-9]{3,4}$'),
    CONSTRAINT ck_mata_kuliah_nama     CHECK (btrim(nama) <> ''),
    CONSTRAINT ck_mata_kuliah_sks      CHECK (sks BETWEEN 1 AND 6),
    CONSTRAINT ck_mata_kuliah_semester CHECK (semester BETWEEN 1 AND 8)
);
COMMENT ON COLUMN mata_kuliah.semester IS 'Semester kurikulum (1-8), bukan periode akademik';

-- ---------------------------------------------------------------------
-- 5. TABEL krs  (entitas utama — header Kartu Rencana Studi)
--    Satu mahasiswa hanya memiliki satu KRS per tahun akademik + semester.
-- ---------------------------------------------------------------------
CREATE TABLE krs (
    id                 BIGINT       GENERATED ALWAYS AS IDENTITY,
    mahasiswa_id       BIGINT       NOT NULL,
    tahun_akademik     VARCHAR(9)   NOT NULL,
    semester_akademik  VARCHAR(6)   NOT NULL,
    status             VARCHAR(10)  NOT NULL DEFAULT 'DRAFT',
    tanggal_pengajuan  TIMESTAMPTZ,
    catatan            TEXT,
    diproses_oleh      BIGINT,
    diproses_at        TIMESTAMPTZ,
    created_at         TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at         TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT pk_krs                PRIMARY KEY (id),
    CONSTRAINT uq_krs_mhs_periode    UNIQUE (mahasiswa_id, tahun_akademik, semester_akademik),
    CONSTRAINT fk_krs_mahasiswa      FOREIGN KEY (mahasiswa_id) REFERENCES mahasiswa (id)
                                     ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_krs_pemroses       FOREIGN KEY (diproses_oleh) REFERENCES users (id)
                                     ON DELETE RESTRICT ON UPDATE RESTRICT,
    -- Format "2026/2027" dan tahun kedua = tahun pertama + 1
    CONSTRAINT ck_krs_tahun_fmt      CHECK (tahun_akademik ~ '^[0-9]{4}/[0-9]{4}$'),
    CONSTRAINT ck_krs_tahun_urut     CHECK (substr(tahun_akademik, 6, 4)::INT
                                            = substr(tahun_akademik, 1, 4)::INT + 1),
    CONSTRAINT ck_krs_semester       CHECK (semester_akademik IN ('GANJIL', 'GENAP')),
    CONSTRAINT ck_krs_status         CHECK (status IN ('DRAFT', 'DIAJUKAN', 'DISETUJUI', 'DITOLAK')),
    -- Konsistensi antarkolom pada baris yang sama
    CONSTRAINT ck_krs_pengajuan      CHECK (status = 'DRAFT' OR tanggal_pengajuan IS NOT NULL),
    CONSTRAINT ck_krs_diproses       CHECK (status NOT IN ('DISETUJUI', 'DITOLAK')
                                            OR (diproses_oleh IS NOT NULL AND diproses_at IS NOT NULL)),
    CONSTRAINT ck_krs_catatan_tolak  CHECK (status <> 'DITOLAK'
                                            OR (catatan IS NOT NULL AND btrim(catatan) <> ''))
);
COMMENT ON COLUMN krs.diproses_oleh IS 'Akun admin yang menyetujui/menolak KRS';

-- ---------------------------------------------------------------------
-- 6. TABEL detail_krs  (pemecah relasi many-to-many KRS — mata_kuliah)
-- ---------------------------------------------------------------------
CREATE TABLE detail_krs (
    id              BIGINT       GENERATED ALWAYS AS IDENTITY,
    krs_id          BIGINT       NOT NULL,
    mata_kuliah_id  BIGINT       NOT NULL,
    sks_diambil     SMALLINT     NOT NULL,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT pk_detail_krs           PRIMARY KEY (id),
    CONSTRAINT uq_detail_krs_krs_mk    UNIQUE (krs_id, mata_kuliah_id),
    CONSTRAINT fk_detail_krs_krs       FOREIGN KEY (krs_id) REFERENCES krs (id)
                                       ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_detail_krs_mk        FOREIGN KEY (mata_kuliah_id) REFERENCES mata_kuliah (id)
                                       ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_detail_krs_sks       CHECK (sks_diambil BETWEEN 1 AND 6)
);
COMMENT ON COLUMN detail_krs.sks_diambil IS 'Salinan SKS saat mata kuliah diambil (riwayat)';

-- ---------------------------------------------------------------------
-- 7. TABEL nilai  (entitas utama)
--    Satu detail KRS paling banyak memiliki satu nilai.
--    Nilai huruf dan bobot TIDAK disimpan; dihitung oleh function
--    fn_nilai_huruf / fn_nilai_bobot agar tidak ada dependensi transitif.
-- ---------------------------------------------------------------------
CREATE TABLE nilai (
    id              BIGINT        GENERATED ALWAYS AS IDENTITY,
    detail_krs_id   BIGINT        NOT NULL,
    nilai_angka     NUMERIC(5,2)  NOT NULL,
    dinilai_oleh    BIGINT        NOT NULL,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT pk_nilai            PRIMARY KEY (id),
    CONSTRAINT uq_nilai_detail     UNIQUE (detail_krs_id),
    CONSTRAINT fk_nilai_detail     FOREIGN KEY (detail_krs_id) REFERENCES detail_krs (id)
                                   ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_nilai_dosen      FOREIGN KEY (dinilai_oleh) REFERENCES dosen (id)
                                   ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_nilai_rentang    CHECK (nilai_angka BETWEEN 0 AND 100)
);
COMMENT ON COLUMN nilai.dinilai_oleh IS 'Dosen yang menginput/memperbarui nilai terakhir';

-- ---------------------------------------------------------------------
-- 8. FUNCTION konversi nilai  [ASUMSI A-010 PRD — bukan ketentuan resmi]
--    IMMUTABLE: hasil hanya bergantung pada input, aman dipakai di query.
-- ---------------------------------------------------------------------
CREATE FUNCTION fn_nilai_huruf(p_nilai NUMERIC)
RETURNS VARCHAR(2)
LANGUAGE sql IMMUTABLE
AS $$
    SELECT CASE
        WHEN p_nilai IS NULL THEN NULL
        WHEN p_nilai >= 85 THEN 'A'
        WHEN p_nilai >= 80 THEN 'B+'
        WHEN p_nilai >= 70 THEN 'B'
        WHEN p_nilai >= 65 THEN 'C+'
        WHEN p_nilai >= 55 THEN 'C'
        WHEN p_nilai >= 40 THEN 'D'
        ELSE 'E'
    END;
$$;

CREATE FUNCTION fn_nilai_bobot(p_nilai NUMERIC)
RETURNS NUMERIC(3,2)
LANGUAGE sql IMMUTABLE
AS $$
    SELECT CASE
        WHEN p_nilai IS NULL THEN NULL
        WHEN p_nilai >= 85 THEN 4.00
        WHEN p_nilai >= 80 THEN 3.50
        WHEN p_nilai >= 70 THEN 3.00
        WHEN p_nilai >= 65 THEN 2.50
        WHEN p_nilai >= 55 THEN 2.00
        WHEN p_nilai >= 40 THEN 1.00
        ELSE 0.00
    END;
$$;

-- ---------------------------------------------------------------------
-- 9. TRIGGER updated_at
--    Satu-satunya trigger: mengisi updated_at otomatis setiap UPDATE,
--    sehingga backend tidak perlu mengingatnya di setiap query.
-- ---------------------------------------------------------------------
CREATE FUNCTION fn_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_updated_at       BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_mahasiswa_updated_at   BEFORE UPDATE ON mahasiswa
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_dosen_updated_at       BEFORE UPDATE ON dosen
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_mata_kuliah_updated_at BEFORE UPDATE ON mata_kuliah
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_krs_updated_at         BEFORE UPDATE ON krs
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_nilai_updated_at       BEFORE UPDATE ON nilai
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- ---------------------------------------------------------------------
-- 10. VIEW v_khs
--     Menggabungkan KRS, detail, mata kuliah, dan nilai dalam satu
--     tampilan (dasar KHS, rekap nilai, IP/IPK). Hanya KRS DISETUJUI.
-- ---------------------------------------------------------------------
CREATE VIEW v_khs AS
SELECT
    m.id                         AS mahasiswa_id,
    m.nim,
    m.nama                       AS nama_mahasiswa,
    m.program_studi,
    m.angkatan,
    k.id                         AS krs_id,
    k.tahun_akademik,
    k.semester_akademik,
    dk.id                        AS detail_krs_id,
    mk.id                        AS mata_kuliah_id,
    mk.kode                      AS kode_mk,
    mk.nama                      AS nama_mk,
    dk.sks_diambil               AS sks,
    mk.dosen_id,
    n.id                         AS nilai_id,
    n.nilai_angka,
    fn_nilai_huruf(n.nilai_angka) AS nilai_huruf,
    fn_nilai_bobot(n.nilai_angka) AS bobot
FROM krs k
JOIN mahasiswa   m  ON m.id  = k.mahasiswa_id
JOIN detail_krs  dk ON dk.krs_id = k.id
JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
LEFT JOIN nilai  n  ON n.detail_krs_id = dk.id
WHERE k.status = 'DISETUJUI';

COMMENT ON VIEW v_khs IS 'Mata kuliah pada KRS DISETUJUI beserta nilai (NULL bila belum dinilai)';
```

### 13.5 Memeriksa Hasil Pembuatan

1. Di Object Explorer: `academia_db → Schemas → public → Tables`, klik kanan **Refresh**. Harus ada 7 tabel; `Views` berisi `v_khs`; `Functions` berisi 3 function; `Trigger Functions` berisi `fn_set_updated_at`.
2. Atau jalankan query berikut di Query Tool:

```sql
-- Daftar tabel dan view (harapan: 7 tabel + 1 view)
SELECT table_name, table_type
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_type, table_name;

-- Daftar constraint per tabel (PK, FK, UNIQUE, CHECK)
SELECT conrelid::regclass AS tabel,
       conname            AS nama_constraint,
       CASE contype WHEN 'p' THEN 'PRIMARY KEY' WHEN 'f' THEN 'FOREIGN KEY'
                    WHEN 'u' THEN 'UNIQUE'      WHEN 'c' THEN 'CHECK' END AS jenis,
       pg_get_constraintdef(oid) AS definisi
FROM pg_constraint
WHERE connamespace = 'public'::regnamespace
ORDER BY conrelid::regclass::TEXT, contype, conname;

-- Daftar index
SELECT tablename, indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
```

---

## 14. SQL DML — Data Manipulation Language

Contoh berikut adalah bagian A dari `database/queries.sql`. Setiap blok menjelaskan tujuannya pada komentar. Rangkaian A1 → A4 menambah lalu menghapus satu mahasiswa contoh sehingga data seed kembali seperti semula; A5 melakukan hal yang sama untuk mata kuliah.

| Query | Tujuan |
|---|---|
| A1 | INSERT akun + mahasiswa secara atomik dengan CTE (`WITH … INSERT … RETURNING`) dalam satu transaksi (FR-016) |
| A2 | SELECT satu mahasiswa berdasarkan NIM |
| A3 | UPDATE data mahasiswa; `updated_at` otomatis berubah |
| A4 | DELETE mahasiswa tanpa KRS beserta akunnya (FR-018) |
| A5 | INSERT, UPDATE, DELETE mata kuliah (FR-027–FR-029) |
| A6 | Pola SELECT daftar dengan pencarian, filter opsional, pagination, dan total data (FR-014, FR-019, FR-020) |

```sql
-- =====================================================================
-- NUSADIKA — database/queries.sql
-- Contoh DML, query JOIN, query laporan/agregasi, transaksi KRS,
-- pemrosesan KRS, dan input nilai.
--
-- Cara pakai di pgAdmin: blok (highlight) satu query, lalu tekan F5
-- (Execute). Nilai literal seperti '2026/2027' atau '2025120001' di
-- file ini hanya contoh; di aplikasi nilai tersebut dikirim sebagai
-- parameter ($1, $2, ...) melalui package pg.
--
-- Seluruh blok yang mengubah data diakhiri dengan pembersihan sehingga
-- data seed kembali seperti semula.
-- =====================================================================


-- #####################################################################
-- BAGIAN A. DML DASAR (INSERT, SELECT, UPDATE, DELETE)
-- #####################################################################

-- A1. INSERT mahasiswa baru beserta akunnya dalam satu transaksi.
--     Hash di bawah adalah contoh format bcrypt; aplikasi membuat hash
--     sendiri dari password yang diinput admin.
BEGIN;
WITH akun_baru AS (
    INSERT INTO users (email, password_hash, role)
    VALUES ('rendy.saputra26@academia.test',
            '$2b$10$C6UzMDM.H6dfI/f/IKcEeO5wWTB1Cyf5YqTqYcGB4SjMpX6O2k6m6',
            'MAHASISWA')
    RETURNING id
)
INSERT INTO mahasiswa (user_id, nim, nama, program_studi, angkatan)
SELECT id, '2026110099', 'Rendy Saputra', 'Sistem Informasi', 2026
FROM akun_baru
RETURNING id, nim, nama, status;
COMMIT;

-- A2. SELECT mahasiswa berdasarkan NIM.
SELECT id, nim, nama, program_studi, angkatan, status
FROM mahasiswa
WHERE nim = '2026110099';

-- A3. UPDATE data mahasiswa (updated_at terisi otomatis oleh trigger).
UPDATE mahasiswa
SET program_studi = 'Teknik Informatika',
    status        = 'AKTIF'
WHERE nim = '2026110099'
RETURNING nim, nama, program_studi, updated_at;

-- A4. DELETE mahasiswa yang BELUM memiliki KRS beserta akunnya.
--     Urutan: anak (mahasiswa) lalu induk (users) dalam satu transaksi.
--     Mahasiswa yang memiliki KRS akan ditolak oleh FK (lihat TI-04).
BEGIN;
WITH hapus_mhs AS (
    DELETE FROM mahasiswa
    WHERE nim = '2026110099'
      AND NOT EXISTS (SELECT 1 FROM krs WHERE krs.mahasiswa_id = mahasiswa.id)
    RETURNING user_id
)
DELETE FROM users
WHERE id IN (SELECT user_id FROM hapus_mhs)
RETURNING id, email;
COMMIT;

-- A5. INSERT, UPDATE, DELETE mata kuliah.
INSERT INTO mata_kuliah (kode, nama, sks, semester, dosen_id)
SELECT 'INF601', 'Kecerdasan Buatan', 3, 6, id
FROM dosen WHERE nidn = '0507118903'
RETURNING id, kode, nama;

UPDATE mata_kuliah SET sks = 4 WHERE kode = 'INF601' RETURNING kode, sks;

DELETE FROM mata_kuliah
WHERE kode = 'INF601'
  AND NOT EXISTS (SELECT 1 FROM detail_krs dk WHERE dk.mata_kuliah_id = mata_kuliah.id)
RETURNING kode;

-- A6. SELECT daftar mahasiswa dengan pencarian, filter, dan pagination
--     (pola query untuk GET /api/mahasiswa).
--     Di aplikasi: nama/NIM = $1, prodi = $2, angkatan = $3,
--     LIMIT = $4, OFFSET = $5; parameter NULL berarti filter tidak aktif.
SELECT id, nim, nama, program_studi, angkatan, status,
       COUNT(*) OVER () AS total_data
FROM mahasiswa
WHERE (nama ILIKE '%' || 'putri' || '%' OR nim LIKE 'putri' || '%')
  AND ('Sistem Informasi' IS NULL OR program_studi = 'Sistem Informasi')
  AND (NULL::SMALLINT IS NULL OR angkatan = NULL::SMALLINT)
ORDER BY nim
LIMIT 10 OFFSET 0;
```

Pola parameter A6 di aplikasi (contoh teks, bukan source code): `WHERE ($1::TEXT IS NULL OR nama ILIKE '%' || $1 || '%' OR nim LIKE $1 || '%') AND ($2::TEXT IS NULL OR program_studi = $2) AND ($3::SMALLINT IS NULL OR angkatan = $3) ORDER BY nim LIMIT $4 OFFSET $5`. Nama kolom untuk `ORDER BY` dipilih dari whitelist di backend, bukan dari input pengguna.

---

## 15. Sample Data / Seed Data

### 15.1 Ringkasan Data

| Data | Jumlah | Keterangan |
|---|---|---|
| Akun admin | 1 | `admin@academia.test` |
| Akun + data dosen | 5 | Setiap dosen mengampu 3 mata kuliah |
| Akun + data mahasiswa | 30 | 3 program studi × 3 angkatan (2024, 2025, 2026); 1 CUTI, 1 NONAKTIF |
| Mata kuliah | 15 | Semester kurikulum 1–5, SKS 2–4 |
| KRS | 45 | 20 KRS periode 2025/2026 GENAP (DISETUJUI) + 25 KRS periode 2026/2027 GANJIL (DRAFT 3, DIAJUKAN 5, DISETUJUI 14, DITOLAK 3) |
| Detail KRS | 135 | 3 MK per KRS sesuai semester kurikulum mahasiswa |
| Nilai | 79 | Seluruh MK periode lalu (60) + sebagian MK periode aktif (19); sisanya "belum dinilai" |
| Mahasiswa aktif tanpa KRS periode aktif | 3 | 2024110010, 2025120010, 2026130010 (untuk query "belum mengambil KRS") |

Jumlah di atas berasal dari menjalankan `seed.sql` pada database kosong.

### 15.2 Ketentuan Data Dummy

- Seluruh nama, NIM, NIDN, dan email **fiktif**. Domain `academia.test` memakai TLD `.test` yang dicadangkan sehingga tidak dapat menerima email sungguhan.
- Password akun demo: **`password123`** — hanya untuk demo lokal, didokumentasikan juga di README. Database hanya menyimpan **hash bcrypt (cost 10)**, dengan salt berbeda di setiap akun; hash dibuat dengan library bcrypt dan kompatibel dengan `bcrypt.compare` di Node.js.
- File seed **tidak** berisi kredensial database (user/password PostgreSQL).
- Seed memakai natural key (email, NIM, NIDN, kode MK) untuk menghubungkan baris, sehingga seluruh FK valid tanpa bergantung pada nilai ID.
- Nilai dibuat deterministik dari NIM dan kode MK sehingga hasil query uji selalu sama setiap kali database dibangun ulang.
- `seed.sql` diawali `TRUNCATE … RESTART IDENTITY` di dalam transaksi sehingga dapat dijalankan ulang.

### 15.3 Data Acuan untuk Demo dan Pengujian

| NIM | Angkatan | Status | KRS 2026/2027 GANJIL | Kegunaan |
|---|---|---|---|---|
| 2025120001 | 2025 | AKTIF | DISETUJUI (INF301 sudah dinilai; INF302, INF303 belum) | Contoh KRS, KHS, input nilai |
| 2024110007 | 2024 | AKTIF | DIAJUKAN | Contoh admin menyetujui |
| 2025110006 | 2025 | AKTIF | DIAJUKAN | Contoh admin menolak |
| 2024120008 | 2024 | AKTIF | DITOLAK | Contoh revisi KRS |
| 2024130009 | 2024 | AKTIF | DRAFT | Contoh KRS draft |
| 2026130010 | 2026 | AKTIF | — | Contoh transaksi KRS berhasil |
| 2025120010 | 2025 | AKTIF | — | Contoh transaksi KRS gagal (SKS > 24) |
| 2024110004 | 2024 | CUTI | — | Tidak boleh mengisi KRS |
| 2025130005 | 2025 | NONAKTIF | — | Punya riwayat KRS; tidak dapat dihapus |

| NIDN | Dosen | Mata kuliah diampu |
|---|---|---|
| 0412058501 | Dr. Rina Kartikasari, M.Kom. | INF101, INF301, INF403 |
| 0423078702 | Ahmad Fauzan Hakim, M.T. | INF102, INF201, INF502 |
| 0507118903 | Dewi Anggraini Putri, M.Cs. | INF302, INF401, INF402 |
| 0519029004 | Hendra Gunawan Saputra, M.Kom. | INF203, INF303, INF501 |
| 0628109105 | Maya Indah Permatasari, M.Sc. | INF103, INF202, INF503 |

### 15.4 Skrip `database/seed.sql`

```sql
-- =====================================================================
-- NUSADIKA — database/seed.sql
-- Data dummy untuk demonstrasi dan pengujian. Jalankan SETELAH
-- schema.sql dan indexes.sql. Seluruh nama, NIM, NIDN, dan email FIKTIF
-- (domain .test dicadangkan dan tidak dapat menerima email).
--
-- Password seluruh akun demo: password123  (HANYA untuk demo lokal)
-- Kolom password_hash berisi hash bcrypt (cost 10) dengan salt berbeda
-- per akun. Password asli tidak disimpan di database.
--
-- Periode yang digunakan:
--   2025/2026 GENAP  -> periode lalu (seluruh KRS DISETUJUI dan dinilai)
--   2026/2027 GANJIL -> periode aktif (status KRS bervariasi)
-- =====================================================================

BEGIN;

-- Kosongkan data lama (urutan anak -> induk) agar seed dapat diulang.
TRUNCATE nilai, detail_krs, krs, mata_kuliah, dosen, mahasiswa, users
    RESTART IDENTITY;

-- ---------------------------------------------------------------------
-- 1. Akun pengguna: 1 admin, 5 dosen, 30 mahasiswa
-- ---------------------------------------------------------------------
INSERT INTO users (email, password_hash, role) VALUES
    ('admin@academia.test', '$2b$10$nsv1DFxqBHTkZv2X0L2OQORLqvbTH.lC1jSiKsMx6RohnS7nMsf4a', 'ADMIN'),
    ('rina.kartikasari@academia.test', '$2b$10$fok/TQHTakTYPmI26cdnNubhh7N36eNoXcBtbDLQxJB9/pDslXy3S', 'DOSEN'),
    ('ahmad.fauzan@academia.test', '$2b$10$04/Oap1orTNjyPoM0yVV7.JYmQ/pMbPVaqMIptQS20aPEDv7s9FF.', 'DOSEN'),
    ('dewi.anggraini@academia.test', '$2b$10$5EgAkRia/pksb1IPiAoP7eLkGhzjqbv2EWAy7u3iL1JykbVVlqwa2', 'DOSEN'),
    ('hendra.saputra@academia.test', '$2b$10$cfkAPEwF5UUoPRFSANdQZOfdSWJjF2TxdvBTj6Dlr5E2YUA1hzUYG', 'DOSEN'),
    ('maya.permatasari@academia.test', '$2b$10$jrpQWz4ZwE3NLCsg69ddbuzZS4qk2oDrOl/n6TCrXTLPlFKnhqMmq', 'DOSEN'),
    ('adi.nugroho24@academia.test', '$2b$10$e7cjXEWQebHPYpdV2utHper139dIE.keZXxOoiYK7F/eDYS8P0Bjm', 'MAHASISWA'),
    ('bella.ramadhani24@academia.test', '$2b$10$02tSs3RobYnUvu0Qb.a6A.sEFnGIPxOUl5t1b7mcLPkoiQXHSEtG.', 'MAHASISWA'),
    ('candra.wibisono24@academia.test', '$2b$10$QDqe.72UDYetenUVOIxSe.SjvDrFVmFBaocMrnkeXMWUiN/9Gv42C', 'MAHASISWA'),
    ('dinda.lestari24@academia.test', '$2b$10$kJQoci2YsuU6vq0hyFRRLe43awnMF7kd3CaoJNbD3Ea6xGv5OuU5S', 'MAHASISWA'),
    ('eko.wibowo24@academia.test', '$2b$10$WKU7rdobWzRHhG8fMOptC./zyZA6MGUC7nQNVtv74P0w5cGm1KV6K', 'MAHASISWA'),
    ('fitri.handayani24@academia.test', '$2b$10$2xk1GBxj6VvWTctc.zr/8OGNai6ajdVY0g3VydUmMUi/8GpOlyVQW', 'MAHASISWA'),
    ('galih.mahendra24@academia.test', '$2b$10$gnwK6evb.QReKT9ppElMS.rewKYLjr6q5BBGZqSBC.5D7KGIGpzC6', 'MAHASISWA'),
    ('hana.sari24@academia.test', '$2b$10$dBHjih8l9xvkHu6adZK7yOa9d5Yy6grVTHmdsNkVhldqU7J.J6wye', 'MAHASISWA'),
    ('irfan.akbar24@academia.test', '$2b$10$P7SL7dDnCC6eYBC6KU8VnuJT0uiPCqguZFVF4A66t8NCk7dPK7k9O', 'MAHASISWA'),
    ('jihan.rahma24@academia.test', '$2b$10$0PHWRJlxvdFTh9d3UhnB/e3MPKoP0bPk2zxO7RY.QRhlO/AlPNIo6', 'MAHASISWA'),
    ('kevin.ardiansyah25@academia.test', '$2b$10$wOk20.T2orZpDLV/qmUIIu9yNJhwHrwCUaK94e.0ZH7LKuRkO3JcS', 'MAHASISWA'),
    ('laras.wulandari25@academia.test', '$2b$10$uGlFonKKcU8PWpjVgocnrOXwFe3udZo3nvaWC8jOr36aKx0.RNJkW', 'MAHASISWA'),
    ('muhammad.firmansyah25@academia.test', '$2b$10$1dj0uXdI./mh8mvEuEpYVeHIMMfhwnHig5ALh0w7CCpwqIk5Isco2', 'MAHASISWA'),
    ('nadia.dewi25@academia.test', '$2b$10$5hE6nt1D1sbSnH0VMKZ.3ONuclEh2iYuFVuau4N2VwXKe4dIZW/4a', 'MAHASISWA'),
    ('oki.setiawan25@academia.test', '$2b$10$LXMIHed7L5oGnTXl4xk2m.1T4Y1Nu0g7BkxWsyvpDUGw0GwfHSTkW', 'MAHASISWA'),
    ('putri.zahra25@academia.test', '$2b$10$cRwVcvhueYsnZTQ03OgcZeicEC7eSFznImBSYMHNfiYdH.Gvv2jIS', 'MAHASISWA'),
    ('rafi.hidayatullah25@academia.test', '$2b$10$H9TWbJNklTeyjD6IRXe1P.D2ZUzx/wv7XtPwXEgeI7WCScjRY5gwC', 'MAHASISWA'),
    ('salsabila.aini25@academia.test', '$2b$10$UkX3AvmhXJQ7pt7eo5cd/OBsiTuPBNITL9xwsoKh58qMMUh1bch6S', 'MAHASISWA'),
    ('teguh.santoso25@academia.test', '$2b$10$OExDZDoM3epEzgUJQjltIuxcuRIsHFv4LNjiyYisIq4PaFUMLExqm', 'MAHASISWA'),
    ('utami.rahmawati25@academia.test', '$2b$10$444h/JfahLXqKTvGn6Li9eDaj4WypdcsFTCF9QAWLIwOl8h3GUyU2', 'MAHASISWA'),
    ('vino.alamsyah26@academia.test', '$2b$10$AJnpCiNbDL8qc6s9Uix57eCqLdX7xtaXgUftUI/9os76ov/4b8p4K', 'MAHASISWA'),
    ('wulan.septiani26@academia.test', '$2b$10$wiI4MnauFrqQjvLqCKubbOoRVY5KLCqaLmh9Yl.mV6uFxGjIq0wqm', 'MAHASISWA'),
    ('yoga.permana26@academia.test', '$2b$10$vqeBXKEzu4sJDWBPT6FkYeJnDyb6CzsDiPWjoWFgO0Boi9xH41Uz.', 'MAHASISWA'),
    ('zahra.khairunnisa26@academia.test', '$2b$10$i2bTRWynsudk2CH3V7.EuuQhpuvgtPbyDj6Ye2tniPbae4OCADlV2', 'MAHASISWA'),
    ('bagas.cahyo26@academia.test', '$2b$10$6ai.VU4TuZ4gZJBTPHLLXuq9lReDaijQ/Pas7LLE656vQJQMpcc1S', 'MAHASISWA'),
    ('citra.maharani26@academia.test', '$2b$10$8sIwHrxWZRt83BMWO/MZk..6C4mFdY77qWwMKdxspUgL8Z7pZuSN6', 'MAHASISWA'),
    ('dimas.wicaksana26@academia.test', '$2b$10$JU34m8tFcsJyF8Q2sIonSuA23BKu2GC0qyAaGXaMEfeGTHRZ2VSSm', 'MAHASISWA'),
    ('elsa.novitasari26@academia.test', '$2b$10$fLOLIdkw4sO7HYW07pxWme6u50Ab41qX6bUXk8mTBZyVno0vpM5Te', 'MAHASISWA'),
    ('fajar.putra26@academia.test', '$2b$10$bnYC1P008NdrT7qKHG1Xq.jiuIJobb5C4vYXF.WBXpEVFpk.CQNiC', 'MAHASISWA'),
    ('gita.pertiwi26@academia.test', '$2b$10$Ddsxr0q/wknjPHYpSVeWj.6Ire7QSDjxsgxiEHPplzJQoDPXtJuyu', 'MAHASISWA');

-- ---------------------------------------------------------------------
-- 2. Dosen (dihubungkan ke akun melalui email, bukan ID tetap)
-- ---------------------------------------------------------------------
INSERT INTO dosen (user_id, nidn, nama)
SELECT u.id, v.nidn, v.nama
FROM (VALUES
    ('rina.kartikasari@academia.test', '0412058501', 'Dr. Rina Kartikasari, M.Kom.'),
    ('ahmad.fauzan@academia.test', '0423078702', 'Ahmad Fauzan Hakim, M.T.'),
    ('dewi.anggraini@academia.test', '0507118903', 'Dewi Anggraini Putri, M.Cs.'),
    ('hendra.saputra@academia.test', '0519029004', 'Hendra Gunawan Saputra, M.Kom.'),
    ('maya.permatasari@academia.test', '0628109105', 'Maya Indah Permatasari, M.Sc.')
) AS v (email, nidn, nama)
JOIN users u ON u.email = v.email;

-- ---------------------------------------------------------------------
-- 3. Mahasiswa: 3 program studi x 3 angkatan (2024, 2025, 2026)
-- ---------------------------------------------------------------------
INSERT INTO mahasiswa (user_id, nim, nama, program_studi, angkatan, status)
SELECT u.id, v.nim, v.nama, v.program_studi, v.angkatan, v.status
FROM (VALUES
    ('adi.nugroho24@academia.test', '2024110001', 'Adi Pratama Nugroho', 'Sistem Informasi', 2024, 'AKTIF'),
    ('bella.ramadhani24@academia.test', '2024120002', 'Bella Safitri Ramadhani', 'Teknik Informatika', 2024, 'AKTIF'),
    ('candra.wibisono24@academia.test', '2024130003', 'Candra Wibisono', 'Ilmu Komputer', 2024, 'AKTIF'),
    ('dinda.lestari24@academia.test', '2024110004', 'Dinda Ayu Lestari', 'Sistem Informasi', 2024, 'CUTI'),
    ('eko.wibowo24@academia.test', '2024120005', 'Eko Prasetyo Wibowo', 'Teknik Informatika', 2024, 'AKTIF'),
    ('fitri.handayani24@academia.test', '2024130006', 'Fitri Handayani', 'Ilmu Komputer', 2024, 'AKTIF'),
    ('galih.mahendra24@academia.test', '2024110007', 'Galih Saputra Mahendra', 'Sistem Informasi', 2024, 'AKTIF'),
    ('hana.sari24@academia.test', '2024120008', 'Hana Puspita Sari', 'Teknik Informatika', 2024, 'AKTIF'),
    ('irfan.akbar24@academia.test', '2024130009', 'Irfan Maulana Akbar', 'Ilmu Komputer', 2024, 'AKTIF'),
    ('jihan.rahma24@academia.test', '2024110010', 'Jihan Aulia Rahma', 'Sistem Informasi', 2024, 'AKTIF'),
    ('kevin.ardiansyah25@academia.test', '2025120001', 'Kevin Ardiansyah', 'Teknik Informatika', 2025, 'AKTIF'),
    ('laras.wulandari25@academia.test', '2025130002', 'Laras Wulandari', 'Ilmu Komputer', 2025, 'AKTIF'),
    ('muhammad.firmansyah25@academia.test', '2025110003', 'Muhammad Rizky Firmansyah', 'Sistem Informasi', 2025, 'AKTIF'),
    ('nadia.dewi25@academia.test', '2025120004', 'Nadia Kusuma Dewi', 'Teknik Informatika', 2025, 'AKTIF'),
    ('oki.setiawan25@academia.test', '2025130005', 'Oki Setiawan', 'Ilmu Komputer', 2025, 'NONAKTIF'),
    ('putri.zahra25@academia.test', '2025110006', 'Putri Amelia Zahra', 'Sistem Informasi', 2025, 'AKTIF'),
    ('rafi.hidayatullah25@academia.test', '2025120007', 'Rafi Hidayatullah', 'Teknik Informatika', 2025, 'AKTIF'),
    ('salsabila.aini25@academia.test', '2025130008', 'Salsabila Nur Aini', 'Ilmu Komputer', 2025, 'AKTIF'),
    ('teguh.santoso25@academia.test', '2025110009', 'Teguh Santoso', 'Sistem Informasi', 2025, 'AKTIF'),
    ('utami.rahmawati25@academia.test', '2025120010', 'Utami Rahmawati', 'Teknik Informatika', 2025, 'AKTIF'),
    ('vino.alamsyah26@academia.test', '2026130001', 'Vino Alamsyah', 'Ilmu Komputer', 2026, 'AKTIF'),
    ('wulan.septiani26@academia.test', '2026110002', 'Wulan Septiani', 'Sistem Informasi', 2026, 'AKTIF'),
    ('yoga.permana26@academia.test', '2026120003', 'Yoga Aditya Permana', 'Teknik Informatika', 2026, 'AKTIF'),
    ('zahra.khairunnisa26@academia.test', '2026130004', 'Zahra Khairunnisa', 'Ilmu Komputer', 2026, 'AKTIF'),
    ('bagas.cahyo26@academia.test', '2026110005', 'Bagas Dwi Cahyo', 'Sistem Informasi', 2026, 'AKTIF'),
    ('citra.maharani26@academia.test', '2026120006', 'Citra Maharani', 'Teknik Informatika', 2026, 'AKTIF'),
    ('dimas.wicaksana26@academia.test', '2026130007', 'Dimas Arya Wicaksana', 'Ilmu Komputer', 2026, 'AKTIF'),
    ('elsa.novitasari26@academia.test', '2026110008', 'Elsa Novitasari', 'Sistem Informasi', 2026, 'AKTIF'),
    ('fajar.putra26@academia.test', '2026120009', 'Fajar Ramadhan Putra', 'Teknik Informatika', 2026, 'AKTIF'),
    ('gita.pertiwi26@academia.test', '2026130010', 'Gita Anjani Pertiwi', 'Ilmu Komputer', 2026, 'AKTIF')
) AS v (email, nim, nama, program_studi, angkatan, status)
JOIN users u ON u.email = v.email;

-- ---------------------------------------------------------------------
-- 4. Mata kuliah: 15 MK, semester kurikulum 1-5, tiap dosen > 1 MK
-- ---------------------------------------------------------------------
INSERT INTO mata_kuliah (kode, nama, sks, semester, dosen_id)
SELECT v.kode, v.nama, v.sks, v.semester, d.id
FROM (VALUES
    ('INF101', 'Pengantar Teknologi Informasi', 3, 1, '0412058501'),
    ('INF102', 'Algoritma dan Pemrograman', 4, 1, '0423078702'),
    ('INF103', 'Matematika Diskrit', 3, 1, '0628109105'),
    ('INF201', 'Struktur Data', 3, 2, '0423078702'),
    ('INF202', 'Statistika', 3, 2, '0628109105'),
    ('INF203', 'Pemrograman Web', 3, 2, '0519029004'),
    ('INF301', 'Sistem Basis Data', 3, 3, '0412058501'),
    ('INF302', 'Analisis dan Perancangan Sistem', 3, 3, '0507118903'),
    ('INF303', 'Jaringan Komputer', 3, 3, '0519029004'),
    ('INF401', 'Rekayasa Perangkat Lunak', 3, 4, '0507118903'),
    ('INF402', 'Interaksi Manusia dan Komputer', 2, 4, '0507118903'),
    ('INF403', 'Basis Data Lanjut', 3, 4, '0412058501'),
    ('INF501', 'Manajemen Proyek Teknologi Informasi', 3, 5, '0519029004'),
    ('INF502', 'Keamanan Informasi', 3, 5, '0423078702'),
    ('INF503', 'Data Mining', 3, 5, '0628109105')
) AS v (kode, nama, sks, semester, nidn)
JOIN dosen d ON d.nidn = v.nidn;

-- ---------------------------------------------------------------------
-- 5. KRS periode lalu (2025/2026 GENAP): angkatan 2024 dan 2025,
--    seluruhnya DISETUJUI oleh admin.
-- ---------------------------------------------------------------------
INSERT INTO krs (mahasiswa_id, tahun_akademik, semester_akademik, status,
                 tanggal_pengajuan, diproses_oleh, diproses_at)
SELECT m.id, '2025/2026', 'GENAP', 'DISETUJUI',
       TIMESTAMPTZ '2026-02-09 09:00:00+08',
       (SELECT id FROM users WHERE email = 'admin@academia.test'),
       TIMESTAMPTZ '2026-02-11 10:00:00+08'
FROM mahasiswa m
WHERE m.angkatan IN (2024, 2025);

-- ---------------------------------------------------------------------
-- 6. KRS periode aktif (2026/2027 GANJIL) dengan status bervariasi.
--    Mahasiswa tanpa baris di sini belum mengisi KRS (untuk query
--    "mahasiswa yang belum mengambil KRS").
-- ---------------------------------------------------------------------
INSERT INTO krs (mahasiswa_id, tahun_akademik, semester_akademik, status,
                 tanggal_pengajuan, catatan, diproses_oleh, diproses_at)
SELECT m.id, '2026/2027', 'GANJIL', v.status,
       CASE WHEN v.status <> 'DRAFT' THEN TIMESTAMPTZ '2026-08-24 09:00:00+08' END,
       CASE WHEN v.status = 'DITOLAK'
            THEN 'Pilihan mata kuliah belum sesuai rencana studi. Silakan revisi dan ajukan kembali.' END,
       CASE WHEN v.status IN ('DISETUJUI', 'DITOLAK')
            THEN (SELECT id FROM users WHERE email = 'admin@academia.test') END,
       CASE WHEN v.status IN ('DISETUJUI', 'DITOLAK')
            THEN TIMESTAMPTZ '2026-08-26 10:00:00+08' END
FROM (VALUES
    ('2024110001', 'DISETUJUI'),
    ('2024120002', 'DISETUJUI'),
    ('2024130003', 'DISETUJUI'),
    ('2024120005', 'DISETUJUI'),
    ('2024130006', 'DISETUJUI'),
    ('2024110007', 'DIAJUKAN'),
    ('2024120008', 'DITOLAK'),
    ('2024130009', 'DRAFT'),
    ('2025120001', 'DISETUJUI'),
    ('2025130002', 'DISETUJUI'),
    ('2025110003', 'DISETUJUI'),
    ('2025120004', 'DISETUJUI'),
    ('2025110006', 'DIAJUKAN'),
    ('2025120007', 'DIAJUKAN'),
    ('2025130008', 'DRAFT'),
    ('2025110009', 'DITOLAK'),
    ('2026130001', 'DISETUJUI'),
    ('2026110002', 'DISETUJUI'),
    ('2026120003', 'DISETUJUI'),
    ('2026130004', 'DISETUJUI'),
    ('2026110005', 'DISETUJUI'),
    ('2026120006', 'DIAJUKAN'),
    ('2026130007', 'DIAJUKAN'),
    ('2026110008', 'DRAFT'),
    ('2026120009', 'DITOLAK')
) AS v (nim, status)
JOIN mahasiswa m ON m.nim = v.nim;

-- ---------------------------------------------------------------------
-- 7. Detail KRS: setiap KRS berisi seluruh MK pada semester kurikulum
--    mahasiswa di periode tersebut.
--    Semester kurikulum = (tahun awal periode - angkatan) * 2
--                         + 1 (GANJIL) atau + 2 (GENAP)
--    Contoh: angkatan 2025 pada 2026/2027 GANJIL -> semester 3.
-- ---------------------------------------------------------------------
INSERT INTO detail_krs (krs_id, mata_kuliah_id, sks_diambil)
SELECT k.id, mk.id, mk.sks
FROM krs k
JOIN mahasiswa m    ON m.id = k.mahasiswa_id
JOIN mata_kuliah mk ON mk.semester =
       (substr(k.tahun_akademik, 1, 4)::INT - m.angkatan) * 2
       + CASE k.semester_akademik WHEN 'GANJIL' THEN 1 ELSE 2 END;

-- ---------------------------------------------------------------------
-- 8. Nilai
--    a) Periode lalu: seluruh MK dinilai.
--    b) Periode aktif: hanya sebagian MK yang sudah dinilai (MK milik
--       dua dosen pertama), sisanya "belum dinilai".
--    Nilai dibuat deterministik dari NIM dan kode MK (sebagian besar 58-99, sebagian kecil 30-54
--    agar distribusi nilai D/E juga muncul)
--    sehingga hasil seed selalu sama setiap kali dibangun ulang.
--    Nilai hanya diberikan pada KRS berstatus DISETUJUI (BR-017).
-- ---------------------------------------------------------------------
INSERT INTO nilai (detail_krs_id, nilai_angka, dinilai_oleh)
SELECT dk.id,
       CASE WHEN (right(m.nim, 4)::INT * 17 + right(mk.kode, 3)::INT * 29) % 9 = 0
            THEN 30 + (right(m.nim, 4)::INT * 17 + right(mk.kode, 3)::INT * 29) % 25
            ELSE 58 + (right(m.nim, 4)::INT * 17 + right(mk.kode, 3)::INT * 29) % 42
       END,
       mk.dosen_id
FROM detail_krs dk
JOIN krs k          ON k.id  = dk.krs_id
JOIN mahasiswa m    ON m.id  = k.mahasiswa_id
JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
JOIN dosen d        ON d.id  = mk.dosen_id
WHERE k.status = 'DISETUJUI'
  AND (
        (k.tahun_akademik = '2025/2026' AND k.semester_akademik = 'GENAP')
     OR (k.tahun_akademik = '2026/2027' AND k.semester_akademik = 'GANJIL'
         AND d.nidn IN ('0412058501', '0423078702'))
  );

COMMIT;

-- ---------------------------------------------------------------------
-- 9. Verifikasi cepat jumlah baris per tabel
-- ---------------------------------------------------------------------
SELECT 'users' AS tabel, COUNT(*) AS jumlah FROM users
UNION ALL SELECT 'mahasiswa',   COUNT(*) FROM mahasiswa
UNION ALL SELECT 'dosen',       COUNT(*) FROM dosen
UNION ALL SELECT 'mata_kuliah', COUNT(*) FROM mata_kuliah
UNION ALL SELECT 'krs',         COUNT(*) FROM krs
UNION ALL SELECT 'detail_krs',  COUNT(*) FROM detail_krs
UNION ALL SELECT 'nilai',       COUNT(*) FROM nilai;
```

---

## 16. SQL JOIN Queries

Bagian B dari `database/queries.sql`.

| ID | Kebutuhan | Jenis JOIN | Hasil yang diharapkan (data seed) | FR |
|---|---|---|---|---|
| J-01 | Mahasiswa + profil akademik + akun | INNER JOIN | 30 baris, satu per mahasiswa | FR-014, FR-055 |
| J-02 | Mata kuliah + dosen pengampu | INNER JOIN | 15 baris | FR-026 |
| J-03 | Riwayat KRS mahasiswa + total SKS | INNER + LEFT JOIN + GROUP BY | 2 baris untuk 2025120001 (dua periode) | FR-036 |
| J-04 | Rincian MK yang diambil pada satu KRS | 4× INNER JOIN | 3 baris (INF301, INF302, INF303) | FR-035 |
| J-05 | Nilai mahasiswa (KHS) | INNER + LEFT JOIN nilai | 6 baris; MK belum dinilai tampil "Belum dinilai" | FR-045 |
| J-06 | Peserta MK + nilai | INNER + LEFT JOIN nilai | 4 peserta INF301 periode aktif | FR-041 |
| J-07 | MK yang diampu dosen + jumlah peserta + progres nilai | LEFT JOIN + agregasi | 3 baris untuk NIDN 0412058501 | FR-010, FR-030 |

```sql
-- #####################################################################
-- BAGIAN B. QUERY JOIN
-- #####################################################################

-- J-01. Mahasiswa beserta profil akademik dan akun login.
SELECT m.nim, m.nama, m.program_studi, m.angkatan, m.status,
       u.email, u.is_active
FROM mahasiswa m
JOIN users u ON u.id = m.user_id
ORDER BY m.angkatan DESC, m.nim;

-- J-02. Mata kuliah beserta dosen pengampu.
SELECT mk.kode, mk.nama AS mata_kuliah, mk.sks, mk.semester,
       d.nidn, d.nama AS dosen_pengampu
FROM mata_kuliah mk
JOIN dosen d ON d.id = mk.dosen_id
ORDER BY mk.semester, mk.kode;

-- J-03. Daftar KRS seorang mahasiswa (riwayat) beserta total SKS.
SELECT k.id AS krs_id, k.tahun_akademik, k.semester_akademik, k.status,
       COUNT(dk.id)                      AS jumlah_mk,
       COALESCE(SUM(dk.sks_diambil), 0)  AS total_sks,
       k.tanggal_pengajuan, k.catatan
FROM krs k
JOIN mahasiswa m       ON m.id = k.mahasiswa_id
LEFT JOIN detail_krs dk ON dk.krs_id = k.id
WHERE m.nim = '2025120001'
GROUP BY k.id
ORDER BY k.tahun_akademik DESC, k.semester_akademik DESC;

-- J-04. Rincian mata kuliah yang diambil pada satu KRS
--       (mahasiswa, periode tertentu).
SELECT m.nim, m.nama, k.tahun_akademik, k.semester_akademik, k.status,
       mk.kode, mk.nama AS mata_kuliah, dk.sks_diambil AS sks,
       d.nama AS dosen_pengampu
FROM krs k
JOIN mahasiswa m    ON m.id  = k.mahasiswa_id
JOIN detail_krs dk  ON dk.krs_id = k.id
JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
JOIN dosen d        ON d.id  = mk.dosen_id
WHERE m.nim = '2025120001'
  AND k.tahun_akademik = '2026/2027'
  AND k.semester_akademik = 'GANJIL'
ORDER BY mk.kode;

-- J-05. Nilai seorang mahasiswa per periode (KHS). Mata kuliah tanpa
--       nilai tetap tampil (LEFT JOIN) dengan keterangan.
SELECT k.tahun_akademik, k.semester_akademik,
       mk.kode, mk.nama AS mata_kuliah, dk.sks_diambil AS sks,
       n.nilai_angka,
       COALESCE(fn_nilai_huruf(n.nilai_angka), 'Belum dinilai') AS nilai_huruf,
       fn_nilai_bobot(n.nilai_angka) AS bobot
FROM krs k
JOIN mahasiswa m    ON m.id  = k.mahasiswa_id
JOIN detail_krs dk  ON dk.krs_id = k.id
JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
LEFT JOIN nilai n   ON n.detail_krs_id = dk.id
WHERE m.nim = '2025120001'
  AND k.status = 'DISETUJUI'
ORDER BY k.tahun_akademik, k.semester_akademik, mk.kode;

-- J-06. Peserta mata kuliah pada periode tertentu (hanya KRS DISETUJUI)
--       beserta nilai. Dipakai dosen untuk input nilai.
--       Di aplikasi, tambahkan syarat mk.dosen_id = <dosen sesi>.
SELECT dk.id AS detail_krs_id, m.nim, m.nama, m.program_studi,
       n.id AS nilai_id, n.nilai_angka,
       fn_nilai_huruf(n.nilai_angka) AS nilai_huruf
FROM detail_krs dk
JOIN krs k          ON k.id  = dk.krs_id
JOIN mahasiswa m    ON m.id  = k.mahasiswa_id
JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
LEFT JOIN nilai n   ON n.detail_krs_id = dk.id
WHERE mk.kode = 'INF301'
  AND k.tahun_akademik = '2026/2027'
  AND k.semester_akademik = 'GANJIL'
  AND k.status = 'DISETUJUI'
ORDER BY m.nim;

-- J-07. Mata kuliah yang diampu seorang dosen beserta jumlah peserta
--       periode aktif (dashboard dosen).
SELECT mk.kode, mk.nama, mk.sks,
       COUNT(k.id)                                 AS jumlah_peserta,
       COUNT(n.id)                                 AS sudah_dinilai,
       COUNT(k.id) - COUNT(n.id)                   AS belum_dinilai
FROM mata_kuliah mk
JOIN dosen d            ON d.id = mk.dosen_id
LEFT JOIN detail_krs dk ON dk.mata_kuliah_id = mk.id
LEFT JOIN krs k         ON k.id = dk.krs_id
                       AND k.status = 'DISETUJUI'
                       AND k.tahun_akademik = '2026/2027'
                       AND k.semester_akademik = 'GANJIL'
LEFT JOIN nilai n       ON n.detail_krs_id = dk.id AND k.id IS NOT NULL
WHERE d.nidn = '0412058501'
GROUP BY mk.id
ORDER BY mk.kode;
```

---

## 17. Aggregation and Reporting Queries

Bagian C dari `database/queries.sql`.

| ID | Laporan | Teknik | FR |
|---|---|---|---|
| R-01 | Jumlah mahasiswa total dan per status | `COUNT(*) FILTER (WHERE …)` | FR-009, FR-049 |
| R-02 | Jumlah dosen dan mata kuliah | Subquery `COUNT` | FR-009 |
| R-03 | Mahasiswa per program studi dan angkatan | `GROUP BY` dua kolom | FR-049 |
| R-04 | Peserta per mata kuliah (MK tanpa peserta = 0) | `LEFT JOIN` + `COUNT` + `GROUP BY` | FR-050 |
| R-05 | Jumlah KRS per status | `GROUP BY` + `ORDER BY CASE` | FR-052 |
| R-06 | Rekap KRS per prodi + rata-rata SKS | Subquery agregat + `FILTER` + `AVG` | FR-052 |
| R-07 | Ringkasan nilai per MK (rata-rata, min, max, distribusi) | `AVG`, `MIN`, `MAX`, `FILTER` | FR-047, FR-053 |
| R-08 | Distribusi nilai huruf | `GROUP BY` | FR-053 |
| R-09 | IP mahasiswa per periode | `SUM(bobot × sks) / SUM(sks)` | FR-046 |
| R-10 | Rekap akademik mahasiswa: SKS lulus dan IPK | Agregasi + `NULLIF` + `NULLS LAST` | FR-046 |
| R-11 | Mahasiswa aktif yang belum mengambil KRS | `NOT EXISTS` | FR-009, FR-052 |
| R-12 | Statistik dashboard admin dalam satu query | `COUNT FILTER` + subquery | FR-009 |

```sql
-- #####################################################################
-- BAGIAN C. QUERY AGREGASI DAN LAPORAN
-- #####################################################################

-- R-01. Jumlah mahasiswa (total dan per status).
SELECT COUNT(*)                                     AS total_mahasiswa,
       COUNT(*) FILTER (WHERE status = 'AKTIF')    AS aktif,
       COUNT(*) FILTER (WHERE status = 'CUTI')     AS cuti,
       COUNT(*) FILTER (WHERE status = 'LULUS')    AS lulus,
       COUNT(*) FILTER (WHERE status = 'NONAKTIF') AS nonaktif
FROM mahasiswa;

-- R-02. Jumlah dosen dan jumlah mata kuliah.
SELECT (SELECT COUNT(*) FROM dosen)       AS total_dosen,
       (SELECT COUNT(*) FROM mata_kuliah) AS total_mata_kuliah;

-- R-03. Rekap mahasiswa per program studi dan angkatan.
SELECT program_studi, angkatan, COUNT(*) AS jumlah
FROM mahasiswa
GROUP BY program_studi, angkatan
ORDER BY program_studi, angkatan;

-- R-04. Jumlah peserta per mata kuliah pada periode tertentu.
--       Mata kuliah tanpa peserta tetap muncul dengan 0.
SELECT mk.kode, mk.nama, mk.sks, d.nama AS dosen,
       COUNT(k.id) AS jumlah_peserta
FROM mata_kuliah mk
JOIN dosen d            ON d.id = mk.dosen_id
LEFT JOIN detail_krs dk ON dk.mata_kuliah_id = mk.id
LEFT JOIN krs k         ON k.id = dk.krs_id
                       AND k.status = 'DISETUJUI'
                       AND k.tahun_akademik = '2026/2027'
                       AND k.semester_akademik = 'GANJIL'
GROUP BY mk.id, d.nama
ORDER BY jumlah_peserta DESC, mk.kode;

-- R-05. Jumlah KRS berdasarkan status pada periode tertentu.
SELECT status, COUNT(*) AS jumlah_krs
FROM krs
WHERE tahun_akademik = '2026/2027' AND semester_akademik = 'GANJIL'
GROUP BY status
ORDER BY CASE status WHEN 'DRAFT' THEN 1 WHEN 'DIAJUKAN' THEN 2
                     WHEN 'DISETUJUI' THEN 3 ELSE 4 END;

-- R-06. Rekap KRS per program studi: jumlah KRS per status dan rata-rata
--       SKS yang diambil.
SELECT m.program_studi,
       COUNT(*)                                       AS total_krs,
       COUNT(*) FILTER (WHERE k.status = 'DISETUJUI') AS disetujui,
       COUNT(*) FILTER (WHERE k.status = 'DIAJUKAN')  AS diajukan,
       ROUND(AVG(t.total_sks), 2)                     AS rata_rata_sks
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id
JOIN (SELECT krs_id, SUM(sks_diambil) AS total_sks
      FROM detail_krs GROUP BY krs_id) t ON t.krs_id = k.id
WHERE k.tahun_akademik = '2026/2027' AND k.semester_akademik = 'GANJIL'
GROUP BY m.program_studi
ORDER BY m.program_studi;

-- R-07. Ringkasan nilai per mata kuliah dan periode.
SELECT tahun_akademik, semester_akademik, kode_mk, nama_mk,
       COUNT(*)                          AS jumlah_peserta,
       COUNT(nilai_id)                   AS sudah_dinilai,
       ROUND(AVG(nilai_angka), 2)        AS rata_rata,
       MIN(nilai_angka)                  AS terendah,
       MAX(nilai_angka)                  AS tertinggi,
       COUNT(*) FILTER (WHERE nilai_huruf = 'A')                AS jml_a,
       COUNT(*) FILTER (WHERE nilai_huruf IN ('B+', 'B'))       AS jml_b,
       COUNT(*) FILTER (WHERE nilai_huruf IN ('C+', 'C'))       AS jml_c,
       COUNT(*) FILTER (WHERE nilai_huruf IN ('D', 'E'))        AS jml_d_e
FROM v_khs
GROUP BY tahun_akademik, semester_akademik, kode_mk, nama_mk
ORDER BY tahun_akademik, semester_akademik, kode_mk;

-- R-08. Distribusi nilai huruf secara keseluruhan.
SELECT nilai_huruf, COUNT(*) AS jumlah
FROM v_khs
WHERE nilai_id IS NOT NULL
GROUP BY nilai_huruf
ORDER BY MIN(bobot) DESC;

-- R-09. Rekap akademik mahasiswa: IP per periode.
--       IP = SUM(bobot x SKS) / SUM(SKS) untuk MK yang sudah dinilai.
SELECT nim, nama_mahasiswa, tahun_akademik, semester_akademik,
       SUM(sks) FILTER (WHERE nilai_id IS NOT NULL)   AS sks_dinilai,
       ROUND(SUM(bobot * sks) / NULLIF(SUM(sks) FILTER (WHERE nilai_id IS NOT NULL), 0), 2) AS ip
FROM v_khs
GROUP BY mahasiswa_id, nim, nama_mahasiswa, tahun_akademik, semester_akademik
ORDER BY nim, tahun_akademik, semester_akademik;

-- R-10. Rekap akademik mahasiswa: total SKS lulus dan IPK.
--       SKS lulus = MK dengan nilai huruf selain E [ASUMSI].
SELECT nim, nama_mahasiswa, program_studi, angkatan,
       COUNT(nilai_id)                                       AS mk_dinilai,
       COALESCE(SUM(sks) FILTER (WHERE bobot > 0), 0)        AS sks_lulus,
       ROUND(SUM(bobot * sks) / NULLIF(SUM(sks) FILTER (WHERE nilai_id IS NOT NULL), 0), 2) AS ipk
FROM v_khs
GROUP BY mahasiswa_id, nim, nama_mahasiswa, program_studi, angkatan
ORDER BY ipk DESC NULLS LAST, nim;

-- R-11. Mahasiswa aktif yang belum mengambil KRS pada periode aktif.
SELECT m.nim, m.nama, m.program_studi, m.angkatan
FROM mahasiswa m
WHERE m.status = 'AKTIF'
  AND NOT EXISTS (
        SELECT 1 FROM krs k
        WHERE k.mahasiswa_id = m.id
          AND k.tahun_akademik = '2026/2027'
          AND k.semester_akademik = 'GANJIL')
ORDER BY m.nim;

-- R-12. Statistik dashboard admin dalam satu query.
SELECT
    (SELECT COUNT(*) FROM mahasiswa WHERE status = 'AKTIF') AS mahasiswa_aktif,
    (SELECT COUNT(*) FROM dosen)                            AS dosen,
    (SELECT COUNT(*) FROM mata_kuliah)                      AS mata_kuliah,
    COUNT(*) FILTER (WHERE status = 'DRAFT')                AS krs_draft,
    COUNT(*) FILTER (WHERE status = 'DIAJUKAN')             AS krs_diajukan,
    COUNT(*) FILTER (WHERE status = 'DISETUJUI')            AS krs_disetujui,
    COUNT(*) FILTER (WHERE status = 'DITOLAK')              AS krs_ditolak
FROM krs
WHERE tahun_akademik = '2026/2027' AND semester_akademik = 'GANJIL';
```

---

## 18. KRS Transaction

### 18.1 Alur dan Titik Validasi

| Langkah | Proses | Validasi | Gagal ⇒ |
|---|---|---|---|
| 0 | `BEGIN` | — | — |
| 1 | Mahasiswa memilih mata kuliah | Mahasiswa ada dan berstatus AKTIF (BR-020) | ROLLBACK, 403 |
| 2 | Ambil/buat KRS periode aktif dan **kunci barisnya** (`SELECT … FOR UPDATE`) | KRS milik mahasiswa sesi; status DRAFT (BR-015) | ROLLBACK, 409 |
| 3 | Sistem memvalidasi duplikasi | Tidak ada kode MK ganda di pilihan (BR-008) | ROLLBACK, 400 |
| 4 | Sistem memvalidasi mata kuliah | Jumlah MK ditemukan = jumlah dipilih (BR-010) | ROLLBACK, 400/404 |
| 5 | Sistem memvalidasi batas SKS | `SUM(sks) ≤ 24` dan > 0 (BR-019) [A-007] | ROLLBACK, 400 |
| 6 | Sistem menyimpan detail KRS | Hapus MK yang tidak dipilih lagi; sisipkan yang baru; UNIQUE + FK tetap menjaga | ROLLBACK bila constraint gagal |
| 7 | Sistem menyimpan transaksi KRS (ajukan) | `UPDATE … SET status='DIAJUKAN' WHERE id=$1 AND status='DRAFT'` | ROLLBACK bila 0 baris |
| 8 | `COMMIT` | — | — |

### 18.2 Kondisi yang Menyebabkan ROLLBACK

1. Mahasiswa tidak ditemukan atau tidak berstatus AKTIF.
2. KRS bukan milik mahasiswa sesi, atau statusnya bukan DRAFT (sedang diajukan/sudah diproses).
3. Pilihan berisi MK ganda, MK tidak terdaftar, atau kosong.
4. Total SKS melebihi batas.
5. Pelanggaran constraint: `uq_detail_krs_krs_mk` (duplikat), `fk_detail_krs_mk` (MK dihapus bersamaan), `uq_krs_mhs_periode`, `ck_*`.
6. Error koneksi atau error tak terduga di tengah transaksi.

Pada semua kondisi ini tidak ada perubahan parsial: header, detail, dan status KRS kembali seperti sebelum `BEGIN`.

### 18.3 Keamanan Konkurensi

- `SELECT … FOR UPDATE` pada baris KRS membuat dua request bersamaan dari mahasiswa yang sama (mis. klik ganda) berjalan bergiliran, sehingga validasi SKS tidak dilewati.
- `UNIQUE (mahasiswa_id, tahun_akademik, semester_akademik)` + `INSERT … ON CONFLICT DO NOTHING` mencegah dua KRS tercipta bersamaan.
- Persetujuan admin memakai update bersyarat `WHERE status = 'DIAJUKAN'`; bila dua admin memproses bersamaan, hanya satu yang berhasil (PRD FR-039 AC-4).
- Isolation level default PostgreSQL (`READ COMMITTED`) cukup karena kunci baris sudah dipakai.

### 18.4 Implementasi di Aplikasi (Next.js + `pg`)

Aturan implementasi (deskripsi, bukan source code):

1. Ambil **satu** client dari `Pool` (`pool.connect()`); seluruh query transaksi wajib memakai client yang sama. Query lewat `pool.query()` dapat berjalan di koneksi berbeda dan berada di luar transaksi.
2. Jalankan `BEGIN`, lalu rangkaian query berparameter berikut:

```sql
-- $1 = mahasiswa_id (dari sesi), $2 = tahun_akademik, $3 = semester_akademik
SELECT id, status FROM mahasiswa WHERE id = $1;

INSERT INTO krs (mahasiswa_id, tahun_akademik, semester_akademik)
VALUES ($1, $2, $3)
ON CONFLICT (mahasiswa_id, tahun_akademik, semester_akademik) DO NOTHING;

SELECT id, status FROM krs
WHERE mahasiswa_id = $1 AND tahun_akademik = $2 AND semester_akademik = $3
FOR UPDATE;

-- $4 = array id mata kuliah (BIGINT[]) yang sudah dicek tanpa duplikat di backend
SELECT COUNT(*) AS ditemukan, COALESCE(SUM(sks), 0) AS total_sks
FROM mata_kuliah WHERE id = ANY ($4::BIGINT[]);

-- $5 = krs_id dari langkah sebelumnya
DELETE FROM detail_krs
WHERE krs_id = $5 AND NOT (mata_kuliah_id = ANY ($4::BIGINT[]));

INSERT INTO detail_krs (krs_id, mata_kuliah_id, sks_diambil)
SELECT $5, id, sks FROM mata_kuliah WHERE id = ANY ($4::BIGINT[])
ON CONFLICT (krs_id, mata_kuliah_id) DO NOTHING;

-- hanya saat mahasiswa menekan "Ajukan"
UPDATE krs SET status = 'DIAJUKAN', tanggal_pengajuan = now()
WHERE id = $5 AND status = 'DRAFT'
RETURNING id, status;
```

3. Bila validasi gagal atau query melempar error → `ROLLBACK`, kembalikan HTTP status sesuai §18.1. Bila semua berhasil → `COMMIT`.
4. Selalu `release()` client di blok `finally`, baik berhasil maupun gagal.

### 18.5 Demo Transaksi di pgAdmin

Bagian D dari `database/queries.sql`. Demo memakai blok `DO` (PL/pgSQL) agar validasi dapat menghentikan transaksi dengan `RAISE EXCEPTION`:

- **D1 (berhasil):** mahasiswa 2026130010 mengambil INF101, INF102, INF103 (10 SKS) lalu mengajukan → `COMMIT`.
- **D2 (gagal, SKS > 24):** mahasiswa 2025120010 mencoba 9 MK (28 SKS) → error, `ROLLBACK`, dan query bukti menghasilkan 0 baris.
- **D3 (gagal, MK ganda):** menyisipkan ulang MK yang sudah ada di KRS → error `uq_detail_krs_krs_mk`, `ROLLBACK`.
- **D4:** pembersihan hasil D1 agar data seed kembali semula.

Cara menjalankan: blok seluruh D1 dari `BEGIN;` sampai `COMMIT;` lalu F5; NOTICE hasil muncul di tab **Messages**. Untuk D2 dan D3, setelah error muncul jalankan blok `ROLLBACK;` yang tersedia (atau ketik `ROLLBACK;`).

> Di PostgreSQL, bila sebuah transaksi mengalami error lalu dikirim `COMMIT`, server menjawab `ROLLBACK` — tidak ada perubahan yang tersimpan.

```sql
-- #####################################################################
-- BAGIAN D. TRANSAKSI KRS
-- #####################################################################
-- Demo di pgAdmin memakai blok DO (PL/pgSQL) agar validasi dapat
-- menghentikan transaksi dengan RAISE EXCEPTION. Di aplikasi, langkah
-- yang sama dijalankan backend sebagai rangkaian query berparameter
-- dalam satu koneksi (BEGIN ... COMMIT / ROLLBACK), lihat schema.md §18.

-- D1. SKENARIO BERHASIL
--     Mahasiswa 2026130010 (aktif, belum punya KRS) mengambil
--     INF101, INF102, INF103 lalu mengajukan KRS.
BEGIN;

DO $$
DECLARE
    v_nim        CONSTANT VARCHAR := '2026130010';
    v_tahun      CONSTANT VARCHAR := '2026/2027';
    v_semester   CONSTANT VARCHAR := 'GANJIL';
    v_kode_mk    CONSTANT VARCHAR[] := ARRAY['INF101', 'INF102', 'INF103'];
    v_maks_sks   CONSTANT INT := 24;            -- [ASUMSI A-007 PRD]
    v_mhs_id     BIGINT;
    v_mhs_status VARCHAR;
    v_krs_id     BIGINT;
    v_krs_status VARCHAR;
    v_ditemukan  INT;
    v_total_sks  INT;
BEGIN
    -- 1. Mahasiswa harus ada dan berstatus AKTIF
    SELECT id, status INTO v_mhs_id, v_mhs_status
    FROM mahasiswa WHERE nim = v_nim;
    IF v_mhs_id IS NULL THEN
        RAISE EXCEPTION 'Mahasiswa % tidak ditemukan', v_nim;
    END IF;
    IF v_mhs_status <> 'AKTIF' THEN
        RAISE EXCEPTION 'Mahasiswa % berstatus %, tidak dapat mengisi KRS', v_nim, v_mhs_status;
    END IF;

    -- 2. Ambil KRS periode ini atau buat baru (DRAFT), lalu kunci barisnya
    INSERT INTO krs (mahasiswa_id, tahun_akademik, semester_akademik)
    VALUES (v_mhs_id, v_tahun, v_semester)
    ON CONFLICT (mahasiswa_id, tahun_akademik, semester_akademik) DO NOTHING;

    SELECT id, status INTO v_krs_id, v_krs_status
    FROM krs
    WHERE mahasiswa_id = v_mhs_id AND tahun_akademik = v_tahun
      AND semester_akademik = v_semester
    FOR UPDATE;
    IF v_krs_status <> 'DRAFT' THEN
        RAISE EXCEPTION 'KRS berstatus %, tidak dapat diubah', v_krs_status;
    END IF;

    -- 3. Validasi duplikasi pilihan
    IF cardinality(v_kode_mk) <> (SELECT COUNT(DISTINCT x) FROM unnest(v_kode_mk) x) THEN
        RAISE EXCEPTION 'Terdapat mata kuliah yang dipilih lebih dari satu kali';
    END IF;

    -- 4. Validasi semua mata kuliah ada
    SELECT COUNT(*), COALESCE(SUM(sks), 0) INTO v_ditemukan, v_total_sks
    FROM mata_kuliah WHERE kode = ANY (v_kode_mk);
    IF v_ditemukan <> cardinality(v_kode_mk) THEN
        RAISE EXCEPTION 'Ada mata kuliah yang tidak terdaftar';
    END IF;

    -- 5. Validasi batas SKS
    IF v_total_sks > v_maks_sks THEN
        RAISE EXCEPTION 'Total SKS % melebihi batas % SKS', v_total_sks, v_maks_sks;
    END IF;
    IF v_total_sks = 0 THEN
        RAISE EXCEPTION 'KRS kosong tidak dapat diajukan';
    END IF;

    -- 6. Simpan detail KRS: hapus pilihan lama yang tidak dipilih lagi,
    --    tambahkan pilihan baru (SKS disalin sebagai riwayat)
    DELETE FROM detail_krs dk
    USING mata_kuliah mk
    WHERE dk.krs_id = v_krs_id
      AND mk.id = dk.mata_kuliah_id
      AND NOT (mk.kode = ANY (v_kode_mk));

    INSERT INTO detail_krs (krs_id, mata_kuliah_id, sks_diambil)
    SELECT v_krs_id, id, sks FROM mata_kuliah WHERE kode = ANY (v_kode_mk)
    ON CONFLICT (krs_id, mata_kuliah_id) DO NOTHING;

    -- 7. Ajukan KRS (update bersyarat: hanya dari DRAFT)
    UPDATE krs
    SET status = 'DIAJUKAN', tanggal_pengajuan = now()
    WHERE id = v_krs_id AND status = 'DRAFT';

    RAISE NOTICE 'KRS % diajukan: % mata kuliah, % SKS',
        v_krs_id, cardinality(v_kode_mk), v_total_sks;
END $$;

-- Bila blok DO di atas berhasil, COMMIT menyimpan seluruh perubahan.
-- Bila blok DO gagal (RAISE EXCEPTION / constraint), transaksi berstatus
-- aborted dan COMMIT otomatis dijalankan PostgreSQL sebagai ROLLBACK.
COMMIT;

-- Periksa hasil
SELECT k.id, m.nim, k.status, k.tanggal_pengajuan,
       COUNT(dk.id) AS jumlah_mk, SUM(dk.sks_diambil) AS total_sks
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id
LEFT JOIN detail_krs dk ON dk.krs_id = k.id
WHERE m.nim = '2026130010' AND k.tahun_akademik = '2026/2027'
GROUP BY k.id, m.nim;

-- D2. SKENARIO GAGAL — total SKS melebihi 24
--     Mahasiswa 2025120010 mencoba mengambil 9 mata kuliah (28 SKS).
--     Hasil yang diharapkan: ERROR "Total SKS 28 melebihi batas 24 SKS",
--     lalu ROLLBACK; tidak ada KRS/detail baru yang tersimpan.
BEGIN;
DO $$
DECLARE
    v_kode_mk  CONSTANT VARCHAR[] := ARRAY['INF101','INF102','INF103','INF201',
                                           'INF202','INF203','INF301','INF302','INF303'];
    v_mhs_id   BIGINT;
    v_krs_id   BIGINT;
    v_total    INT;
BEGIN
    SELECT id INTO v_mhs_id FROM mahasiswa WHERE nim = '2025120010' AND status = 'AKTIF';
    INSERT INTO krs (mahasiswa_id, tahun_akademik, semester_akademik)
    VALUES (v_mhs_id, '2026/2027', 'GANJIL')
    RETURNING id INTO v_krs_id;

    INSERT INTO detail_krs (krs_id, mata_kuliah_id, sks_diambil)
    SELECT v_krs_id, id, sks FROM mata_kuliah WHERE kode = ANY (v_kode_mk);

    SELECT SUM(sks_diambil) INTO v_total FROM detail_krs WHERE krs_id = v_krs_id;
    IF v_total > 24 THEN
        RAISE EXCEPTION 'Total SKS % melebihi batas 24 SKS', v_total;
    END IF;
END $$;
ROLLBACK;

-- Bukti rollback: KRS mahasiswa 2025120010 periode aktif tidak ada (0 baris)
SELECT k.* FROM krs k JOIN mahasiswa m ON m.id = k.mahasiswa_id
WHERE m.nim = '2025120010' AND k.tahun_akademik = '2026/2027';

-- D3. SKENARIO GAGAL — mata kuliah dipilih dua kali pada KRS yang sama
--     Hasil yang diharapkan: ERROR duplicate key "uq_detail_krs_krs_mk".
BEGIN;
INSERT INTO detail_krs (krs_id, mata_kuliah_id, sks_diambil)
SELECT dk.krs_id, dk.mata_kuliah_id, dk.sks_diambil
FROM detail_krs dk
JOIN krs k ON k.id = dk.krs_id
JOIN mahasiswa m ON m.id = k.mahasiswa_id
WHERE m.nim = '2024130009' AND k.tahun_akademik = '2026/2027'
LIMIT 1;
ROLLBACK;

-- D4. PEMBERSIHAN demo D1 (mengembalikan data seed).
BEGIN;
DELETE FROM detail_krs
WHERE krs_id IN (SELECT k.id FROM krs k JOIN mahasiswa m ON m.id = k.mahasiswa_id
                 WHERE m.nim = '2026130010' AND k.tahun_akademik = '2026/2027');
DELETE FROM krs
WHERE mahasiswa_id = (SELECT id FROM mahasiswa WHERE nim = '2026130010')
  AND tahun_akademik = '2026/2027';
COMMIT;
```

### 18.6 Pemrosesan KRS dan Input Nilai

Bagian E dari `database/queries.sql`. Semua contoh dibungkus `BEGIN … ROLLBACK` agar data seed tidak berubah (di aplikasi diganti `COMMIT`).

| ID | Proses | Penegakan aturan |
|---|---|---|
| E1 | Admin menyetujui KRS | Update bersyarat `status = 'DIAJUKAN'`; CHECK `ck_krs_diproses` memastikan pemroses dan waktu terisi |
| E2 | Admin menolak KRS | CHECK `ck_krs_catatan_tolak` memastikan catatan terisi |
| E3 | Mahasiswa merevisi KRS ditolak | Update bersyarat `status = 'DITOLAK'` |
| E4 | Dosen pengampu menginput nilai | `INSERT … SELECT` dengan syarat KRS DISETUJUI **dan** `mk.dosen_id` = dosen sesi (BR-012, BR-017) |
| E5 | Dosen bukan pengampu mencoba input | Syarat tidak terpenuhi → 0 baris tersisip → backend mengembalikan 403 |
| E6 | Dosen memperbarui nilai | `UPDATE … FROM` dengan syarat pengampu; `updated_at` diisi trigger |

```sql
-- #####################################################################
-- BAGIAN E. PEMROSESAN KRS OLEH ADMIN DAN INPUT NILAI OLEH DOSEN
-- #####################################################################
-- Seluruh contoh dibungkus BEGIN ... ROLLBACK agar data seed tidak
-- berubah. Di aplikasi, ROLLBACK diganti COMMIT.

-- E1. Admin menyetujui KRS. Update bersyarat: hanya berhasil bila status
--     saat ini DIAJUKAN. 0 baris = sudah diproses / bukan DIAJUKAN (409).
BEGIN;
UPDATE krs
SET status        = 'DISETUJUI',
    diproses_oleh = (SELECT id FROM users WHERE email = 'admin@academia.test'),
    diproses_at   = now()
WHERE id = (SELECT k.id FROM krs k JOIN mahasiswa m ON m.id = k.mahasiswa_id
            WHERE m.nim = '2024110007' AND k.tahun_akademik = '2026/2027')
  AND status = 'DIAJUKAN'
RETURNING id, status, diproses_at;
ROLLBACK;

-- E2. Admin menolak KRS dengan catatan wajib.
BEGIN;
UPDATE krs
SET status        = 'DITOLAK',
    catatan       = 'Mata kuliah pilihan belum disetujui program studi.',
    diproses_oleh = (SELECT id FROM users WHERE email = 'admin@academia.test'),
    diproses_at   = now()
WHERE id = (SELECT k.id FROM krs k JOIN mahasiswa m ON m.id = k.mahasiswa_id
            WHERE m.nim = '2025110006' AND k.tahun_akademik = '2026/2027')
  AND status = 'DIAJUKAN'
RETURNING id, status, catatan;
ROLLBACK;

-- E3. Mahasiswa merevisi KRS yang ditolak (DITOLAK -> DRAFT).
BEGIN;
UPDATE krs
SET status = 'DRAFT', diproses_oleh = NULL, diproses_at = NULL
WHERE id = (SELECT k.id FROM krs k JOIN mahasiswa m ON m.id = k.mahasiswa_id
            WHERE m.nim = '2024120008' AND k.tahun_akademik = '2026/2027')
  AND status = 'DITOLAK'
RETURNING id, status;
ROLLBACK;

-- E4. Dosen menginput nilai. Kewenangan diperiksa DI DALAM query:
--     baris hanya tersisip bila (a) dosen adalah pengampu MK dan
--     (b) KRS berstatus DISETUJUI. Di aplikasi:
--     $1 = detail_krs_id, $2 = nilai_angka, $3 = dosen_id dari sesi.
--     0 baris tersisip -> backend mengembalikan 403/409.
BEGIN;
INSERT INTO nilai (detail_krs_id, nilai_angka, dinilai_oleh)
SELECT dk.id, 88.50, mk.dosen_id
FROM detail_krs dk
JOIN krs k          ON k.id  = dk.krs_id
JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
JOIN mahasiswa m    ON m.id  = k.mahasiswa_id
JOIN dosen d        ON d.id  = mk.dosen_id
WHERE m.nim = '2025120001' AND mk.kode = 'INF303'
  AND k.tahun_akademik = '2026/2027'
  AND k.status = 'DISETUJUI'
  AND d.nidn = '0519029004'           -- dosen yang sedang login
RETURNING id, detail_krs_id, nilai_angka, fn_nilai_huruf(nilai_angka) AS huruf;
ROLLBACK;

-- E5. Dosen BUKAN pengampu mencoba menginput nilai -> 0 baris (ditolak).
BEGIN;
INSERT INTO nilai (detail_krs_id, nilai_angka, dinilai_oleh)
SELECT dk.id, 90, d.id
FROM detail_krs dk
JOIN krs k          ON k.id  = dk.krs_id
JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
JOIN mahasiswa m    ON m.id  = k.mahasiswa_id
JOIN dosen d        ON d.id  = mk.dosen_id
WHERE m.nim = '2025120001' AND mk.kode = 'INF303'
  AND k.status = 'DISETUJUI'
  AND d.nidn = '0628109105'           -- bukan pengampu INF303
RETURNING id;
ROLLBACK;

-- E6. Dosen memperbarui nilai yang sudah ada (hanya bila pengampu).
BEGIN;
UPDATE nilai n
SET nilai_angka = 79.00, dinilai_oleh = mk.dosen_id
FROM detail_krs dk
JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
JOIN dosen d        ON d.id  = mk.dosen_id
WHERE n.detail_krs_id = dk.id
  AND n.id = (SELECT nilai_id FROM v_khs
              WHERE nim = '2025120001' AND kode_mk = 'INF301'
                AND tahun_akademik = '2026/2027')
  AND d.nidn = '0412058501'
RETURNING n.id, n.nilai_angka, fn_nilai_huruf(n.nilai_angka) AS huruf, n.updated_at;
ROLLBACK;
```

---

## 19. Indexing Strategy

### 19.1 Index yang Dibuat Otomatis

PostgreSQL otomatis membuat index B-tree untuk setiap PRIMARY KEY dan UNIQUE. Index ini sudah melayani:

| Kebutuhan | Index otomatis |
|---|---|
| Pencarian berdasarkan ID (semua tabel) | `pk_*` |
| Login berdasarkan email | `uq_users_email` |
| Pencarian NIM | `uq_mahasiswa_nim` |
| Pencarian NIDN | `uq_dosen_nidn` |
| Pencarian kode MK | `uq_mata_kuliah_kode` |
| Profil dari akun sesi (`user_id`) | `uq_mahasiswa_user`, `uq_dosen_user` |
| KRS milik mahasiswa (FK `krs.mahasiswa_id`) | `uq_krs_mhs_periode` (kolom terdepan `mahasiswa_id`) |
| Detail per KRS (FK `detail_krs.krs_id`) | `uq_detail_krs_krs_mk` (kolom terdepan `krs_id`) |
| Nilai per detail | `uq_nilai_detail` |

### 19.2 Index Tambahan

| Index | Kolom | Query yang dilayani | Alasan |
|---|---|---|---|
| `idx_detail_krs_mata_kuliah` | detail_krs(mata_kuliah_id) | Peserta MK (J-06), jumlah peserta (R-04), cek FK saat hapus MK | `mata_kuliah_id` bukan kolom terdepan pada index UNIQUE komposit |
| `idx_mata_kuliah_dosen` | mata_kuliah(dosen_id) | MK yang diampu dosen (J-07), cek FK saat hapus dosen | PostgreSQL tidak membuat index untuk FK secara otomatis |
| `idx_krs_periode_status` | krs(tahun_akademik, semester_akademik, status) | Daftar KRS admin, dashboard (R-12), rekap KRS (R-05, R-06) | Hampir semua laporan memfilter periode lalu status |
| `idx_mahasiswa_prodi_angkatan` | mahasiswa(program_studi, angkatan) | Filter daftar mahasiswa (FR-020), rekap (R-03) | Kombinasi filter yang paling sering |

```sql
-- =====================================================================
-- NUSADIKA — database/indexes.sql
-- Index tambahan. Jalankan SETELAH schema.sql.
--
-- Index yang SUDAH dibuat otomatis oleh PRIMARY KEY / UNIQUE (tidak
-- perlu dibuat ulang):
--   users(id), users(email)
--   mahasiswa(id), mahasiswa(nim), mahasiswa(user_id)
--   dosen(id), dosen(nidn), dosen(user_id)
--   mata_kuliah(id), mata_kuliah(kode)
--   krs(id), krs(mahasiswa_id, tahun_akademik, semester_akademik)
--   detail_krs(id), detail_krs(krs_id, mata_kuliah_id)
--   nilai(id), nilai(detail_krs_id)
-- =====================================================================

DROP INDEX IF EXISTS idx_detail_krs_mata_kuliah;
DROP INDEX IF EXISTS idx_mata_kuliah_dosen;
DROP INDEX IF EXISTS idx_krs_periode_status;
DROP INDEX IF EXISTS idx_mahasiswa_prodi_angkatan;

-- 1. Peserta per mata kuliah, rekap peserta, dan pengecekan sebelum
--    menghapus mata kuliah (FK detail_krs.mata_kuliah_id).
--    Index UNIQUE (krs_id, mata_kuliah_id) tidak membantu karena
--    mata_kuliah_id bukan kolom terdepan.
CREATE INDEX idx_detail_krs_mata_kuliah ON detail_krs (mata_kuliah_id);

-- 2. "Mata kuliah yang diampu" (dosen) dan pengecekan sebelum
--    menghapus dosen (FK mata_kuliah.dosen_id).
CREATE INDEX idx_mata_kuliah_dosen ON mata_kuliah (dosen_id);

-- 3. Daftar KRS admin, dashboard, dan laporan yang selalu difilter
--    berdasarkan periode dan status.
CREATE INDEX idx_krs_periode_status ON krs (tahun_akademik, semester_akademik, status);

-- 4. Filter daftar mahasiswa dan rekap per program studi/angkatan.
CREATE INDEX idx_mahasiswa_prodi_angkatan ON mahasiswa (program_studi, angkatan);
```

### 19.3 Index yang Sengaja Tidak Dibuat

| Kandidat | Alasan |
|---|---|
| Index pada `mahasiswa.nama` untuk `ILIKE '%…%'` | Index B-tree tidak dapat dipakai untuk pola diawali `%`. Solusinya index GIN `pg_trgm` (butuh `CREATE EXTENSION pg_trgm`), tetapi untuk ratusan–ribuan baris Seq Scan masih memadai. Dapat ditambahkan bila hasil TP-xx menunjukkan kebutuhan. |
| `nilai.dinilai_oleh`, `krs.diproses_oleh` | Hanya dipakai saat cek FK ketika dosen/akun dihapus, yang sangat jarang. |
| `krs.status` saja | Kardinalitas rendah (4 nilai); sudah tercakup index komposit periode-status. |

### 19.4 Manfaat dan Trade-off

- **Manfaat:** pencarian dan JOIN dapat memakai Index Scan sehingga baris yang dibaca lebih sedikit, terutama ketika jumlah data besar; pengecekan FK saat DELETE induk menjadi cepat.
- **Trade-off:** setiap INSERT/UPDATE/DELETE harus memperbarui index terkait, sehingga penulisan sedikit lebih lambat dan ukuran penyimpanan bertambah. Karena NUSADIKA lebih banyak membaca (daftar, laporan) daripada menulis, empat index tambahan ini sepadan.
- **Data kecil:** pada data seed (puluhan baris), planner sering memilih Seq Scan karena membaca seluruh tabel lebih murah daripada membuka index. Ini perilaku normal; dampak index diamati pada data volume (§20.5, blok D0).

---

## 20. Database Testing

### 20.1 Ketentuan

- Empat kategori sesuai panduan dosen **[RESMI]**: Data Validation, Data Integrity, Query Testing, Basic Query Performance. Format tabel mengikuti brief; sesuaikan bila PDF meminta format lain [VERIFIKASI-PDF].
- **Actual Result** dan **Status** dibiarkan **"Belum dijalankan"**. Keduanya hanya diisi setelah query benar-benar dijalankan di pgAdmin, disertai screenshot tab Data Output / Messages. Execution time tidak boleh diperkirakan.
- Pastikan `schema.sql`, `indexes.sql`, dan `seed.sql` sudah dijalankan pada database bersih sebelum pengujian, karena Expected Result Query Testing mengacu pada data seed.

### 20.2 Cara Menjalankan Test di pgAdmin

1. Buka Query Tool pada `academia_db`, buka file `database/testing.sql`.
2. Cari blok test berdasarkan ID (mis. `-- TV-03`), **blok hanya kode test tersebut**, lalu tekan **F5**. Jangan menjalankan seluruh file sekaligus.
3. Untuk test yang diharapkan error, baca pesan di tab **Messages** dan cocokkan nama constraint pada Expected Result.
4. Untuk test berupa SELECT, bandingkan isi tab **Data Output** dengan Expected Result.
5. Bila muncul pesan *current transaction is aborted*, jalankan `ROLLBACK;` lalu lanjutkan.
6. Ambil screenshot sebagai bukti, isi kolom Actual Result dan Status (Pass/Fail) di tabel berikut.

### 20.3 A. Data Validation Testing

| ID | Scenario | Test Query | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TV-01 | NIM kosong (NULL) | `INSERT INTO mahasiswa (…, nim, …) VALUES (…, NULL, …)` | ERROR: null value in column "nim" violates not-null constraint | Belum dijalankan | Belum diuji |
| TV-02 | NIM string kosong | `INSERT INTO mahasiswa … nim = ''` | ERROR: violates check constraint "ck_mahasiswa_nim" | Belum dijalankan | Belum diuji |
| TV-03 | Email duplikat | `INSERT INTO users … 'admin@academia.test'` | ERROR: duplicate key violates unique constraint "uq_users_email" | Belum dijalankan | Belum diuji |
| TV-04 | Email huruf besar | `INSERT INTO users … 'Admin@Academia.test'` | ERROR: violates check constraint "ck_users_email_lower" | Belum dijalankan | Belum diuji |
| TV-05 | NIM duplikat | `INSERT INTO mahasiswa … nim = '2024110001'` | ERROR: duplicate key "uq_mahasiswa_nim" | Belum dijalankan | Belum diuji |
| TV-06 | NIDN duplikat | `INSERT INTO dosen … nidn = '0412058501'` | ERROR: duplicate key "uq_dosen_nidn" | Belum dijalankan | Belum diuji |
| TV-07 | Kode MK duplikat | `INSERT INTO mata_kuliah … kode = 'INF101'` | ERROR: duplicate key "uq_mata_kuliah_kode" | Belum dijalankan | Belum diuji |
| TV-08 | SKS negatif | `INSERT INTO mata_kuliah … sks = -1` | ERROR: violates check constraint "ck_mata_kuliah_sks" | Belum dijalankan | Belum diuji |
| TV-09 | SKS di luar rentang | `… sks = 0` dan `… sks = 7` | Kedua INSERT ERROR "ck_mata_kuliah_sks" | Belum dijalankan | Belum diuji |
| TV-10 | Nilai di luar rentang | `UPDATE nilai SET nilai_angka = 101` dan `= -5` | Kedua UPDATE ERROR "ck_nilai_rentang" | Belum dijalankan | Belum diuji |
| TV-11 | Nilai batas 0 dan 100 | `BEGIN; UPDATE … = 0; UPDATE … = 100; ROLLBACK;` | Kedua UPDATE berhasil (1 baris); setelah ROLLBACK nilai kembali semula | Belum dijalankan | Belum diuji |
| TV-12 | Role tidak valid | `INSERT INTO users … role = 'SUPERADMIN'` | ERROR: violates check constraint "ck_users_role" | Belum dijalankan | Belum diuji |
| TV-13 | Status KRS tidak valid | `UPDATE krs SET status = 'SELESAI'` | ERROR: violates check constraint "ck_krs_status" | Belum dijalankan | Belum diuji |
| TV-14 | Semester MK di luar rentang | `INSERT INTO mata_kuliah … semester = 9` | ERROR: violates check constraint "ck_mata_kuliah_semester" | Belum dijalankan | Belum diuji |
| TV-15 | KRS ditolak tanpa catatan | `UPDATE krs SET status = 'DITOLAK', catatan = NULL …` | ERROR: violates check constraint "ck_krs_catatan_tolak" | Belum dijalankan | Belum diuji |

### 20.4 B. Data Integrity Testing

| ID | Scenario | Test Query | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TI-01 | KRS dengan mahasiswa yang tidak tersedia | `INSERT INTO krs (mahasiswa_id, …) VALUES (999999, …)` | ERROR: violates foreign key constraint "fk_krs_mahasiswa" | Belum dijalankan | Belum diuji |
| TI-02 | Detail KRS dengan MK yang tidak tersedia | `INSERT INTO detail_krs … mata_kuliah_id = 999999` | ERROR: violates foreign key constraint "fk_detail_krs_mk" | Belum dijalankan | Belum diuji |
| TI-03 | Primary key duplikat | `INSERT INTO mata_kuliah (id, …) OVERRIDING SYSTEM VALUE VALUES (<id yang ada>, …)` | ERROR: duplicate key "pk_mata_kuliah" | Belum dijalankan | Belum diuji |
| TI-04 | Hapus mahasiswa yang masih punya KRS | `DELETE FROM mahasiswa WHERE nim = '2024110001'` | ERROR: violates FK "fk_krs_mahasiswa" on table "krs" | Belum dijalankan | Belum diuji |
| TI-05 | Hapus MK yang masih di detail KRS | `DELETE FROM mata_kuliah WHERE kode = 'INF101'` | ERROR: violates FK "fk_detail_krs_mk" | Belum dijalankan | Belum diuji |
| TI-06 | Hapus dosen pengampu | `DELETE FROM dosen WHERE nidn = '0412058501'` | ERROR: violates FK "fk_mata_kuliah_dosen" | Belum dijalankan | Belum diuji |
| TI-07 | Hapus akun yang terhubung ke mahasiswa | `DELETE FROM users WHERE id = <user_id mahasiswa>` | ERROR: violates FK "fk_mahasiswa_user" | Belum dijalankan | Belum diuji |
| TI-08 | MK sama dua kali dalam satu KRS | `INSERT INTO detail_krs SELECT <pasangan krs-MK yang ada>` | ERROR: duplicate key "uq_detail_krs_krs_mk" | Belum dijalankan | Belum diuji |
| TI-09 | Dua KRS untuk periode yang sama | `INSERT INTO krs SELECT <mahasiswa+periode yang ada>` | ERROR: duplicate key "uq_krs_mhs_periode" | Belum dijalankan | Belum diuji |
| TI-10 | Nilai dengan detail KRS tidak tersedia | `INSERT INTO nilai … detail_krs_id = 999999` | ERROR: violates FK "fk_nilai_detail" | Belum dijalankan | Belum diuji |
| TI-11 | Dua nilai untuk satu detail KRS | `INSERT INTO nilai SELECT <detail yang sudah bernilai>` | ERROR: duplicate key "uq_nilai_detail" | Belum dijalankan | Belum diuji |
| TI-12 | Atomicity transaksi akun + mahasiswa | `BEGIN; INSERT users; INSERT mahasiswa (NIM duplikat); ROLLBACK; SELECT COUNT(*) …` | INSERT kedua ERROR; `akun_tersisa` = 0 | Belum dijalankan | Belum diuji |
| TI-13 | Orphan records | 7 pemeriksaan `LEFT JOIN … WHERE induk IS NULL` | Semua `jumlah_orphan` = 0 | Belum dijalankan | Belum diuji |
| TI-14 | Konsistensi aturan lintas tabel (dijaga backend) | 5 pemeriksaan (role akun, pemroses admin, nilai pada KRS disetujui, SKS ≤ 24) | Semua `jumlah_pelanggaran` = 0 | Belum dijalankan | Belum diuji |

### 20.5 C. Query Testing

| ID | Scenario | Test Query | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TQ-01 | Menampilkan seluruh mahasiswa | `SELECT … FROM mahasiswa ORDER BY nim` | 30 baris | Belum dijalankan | Belum diuji |
| TQ-02 | KRS mahasiswa tertentu | JOIN krs–detail_krs–mata_kuliah, NIM 2025120001, 2026/2027 GANJIL | 3 baris: INF301, INF302, INF303; total 9 SKS | Belum dijalankan | Belum diuji |
| TQ-03 | Peserta per mata kuliah | LEFT JOIN + COUNT + GROUP BY (periode aktif, DISETUJUI) | 15 baris; INF101–INF103 = 5; INF301–INF303 = 4; INF501–INF503 = 5; MK semester 2 dan 4 = 0 | Belum dijalankan | Belum diuji |
| TQ-04 | Mahasiswa aktif belum mengambil KRS | `NOT EXISTS` pada krs periode aktif | 3 baris: 2024110010, 2025120010, 2026130010 | Belum dijalankan | Belum diuji |
| TQ-05 | Nilai mahasiswa | `SELECT … FROM v_khs WHERE nim = '2025120001'` | 6 baris; 3 MK 2025/2026 GENAP bernilai, INF301 bernilai, INF302 dan INF303 "Belum dinilai" | Belum dijalankan | Belum diuji |
| TQ-06 | Jumlah KRS per status | GROUP BY status periode aktif | DIAJUKAN 5, DISETUJUI 14, DITOLAK 3, DRAFT 3 | Belum dijalankan | Belum diuji |
| TQ-07 | Rekap nilai per MK | AVG, MIN, MAX dari `v_khs` | Untuk satu MK pilihan, angka sama dengan perhitungan manual | Belum dijalankan | Belum diuji |
| TQ-08 | IP mahasiswa per periode | `SUM(bobot × sks) / SUM(sks)` | Sama dengan perhitungan manual dari hasil TQ-05 | Belum dijalankan | Belum diuji |
| TQ-09 | Peserta belum dinilai milik dosen 0519029004 | `v_khs` JOIN dosen, `nilai_id IS NULL` | 9 baris: 4 peserta INF303 + 5 peserta INF501 | Belum dijalankan | Belum diuji |

### 20.6 D. Basic Query Performance Testing

| ID | Scenario | Test Query | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TP-01 | Pencarian kolom unik (NIM) | `EXPLAIN ANALYZE SELECT … FROM mahasiswa WHERE nim = …` | Rencana eksekusi tampil; jenis scan, Planning Time, dan Execution Time tercatat; dianalisis apakah `uq_mahasiswa_nim` dipakai | Belum dijalankan | Belum diuji |
| TP-02 | Pencarian primary key | `EXPLAIN ANALYZE SELECT * FROM krs WHERE id = 10` | Rencana eksekusi dan waktu tercatat; dianalisis apakah `pk_krs` dipakai | Belum dijalankan | Belum diuji |
| TP-03 | JOIN beberapa tabel | `EXPLAIN ANALYZE` JOIN krs–mahasiswa–detail_krs–mata_kuliah–nilai | Rencana eksekusi tercatat; metode join (Nested Loop / Hash Join) diidentifikasi | Belum dijalankan | Belum diuji |
| TP-04 | Agregasi peserta per MK | `EXPLAIN ANALYZE` LEFT JOIN + GROUP BY | Rencana eksekusi tercatat; node agregasi diidentifikasi | Belum dijalankan | Belum diuji |
| TP-05 | Agregasi rekap nilai via view | `EXPLAIN ANALYZE … FROM v_khs GROUP BY kode_mk` | Rencana eksekusi tercatat | Belum dijalankan | Belum diuji |

Prosedur performa:
1. Jalankan TP-01 s.d. TP-05 pada data seed; jalankan tiap query 2–3 kali dan catat seluruh hasil (eksekusi pertama sering lebih lambat karena cache).
2. (Opsional, disarankan) Jalankan blok **D0** untuk menambah 10.000 mahasiswa fiktif beserta KRS, detail, dan nilai, lalu `ANALYZE`. Ulangi TP-01 s.d. TP-05 (ganti NIM dengan `9000000123`) dan catat jumlah baris tabel.
3. Bandingkan jenis scan dan waktu sebelum/sesudah penambahan data. Kesimpulan hanya ditulis dari hasil aktual.
4. Jalankan **D0-CLEANUP** untuk menghapus data volume.

### 20.7 Skrip `database/testing.sql`

```sql
-- =====================================================================
-- NUSADIKA — database/testing.sql
-- Skrip pengujian database: A. Data Validation, B. Data Integrity,
-- C. Query Testing, D. Basic Query Performance (EXPLAIN ANALYZE).
--
-- PENTING
-- 1. JANGAN menjalankan file ini sekaligus. Jalankan PER BLOK TEST:
--    blok (highlight) kode satu test, tekan F5, catat hasil dari tab
--    "Data Output" / "Messages" pgAdmin, lalu ambil screenshot.
-- 2. Test yang diharapkan GAGAL dijalankan tanpa BEGIN, sehingga error
--    tidak mengubah data. Test yang dapat mengubah data dibungkus
--    BEGIN ... ROLLBACK. Jika muncul pesan "current transaction is
--    aborted", jalankan:  ROLLBACK;
-- 3. Kolom Actual Result dan Status pada schema.md hanya diisi dari
--    hasil yang benar-benar muncul saat test dijalankan.
-- 4. Jalankan seed.sql terlebih dahulu agar data acuan tersedia.
-- =====================================================================


-- #####################################################################
-- A. DATA VALIDATION TESTING
-- #####################################################################

-- TV-01 | NIM kosong (NULL) | Harapan: ERROR null value in column "nim"
INSERT INTO mahasiswa (user_id, nim, nama, program_studi, angkatan)
VALUES ((SELECT id FROM users WHERE email = 'admin@academia.test'),
        NULL, 'Uji Validasi', 'Sistem Informasi', 2026);

-- TV-02 | NIM string kosong | Harapan: ERROR melanggar "ck_mahasiswa_nim"
INSERT INTO mahasiswa (user_id, nim, nama, program_studi, angkatan)
VALUES ((SELECT id FROM users WHERE email = 'admin@academia.test'),
        '', 'Uji Validasi', 'Sistem Informasi', 2026);

-- TV-03 | Email duplikat | Harapan: ERROR duplicate key "uq_users_email"
INSERT INTO users (email, password_hash, role)
VALUES ('admin@academia.test',
        '$2b$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01234', 'ADMIN');

-- TV-04 | Email huruf besar (normalisasi) | Harapan: ERROR "ck_users_email_lower"
INSERT INTO users (email, password_hash, role)
VALUES ('Admin@Academia.test',
        '$2b$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01234', 'ADMIN');

-- TV-05 | NIM duplikat | Harapan: ERROR duplicate key "uq_mahasiswa_nim"
INSERT INTO mahasiswa (user_id, nim, nama, program_studi, angkatan)
VALUES ((SELECT id FROM users WHERE email = 'admin@academia.test'),
        '2024110001', 'Uji Duplikat', 'Sistem Informasi', 2024);

-- TV-06 | NIDN duplikat | Harapan: ERROR duplicate key "uq_dosen_nidn"
INSERT INTO dosen (user_id, nidn, nama)
VALUES ((SELECT id FROM users WHERE email = 'admin@academia.test'),
        '0412058501', 'Uji Duplikat');

-- TV-07 | Kode mata kuliah duplikat | Harapan: ERROR duplicate key "uq_mata_kuliah_kode"
INSERT INTO mata_kuliah (kode, nama, sks, semester, dosen_id)
VALUES ('INF101', 'Uji Duplikat', 3, 1, (SELECT id FROM dosen WHERE nidn = '0412058501'));

-- TV-08 | SKS negatif | Harapan: ERROR melanggar "ck_mata_kuliah_sks"
INSERT INTO mata_kuliah (kode, nama, sks, semester, dosen_id)
VALUES ('INF990', 'Uji SKS Negatif', -1, 1, (SELECT id FROM dosen WHERE nidn = '0412058501'));

-- TV-09 | SKS di luar rentang (0 dan 7) | Harapan: kedua INSERT ERROR "ck_mata_kuliah_sks"
INSERT INTO mata_kuliah (kode, nama, sks, semester, dosen_id)
VALUES ('INF991', 'Uji SKS Nol', 0, 1, (SELECT id FROM dosen WHERE nidn = '0412058501'));
INSERT INTO mata_kuliah (kode, nama, sks, semester, dosen_id)
VALUES ('INF992', 'Uji SKS Tujuh', 7, 1, (SELECT id FROM dosen WHERE nidn = '0412058501'));

-- TV-10 | Nilai di luar rentang (101 dan -5) | Harapan: kedua UPDATE ERROR "ck_nilai_rentang"
UPDATE nilai SET nilai_angka = 101 WHERE id = (SELECT MIN(id) FROM nilai);
UPDATE nilai SET nilai_angka = -5  WHERE id = (SELECT MIN(id) FROM nilai);

-- TV-11 | Nilai batas 0 dan 100 | Harapan: kedua UPDATE berhasil (UPDATE 1),
--         lalu ROLLBACK mengembalikan nilai semula
BEGIN;
UPDATE nilai SET nilai_angka = 0   WHERE id = (SELECT MIN(id) FROM nilai) RETURNING id, nilai_angka;
UPDATE nilai SET nilai_angka = 100 WHERE id = (SELECT MIN(id) FROM nilai) RETURNING id, nilai_angka;
ROLLBACK;

-- TV-12 | Role tidak valid | Harapan: ERROR melanggar "ck_users_role"
INSERT INTO users (email, password_hash, role)
VALUES ('uji.role@academia.test',
        '$2b$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01234', 'SUPERADMIN');

-- TV-13 | Status KRS tidak valid | Harapan: ERROR melanggar "ck_krs_status"
UPDATE krs SET status = 'SELESAI' WHERE id = (SELECT MIN(id) FROM krs);

-- TV-14 | Semester mata kuliah di luar rentang | Harapan: ERROR "ck_mata_kuliah_semester"
INSERT INTO mata_kuliah (kode, nama, sks, semester, dosen_id)
VALUES ('INF993', 'Uji Semester', 3, 9, (SELECT id FROM dosen WHERE nidn = '0412058501'));

-- TV-15 | KRS DITOLAK tanpa catatan | Harapan: ERROR "ck_krs_catatan_tolak"
UPDATE krs
SET status = 'DITOLAK', catatan = NULL,
    diproses_oleh = (SELECT id FROM users WHERE email = 'admin@academia.test'),
    diproses_at = now()
WHERE id = (SELECT MIN(id) FROM krs WHERE status = 'DIAJUKAN');


-- #####################################################################
-- B. DATA INTEGRITY TESTING
-- #####################################################################

-- TI-01 | KRS dengan mahasiswa yang tidak tersedia | Harapan: ERROR FK "fk_krs_mahasiswa"
INSERT INTO krs (mahasiswa_id, tahun_akademik, semester_akademik)
VALUES (999999, '2026/2027', 'GANJIL');

-- TI-02 | Detail KRS dengan mata kuliah yang tidak tersedia | Harapan: ERROR FK "fk_detail_krs_mk"
INSERT INTO detail_krs (krs_id, mata_kuliah_id, sks_diambil)
VALUES ((SELECT MIN(id) FROM krs), 999999, 3);

-- TI-03 | Primary key duplikat | Harapan: ERROR duplicate key "pk_mata_kuliah"
--         (OVERRIDING SYSTEM VALUE diperlukan karena kolom id IDENTITY ALWAYS)
INSERT INTO mata_kuliah (id, kode, nama, sks, semester, dosen_id)
OVERRIDING SYSTEM VALUE
VALUES ((SELECT MIN(id) FROM mata_kuliah), 'INF994', 'Uji PK', 3, 1,
        (SELECT id FROM dosen WHERE nidn = '0412058501'));

-- TI-04 | Hapus mahasiswa yang masih direferensikan KRS | Harapan: ERROR FK "fk_krs_mahasiswa"
DELETE FROM mahasiswa WHERE nim = '2024110001';

-- TI-05 | Hapus mata kuliah yang masih ada di detail KRS | Harapan: ERROR FK "fk_detail_krs_mk"
DELETE FROM mata_kuliah WHERE kode = 'INF101';

-- TI-06 | Hapus dosen yang masih menjadi pengampu | Harapan: ERROR FK "fk_mata_kuliah_dosen"
DELETE FROM dosen WHERE nidn = '0412058501';

-- TI-07 | Hapus akun yang masih terhubung ke mahasiswa | Harapan: ERROR FK "fk_mahasiswa_user"
DELETE FROM users
WHERE id = (SELECT user_id FROM mahasiswa WHERE nim = '2024110001');

-- TI-08 | Mata kuliah sama dua kali dalam satu KRS | Harapan: ERROR "uq_detail_krs_krs_mk"
INSERT INTO detail_krs (krs_id, mata_kuliah_id, sks_diambil)
SELECT krs_id, mata_kuliah_id, sks_diambil FROM detail_krs ORDER BY id LIMIT 1;

-- TI-09 | Dua KRS untuk mahasiswa dan periode yang sama | Harapan: ERROR "uq_krs_mhs_periode"
INSERT INTO krs (mahasiswa_id, tahun_akademik, semester_akademik)
SELECT mahasiswa_id, tahun_akademik, semester_akademik FROM krs ORDER BY id LIMIT 1;

-- TI-10 | Nilai dengan detail KRS yang tidak tersedia | Harapan: ERROR FK "fk_nilai_detail"
INSERT INTO nilai (detail_krs_id, nilai_angka, dinilai_oleh)
VALUES (999999, 80, (SELECT id FROM dosen WHERE nidn = '0412058501'));

-- TI-11 | Dua nilai untuk satu detail KRS | Harapan: ERROR "uq_nilai_detail"
INSERT INTO nilai (detail_krs_id, nilai_angka, dinilai_oleh)
SELECT detail_krs_id, 75, dinilai_oleh FROM nilai ORDER BY id LIMIT 1;

-- TI-12 | Atomicity transaksi (akun + mahasiswa) | Harapan: INSERT kedua ERROR
--         (NIM duplikat), ROLLBACK, dan query pemeriksaan menghasilkan 0.
--         Jalankan ketiga bagian secara berurutan.
BEGIN;
INSERT INTO users (email, password_hash, role)
VALUES ('uji.atomik@academia.test',
        '$2b$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01234', 'MAHASISWA');
INSERT INTO mahasiswa (user_id, nim, nama, program_studi, angkatan)
VALUES ((SELECT id FROM users WHERE email = 'uji.atomik@academia.test'),
        '2024110001', 'Uji Atomik', 'Sistem Informasi', 2026);
ROLLBACK;
SELECT COUNT(*) AS akun_tersisa FROM users WHERE email = 'uji.atomik@academia.test';

-- TI-13 | Pemeriksaan orphan records | Harapan: setiap baris jumlah_orphan = 0
SELECT 'mahasiswa tanpa users' AS pemeriksaan, COUNT(*) AS jumlah_orphan
FROM mahasiswa m LEFT JOIN users u ON u.id = m.user_id WHERE u.id IS NULL
UNION ALL
SELECT 'dosen tanpa users', COUNT(*)
FROM dosen d LEFT JOIN users u ON u.id = d.user_id WHERE u.id IS NULL
UNION ALL
SELECT 'mata_kuliah tanpa dosen', COUNT(*)
FROM mata_kuliah mk LEFT JOIN dosen d ON d.id = mk.dosen_id WHERE d.id IS NULL
UNION ALL
SELECT 'krs tanpa mahasiswa', COUNT(*)
FROM krs k LEFT JOIN mahasiswa m ON m.id = k.mahasiswa_id WHERE m.id IS NULL
UNION ALL
SELECT 'detail_krs tanpa krs', COUNT(*)
FROM detail_krs dk LEFT JOIN krs k ON k.id = dk.krs_id WHERE k.id IS NULL
UNION ALL
SELECT 'detail_krs tanpa mata_kuliah', COUNT(*)
FROM detail_krs dk LEFT JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id WHERE mk.id IS NULL
UNION ALL
SELECT 'nilai tanpa detail_krs', COUNT(*)
FROM nilai n LEFT JOIN detail_krs dk ON dk.id = n.detail_krs_id WHERE dk.id IS NULL;

-- TI-14 | Konsistensi aturan lintas tabel (dijaga backend) |
--         Harapan: setiap baris jumlah_pelanggaran = 0
SELECT 'akun mahasiswa dengan role salah' AS pemeriksaan, COUNT(*) AS jumlah_pelanggaran
FROM mahasiswa m JOIN users u ON u.id = m.user_id WHERE u.role <> 'MAHASISWA'
UNION ALL
SELECT 'akun dosen dengan role salah', COUNT(*)
FROM dosen d JOIN users u ON u.id = d.user_id WHERE u.role <> 'DOSEN'
UNION ALL
SELECT 'KRS diproses oleh non-admin', COUNT(*)
FROM krs k JOIN users u ON u.id = k.diproses_oleh WHERE u.role <> 'ADMIN'
UNION ALL
SELECT 'nilai pada KRS belum disetujui', COUNT(*)
FROM nilai n JOIN detail_krs dk ON dk.id = n.detail_krs_id
JOIN krs k ON k.id = dk.krs_id WHERE k.status <> 'DISETUJUI'
UNION ALL
SELECT 'KRS melebihi 24 SKS', COUNT(*)
FROM (SELECT krs_id FROM detail_krs GROUP BY krs_id HAVING SUM(sks_diambil) > 24) x;


-- #####################################################################
-- C. QUERY TESTING
-- Bandingkan hasil dengan perhitungan manual dari seed.sql.
-- #####################################################################

-- TQ-01 | Menampilkan seluruh mahasiswa | Harapan: 30 baris (data seed)
SELECT nim, nama, program_studi, angkatan, status FROM mahasiswa ORDER BY nim;

-- TQ-02 | KRS mahasiswa tertentu (2025120001, periode aktif) |
--         Harapan: 3 baris (INF301, INF302, INF303), total 9 SKS
SELECT m.nim, k.tahun_akademik, k.semester_akademik, k.status,
       mk.kode, mk.nama, dk.sks_diambil
FROM krs k
JOIN mahasiswa m    ON m.id  = k.mahasiswa_id
JOIN detail_krs dk  ON dk.krs_id = k.id
JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
WHERE m.nim = '2025120001' AND k.tahun_akademik = '2026/2027' AND k.semester_akademik = 'GANJIL'
ORDER BY mk.kode;

-- TQ-03 | Jumlah peserta per mata kuliah (periode aktif, KRS DISETUJUI) |
--         Harapan: 15 baris; INF101-INF103 = 5, INF301-INF303 = 4,
--         INF501-INF503 = 5, MK semester genap = 0
SELECT mk.kode, COUNT(k.id) AS jumlah_peserta
FROM mata_kuliah mk
LEFT JOIN detail_krs dk ON dk.mata_kuliah_id = mk.id
LEFT JOIN krs k ON k.id = dk.krs_id AND k.status = 'DISETUJUI'
               AND k.tahun_akademik = '2026/2027' AND k.semester_akademik = 'GANJIL'
GROUP BY mk.id
ORDER BY mk.kode;

-- TQ-04 | Mahasiswa aktif yang belum mengambil KRS periode aktif |
--         Harapan: 3 baris (2024110010, 2025120010, 2026130010)
SELECT m.nim, m.nama
FROM mahasiswa m
WHERE m.status = 'AKTIF'
  AND NOT EXISTS (SELECT 1 FROM krs k WHERE k.mahasiswa_id = m.id
                  AND k.tahun_akademik = '2026/2027' AND k.semester_akademik = 'GANJIL')
ORDER BY m.nim;

-- TQ-05 | Nilai mahasiswa tertentu (2025120001) |
--         Harapan: 6 baris; 3 MK 2025/2026 GENAP bernilai, INF301 bernilai,
--         INF302 dan INF303 "Belum dinilai"
SELECT tahun_akademik, semester_akademik, kode_mk, sks, nilai_angka,
       COALESCE(nilai_huruf, 'Belum dinilai') AS nilai_huruf
FROM v_khs
WHERE nim = '2025120001'
ORDER BY tahun_akademik, semester_akademik, kode_mk;

-- TQ-06 | Jumlah KRS per status (periode aktif) |
--         Harapan: DRAFT 3, DIAJUKAN 5, DISETUJUI 14, DITOLAK 3
SELECT status, COUNT(*) FROM krs
WHERE tahun_akademik = '2026/2027' AND semester_akademik = 'GANJIL'
GROUP BY status ORDER BY status;

-- TQ-07 | Rekap nilai per mata kuliah (rata-rata, min, max) |
--         Harapan: nilai sesuai perhitungan manual (cek satu MK, mis. INF201)
SELECT kode_mk, COUNT(nilai_id) AS dinilai, ROUND(AVG(nilai_angka), 2) AS rata_rata,
       MIN(nilai_angka) AS terendah, MAX(nilai_angka) AS tertinggi
FROM v_khs GROUP BY kode_mk ORDER BY kode_mk;

-- TQ-08 | IP mahasiswa per periode | Harapan: cocok dengan perhitungan
--         manual SUM(bobot x SKS) / SUM(SKS) untuk satu mahasiswa
SELECT nim, tahun_akademik, semester_akademik,
       ROUND(SUM(bobot * sks) / NULLIF(SUM(sks) FILTER (WHERE nilai_id IS NOT NULL), 0), 2) AS ip
FROM v_khs WHERE nim = '2025120001'
GROUP BY nim, tahun_akademik, semester_akademik;

-- TQ-09 | Peserta yang belum dinilai pada MK seorang dosen (0519029004) |
--         Harapan: daftar peserta INF303 dan INF501 periode aktif
SELECT kode_mk, nim, nama_mahasiswa
FROM v_khs v
JOIN dosen d ON d.id = v.dosen_id
WHERE d.nidn = '0519029004' AND v.nilai_id IS NULL
ORDER BY kode_mk, nim;


-- #####################################################################
-- D. BASIC QUERY PERFORMANCE TESTING (EXPLAIN ANALYZE)
-- Catat: jumlah baris tabel, jenis scan, metode join, Planning Time,
-- Execution Time. Jalankan setiap query 2-3 kali; catat semua hasil
-- karena waktu dapat bervariasi.
-- Dengan data seed yang kecil, PostgreSQL dapat memilih Seq Scan
-- walaupun index tersedia; ini wajar. Untuk pengamatan yang lebih
-- bermakna, jalankan juga setelah blok D0 (data volume).
-- #####################################################################

-- TP-01 | Pencarian berdasarkan kolom unik (NIM)
EXPLAIN ANALYZE
SELECT id, nim, nama, program_studi FROM mahasiswa WHERE nim = '2025120001';

-- TP-02 | Pencarian berdasarkan primary key
EXPLAIN ANALYZE
SELECT * FROM krs WHERE id = 10;

-- TP-03 | JOIN beberapa tabel (rincian KRS + nilai seorang mahasiswa)
EXPLAIN ANALYZE
SELECT m.nim, k.tahun_akademik, mk.kode, dk.sks_diambil, n.nilai_angka
FROM krs k
JOIN mahasiswa m    ON m.id  = k.mahasiswa_id
JOIN detail_krs dk  ON dk.krs_id = k.id
JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
LEFT JOIN nilai n   ON n.detail_krs_id = dk.id
WHERE m.nim = '2025120001';

-- TP-04 | Laporan agregasi: jumlah peserta per mata kuliah
EXPLAIN ANALYZE
SELECT mk.kode, COUNT(k.id) AS jumlah_peserta
FROM mata_kuliah mk
LEFT JOIN detail_krs dk ON dk.mata_kuliah_id = mk.id
LEFT JOIN krs k ON k.id = dk.krs_id AND k.status = 'DISETUJUI'
               AND k.tahun_akademik = '2025/2026' AND k.semester_akademik = 'GENAP'
GROUP BY mk.id;

-- TP-05 | Laporan agregasi: rekap nilai per mata kuliah melalui view
EXPLAIN ANALYZE
SELECT kode_mk, COUNT(nilai_id), AVG(nilai_angka), MIN(nilai_angka), MAX(nilai_angka)
FROM v_khs
GROUP BY kode_mk;


-- ---------------------------------------------------------------------
-- D0. OPSIONAL — DATA VOLUME UNTUK PENGUJIAN PERFORMA
--     Menambah 10.000 mahasiswa fiktif (NIM diawali 9, email perf...)
--     angkatan 2025, masing-masing dengan KRS 2025/2026 GENAP (DISETUJUI),
--     3 detail KRS, dan nilai. Seluruh akun memakai salinan hash admin.
--     Setelah selesai, jalankan D0-CLEANUP.
-- ---------------------------------------------------------------------
BEGIN;
INSERT INTO users (email, password_hash, role)
SELECT 'perf' || g || '@academia.test',
       (SELECT password_hash FROM users WHERE email = 'admin@academia.test'),
       'MAHASISWA'
FROM generate_series(1, 10000) AS g;

INSERT INTO mahasiswa (user_id, nim, nama, program_studi, angkatan)
SELECT u.id,
       '9' || lpad(substring(u.email FROM 'perf([0-9]+)@')::TEXT, 9, '0'),
       'Mahasiswa Uji ' || substring(u.email FROM 'perf([0-9]+)@'),
       (ARRAY['Sistem Informasi', 'Teknik Informatika', 'Ilmu Komputer'])
           [1 + substring(u.email FROM 'perf([0-9]+)@')::INT % 3],
       2025
FROM users u
WHERE u.email LIKE 'perf%@academia.test';

INSERT INTO krs (mahasiswa_id, tahun_akademik, semester_akademik, status,
                 tanggal_pengajuan, diproses_oleh, diproses_at)
SELECT m.id, '2025/2026', 'GENAP', 'DISETUJUI', now(),
       (SELECT id FROM users WHERE email = 'admin@academia.test'), now()
FROM mahasiswa m WHERE m.nim LIKE '9%';

INSERT INTO detail_krs (krs_id, mata_kuliah_id, sks_diambil)
SELECT k.id, mk.id, mk.sks
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id AND m.nim LIKE '9%'
JOIN mata_kuliah mk ON mk.semester = 2;

INSERT INTO nilai (detail_krs_id, nilai_angka, dinilai_oleh)
SELECT dk.id, 40 + (dk.id % 60), mk.dosen_id
FROM detail_krs dk
JOIN krs k ON k.id = dk.krs_id
JOIN mahasiswa m ON m.id = k.mahasiswa_id AND m.nim LIKE '9%'
JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id;
COMMIT;

-- Perbarui statistik agar query planner memakai jumlah baris terbaru
ANALYZE;

-- Cek jumlah baris yang dipakai saat pengujian (catat di laporan)
SELECT 'mahasiswa' AS tabel, COUNT(*) FROM mahasiswa
UNION ALL SELECT 'krs', COUNT(*) FROM krs
UNION ALL SELECT 'detail_krs', COUNT(*) FROM detail_krs
UNION ALL SELECT 'nilai', COUNT(*) FROM nilai;

-- (Ulangi TP-01 s.d. TP-05 dengan NIM '9000000123', lalu catat hasilnya.)

-- D0-CLEANUP | Menghapus data volume (urutan anak -> induk)
BEGIN;
DELETE FROM nilai
WHERE detail_krs_id IN (SELECT dk.id FROM detail_krs dk JOIN krs k ON k.id = dk.krs_id
                        JOIN mahasiswa m ON m.id = k.mahasiswa_id WHERE m.nim LIKE '9%');
DELETE FROM detail_krs
WHERE krs_id IN (SELECT k.id FROM krs k JOIN mahasiswa m ON m.id = k.mahasiswa_id
                 WHERE m.nim LIKE '9%');
DELETE FROM krs
WHERE mahasiswa_id IN (SELECT id FROM mahasiswa WHERE nim LIKE '9%');
DELETE FROM mahasiswa WHERE nim LIKE '9%';
DELETE FROM users WHERE email LIKE 'perf%@academia.test';
COMMIT;
ANALYZE;
```

---

## 21. Database Integrity and Security

### 21.1 Integritas

| Jenis | Penerapan |
|---|---|
| **Entity integrity** | Setiap tabel memiliki PK `id` (NOT NULL + unik otomatis); alternate key bisnis dijaga UNIQUE |
| **Referential integrity** | 9 FK dengan `ON DELETE RESTRICT` / `ON UPDATE RESTRICT`; tidak ada orphan record (diuji TI-13) |
| **Domain integrity** | Tipe data tepat (`SMALLINT`, `NUMERIC(5,2)`, `BOOLEAN`, `TIMESTAMPTZ`), NOT NULL, CHECK rentang/format/enumerasi |
| **Unique constraints** | 9 constraint UNIQUE (§10.2), termasuk komposit untuk BR-008 dan BR-016 |
| **Konsistensi transaksi** | Operasi multi-tabel memakai `BEGIN … COMMIT/ROLLBACK` (§18) |

### 21.2 Keamanan

| Aspek | Penerapan |
|---|---|
| **Password hash** | Hanya hash bcrypt di `users.password_hash`; tidak ada kolom password teks. `ck_users_hash_len` mencegah teks pendek tersimpan. Hash tidak pernah dipilih ke response API (query profil tidak menyertakan kolom ini). |
| **Parameterized query** | Setiap nilai dari pengguna dikirim sebagai parameter `pg` (`$1, $2, …`). Contoh pola ada di §14 dan §18.4. |
| **Pencegahan SQL injection** | Parameter (di atas) + whitelist untuk nama kolom `ORDER BY` + validasi tipe sebelum query. Tidak ada penggabungan string input ke SQL. |
| **Proteksi kredensial database** | Koneksi lewat environment variable (mis. `DATABASE_URL`) di `.env.local` yang masuk `.gitignore`; `.env.example` tanpa nilai rahasia. Kredensial hanya dipakai kode server, tidak pernah memakai prefiks `NEXT_PUBLIC_`. Skrip SQL di repository tidak berisi password database. |
| **Pesan error** | Kode error PostgreSQL (`23505`, `23503`, `23514`, `23502`) dipetakan backend ke HTTP 400/409 dengan pesan ramah; detail teknis (nama constraint, tabel) hanya di log server. |
| **Least privilege** | Aplikasi memakai role khusus, bukan superuser `postgres` (contoh di bawah). |
| **Peran pgAdmin** | pgAdmin adalah alat pengembang/DBA untuk membuat, mengelola, dan menguji database. pgAdmin **tidak** diakses pengguna aplikasi; Admin, Dosen, dan Mahasiswa hanya berinteraksi lewat aplikasi web. |

Contoh role aplikasi dengan hak minimum (jalankan sebagai superuser di `academia_db`; ganti placeholder dengan password kuat dan simpan hanya di `.env.local`):

```sql
CREATE ROLE academia_app LOGIN PASSWORD 'GANTI_DENGAN_PASSWORD_KUAT';

GRANT CONNECT ON DATABASE academia_db TO academia_app;
GRANT USAGE ON SCHEMA public TO academia_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO academia_app;

-- PostgreSQL < 15: cabut hak CREATE bawaan di schema public
-- REVOKE CREATE ON SCHEMA public FROM PUBLIC;
```

Role ini dapat membaca dan menulis data (termasuk melalui kolom IDENTITY, function, dan view), tetapi tidak dapat membuat, mengubah, atau menghapus tabel. Struktur database tetap dikelola melalui pgAdmin dengan akun pemilik database.

---

## 22. Database Implementation Structure

```text
siakad-kelompok-1/
│
├── database/
│   ├── schema.sql      -- DDL: reset, tabel, constraint, function, trigger, view
│   ├── indexes.sql     -- Index tambahan
│   ├── seed.sql        -- Data dummy (hash bcrypt, tanpa kredensial DB)
│   ├── queries.sql     -- Contoh DML, JOIN, laporan, transaksi KRS, proses KRS & nilai
│   └── testing.sql     -- 4 kategori database testing + data volume opsional
│
├── app/                -- Halaman dan Route Handlers Next.js (di luar dokumen ini)
├── components/
├── lib/                -- Termasuk modul koneksi pg Pool dan modul query SQL
├── .env.example        -- Contoh variabel lingkungan tanpa nilai rahasia
└── README.md           -- Cara setup, urutan skrip, akun demo
```

| File | Tanggung jawab | Kapan dijalankan |
|---|---|---|
| `schema.sql` | Membangun ulang seluruh struktur dari nol (DROP lalu CREATE) | Setup awal / reset |
| `indexes.sql` | Index tambahan, dipisah agar mudah diuji sebelum/sesudah index | Setelah `schema.sql` |
| `seed.sql` | Mengisi data demo secara deterministik; dapat diulang | Setelah `indexes.sql` |
| `queries.sql` | Referensi query untuk backend dan bahan laporan | Per blok, kapan saja setelah seed |
| `testing.sql` | Pengujian database sesuai panduan | Per blok setelah seed |

**Membangun ulang database:** jalankan `schema.sql` → `indexes.sql` → `seed.sql` pada `academia_db`. Tidak ada langkah manual lain.

Isi kelima file identik dengan blok SQL pada dokumen ini: `schema.sql` (§13.4), `indexes.sql` (§19.2), `seed.sql` (§15.4), `queries.sql` (gabungan bagian A–E pada §14, §16, §17, §18.5, §18.6, berurutan), dan `testing.sql` (§20.7).

---

## 23. Consistency with PRD

### 23.1 Dukungan Functional Requirements

| Modul PRD | FR | Tabel/objek pendukung | Query acuan |
|---|---|---|---|
| Authentication | FR-001–FR-008 | `users` | login: `SELECT id, password_hash, role, is_active FROM users WHERE email = $1` |
| Dashboard | FR-009–FR-011 | Semua tabel, `v_khs` | R-12, J-07, J-03 |
| Akun pengguna | FR-012–FR-013 | `users` | `UPDATE users SET is_active = $2 WHERE id = $1` |
| Mahasiswa | FR-014–FR-020 | `mahasiswa`, `users` | A1–A4, A6, J-01 |
| Dosen | FR-021–FR-025 | `dosen`, `users`, `mata_kuliah` | pola A1–A4 |
| Mata kuliah | FR-026–FR-030 | `mata_kuliah`, `dosen` | A5, J-02, J-07 |
| KRS | FR-031–FR-040 | `krs`, `detail_krs`, `mata_kuliah` | J-03, J-04, D1, E1–E3 |
| Nilai | FR-041–FR-048 | `nilai`, `detail_krs`, `krs`, function konversi, `v_khs` | J-05, J-06, E4–E6, R-09, R-10 |
| Laporan | FR-049–FR-054 | Semua tabel, `v_khs` | R-01–R-11 |
| Profile | FR-055 | `users`, `mahasiswa`, `dosen` | J-01 |

### 23.2 Pemeriksaan Silang

| Pemeriksaan | Hasil |
|---|---|
| Semua entitas mendukung FR | Ya — §23.1; tidak ada tabel tanpa FR |
| Semua BR memiliki implementasi | Ya — BR-001–BR-023 dipetakan di §12 dan §10.4 |
| Semua role didukung | Ya — `users.role` + `mahasiswa.user_id` / `dosen.user_id`; Admin hanya di `users` |
| Alur KRS didukung | Ya — status + CHECK konsistensi + update bersyarat + transaksi |
| Pengelolaan nilai | Ya — `nilai` 1:0..1 ke `detail_krs`; otorisasi pengampu di query |
| Laporan via query | Ya — R-01–R-12 |
| Tidak ada atribut tanpa tujuan | Ya — setiap kolom dirujuk FR/BR atau jejak waktu |
| Tidak ada relasi bertentangan dengan PRD | Ya — kardinalitas mengikuti PRD §13.2 |

### 23.3 Perbedaan terhadap PRD dan Solusinya

| Butir PRD | Rancangan ini | Alasan / tindak lanjut |
|---|---|---|
| §13.1 mencantumkan `nilai_huruf` di Nilai | Dihitung `fn_nilai_huruf()` | 3NF; PRD membolehkan opsi ini. Tidak ada perubahan API (response tetap memuat `nilaiHuruf`). |
| §13.1 opsi kolom total SKS KRS | Dihitung `SUM` | Menghindari data turunan yang dapat tidak sinkron |
| §13.5 "Admin 1–2 akun" | 1 akun admin | Cukup untuk demo; akun kedua dapat ditambah via INSERT |
| FR-004 sesi | Tidak ada tabel sesi | Sesuai PRD (token di cookie); bila berubah ke sesi server, tambah tabel `sessions` |
| BR-012, BR-013, BR-017, BR-019, BR-020 | Ditegakkan backend/transaksi, bukan constraint | Aturan lintas tabel tidak boleh memakai CHECK (§10.4); konsistensi dapat diaudit dengan TI-14 |
| PRD §14 memakai ID TV-01–TV-12, TI-01–TI-11, TQ-01–TQ-08 | Penomoran diperluas (TV-01–TV-15, TI-01–TI-14, TQ-01–TQ-09) | Tambahan dari brief schema (role tidak valid, orphan records, mahasiswa belum KRS). **PRD §14 dan §19 (RTM) perlu disesuaikan** dengan penomoran baru. |

---

## 24. Assumptions and Open Questions

### 24.1 Asumsi yang Dipakai Rancangan

Semua asumsi berasal dari PRD §20.1 dan **bukan** ketentuan resmi dosen.

| ID PRD | Asumsi | Lokasi di database | Dampak bila berubah |
|---|---|---|---|
| A-001 | Program studi berupa teks | `mahasiswa.program_studi` | Tambah tabel `program_studi` + FK |
| A-002 | Format tahun akademik `YYYY/YYYY`, periode aktif dari konfigurasi | `krs.tahun_akademik`, `ck_krs_tahun_*` | Tambah tabel `periode_akademik` |
| A-003 | Semester GANJIL/GENAP, tanpa semester pendek | `ck_krs_semester` | Ubah CHECK |
| A-004 | Persetujuan KRS oleh Admin | `krs.diproses_oleh` → `users` | Bila oleh dosen PA: tambah `mahasiswa.dosen_pa_id` |
| A-005 | SKS 1–6 | `ck_mata_kuliah_sks`, `ck_detail_krs_sks` | Ubah CHECK |
| A-006 | Semester kurikulum 1–8; angkatan 2000–2100 | `ck_mata_kuliah_semester`, `ck_mahasiswa_angkatan` | Ubah CHECK |
| A-007 | Maksimum 24 SKS per KRS | Konstanta backend / transaksi | Ubah konstanta; bila bergantung IP, hitung dari `v_khs` |
| A-008 | Semua MK terbuka untuk semua prodi, tanpa prasyarat | — | Tambah tabel prasyarat / relasi MK–prodi |
| A-009, A-022 | Satu MK satu dosen; dosen boleh > 1 MK | `mata_kuliah.dosen_id` | Bila tim pengajar: tabel penghubung `pengampu` |
| A-010 | Konversi nilai (A ≥ 85, …, E < 40) | `fn_nilai_huruf`, `fn_nilai_bobot` | Ubah function (satu tempat) |
| A-016 | Status mahasiswa AKTIF/CUTI/LULUS/NONAKTIF | `ck_mahasiswa_status` | Ubah CHECK |
| A-017 | SKS historis disalin ke detail | `detail_krs.sks_diambil` | Bila tidak diperlukan, kolom dapat dihapus dan SKS diambil dari `mata_kuliah` |
| A-019 | Penghapusan RESTRICT | Semua FK | Ubah kebijakan FK / soft delete |
| A-020 | NIM 8–12 digit; NIDN 10 digit | `ck_mahasiswa_nim`, `ck_dosen_nidn` | Ubah pola CHECK |
| A-021 | Tanpa kapasitas MK | — | Tambah `mata_kuliah.kapasitas` + validasi di transaksi |

Asumsi khusus dokumen ini:

| ID | Asumsi |
|---|---|
| AS-01 | Seluruh waktu disimpan sebagai `TIMESTAMPTZ`; tampilan WITA diatur aplikasi. |
| AS-02 | Format kode MK: 2–4 huruf kapital + 3–4 angka (`INF301`). |
| AS-03 | Seed memakai periode 2025/2026 GENAP (lalu) dan 2026/2027 GANJIL (aktif), sesuai tanggal dokumen. |
| AS-04 | Semester kurikulum mahasiswa pada seed = (tahun awal periode − angkatan) × 2 + 1 (GANJIL) / + 2 (GENAP). Aturan ini hanya untuk membuat data dummy, bukan aturan sistem. |

### 24.2 Open Questions

| ID | Pertanyaan | Ditujukan kepada |
|---|---|---|
| OQ-S01 | Apakah "4–6 tabel" adalah batas minimum atau batas atas? Rancangan memakai 7 tabel. | Dosen / PDF |
| OQ-S02 | Apakah program studi perlu tabel sendiri? (PRD OQ-008) | Dosen / tim |
| OQ-S03 | Berapa batas maksimum SKS dan apakah bergantung IP? (PRD OQ-004) | Dosen |
| OQ-S04 | Tabel konversi nilai mana yang resmi? (PRD OQ-005) | Dosen |
| OQ-S05 | Siapa yang menyetujui KRS? (PRD OQ-003) | Dosen |
| OQ-S06 | Kebijakan penghapusan data akademik: RESTRICT, soft delete, atau CASCADE? (PRD OQ-010) | Dosen / tim |
| OQ-S07 | Apakah view, function, dan trigger diperbolehkan atau justru diwajibkan? (PRD OQ-011) | Dosen / PDF |
| OQ-S08 | Bagaimana format dokumentasi hasil pengujian (kolom, bukti screenshot)? (PRD OQ-012) | Dosen / PDF |
| OQ-S09 | Format resmi tahun akademik dan semester (mis. "2026/2027 Ganjil" vs kode "20261")? | Dosen / tim |
| OQ-S10 | Aturan pengambilan MK: boleh mengambil MK semester lain? Ada prasyarat? (PRD OQ-014) | Dosen |

---

## 25. Final Validation

Seluruh skrip pada dokumen ini telah dijalankan berurutan pada database PostgreSQL 16 yang kosong (`schema.sql` → `indexes.sql` → `seed.sql` → `queries.sql` → `testing.sql`). Hasilnya: struktur dan seed terbentuk tanpa error; error yang muncul hanya pada skenario yang memang dirancang gagal (D2, D3, dan test validasi/integritas); data kembali ke kondisi seed setelah blok pembersihan. Verifikasi ini hanya memastikan skrip **dapat dijalankan**. Kolom Actual Result dan Status pengujian (§20) tetap harus diisi kelompok dari eksekusi di pgAdmin masing-masing.

| No | Pemeriksaan | Hasil | Keterangan |
|---|---|---|---|
| 1 | Validitas struktur tabel | ✔ | 7 tabel tercipta tanpa error |
| 2 | Konsistensi PK dan FK | ✔ | Semua PK `BIGINT IDENTITY`; semua FK `BIGINT`; 9 FK RESTRICT |
| 3 | Ketepatan kardinalitas ERD | ✔ | Sesuai §6.1 dan constraint (UNIQUE pada `user_id`, `detail_krs_id`) |
| 4 | Normalisasi 1NF–3NF | ✔ | §11; tidak ada atribut turunan yang disimpan |
| 5 | Konsistensi tipe data | ✔ | FK bertipe sama dengan referensi; nilai `NUMERIC(5,2)` |
| 6 | Validitas constraint | ✔ | Seluruh CHECK hanya membaca baris sendiri; diuji TV-xx |
| 7 | Urutan eksekusi SQL | ✔ | Mengikuti dependensi FK; reset dapat diulang |
| 8 | Validitas query JOIN | ✔ | J-01–J-07 berjalan dan menghasilkan baris sesuai §16 |
| 9 | Validitas transaksi KRS | ✔ | D1 COMMIT; D2 dan D3 ROLLBACK tanpa sisa data |
| 10 | Kesesuaian business rules | ✔ | §12, §10.4 |
| 11 | Dukungan empat jenis database testing | ✔ | 15 + 14 + 9 + 5 test case, plus data volume opsional |
| 12 | Kompatibilitas PostgreSQL | ✔ | Tanpa sintaks MySQL/SQLite; butuh PostgreSQL ≥ 12 |
| 13 | Konsistensi dengan PRD | ✔ dengan catatan | Perbedaan dijelaskan di §23.3 (penomoran test PRD perlu diselaraskan) |

**Ketidaksesuaian yang masih terbuka:**
1. PDF dosen belum diverifikasi langsung (§1.1).
2. Jumlah tabel 7 vs "sekitar 4–6" (OQ-S01).
3. Penomoran test case PRD §14/§19 perlu diperbarui mengikuti dokumen ini.

---

*Akhir dokumen — `schema.md` v1.0 (Draft). Dokumen berikutnya: `design.md`.*
