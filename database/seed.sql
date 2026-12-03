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
