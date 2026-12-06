import { query } from '@/lib/db/pool';
import { MAKS_SKS } from '@/lib/config';
import { STATUS_KRS } from './krsRepository';
import { mataKuliahDiampu } from './mataKuliahRepository';
import { khsMahasiswa } from './nilaiRepository';

export async function dashboardAdmin({ tahunAkademik, semester }) {
  const [hitung, perStatus, menunggu] = await Promise.all([
    query(
      `SELECT (SELECT COUNT(*) FROM mahasiswa WHERE status = 'AKTIF') AS mahasiswa_aktif,
              (SELECT COUNT(*) FROM dosen)       AS dosen,
              (SELECT COUNT(*) FROM mata_kuliah) AS mata_kuliah`,
    ),
    query(
      `SELECT status, COUNT(*) AS n FROM krs
        WHERE tahun_akademik = $1 AND semester_akademik = $2
        GROUP BY status`,
      [tahunAkademik, semester],
    ),
    query(
      `SELECT k.id, m.nim, m.nama, m.program_studi, k.tanggal_pengajuan,
              COALESCE(SUM(dk.sks_diambil), 0) AS total_sks
          FROM krs k
          JOIN mahasiswa m        ON m.id = k.mahasiswa_id
          LEFT JOIN detail_krs dk ON dk.krs_id = k.id
        WHERE k.status = 'DIAJUKAN' AND k.tahun_akademik = $1 AND k.semester_akademik = $2
        GROUP BY k.id, m.id
        ORDER BY k.tanggal_pengajuan DESC NULLS LAST
        LIMIT 5`,
      [tahunAkademik, semester],
    ),
  ]);
  const krsPerStatus = Object.fromEntries(STATUS_KRS.map((s) => [s, 0]));
  for (const r of perStatus.rows) krsPerStatus[r.status] = Number(r.n);
  const h = hitung.rows[0];
  return {
    totalMahasiswaAktif: Number(h.mahasiswa_aktif),
    totalDosen: Number(h.dosen),
    totalMataKuliah: Number(h.mata_kuliah),
    krsPerStatus,
    krsMenunggu: menunggu.rows.map((r) => ({
      id: r.id,
      nim: r.nim,
      nama: r.nama,
      programStudi: r.program_studi,
      totalSks: Number(r.total_sks),
      tanggalPengajuan: r.tanggal_pengajuan,
    })),
  };
}

export async function dashboardDosen(dosenId, periode) {
  const mataKuliah = await mataKuliahDiampu(dosenId, periode);
  const totalPeserta = mataKuliah.reduce((s, m) => s + Number(m.jumlahPeserta), 0);
  const totalDinilai = mataKuliah.reduce((s, m) => s + Number(m.sudahDinilai), 0);
  return { jumlahMataKuliah: mataKuliah.length, totalPeserta, belumDinilai: totalPeserta - totalDinilai, mataKuliah };
}

export async function dashboardMahasiswa(mahasiswaId, { tahunAkademik, semester }) {
  const [krs, khs] = await Promise.all([
    query(
      `SELECT k.id, k.status, k.catatan, COUNT(dk.id) AS jumlah_mk, COALESCE(SUM(dk.sks_diambil), 0) AS total_sks
          FROM krs k
          LEFT JOIN detail_krs dk ON dk.krs_id = k.id
        WHERE k.mahasiswa_id = $1 AND k.tahun_akademik = $2 AND k.semester_akademik = $3
        GROUP BY k.id`,
      [mahasiswaId, tahunAkademik, semester],
    ),
    khsMahasiswa(mahasiswaId),
  ]);
  const r = krs.rows[0];
  const ipPeriodeIni = khs.periode.find((p) => p.tahunAkademik === tahunAkademik && p.semester === semester)?.ip ?? null;
  // Hanya mata kuliah yang sudah bernilai; yang belum dinilai tidak boleh mendorong nilai asli keluar.
  const nilaiTerbaru = khs.periode.flatMap((p) => p.nilai).filter((n) => n.angka !== null).slice(0, 5);
  return {
    krs: r ? { id: r.id, status: r.status, catatan: r.catatan, jumlahMk: Number(r.jumlah_mk), totalSks: Number(r.total_sks) } : null,
    maksSks: MAKS_SKS,
    ipk: khs.ringkasan.ipk,
    ipPeriodeIni,
    nilaiTerbaru,
  };
}

// Mata kuliah pada KRS mahasiswa di periode aktif (apa pun statusnya), untuk beranda mahasiswa.
export async function mataKuliahPeriode(mahasiswaId, { tahunAkademik, semester }) {
  const { rows } = await query(
    `SELECT mk.id, mk.kode, mk.nama, dk.sks_diambil AS sks, d.nama AS dosen
        FROM krs k
        JOIN detail_krs dk  ON dk.krs_id = k.id
        JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
        JOIN dosen d        ON d.id = mk.dosen_id
      WHERE k.mahasiswa_id = $1 AND k.tahun_akademik = $2 AND k.semester_akademik = $3
      ORDER BY mk.kode`,
    [mahasiswaId, tahunAkademik, semester],
  );
  return rows.map((r) => ({ id: r.id, kode: r.kode, nama: r.nama, sks: Number(r.sks), dosen: r.dosen }));
}