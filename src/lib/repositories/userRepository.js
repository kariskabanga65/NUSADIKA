import { query } from '@/lib/db/pool';

export async function cariUntukLogin(email) {
  const { rows } = await query(
    'SELECT id, password_hash, role, is_active FROM users WHERE email = $1',
    [email],
  );
  return rows[0] ?? null;
}

// Identitas akun beserta profil mahasiswa/dosen. Tidak pernah memilih password_hash.
export async function cariProfil(userId) {
  const { rows } = await query(
    `SELECT u.id, u.email, u.role, u.is_active,
            m.id AS mahasiswa_id, m.nim, m.nama AS nama_mahasiswa,
            m.program_studi, m.angkatan, m.status AS status_mahasiswa,
            d.id AS dosen_id, d.nidn, d.nama AS nama_dosen
       FROM users u
       LEFT JOIN mahasiswa m ON m.user_id = u.id
       LEFT JOIN dosen d     ON d.user_id = u.id
      WHERE u.id = $1`,
    [userId],
  );
  const r = rows[0];
  if (!r) return null;

  let profil = null;
  if (r.role === 'MAHASISWA' && r.mahasiswa_id) {
    profil = {
      mahasiswaId: r.mahasiswa_id,
      nim: r.nim,
      nama: r.nama_mahasiswa,
      programStudi: r.program_studi,
      angkatan: r.angkatan,
      status: r.status_mahasiswa,
    };
  } else if (r.role === 'DOSEN' && r.dosen_id) {
    profil = { dosenId: r.dosen_id, nidn: r.nidn, nama: r.nama_dosen };
  }

  return {
    id: r.id,
    email: r.email,
    role: r.role,
    isActive: r.is_active,
    // Tabel users tidak memiliki kolom nama (design.md N-01).
    nama: profil?.nama ?? (r.role === 'ADMIN' ? 'Administrator' : r.email),
    profil,
  };
}

const SORT_USER = { email: 'u.email', role: 'u.role', dibuat: 'u.created_at' };

// FR-012: daftar akun tanpa hash; nama diambil dari profil mahasiswa/dosen (N-01).
// Akun Admin selalu di urutan teratas, apa pun kolom urutnya.
export async function daftarUser({ role, aktif, q, sort = 'email', order = 'asc', limit, offset }) {
  const kolom = SORT_USER[sort] ?? SORT_USER.email;
  const arah = order === 'desc' ? 'DESC' : 'ASC';
  const { rows } = await query(
    `SELECT u.id, u.email, u.role, u.is_active, u.created_at,
            COALESCE(m.nama, d.nama, CASE WHEN u.role = 'ADMIN' THEN 'Administrator' END) AS nama,
            COUNT(*) OVER () AS total_data
       FROM users u
       LEFT JOIN mahasiswa m ON m.user_id = u.id
       LEFT JOIN dosen d     ON d.user_id = u.id
      WHERE ($1::TEXT IS NULL OR u.role = $1)
        AND ($2::BOOLEAN IS NULL OR u.is_active = $2)
        AND ($3::TEXT IS NULL OR u.email ILIKE '%' || $3 || '%' OR m.nama ILIKE '%' || $3 || '%' OR d.nama ILIKE '%' || $3 || '%')
      ORDER BY (u.role = 'ADMIN') DESC, ${kolom} ${arah}, u.id
      LIMIT $4 OFFSET $5`,
    [role || null, aktif ?? null, q || null, limit, offset],
  );
  return {
    data: rows.map((r) => ({ id: r.id, email: r.email, role: r.role, nama: r.nama ?? r.email, isActive: r.is_active, dibuat: r.created_at })),
    total: rows[0]?.total_data ?? 0,
  };
}

export async function ambilHashPassword(userId) {
  const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [userId]);
  return rows[0]?.password_hash ?? null;
}

// FR-008/FR-013. Hanya field yang dikirim yang diubah; mengembalikan null bila akun tidak ada.
export async function ubahAkun(userId, { isActive, passwordHash }) {
  const { rows } = await query(
    `UPDATE users
        SET is_active     = COALESCE($2, is_active),
            password_hash = COALESCE($3, password_hash)
      WHERE id = $1
      RETURNING id, email, role, is_active`,
    [userId, isActive ?? null, passwordHash ?? null],
  );
  const r = rows[0];
  return r ? { id: r.id, email: r.email, role: r.role, isActive: r.is_active } : null;
}
