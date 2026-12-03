'use client';

import { useEffect, useRef, useState } from 'react';

// Pola gerak yang sama dengan beranda (features/landing/Gerak.js), dipakai bersama halaman aplikasi.
const kurangiGerak = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// true setelah elemen masuk viewport (sekali saja). Langsung true bila pengguna memilih reduced motion.
export function useTerlihat({ rootMargin = '0px 0px -10% 0px' } = {}) {
  const ref = useRef(null);
  const [terlihat, setTerlihat] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (kurangiGerak() || !('IntersectionObserver' in window)) {
      setTerlihat(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTerlihat(true);
          io.disconnect();
        }
      },
      { rootMargin, threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return [ref, terlihat];
}

// Muncul perlahan (fade + naik) saat discroll. Anak dapat memakai varian
// group-data-[tampil=true]/reveal:… untuk animasi lanjutan.
export default function Reveal({ as: Tag = 'div', delay = 0, geser = true, className = '', style, children, ...props }) {
  const [ref, tampil] = useTerlihat();
  return (
    <Tag
      ref={ref}
      data-reveal=""
      data-tampil={tampil}
      style={{ ...style, transitionDelay: tampil ? `${delay}ms` : '0ms' }}
      className={`group/reveal transition-[opacity,translate] duration-700 ease-out ${
        tampil ? 'translate-y-0 opacity-100' : `opacity-0 ${geser ? 'translate-y-6' : ''}`
      } ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
