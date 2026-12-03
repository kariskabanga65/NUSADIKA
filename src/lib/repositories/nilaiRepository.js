import { query } from '@/lib/db/pool';
import { withTransaction } from '@/lib/db/transaction';
import { ApiError } from '@/lib/api/response';
import { tidakDitemukan } from '@/lib/api/params';
import { URUTAN_HURUF } from '@/lib/validation/nilai';

const angkaAtauNull = (v) => (v === null || v === undefined ? null : Number(v));

// Periode yang memiliki peserta (KRS DISETUJUI) untuk sebuah MK.
export async function periodeMataKuliah(mataKuliahId) {
  const { rows } = await query(
    `SELECT DISTINCT k.tahun_akademik, k.semester_akademik
       FROM detail_krs dk JOIN krs k ON k.id = dk.krs_id
      WHERE dk.mata_kuliah_id = $1 AND k.status = 'DISETUJUI'
      ORDER BY k.tahun_akademik DESC, k.semester_akademik DESC`,
    [mataKuliahId],
  );
  return rows.map((r) => ({ tahunAkademik: r.tahun_akademik, semester: r.semester_akademik }));
}

// Pola J-06 (FR-041): peserta = detail KRS pada KRS DISETUJUI, LEFT JOIN nilai.
export async function pesertaMataKuliah(mataKuliahId, { tahunAkademik, semester }) {
  const { rows } = await query(
    `SELECT dk.id AS detail_krs_id, m.id AS mahasiswa_id, m.nim, m.nama, m.program_studi,
            n.id AS nilai_id, n.nilai_angka, fn_nilai_huruf(n.nilai_angka) AS huruf, n.updated_at
       FROM detail_krs dk
       JOIN krs k       ON k.id = dk.krs_id AND k.status = 'DISETUJUI'
       JOIN mahasiswa m ON m.id = k.mahasiswa_id
       LEFT JOIN nilai n ON n.detail_krs_id = dk.id
      WHERE dk.mata_kuliah_id = $1 AND k.tahun_akademik = $2 AND k.semester_akademik = $3
      ORDER BY m.nim`,
    [mataKuliahId, tahunAkademik, semester],
  );
  const peserta = rows.map((r) => ({
    detailKrsId: r.detail_krs_id,
    mahasiswaId: r.mahasiswa_id,
    nim: r.nim,
    nama: r.nama,
    programStudi: r.program_studi,
    nilai: r.nilai_id ? { id: r.nilai_id, angka: Number(r.nilai_angka), huruf: r.huruf, updatedAt: r.updated_at } : null,
  }));
  const dinilai = peserta.filter((p) => p.nilai);
  const rata = dinilai.length ? dinilai.reduce((t, p) => t + p.nilai.angka, 0) / dinilai.length : null;
  return { peserta, ringkasan: { jumlahPeserta: peserta.length, sudahDinilai: dinilai.length, rataRata: rata } };
}

const tolak = (status, kode, pesan, fields) => new ApiError(status, kode, pesan, fields);

// Input nilai massal dalam satu transaksi (PRD #30). Kewenangan dicek di dalam query (pola E4):
// detail KRS harus milik MK yang diampu dosen sesi dan KRS-nya DISETUJUI (BR-012, BR-017).
export async function tambahNilai(dosenId, items) {
  return withTransaction(async (db) => {
    const gagal = {};
    const hasil = [];
    for (const { detailKrsId, nilaiAngka } of items) {
      const { rows } = await db.query(
        `SELECT dk.id, k.status, mk.dosen_id, n.id AS nilai_id
           FROM detail_krs dk
           JOIN krs k          ON k.id = dk.krs_id
           JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
           LEFT JOIN nilai n   ON n.detail_krs_id = dk.id
          WHERE dk.id = $1
          FOR UPDATE OF dk`,
        [detailKrsId],
      );
      const r = rows[0];
      if (!r) gagal[detailKrsId] = 'Peserta tidak ditemukan.';
      else if (r.dosen_id !== dosenId) gagal[detailKrsId] = 'Anda bukan pengampu mata kuliah ini.';
      else if (r.status !== 'DISETUJUI') gagal[detailKrsId] = 'KRS peserta belum disetujui.';
      else if (r.nilai_id) gagal[detailKrsId] = 'Nilai sudah ada; gunakan pembaruan.';
      if (gagal[detailKrsId]) continue;
      const ins = await db.query(
        `INSERT INTO nilai (detail_krs_id, nilai_angka, dinilai_oleh) VALUES ($1, $2, $3)
         RETURNING id, detail_krs_id, nilai_angka, fn_nilai_huruf(nilai_angka) AS huruf`,
        [detailKrsId, nilaiAngka, dosenId],
      );
      hasil.push(ins.rows[0]);
    }
    const n = Object.keys(gagal).length;
    if (n) {
      const pesan = Object.values(gagal);
      const status = pesan.some((p) => p.startsWith('Anda bukan') || p.startsWith('KRS')) ? 403 : pesan.some((p) => p.startsWith('Nilai sudah')) ? 409 : 404;
      throw tolak(status, status === 403 ? 'FORBIDDEN' : status === 409 ? 'CONFLICT' : 'NOT_FOUND', `${n} nilai gagal disimpan; tidak ada nilai yang tersimpan.`, gagal);
    }
    return hasil.map((r) => ({ id: r.id, detailKrsId: r.detail_krs_id, nilaiAngka: Number(r.nilai_angka), nilaiHuruf: r.huruf }));
  });
}

// Pembaruan nilai: hanya bila dosen sesi pengampu MK dan KRS DISETUJUI (pola E6).
export async function ubahNilai(dosenId, nilaiId, nilaiAngka) {
  const { rows } = await query(
    `UPDATE nilai n SET nilai_angka = $3, dinilai_oleh = $2
       FROM detail_krs dk
       JOIN krs k          ON k.id = dk.krs_id AND k.status = 'DISETUJUI'
       JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id AND mk.dosen_id = $2
      WHERE n.id = $1 AND dk.id = n.detail_krs_id
      RETURNING n.id, n.detail_krs_id, n.nilai_angka, fn_nilai_huruf(n.nilai_angka) AS huruf`,
    [nilaiId, dosenId, nilaiAngka],
  );
  if (rows[0]) {
    const r = rows[0];
    return { id: r.id, detailKrsId: r.detail_krs_id, nilaiAngka: Number(r.nilai_angka), nilaiHuruf: r.huruf };
  }
  const ada = await query('SELECT 1 FROM nilai WHERE id = $1', [nilaiId]);
  if (!ada.rowCount) throw tidakDitemukan('Nilai tidak ditemukan.');
  throw tolak(403, 'FORBIDDEN', 'Anda bukan pengampu mata kuliah ini.');
}

// KHS (FR-045/046): nilai per periode KRS DISETUJUI, IP per periode, dan IPK — agregasi SQL (pola R-09/R-10).
export async function khsMahasiswa(mahasiswaId) {
  const [baris, ip, total] = await Promise.all([
    query(
      `SELECT dk.id, k.tahun_akademik, k.semester_akademik, mk.kode, mk.nama, dk.sks_diambil,
              n.nilai_angka, fn_nilai_huruf(n.nilai_angka) AS huruf, fn_nilai_bobot(n.nilai_angka) AS bobot
         FROM krs k
         JOIN detail_krs dk  ON dk.krs_id = k.id
         JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
         LEFT JOIN nilai n   ON n.detail_krs_id = dk.id
        WHERE k.mahasiswa_id = $1 AND k.status = 'DISETUJUI'
        ORDER BY k.tahun_akademik DESC, k.semester_akademik DESC, mk.kode`,
      [mahasiswaId],
    ),
    query(
      `SELECT k.tahun_akademik, k.semester_akademik,
              SUM(dk.sks_diambil) AS sks,
              SUM(dk.sks_diambil) FILTER (WHERE n.id IS NOT NULL) AS sks_dinilai,
              ROUND(SUM(fn_nilai_bobot(n.nilai_angka) * dk.sks_diambil) FILTER (WHERE n.id IS NOT NULL)
                    / NULLIF(SUM(dk.sks_diambil) FILTER (WHERE n.id IS NOT NULL), 0), 2) AS ip
         FROM krs k
         JOIN detail_krs dk ON dk.krs_id = k.id
         LEFT JOIN nilai n  ON n.detail_krs_id = dk.id
        WHERE k.mahasiswa_id = $1 AND k.status = 'DISETUJUI'
        GROUP BY k.tahun_akademik, k.semester_akademik`,
      [mahasiswaId],
    ),
    query(
      `SELECT COUNT(n.id) AS jumlah_dinilai,
              COALESCE(SUM(dk.sks_diambil) FILTER (WHERE fn_nilai_huruf(n.nilai_angka) <> 'E'), 0) AS sks_lulus,
              ROUND(SUM(fn_nilai_bobot(n.nilai_angka) * dk.sks_diambil) / NULLIF(SUM(dk.sks_diambil) FILTER (WHERE n.id IS NOT NULL), 0), 2) AS ipk
         FROM krs k
         JOIN detail_krs dk ON dk.krs_id = k.id
         LEFT JOIN nilai n  ON n.detail_krs_id = dk.id
        WHERE k.mahasiswa_id = $1 AND k.status = 'DISETUJUI'`,
      [mahasiswaId],
    ),
  ]);
  const kunci = (t, s) => `${t}|${s}`;
  const peta = new Map();
  for (const r of ip.rows) {
    peta.set(kunci(r.tahun_akademik, r.semester_akademik), {
      tahunAkademik: r.tahun_akademik,
      semester: r.semester_akademik,
      sks: Number(r.sks),
      sksDinilai: Number(r.sks_dinilai ?? 0),
      ip: angkaAtauNull(r.ip),
      nilai: [],
    });
  }
  for (const r of baris.rows) {
    peta.get(kunci(r.tahun_akademik, r.semester_akademik))?.nilai.push({
      id: r.id,
      kode: r.kode,
      nama: r.nama,
      sks: r.sks_diambil,
      angka: angkaAtauNull(r.nilai_angka),
      huruf: r.huruf,
      bobot: angkaAtauNull(r.bobot),
    });
  }
  const periode = [...peta.values()].sort((a, b) => kunci(b.tahunAkademik, b.semester).localeCompare(kunci(a.tahunAkademik, a.semester)));
  const t = total.rows[0];
  return { periode, ringkasan: { ipk: angkaAtauNull(t.ipk), sksLulus: Number(t.sks_lulus), jumlahDinilai: t.jumlah_dinilai } };
}

// Data nilai untuk Admin (FR-048), read-only.
export async function daftarNilaiAdmin({ tahunAkademik, semester, mataKuliahId, programStudi, q, belumDinilai, limit, offset }) {
  const { rows } = await query(
    `SELECT dk.id, k.tahun_akademik, k.semester_akademik, m.id AS mahasiswa_id, m.nim, m.nama,
            mk.kode, mk.nama AS nama_mk, dk.sks_diambil,
            n.nilai_angka, fn_nilai_huruf(n.nilai_angka) AS huruf, d.nama AS dinilai_oleh,
            COUNT(*) OVER () AS total_data
       FROM detail_krs dk
       JOIN krs k          ON k.id = dk.krs_id AND k.status = 'DISETUJUI'
       JOIN mahasiswa m    ON m.id = k.mahasiswa_id
       JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
       LEFT JOIN nilai n   ON n.detail_krs_id = dk.id
       LEFT JOIN dosen d   ON d.id = n.dinilai_oleh
      WHERE ($1::TEXT IS NULL OR k.tahun_akademik = $1)
        AND ($2::TEXT IS NULL OR k.semester_akademik = $2)
        AND ($3::BIGINT IS NULL OR mk.id = $3)
        AND ($4::TEXT IS NULL OR m.program_studi = $4)
        AND ($5::TEXT IS NULL OR m.nama ILIKE '%' || $5 || '%' OR m.nim LIKE $5 || '%')
        AND ($6::BOOLEAN OR n.id IS NOT NULL)
      ORDER BY k.tahun_akademik DESC, k.semester_akademik DESC, mk.kode, m.nim
      LIMIT $7 OFFSET $8`,
    [tahunAkademik || null, semester || null, mataKuliahId ?? null, programStudi || null, q || null, Boolean(belumDinilai), limit, offset],
  );
  return {
    data: rows.map((r) => ({
      id: r.id,
      tahunAkademik: r.tahun_akademik,
      semester: r.semester_akademik,
      mahasiswa: { id: r.mahasiswa_id, nim: r.nim, nama: r.nama },
      mataKuliah: { kode: r.kode, nama: r.nama_mk },
      sks: r.sks_diambil,
      angka: angkaAtauNull(r.nilai_angka),
      huruf: r.huruf,
      dinilaiOleh: r.dinilai_oleh,
    })),
    total: rows[0]?.total_data ?? 0,
  };
}

// Rekap nilai per MK (FR-047, FR-053): COUNT, AVG, MIN, MAX, distribusi huruf.
export async function rekapNilai({ dosenId, mataKuliahId, tahunAkademik, semester }) {
  const { rows } = await query(
    `SELECT mk.id, mk.kode, mk.nama, mk.sks,
            COUNT(k.id)                       AS peserta,
            COUNT(n.id)                       AS dinilai,
            ROUND(AVG(n.nilai_angka), 2)      AS rata,
            MIN(n.nilai_angka)                AS terendah,
            MAX(n.nilai_angka)                AS tertinggi
       FROM mata_kuliah mk
       LEFT JOIN detail_krs dk ON dk.mata_kuliah_id = mk.id
       LEFT JOIN krs k         ON k.id = dk.krs_id AND k.status = 'DISETUJUI'
                              AND k.tahun_akademik = $3 AND k.semester_akademik = $4
       LEFT JOIN nilai n       ON n.detail_krs_id = dk.id AND k.id IS NOT NULL
      WHERE ($1::BIGINT IS NULL OR mk.dosen_id = $1)
        AND ($2::BIGINT IS NULL OR mk.id = $2)
      GROUP BY mk.id
      ORDER BY mk.kode`,
    [dosenId ?? null, mataKuliahId ?? null, tahunAkademik, semester],
  );
  const dist = await query(
    `SELECT dk.mata_kuliah_id, fn_nilai_huruf(n.nilai_angka) AS huruf, COUNT(*) AS n
       FROM nilai n
       JOIN detail_krs dk  ON dk.id = n.detail_krs_id
       JOIN krs k          ON k.id = dk.krs_id AND k.status = 'DISETUJUI'
       JOIN mata_kuliah mk ON mk.id = dk.mata_kuliah_id
      WHERE k.tahun_akademik = $3 AND k.semester_akademik = $4
        AND ($1::BIGINT IS NULL OR mk.dosen_id = $1)
        AND ($2::BIGINT IS NULL OR mk.id = $2)
      GROUP BY dk.mata_kuliah_id, huruf`,
    [dosenId ?? null, mataKuliahId ?? null, tahunAkademik, semester],
  );
  const distribusi = new Map();
  for (const r of dist.rows) {
    if (!distribusi.has(r.mata_kuliah_id)) distribusi.set(r.mata_kuliah_id, Object.fromEntries(URUTAN_HURUF.map((h) => [h, 0])));
    distribusi.get(r.mata_kuliah_id)[r.huruf] = r.n;
  }
  return rows.map((r) => ({
    id: r.id,
    kode: r.kode,
    nama: r.nama,
    sks: r.sks,
    peserta: r.peserta,
    dinilai: r.dinilai,
    rataRata: angkaAtauNull(r.rata),
    terendah: angkaAtauNull(r.terendah),
    tertinggi: angkaAtauNull(r.tertinggi),
    distribusi: distribusi.get(r.id) ?? Object.fromEntries(URUTAN_HURUF.map((h) => [h, 0])),
  }));
}
