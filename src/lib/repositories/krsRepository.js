import { query } from '@/lib/db/pool';
import { withTransaction } from '@/lib/db/transaction';
import { ApiError } from '@/lib/api/response';
import { konflik, tidakDitemukan } from '@/lib/api/params';
import { MAKS_SKS } from '@/lib/config';

export const STATUS_KRS = ['DRAFT', 'DIAJUKAN', 'DISETUJUI', 'DITOLAK'];
const tidakValid = (pesan) => new ApiError(400, 'VALIDATION_ERROR', pesan);
const dilarang = () => new ApiError(403, 'FORBIDDEN', 'Anda tidak memiliki izin untuk tindakan ini.');

const keRingkas = (r) => ({
  id: r.id,
  mahasiswa: { id: r.mahasiswa_id, nim: r.nim, nama: r.nama, programStudi: r.program_studi },
  tahunAkademik: r.tahun_akademik,
  semester: r.semester_akademik,
  status: r.status,
  jumlahMk: r.jumlah_mk,
  totalSks: Number(r.total_sks),
  tanggalPengajuan: r.tanggal_pengajuan,
});

// Daftar KRS (FR-038). mahasiswaId diisi dari sesi untuk role Mahasiswa (BR-013).
export async function daftarKrs({ mahasiswaId, tahunAkademik, semester, status, programStudi, q, limit, offset }) {
  const { rows } = await query(
    `SELECT k.id, k.mahasiswa_id, m.nim, m.nama, m.program_studi, k.tahun_akademik, k.semester_akademik,
            k.status, k.tanggal_pengajuan,
            COUNT(dk.id) AS jumlah_mk, COALESCE(SUM(dk.sks_diambil), 0) AS total_sks,
            COUNT(*) OVER () AS total_data
       FROM krs k
       JOIN mahasiswa m        ON m.id = k.mahasiswa_id
       LEFT JOIN detail_krs dk ON dk.krs_id = k.id
      WHERE ($1::BIGINT IS NULL OR k.mahasiswa_id = $1)
        AND ($2::TEXT IS NULL OR k.tahun_akademik = $2)
        AND ($3::TEXT IS NULL OR k.semester_akademik = $3)
        AND ($4::TEXT IS NULL OR k.status = $4)
        AND ($5::TEXT IS NULL OR m.program_studi = $5)
        AND ($6::TEXT IS NULL OR m.nama ILIKE '%' || $6 || '%' OR m.nim LIKE $6 || '%')
      GROUP BY k.id, m.id
      ORDER BY k.tahun_akademik DESC, k.semester_akademik DESC,
               k.tanggal_pengajuan DESC NULLS LAST, m.nim
      LIMIT $7 OFFSET $8`,
    [mahasiswaId ?? null, tahunAkademik || null, semester || null, status || null, programStudi || null, q || null, limit, offset],
  );
  return { data: rows.map(keRingkas), total: rows[0]?.total_data ?? 0 };
}

// Hitungan per status untuk tab P-15 (pola R-05).
export async function hitungPerStatus({ tahunAkademik, semester, programStudi, q }) {
  const { rows } = await query(
    `SELECT k.status, COUNT(*) AS n
       FROM krs k JOIN mahasiswa m ON m.id = k.mahasiswa_id
      WHERE ($1::TEXT IS NULL OR k.tahun_akademik = $1)
        AND ($2::TEXT IS NULL OR k.semester_akademik = $2)
        AND ($3::TEXT IS NULL OR m.program_studi = $3)
        AND ($4::TEXT IS NULL OR m.nama ILIKE '%' || $4 || '%' OR m.nim LIKE $4 || '%')
      GROUP BY k.status`,
    [tahunAkademik || null, semester || null, programStudi || null, q || null],
  );
  const hasil = Object.fromEntries(STATUS_KRS.map((s) => [s, 0]));
  for (const r of rows) hasil[r.status] = r.n;
  return hasil;
}

export async function opsiPeriode() {
  const { rows } = await query(
    `SELECT DISTINCT tahun_akademik, semester_akademik FROM krs
      ORDER BY tahun_akademik DESC, semester_akademik DESC`,
  );
  return rows.map((r) => ({ tahunAkademik: r.tahun_akademik, semester: r.semester_akademik }));
}

// Rincian KRS (FR-035): JOIN KRS–detail–mata kuliah–dosen. dosenId membatasi baris ke MK yang diampu.
export async function detailKrs(id, { dosenId } = {}) {
  const { rows } = await query(
    `SELECT k.*, m.nim, m.nama, m.program_studi, m.angkatan, m.status AS status_mahasiswa,
            u.email AS diproses_oleh_email
       FROM krs k
       JOIN mahasiswa m  ON m.id = k.mahasiswa_id
       LEFT JOIN users u ON u.id = k.diproses_oleh
      WHERE k.id = $1`,
    [id],
  );
  const r = rows[0];
  if (!r) return null;
  const detail = await query(
    `SELECT dk.id, dk.sks_diambil, mk.id AS mk_id, mk.kode, mk.nama, mk.semester, d.id AS dosen_id, d.nama AS nama_dosen
       FROM detail_krs dk
       JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
       JOIN dosen d        ON d.id = mk.dosen_id
      WHERE dk.krs_id = $1 AND ($2::BIGINT IS NULL OR mk.dosen_id = $2)
      ORDER BY mk.semester, mk.kode`,
    [id, dosenId ?? null],
  );
  const baris = detail.rows.map((x) => ({
    id: x.id,
    sks: x.sks_diambil,
    mataKuliah: { id: x.mk_id, kode: x.kode, nama: x.nama, semester: x.semester, dosen: { id: x.dosen_id, nama: x.nama_dosen } },
  }));
  return {
    id: r.id,
    mahasiswa: { id: r.mahasiswa_id, nim: r.nim, nama: r.nama, programStudi: r.program_studi, angkatan: r.angkatan, status: r.status_mahasiswa },
    tahunAkademik: r.tahun_akademik,
    semester: r.semester_akademik,
    status: r.status,
    tanggalPengajuan: r.tanggal_pengajuan,
    catatan: r.catatan,
    diprosesOleh: r.diproses_oleh_email,
    diprosesAt: r.diproses_at,
    totalSks: baris.reduce((t, b) => t + b.sks, 0),
    detail: baris,
  };
}

export async function idKrsPeriode(mahasiswaId, { tahunAkademik, semester }) {
  const { rows } = await query(
    'SELECT id FROM krs WHERE mahasiswa_id = $1 AND tahun_akademik = $2 AND semester_akademik = $3',
    [mahasiswaId, tahunAkademik, semester],
  );
  return rows[0]?.id ?? null;
}

async function cekMahasiswaAktif(db, mahasiswaId) {
  const { rows } = await db.query('SELECT status FROM mahasiswa WHERE id = $1', [mahasiswaId]);
  if (!rows[0]) throw dilarang();
  if (rows[0].status !== 'AKTIF') {
    throw new ApiError(403, 'FORBIDDEN', 'Hanya mahasiswa berstatus Aktif yang dapat mengisi KRS.');
  }
}

// Membuat KRS DRAFT kosong periode aktif (PRD #25, BR-016, BR-020).
export async function buatKrs(mahasiswaId, { tahunAkademik, semester }) {
  return withTransaction(async (db) => {
    await cekMahasiswaAktif(db, mahasiswaId);
    const { rows } = await db.query(
      `INSERT INTO krs (mahasiswa_id, tahun_akademik, semester_akademik)
       VALUES ($1, $2, $3)
       ON CONFLICT (mahasiswa_id, tahun_akademik, semester_akademik) DO NOTHING
       RETURNING id`,
      [mahasiswaId, tahunAkademik, semester],
    );
    if (!rows[0]) {
      const ada = await db.query(
        'SELECT id FROM krs WHERE mahasiswa_id = $1 AND tahun_akademik = $2 AND semester_akademik = $3',
        [mahasiswaId, tahunAkademik, semester],
      );
      throw new ApiError(409, 'CONFLICT', 'KRS periode ini sudah ada.', { id: String(ada.rows[0].id) });
    }
    return rows[0].id;
  });
}

// Mengunci KRS milik mahasiswa dan memastikan berstatus DRAFT (§6.7.2 langkah 5).
async function kunciDraft(db, id, mahasiswaId) {
  const { rows } = await db.query('SELECT mahasiswa_id, status FROM krs WHERE id = $1 FOR UPDATE', [id]);
  if (!rows[0]) throw tidakDitemukan('KRS tidak ditemukan.');
  if (rows[0].mahasiswa_id !== mahasiswaId) throw dilarang();
  if (rows[0].status !== 'DRAFT') throw konflik('KRS hanya dapat diubah saat berstatus Draft.');
}

async function totalSks(db, id) {
  const { rows } = await db.query('SELECT COUNT(*) AS n, COALESCE(SUM(sks_diambil), 0) AS sks FROM detail_krs WHERE krs_id = $1', [id]);
  return { jumlah: rows[0].n, sks: Number(rows[0].sks) };
}

// Mengganti isi KRS DRAFT secara atomik (PRD #27, FR-033).
export async function simpanIsiKrs(id, mahasiswaId, mataKuliahIds) {
  if (new Set(mataKuliahIds).size !== mataKuliahIds.length) {
    throw tidakValid('Terdapat mata kuliah yang dipilih lebih dari satu kali.');
  }
  return withTransaction(async (db) => {
    await kunciDraft(db, id, mahasiswaId);
    await cekMahasiswaAktif(db, mahasiswaId);
    const ada = await db.query('SELECT id FROM mata_kuliah WHERE id = ANY($1::BIGINT[])', [mataKuliahIds]);
    if (ada.rowCount !== mataKuliahIds.length) throw tidakValid('Ada mata kuliah yang tidak terdaftar.');

    await db.query('DELETE FROM detail_krs WHERE krs_id = $1 AND NOT (mata_kuliah_id = ANY($2::BIGINT[]))', [id, mataKuliahIds]);
    // SKS disalin saat MK diambil (riwayat); baris yang sudah ada dipertahankan.
    await db.query(
      `INSERT INTO detail_krs (krs_id, mata_kuliah_id, sks_diambil)
       SELECT $1, mk.id, mk.sks FROM mata_kuliah mk WHERE mk.id = ANY($2::BIGINT[])
       ON CONFLICT (krs_id, mata_kuliah_id) DO NOTHING`,
      [id, mataKuliahIds],
    );
    const { sks } = await totalSks(db, id);
    if (sks > MAKS_SKS) throw tidakValid(`Total ${sks} SKS melebihi batas ${MAKS_SKS} SKS.`);
  });
}

// Transisi status (BR-015, PRD #28). Update bersyarat: 0 baris → 409.
export async function ubahStatusKrs(id, user, status, catatan) {
  return withTransaction(async (db) => {
    const { rows } = await db.query('SELECT mahasiswa_id, status FROM krs WHERE id = $1 FOR UPDATE', [id]);
    if (!rows[0]) throw tidakDitemukan('KRS tidak ditemukan.');
    const sekarang = rows[0].status;

    if (user.role === 'MAHASISWA') {
      if (rows[0].mahasiswa_id !== user.profil?.mahasiswaId) throw dilarang();
      if (status === 'DIAJUKAN') {
        if (sekarang !== 'DRAFT') throw konflik('KRS ini sudah diajukan atau statusnya berubah.');
        await cekMahasiswaAktif(db, rows[0].mahasiswa_id);
        const { jumlah, sks } = await totalSks(db, id);
        if (!jumlah) throw tidakValid('KRS kosong tidak dapat diajukan.');
        if (sks > MAKS_SKS) throw tidakValid(`Total ${sks} SKS melebihi batas ${MAKS_SKS} SKS.`);
        await db.query(`UPDATE krs SET status = 'DIAJUKAN', tanggal_pengajuan = now() WHERE id = $1 AND status = 'DRAFT'`, [id]);
      } else if (status === 'DRAFT') {
        if (sekarang !== 'DITOLAK') throw konflik('Hanya KRS yang ditolak yang dapat direvisi.');
        await db.query(`UPDATE krs SET status = 'DRAFT' WHERE id = $1 AND status = 'DITOLAK'`, [id]);
      } else {
        throw dilarang();
      }
    } else if (user.role === 'ADMIN') {
      if (status !== 'DISETUJUI' && status !== 'DITOLAK') throw dilarang();
      if (status === 'DITOLAK' && !catatan) throw new ApiError(400, 'VALIDATION_ERROR', 'Alasan penolakan wajib diisi.', { catatan: 'Alasan penolakan wajib diisi.' });
      const hasil = await db.query(
        `UPDATE krs SET status = $2, catatan = $3, diproses_oleh = $4, diproses_at = now()
          WHERE id = $1 AND status = 'DIAJUKAN'`,
        [id, status, status === 'DITOLAK' ? catatan : null, user.id],
      );
      if (!hasil.rowCount) throw konflik('KRS ini sudah diproses atau statusnya berubah.');
    } else {
      throw dilarang();
    }
  });
}
