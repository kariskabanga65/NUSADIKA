import bcrypt from 'bcryptjs';
import { query } from '@/lib/db/pool';
import { withTransaction } from '@/lib/db/transaction';
import { konflik, tidakDitemukan } from '@/lib/api/params';
import { cekDuplikat, cekEmailUser, petakanDuplikat } from './_umum';

export const SORT_MAHASISWA = { nim: 'm.nim', nama: 'm.nama', angkatan: 'm.angkatan' };

const keObjek = (r) => ({
  id: r.id,
  nim: r.nim,
  nama: r.nama,
  programStudi: r.program_studi,
  angkatan: r.angkatan,
  status: r.status,
  ...(r.email !== undefined && { email: r.email }),
  ...(r.is_active !== undefined && { akunAktif: r.is_active }),
});

// Pola query A6 (database/queries.sql). Parameter NULL = filter tidak aktif.
export async function daftarMahasiswa({ q, programStudi, angkatan, status, sort = 'nim', order = 'asc', limit, offset }) {
  const kolom = SORT_MAHASISWA[sort] ?? SORT_MAHASISWA.nim;
  const arah = order === 'desc' ? 'DESC' : 'ASC';
  const { rows } = await query(
    `SELECT m.id, m.nim, m.nama, m.program_studi, m.angkatan, m.status, u.email,
            COUNT(*) OVER () AS total_data
       FROM mahasiswa m
       JOIN users u ON u.id = m.user_id
      WHERE ($1::TEXT IS NULL OR m.nama ILIKE '%' || $1 || '%' OR m.nim LIKE $1 || '%')
        AND ($2::TEXT IS NULL OR m.program_studi = $2)
        AND ($3::SMALLINT IS NULL OR m.angkatan = $3)
        AND ($4::TEXT IS NULL OR m.status = $4)
      ORDER BY ${kolom} ${arah}, m.id
      LIMIT $5 OFFSET $6`,
    [q || null, programStudi || null, angkatan ?? null, status || null, limit, offset],
  );
  return { data: rows.map(keObjek), total: rows[0]?.total_data ?? 0 };
}

export async function opsiAngkatan() {
  const { rows } = await query('SELECT DISTINCT angkatan FROM mahasiswa ORDER BY angkatan DESC');
  return rows.map((r) => r.angkatan);
}

// Profil + ringkasan: jumlah KRS, SKS lulus, IPK (pola R-10; SKS lulus = huruf selain E).
export async function detailMahasiswa(id) {
  const { rows } = await query(
    `SELECT m.id, m.nim, m.nama, m.program_studi, m.angkatan, m.status, u.email, u.is_active,
            (SELECT COUNT(*) FROM krs k WHERE k.mahasiswa_id = m.id) AS jumlah_krs,
            r.sks_dinilai, r.sks_lulus, r.ipk
       FROM mahasiswa m
       JOIN users u ON u.id = m.user_id
       LEFT JOIN LATERAL (
            SELECT SUM(dk.sks_diambil) AS sks_dinilai,
                   SUM(dk.sks_diambil) FILTER (WHERE fn_nilai_huruf(n.nilai_angka) <> 'E') AS sks_lulus,
                   ROUND(SUM(fn_nilai_bobot(n.nilai_angka) * dk.sks_diambil) / NULLIF(SUM(dk.sks_diambil), 0), 2) AS ipk
              FROM krs k
              JOIN detail_krs dk ON dk.krs_id = k.id
              JOIN nilai n       ON n.detail_krs_id = dk.id
             WHERE k.mahasiswa_id = m.id AND k.status = 'DISETUJUI'
       ) r ON TRUE
      WHERE m.id = $1`,
    [id],
  );
  const r = rows[0];
  if (!r) return null;
  return {
    ...keObjek(r),
    ringkasan: {
      jumlahKrs: r.jumlah_krs,
      sksLulus: r.sks_lulus === null ? 0 : Number(r.sks_lulus),
      ipk: r.ipk === null ? null : Number(r.ipk),
    },
  };
}

// Pola J-03: riwayat KRS beserta jumlah MK dan total SKS.
export async function riwayatKrsMahasiswa(id) {
  const { rows } = await query(
    `SELECT k.id, k.tahun_akademik, k.semester_akademik, k.status, k.tanggal_pengajuan,
            COUNT(dk.id) AS jumlah_mk, COALESCE(SUM(dk.sks_diambil), 0) AS total_sks
       FROM krs k
       LEFT JOIN detail_krs dk ON dk.krs_id = k.id
      WHERE k.mahasiswa_id = $1
      GROUP BY k.id
      ORDER BY k.tahun_akademik DESC, k.semester_akademik DESC`,
    [id],
  );
  return rows.map((r) => ({
    id: r.id,
    tahunAkademik: r.tahun_akademik,
    semester: r.semester_akademik,
    status: r.status,
    tanggalPengajuan: r.tanggal_pengajuan,
    jumlahMk: r.jumlah_mk,
    totalSks: Number(r.total_sks),
  }));
}

// Pola J-05: nilai pada KRS yang disetujui; MK tanpa nilai tetap tampil.
export async function nilaiMahasiswa(id) {
  const { rows } = await query(
    `SELECT dk.id, k.tahun_akademik, k.semester_akademik, mk.kode, mk.nama, dk.sks_diambil,
            n.nilai_angka, fn_nilai_huruf(n.nilai_angka) AS huruf
       FROM krs k
       JOIN detail_krs dk  ON dk.krs_id = k.id
       JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
       LEFT JOIN nilai n   ON n.detail_krs_id = dk.id
      WHERE k.mahasiswa_id = $1 AND k.status = 'DISETUJUI'
      ORDER BY k.tahun_akademik DESC, k.semester_akademik DESC, mk.kode`,
    [id],
  );
  return rows.map((r) => ({
    id: r.id,
    tahunAkademik: r.tahun_akademik,
    semester: r.semester_akademik,
    kode: r.kode,
    nama: r.nama,
    sks: r.sks_diambil,
    angka: r.nilai_angka === null ? null : Number(r.nilai_angka),
    huruf: r.huruf,
  }));
}

const cekNim = (nim, kecualiId = null) => ({
  field: 'nim',
  sql: 'SELECT 1 FROM mahasiswa WHERE nim = $1 AND ($2::BIGINT IS NULL OR id <> $2)',
  params: [nim, kecualiId],
  pesan: 'NIM sudah terdaftar.',
});

// Akun dan data mahasiswa dibuat dalam satu transaksi (FR-016 AC-3).
export async function tambahMahasiswa(data) {
  const hash = await bcrypt.hash(data.password, 10);
  return petakanDuplikat(() =>
    withTransaction(async (db) => {
      await cekDuplikat(db, [cekNim(data.nim), cekEmailUser(data.email)]);
      const akun = await db.query(
        `INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'MAHASISWA') RETURNING id`,
        [data.email, hash],
      );
      const { rows } = await db.query(
        `INSERT INTO mahasiswa (user_id, nim, nama, program_studi, angkatan, status)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, nim, nama, program_studi, angkatan, status`,
        [akun.rows[0].id, data.nim, data.nama, data.programStudi, data.angkatan, data.status],
      );
      return { ...keObjek(rows[0]), email: data.email };
    }),
  );
}

// Email juga diperbarui di akun dalam transaksi yang sama (PRD #11).
export async function ubahMahasiswa(id, data) {
  return petakanDuplikat(() =>
    withTransaction(async (db) => {
      const lama = await db.query('SELECT user_id FROM mahasiswa WHERE id = $1 FOR UPDATE', [id]);
      if (!lama.rowCount) throw tidakDitemukan('Mahasiswa tidak ditemukan.');
      const userId = lama.rows[0].user_id;
      await cekDuplikat(db, [cekNim(data.nim, id), cekEmailUser(data.email, userId)]);
      const { rows } = await db.query(
        `UPDATE mahasiswa
            SET nim = $2, nama = $3, program_studi = $4, angkatan = $5, status = $6
          WHERE id = $1
          RETURNING id, nim, nama, program_studi, angkatan, status`,
        [id, data.nim, data.nama, data.programStudi, data.angkatan, data.status],
      );
      await db.query('UPDATE users SET email = $2 WHERE id = $1 AND email <> $2', [userId, data.email]);
      return { ...keObjek(rows[0]), email: data.email };
    }),
  );
}

// Mahasiswa yang punya KRS tidak dapat dihapus (FR-018, BR-014).
export async function hapusMahasiswa(id) {
  return withTransaction(async (db) => {
    const lama = await db.query('SELECT user_id, nama, nim FROM mahasiswa WHERE id = $1 FOR UPDATE', [id]);
    if (!lama.rowCount) throw tidakDitemukan('Mahasiswa tidak ditemukan.');
    const krs = await db.query('SELECT 1 FROM krs WHERE mahasiswa_id = $1 LIMIT 1', [id]);
    if (krs.rowCount) throw konflik('Mahasiswa memiliki riwayat KRS; ubah status menjadi Nonaktif.');
    await db.query('DELETE FROM mahasiswa WHERE id = $1', [id]);
    await db.query('DELETE FROM users WHERE id = $1', [lama.rows[0].user_id]);
    return { id, nama: lama.rows[0].nama, nim: lama.rows[0].nim };
  });
}
