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
