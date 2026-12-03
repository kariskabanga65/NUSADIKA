// Aturan nilai (BR-007, ASUMSI A-010). Huruf resmi dihitung fn_nilai_huruf() di database;
// fungsi di sini hanya pratinjau saat dosen mengetik (design.md N-02).

// Menerima koma atau titik; maksimal 2 desimal; 0–100. Kosong → null.
export function parseNilai(teks) {
  if (teks === null || teks === undefined) return { nilai: null };
  const s = String(teks).trim().replace(',', '.');
  if (s === '') return { nilai: null };
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(s)) return { error: 'Angka 0–100, maks. 2 desimal.' };
  const n = Number(s);
  if (n < 0 || n > 100) return { error: 'Nilai harus 0–100.' };
  return { nilai: n };
}

export function validNilai(n) {
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100 && Math.round(n * 100) === n * 100;
}

const BATAS = [
  [85, 'A'],
  [80, 'B+'],
  [70, 'B'],
  [65, 'C+'],
  [55, 'C'],
  [40, 'D'],
];

export function hurufPratinjau(n) {
  if (n === null || n === undefined) return null;
  for (const [batas, huruf] of BATAS) if (n >= batas) return huruf;
  return 'E';
}

export const URUTAN_HURUF = ['A', 'B+', 'B', 'C+', 'C', 'D', 'E'];
