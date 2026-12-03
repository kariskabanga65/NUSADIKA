'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const LEBAR = { sm: 'md:w-[420px]', md: 'md:w-[480px]', lg: 'md:w-[560px]', xl: 'md:w-[720px]' };

// Native <dialog>: fokus terkunci, Esc menutup, fokus kembali ke pemicu (design.md C-11).
export default function Modal({ open, onClose, title, size = 'md', footer, children, drawer = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const posisi = drawer
    ? 'md:ml-auto md:mr-0 md:h-dvh md:max-h-none md:rounded-none md:w-[480px]'
    : `md:m-auto md:max-h-[90dvh] md:rounded-xl ${LEBAR[size]}`;

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={title}
      className={`${drawer ? 'dialog-drawer ' : ''}m-0 h-dvh max-h-none w-full max-w-none bg-white p-0 shadow-lg backdrop:bg-navy-900/40 md:h-auto ${posisi}`}
    >
      {open && (
        <div className="flex h-full max-h-[inherit] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-hairline px-5 py-4 md:px-6">
            <h2 className="font-serif text-xl font-semibold">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Tutup" className="grid size-10 place-items-center rounded-md text-slate hover:bg-ivory-100">
              <X size={18} aria-hidden />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5 md:px-6">{children}</div>
          {footer && <div className="flex flex-col-reverse gap-2 border-t border-hairline px-5 py-4 sm:flex-row sm:justify-end md:px-6">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}
