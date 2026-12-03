// Laporan akademik (FR-049–FR-053). Read-only; semua angka dihitung dengan agregasi SQL.
// Filter selalu dikirim sebagai parameter query (FR-054 AC-1).
import { query } from '@/lib/db/pool';
import { STATUS_MAHASISWA } from '@/lib/validation/master';
import { STATUS_KRS } from './krsRepository';
import { rekapNilai } from './nilaiRepository';

const nol = (daftar) => Object.fromEntries(daftar.map((s) => [s, 0]));

// FR-049: GROUPING SETS menghasilkan rekap per prodi, per angkatan, per status,
// silang prodi × angkatan, dan total dalam satu query.
export async function laporanMahasiswa({ programStudi, angkatan, status }) {
  const { rows } = await query(
    `SELECT program_studi, angkatan, status,
            GROUPING(program_studi) AS g_prodi, GROUPING(angkatan) AS g_angkatan, GROUPING(status) AS g_status,
            COUNT(*) AS n
       FROM mahasiswa
      WHERE ($1::TEXT IS NULL OR program_studi = $1)
        AND ($2::INT IS NULL OR angkatan = $2)
        AND ($3::TEXT IS NULL OR status = $3)
      GROUP BY GROUPING SETS ((program_studi), (angkatan), (status), (program_studi, angkatan), ())`,
    [programStudi || null, angkatan ?? null, status || null],
  );
  const perProgramStudi = [];
  const perAngkatan = [];
  const perStatus = nol(STATUS_MAHASISWA);
  const silang = [];
  let total = 0;
  for (const r of rows) {
    const g = `${r.g_prodi}${r.g_angkatan}${r.g_status}`;
    if (g === '111') total = r.n;
    else if (g === '011') perProgramStudi.push({ programStudi: r.program_studi, jumlah: r.n });
    else if (g === '101') perAngkatan.push({ angkatan: r.angkatan, jumlah: r.n });
    else if (g === '110') perStatus[r.status] = r.n;
    else if (g === '001') silang.push({ programStudi: r.program_studi, angkatan: r.angkatan, jumlah: r.n });
  }
  perProgramStudi.sort((a, b) => a.programStudi.localeCompare(b.programStudi));
  perAngkatan.sort((a, b) => a.angkatan - b.angkatan);
  return { total, perProgramStudi, perAngkatan, perStatus, silang };
}

// FR-050: MK tanpa peserta tetap tampil dengan 0 (LEFT JOIN). Peserta = KRS DISETUJUI pada periode.
export async function laporanMataKuliah({ tahunAkademik, semester, semesterMk }) {
  const { rows } = await query(
    `SELECT mk.id, mk.kode, mk.nama, mk.sks, mk.semester, d.nama AS dosen,
            COUNT(k.id) AS jumlah_peserta
       FROM mata_kuliah mk
       LEFT JOIN dosen d       ON d.id = mk.dosen_id
       LEFT JOIN detail_krs dk ON dk.mata_kuliah_id = mk.id
       LEFT JOIN krs k         ON k.id = dk.krs_id AND k.status = 'DISETUJUI'
                              AND k.tahun_akademik = $1 AND k.semester_akademik = $2
      WHERE ($3::INT IS NULL OR mk.semester = $3)
      GROUP BY mk.id, d.nama
      ORDER BY mk.semester, mk.kode`,
    [tahunAkademik, semester, semesterMk ?? null],
  );
  return rows.map((r) => ({
    id: r.id,
    kode: r.kode,
    nama: r.nama,
    sks: r.sks,
    semester: r.semester,
    dosen: r.dosen,
    jumlahPeserta: r.jumlah_peserta,
  }));
}

// FR-052: jumlah KRS per status dan per prodi, rata-rata SKS per KRS (yang berisi mata kuliah).
export async function laporanKrs({ tahunAkademik, semester, programStudi }) {
  const params = [tahunAkademik, semester, programStudi || null];
  const sumber = `
    SELECT k.id, k.status, m.program_studi, COALESCE(SUM(dk.sks_diambil), 0) AS sks
      FROM krs k
      JOIN mahasiswa m        ON m.id = k.mahasiswa_id
      LEFT JOIN detail_krs dk ON dk.krs_id = k.id
     WHERE k.tahun_akademik = $1 AND k.semester_akademik = $2
       AND ($3::TEXT IS NULL OR m.program_studi = $3)
     GROUP BY k.id, m.program_studi`;
  const [status, prodi, ringkas] = await Promise.all([
    query(`SELECT status, COUNT(*) AS n FROM (${sumber}) s GROUP BY status`, params),
    query(
      `SELECT program_studi, COUNT(*) AS total,
              ${STATUS_KRS.map((s) => `COUNT(*) FILTER (WHERE status = '${s}') AS "${s}"`).join(', ')},
              ROUND(AVG(sks) FILTER (WHERE sks > 0), 2) AS rata_sks
         FROM (${sumber}) s
        GROUP BY program_studi
        ORDER BY program_studi`,
      params,
    ),
    query(
      `SELECT COUNT(*) AS total, ROUND(AVG(sks) FILTER (WHERE sks > 0), 2) AS rata_sks,
              ROUND(AVG(sks) FILTER (WHERE status = 'DISETUJUI'), 2) AS rata_sks_disetujui
         FROM (${sumber}) s`,
      params,
    ),
  ]);
  const perStatus = nol(STATUS_KRS);
  for (const r of status.rows) perStatus[r.status] = r.n;
  const angka = (v) => (v === null ? null : Number(v));
  const t = ringkas.rows[0];
  return {
    total: t.total,
    perStatus,
    perProgramStudi: prodi.rows.map((r) => ({
      programStudi: r.program_studi,
      total: r.total,
      perStatus: Object.fromEntries(STATUS_KRS.map((s) => [s, r[s]])),
      rataRataSks: angka(r.rata_sks),
    })),
    rataRataSks: angka(t.rata_sks),
    rataRataSksDisetujui: angka(t.rata_sks_disetujui),
  };
}

// Satu pintu untuk API dan halaman. dosenId membatasi laporan nilai pada MK yang diampu (FR-053 AC-1).
export async function jalankanLaporan(jenis, filter, { dosenId } = {}) {
  if (jenis === 'mahasiswa') return laporanMahasiswa(filter);
  if (jenis === 'mata-kuliah') return laporanMataKuliah(filter);
  if (jenis === 'krs') return laporanKrs(filter);
  if (jenis === 'nilai') return rekapNilai({ ...filter, dosenId });
  return null;
}
