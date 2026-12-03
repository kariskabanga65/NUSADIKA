import bcrypt from 'bcryptjs';
import { query } from '@/lib/db/pool';
import { withTransaction } from '@/lib/db/transaction';
import { konflik, tidakDitemukan } from '@/lib/api/params';
import { cekDuplikat, cekEmailUser, petakanDuplikat } from './_umum';

export const SORT_DOSEN = { nidn: 'd.nidn', nama: 'd.nama', jumlahMk: 'jumlah_mk' };

const keObjek = (r) => ({
  id: r.id,
  nidn: r.nidn,
  nama: r.nama,
  email: r.email,
  ...(r.jumlah_mk !== undefined && { jumlahMk: r.jumlah_mk }),
});

// Jumlah MK diampu dihitung dengan LEFT JOIN + COUNT (FR-021 AC-2).
export async function daftarDosen({ q, sort = 'nama', order = 'asc', limit, offset }) {
  const kolom = SORT_DOSEN[sort] ?? SORT_DOSEN.nama;
  const arah = order === 'desc' ? 'DESC' : 'ASC';
  const { rows } = await query(
    `SELECT d.id, d.nidn, d.nama, u.email, COUNT(mk.id) AS jumlah_mk,
            COUNT(*) OVER () AS total_data
       FROM dosen d
       JOIN users u ON u.id = d.user_id
       LEFT JOIN mata_kuliah mk ON mk.dosen_id = d.id
      WHERE ($1::TEXT IS NULL OR d.nama ILIKE '%' || $1 || '%' OR d.nidn LIKE $1 || '%')
      GROUP BY d.id, u.email
      ORDER BY ${kolom} ${arah}, d.id
      LIMIT $2 OFFSET $3`,
    [q || null, limit, offset],
  );
  return { data: rows.map(keObjek), total: rows[0]?.total_data ?? 0 };
}

// Pilihan dosen untuk form/filter mata kuliah.
export async function opsiDosen() {
  const { rows } = await query('SELECT id, nidn, nama FROM dosen ORDER BY nama');
  return rows;
}

export async function detailDosen(id) {
  const { rows } = await query(
    `SELECT d.id, d.nidn, d.nama, u.email, u.is_active
       FROM dosen d JOIN users u ON u.id = d.user_id
      WHERE d.id = $1`,
    [id],
  );
  if (!rows[0]) return null;
  const mk = await query(
    'SELECT id, kode, nama, sks, semester FROM mata_kuliah WHERE dosen_id = $1 ORDER BY semester, kode',
    [id],
  );
  return { ...keObjek(rows[0]), akunAktif: rows[0].is_active, mataKuliah: mk.rows };
}

const cekNidn = (nidn, kecualiId = null) => ({
  field: 'nidn',
  sql: 'SELECT 1 FROM dosen WHERE nidn = $1 AND ($2::BIGINT IS NULL OR id <> $2)',
  params: [nidn, kecualiId],
  pesan: 'NIDN sudah terdaftar.',
});

export async function tambahDosen(data) {
  const hash = await bcrypt.hash(data.password, 10);
  return petakanDuplikat(() =>
    withTransaction(async (db) => {
      await cekDuplikat(db, [cekNidn(data.nidn), cekEmailUser(data.email)]);
      const akun = await db.query(
        `INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'DOSEN') RETURNING id`,
        [data.email, hash],
      );
      const { rows } = await db.query(
        'INSERT INTO dosen (user_id, nidn, nama) VALUES ($1, $2, $3) RETURNING id, nidn, nama',
        [akun.rows[0].id, data.nidn, data.nama],
      );
      return { ...keObjek(rows[0]), email: data.email, jumlahMk: 0 };
    }),
  );
}

export async function ubahDosen(id, data) {
  return petakanDuplikat(() =>
    withTransaction(async (db) => {
      const lama = await db.query('SELECT user_id FROM dosen WHERE id = $1 FOR UPDATE', [id]);
      if (!lama.rowCount) throw tidakDitemukan('Dosen tidak ditemukan.');
      const userId = lama.rows[0].user_id;
      await cekDuplikat(db, [cekNidn(data.nidn, id), cekEmailUser(data.email, userId)]);
      const { rows } = await db.query(
        'UPDATE dosen SET nidn = $2, nama = $3 WHERE id = $1 RETURNING id, nidn, nama',
        [id, data.nidn, data.nama],
      );
      await db.query('UPDATE users SET email = $2 WHERE id = $1 AND email <> $2', [userId, data.email]);
      return { ...keObjek(rows[0]), email: data.email };
    }),
  );
}

// Dosen yang masih mengampu mata kuliah tidak dapat dihapus (FR-024, BR-014).
export async function hapusDosen(id) {
  return withTransaction(async (db) => {
    const lama = await db.query('SELECT user_id, nama FROM dosen WHERE id = $1 FOR UPDATE', [id]);
    if (!lama.rowCount) throw tidakDitemukan('Dosen tidak ditemukan.');
    const mk = await db.query('SELECT COUNT(*) AS n FROM mata_kuliah WHERE dosen_id = $1', [id]);
    const n = mk.rows[0].n;
    if (n > 0) {
      throw konflik(`Dosen masih mengampu ${n} mata kuliah. Ganti dosen pengampu terlebih dahulu.`);
    }
    // Dosen yang pernah menginput nilai tetap direferensikan oleh nilai.dinilai_oleh (FK RESTRICT → 409).
    await db.query('DELETE FROM dosen WHERE id = $1', [id]);
    await db.query('DELETE FROM users WHERE id = $1', [lama.rows[0].user_id]);
    return { id, nama: lama.rows[0].nama };
  });
}
