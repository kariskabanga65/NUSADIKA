// "Dr. Rina Kartikasari, M.Kom." -> "RK"
export function inisial(nama) {
  const kata = nama.split(',')[0].split(/\s+/).filter((k) => k && !k.endsWith('.'));
  return kata.slice(0, 2).map((k) => k[0].toUpperCase()).join('') || '?';
}
