import { getPool } from './pool';

// Seluruh query transaksi memakai satu client yang sama (schema.md §18.4).
export async function withTransaction(kerja) {
  const client = await getPool().connect();
  let rusak;
  try {
    await client.query('BEGIN');
    const hasil = await kerja(client);
    await client.query('COMMIT');
    return hasil;
  } catch (error) {
    await client.query('ROLLBACK').catch((e) => {
      rusak = e;
    });
    throw error;
  } finally {
    client.release(rusak);
  }
}
