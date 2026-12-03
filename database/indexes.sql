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
