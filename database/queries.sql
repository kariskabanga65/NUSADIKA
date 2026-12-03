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
