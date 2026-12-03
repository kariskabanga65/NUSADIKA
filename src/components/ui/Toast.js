'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

const GAYA = {
  success: ['border-l-success text-success', CheckCircle2],
  info: ['border-l-info text-info', Info],
  danger: ['border-l-danger text-danger', XCircle],
};

// Sukses/info hilang setelah 4 detik (jeda saat hover); error tetap sampai ditutup.
function Toast({ variant, title, onClose }) {
  const [warna, Ikon] = GAYA[variant];
  const [jeda, setJeda] = useState(false);
  useEffect(() => {
    if (variant === 'danger' || jeda) return;
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [variant, jeda, onClose]);

  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      onMouseEnter={() => setJeda(true)}
      onMouseLeave={() => setJeda(false)}
      className={`anim-toast pointer-events-auto flex items-center gap-3 rounded-lg border border-l-3 border-hairline bg-white p-3 shadow-md ${warna}`}
    >
      <Ikon size={20} aria-hidden />
      <p className="flex-1 font-semibold text-navy-900">{title}</p>
      <button type="button" onClick={onClose} aria-label="Tutup notifikasi" className="grid size-8 place-items-center rounded-md text-slate hover:bg-ivory-100">
        <X size={16} aria-hidden />
      </button>
    </div>
  );
}

function ToastItem({ item, hapus }) {
  const onClose = useCallback(() => hapus(item.id), [hapus, item.id]);
  return <Toast variant={item.variant} title={item.title} onClose={onClose} />;
}

export function ToastProvider({ children }) {
  const [daftar, setDaftar] = useState([]);
  const nomor = useRef(0);
  const toast = useCallback((title, variant = 'success') => {
    nomor.current += 1;
    const id = nomor.current;
    setDaftar((d) => [...d.slice(-2), { id, title, variant }]);
  }, []);
  const hapus = useCallback((id) => setDaftar((d) => d.filter((t) => t.id !== id)), []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 top-4 z-60 flex flex-col gap-2 md:inset-x-auto md:bottom-6 md:right-6 md:top-auto md:w-80">
        {daftar.map((item) => (
          <ToastItem key={item.id} item={item} hapus={hapus} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
