import { konflik } from '@/lib/api/params';

// Pelanggaran UNIQUE (23505) dipetakan ke field form agar pesan muncul di field yang tepat.
const FIELD_UNIK = {
  uq_users_email: ['email', 'Email sudah terdaftar.'],
  uq_mahasiswa_nim: ['nim', 'NIM sudah terdaftar.'],
  uq_dosen_nidn: ['nidn', 'NIDN sudah terdaftar.'],
  uq_mata_kuliah_kode: ['kode', 'Kode mata kuliah sudah digunakan.'],
};

export async function petakanDuplikat(kerja) {
  try {
    return await kerja();
  } catch (error) {
    const peta = error?.code === '23505' && FIELD_UNIK[error.constraint];
    if (peta) throw konflik(peta[1], { [peta[0]]: peta[1] });
    throw error;
  }
}

// Pemeriksaan awal agar semua field duplikat dilaporkan sekaligus; constraint tetap lapisan akhir.
export async function cekDuplikat(db, cek) {
  const fields = {};
  for (const { field, sql, params, pesan } of cek) {
    const { rowCount } = await db.query(sql, params);
    if (rowCount) fields[field] = pesan;
  }
  if (Object.keys(fields).length) throw konflik(Object.values(fields)[0], fields);
}

export const cekEmailUser = (email, kecualiUserId = null) => ({
  field: 'email',
  sql: 'SELECT 1 FROM users WHERE email = $1 AND ($2::BIGINT IS NULL OR id <> $2)',
  params: [email, kecualiUserId],
  pesan: 'Email sudah terdaftar.',
});
