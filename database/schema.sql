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
