'use client';

import { useEffect, useRef, useState } from 'react';

// Angka statistik yang "menghitung naik" saat tampil. Teks non-angka (mis. "—") ditampilkan apa adanya.
// Render server = nilai akhir, jadi tanpa JavaScript atau dengan "kurangi gerakan" angka tetap benar.
export default function AngkaAnimasi({ nilai, durasi = 700 }) {
  const teks = String(nilai);
  const cocok = /^\d+(?:[.,](\d+))?$/.exec(teks);
  const target = cocok ? Number(teks.replace(',', '.')) : null;
  const desimal = cocok?.[1]?.length ?? 0;
  const pemisah = teks.includes(',') ? ',' : '.';
  const [tampil, setTampil] = useState(teks);
  const sudah = useRef(false);

  useEffect(() => {
    if (target === null || target === 0 || sudah.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sudah.current = true;
    let frame;
    const mulai = performance.now();
    const langkah = (t) => {
      const p = Math.min(1, (t - mulai) / durasi);
      const halus = 1 - (1 - p) ** 3;
      setTampil(p < 1 ? (target * halus).toFixed(desimal).replace('.', pemisah) : teks);
      if (p < 1) frame = requestAnimationFrame(langkah);
    };
    frame = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(frame);
  }, [target, desimal, pemisah, teks, durasi]);

  // Bila data berubah (mis. setelah refresh), langsung tampilkan nilai terbaru.
  useEffect(() => {
    if (sudah.current) setTampil(teks);
  }, [teks]);

  return <span className="tabular-nums">{tampil}</span>;
}
