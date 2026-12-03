import pg from 'pg';

// BIGINT (id, COUNT) dikembalikan sebagai number; skala data proyek aman di bawah 2^53.
pg.types.setTypeParser(pg.types.builtins.INT8, Number);

// Satu Pool bersama (NFR-004); disimpan di globalThis agar tidak berlipat saat hot reload.
export function getPool() {
  if (!globalThis.nusadikaPool) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL belum diatur di .env.local');
    globalThis.nusadikaPool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
  }
  return globalThis.nusadikaPool;
}

export function query(text, params) {
  return getPool().query(text, params);
}
