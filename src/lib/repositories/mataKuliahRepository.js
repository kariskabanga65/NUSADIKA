import { query } from '@/lib/db/pool';
import { konflik, tidakDitemukan, tidakValid } from '@/lib/api/params';
import { petakanDuplikat } from './_umum';

export const SORT_MATA_KULIAH = { kode: 'mk.kode', nama: 'mk.nama', sks: 'mk.sks', semester: 'mk.semester' };

const keObjek = (r) => ({
  id: r.id,
  kode: r.kode,
  nama: r.nama,
  sks: r.sks,
  semester: r.semester,
  dosen: { id: r.dosen_id, nama: r.nama_dosen },
});

// Pola J-02: nama dosen pengampu melalui JOIN (FR-026).
export async function daftarMataKuliah({ q, semester, dosenId, sort = 'kode', order = 'asc', limit, offset }) {
  const kolom = SORT_MATA_KULIAH[sort] ?? SORT_MATA_KULIAH.kode;
  const arah = order === 'desc' ? 'DESC' : 'ASC';
  const { rows } = await query(
    `SELECT mk.id, mk.kode, mk.nama, mk.sks, mk.semester, mk.dosen_id, d.nama AS nama_dosen,
            COUNT(*) OVER () AS total_data
       FROM mata_kuliah mk
       JOIN dosen d ON d.id = mk.dosen_id
      WHERE ($1::TEXT IS NULL OR mk.kode ILIKE $1 || '%' OR mk.nama ILIKE '%' || $1 || '%')
        AND ($2::SMALLINT IS NULL OR mk.semester = $2)
        AND ($3::BIGINT IS NULL OR mk.dosen_id = $3)
      ORDER BY ${kolom} ${arah}, mk.id
      LIMIT $4 OFFSET $5`,
    [q || null, semester ?? null, dosenId ?? null, limit, offset],
  );
  return { data: rows.map(keObjek), total: rows[0]?.total_data ?? 0 };
}

export async function detailMataKuliah(id) {
  const { rows } = await query(
    `SELECT mk.id, mk.kode, mk.nama, mk.sks, mk.semester, mk.dosen_id, d.nama AS nama_dosen
       FROM mata_kuliah mk JOIN dosen d ON d.id = mk.dosen_id
      WHERE mk.id = $1`,
    [id],
  );
  return rows[0] ? keObjek(rows[0]) : null;
}

// Pola J-07: MK yang diampu dosen + peserta (KRS DISETUJUI) pada periode tertentu (FR-030).
export async function mataKuliahDiampu(dosenId, { tahunAkademik, semester }) {
  const { rows } = await query(
    `SELECT mk.id, mk.kode, mk.nama, mk.sks, mk.semester,
            COUNT(k.id) AS jumlah_peserta,
            COUNT(n.id) AS sudah_dinilai
       FROM mata_kuliah mk
       LEFT JOIN detail_krs dk ON dk.mata_kuliah_id = mk.id
       LEFT JOIN krs k         ON k.id = dk.krs_id
                              AND k.status = 'DISETUJUI'
                              AND k.tahun_akademik = $2
                              AND k.semester_akademik = $3
       LEFT JOIN nilai n       ON n.detail_krs_id = dk.id AND k.id IS NOT NULL
      WHERE mk.dosen_id = $1
      GROUP BY mk.id
      ORDER BY mk.semester, mk.kode`,
    [dosenId, tahunAkademik, semester],
  );
  return rows.map((r) => ({
    id: r.id,
    kode: r.kode,
    nama: r.nama,
    sks: r.sks,
    semester: r.semester,
    jumlahPeserta: r.jumlah_peserta,
    sudahDinilai: r.sudah_dinilai,
  }));
}

// ID mata kuliah yang ada di KRS mahasiswa pada periode tertentu (label "Ada di KRS Anda").
export async function mataKuliahDiKrs(mahasiswaId, { tahunAkademik, semester }) {
  const { rows } = await query(
    `SELECT dk.mata_kuliah_id
       FROM krs k JOIN detail_krs dk ON dk.krs_id = k.id
      WHERE k.mahasiswa_id = $1 AND k.tahun_akademik = $2 AND k.semester_akademik = $3`,
    [mahasiswaId, tahunAkademik, semester],
  );
  return rows.map((r) => r.mata_kuliah_id);
}

async function cekDosenAda(dosenId) {
  const { rowCount } = await query('SELECT 1 FROM dosen WHERE id = $1', [dosenId]);
  if (!rowCount) throw tidakValid({ dosenId: 'Dosen pengampu tidak ditemukan.' });
}

async function cekKode(kode, kecualiId = null) {
  const { rowCount } = await query(
    'SELECT 1 FROM mata_kuliah WHERE kode = $1 AND ($2::BIGINT IS NULL OR id <> $2)',
    [kode, kecualiId],
  );
  if (rowCount) throw konflik('Kode mata kuliah sudah digunakan.', { kode: 'Kode mata kuliah sudah digunakan.' });
}

export async function tambahMataKuliah(data) {
  await cekDosenAda(data.dosenId);
  await cekKode(data.kode);
  const { rows } = await petakanDuplikat(() =>
    query(
      `INSERT INTO mata_kuliah (kode, nama, sks, semester, dosen_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [data.kode, data.nama, data.sks, data.semester, data.dosenId],
    ),
  );
  return detailMataKuliah(rows[0].id);
}

export async function ubahMataKuliah(id, data) {
  if (!(await detailMataKuliah(id))) throw tidakDitemukan('Mata kuliah tidak ditemukan.');
  await cekDosenAda(data.dosenId);
  await cekKode(data.kode, id);
  await petakanDuplikat(() =>
    query(
      `UPDATE mata_kuliah SET kode = $2, nama = $3, sks = $4, semester = $5, dosen_id = $6 WHERE id = $1`,
      [id, data.kode, data.nama, data.sks, data.semester, data.dosenId],
    ),
  );
  return detailMataKuliah(id);
}

// MK yang sudah tercantum di detail KRS tidak dapat dihapus (FR-029, BR-014).
export async function hapusMataKuliah(id) {
  const mk = await detailMataKuliah(id);
  if (!mk) throw tidakDitemukan('Mata kuliah tidak ditemukan.');
  const dipakai = await query('SELECT 1 FROM detail_krs WHERE mata_kuliah_id = $1 LIMIT 1', [id]);
  if (dipakai.rowCount) throw konflik('Mata kuliah sudah tercantum pada KRS mahasiswa dan tidak dapat dihapus.');
  try {
    await query('DELETE FROM mata_kuliah WHERE id = $1', [id]);
  } catch (error) {
    if (error?.code === '23503') throw konflik('Mata kuliah sudah tercantum pada KRS mahasiswa dan tidak dapat dihapus.');
    throw error;
  }
  return mk;
}
