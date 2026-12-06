'use client';

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

/**
 * Dropdown pilihan tunggal bertema NUSADIKA.
 * Memakai Popover API (`popover="manual"`) agar panel selalu berada di Top Layer
 * dan tidak terpotong oleh `Card overflow-hidden` maupun `Modal overflow-y-auto`.
 */
export default function SelectMenu({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  disabled = false,
  error = false,
  active = false,
  searchable = 'auto',
  ariaLabel,
  ariaRequired,
  ariaInvalid,
  ariaDescribedBy,
  triggerClassName = 'w-full',
  renderOption,
}) {
  const autoId = useId();
  const triggerId = id ?? `${autoId}-btn`;
  const listboxId = `${autoId}-list`;

  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const listRef = useRef(null);
  const searchRef = useRef(null);
  const typeBuffer = useRef({ text: '', timer: null });

  const [buka, setBuka] = useState(false);
  const [cari, setCari] = useState('');
  const [aktifIdx, setAktifIdx] = useState(-1);
  const [pos, setPos] = useState(null);

  const nilaiTeks = value ?? '';
  const pakaiCari = searchable === true || (searchable === 'auto' && options.length > 10);

  const terpilih = useMemo(
    () => options.find((o) => String(o.value) === String(nilaiTeks)) ?? null,
    [options, nilaiTeks],
  );

  const opsiTampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!pakaiCari || !q) return options;
    return options.filter((o) => String(o.label).toLowerCase().includes(q));
  }, [options, pakaiCari, cari]);

  const tutup = ({ kembalikanFokus = false } = {}) => {
    setBuka(false);
    setCari('');
    setAktifIdx(-1);
    if (kembalikanFokus) triggerRef.current?.focus();
  };

  const bukaMenu = (awalIdx = null) => {
    if (disabled || options.length === 0) return;
    const idxTerpilih = options.findIndex((o) => String(o.value) === String(nilaiTeks));
    setCari('');
    setAktifIdx(awalIdx !== null ? awalIdx : idxTerpilih >= 0 ? idxTerpilih : 0);
    setBuka(true);
  };

  const pilih = (opsi) => {
    onValueChange?.(String(opsi.value));
    tutup({ kembalikanFokus: true });
  };

  // Sinkronkan Popover API & hitung posisi relatif terhadap viewport (flip ke atas bila ruang bawah sempit).
  useLayoutEffect(() => {
    const menu = menuRef.current;
    const trigger = triggerRef.current;
    if (!buka || !menu || !trigger) return;

    try {
      if (typeof menu.showPopover === 'function' && !menu.matches(':popover-open')) {
        menu.showPopover();
      }
    } catch {
      // Abaikan bila browser lama tidak mendukung popover; fallback ke fixed z-50.
    }

    const hitungPosisi = () => {
      const rect = trigger.getBoundingClientRect();
      const ruangBawah = window.innerHeight - rect.bottom - 8;
      const ruangAtas = rect.top - 8;
      const keAtas = ruangBawah < 200 && ruangAtas > ruangBawah;
      const maxHeight = Math.max(140, Math.min(280, keAtas ? ruangAtas : ruangBawah));
      const maxWidth = Math.max(rect.width, Math.min(360, window.innerWidth - 16));
      let left = Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8));

      setPos({
        top: keAtas ? undefined : rect.bottom + 6,
        bottom: keAtas ? window.innerHeight - rect.top + 6 : undefined,
        left,
        minWidth: rect.width,
        maxWidth,
        maxHeight,
      });

      // Koreksi horizontal jika lebar konten menu melebihi sisi kanan layar.
      requestAnimationFrame(() => {
        if (!menuRef.current) return;
        const mRect = menuRef.current.getBoundingClientRect();
        if (mRect.right > window.innerWidth - 8) {
          setPos((prev) =>
            prev ? { ...prev, left: Math.max(8, window.innerWidth - mRect.width - 8) } : prev,
          );
        }
      });
    };

    hitungPosisi();

    if (pakaiCari) {
      searchRef.current?.focus({ preventScroll: true });
    }

    const onScrollOrResize = (e) => {
      if (e.type === 'scroll' && menu.contains(e.target)) return;
      const r = trigger.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) {
        tutup();
        return;
      }
      hitungPosisi();
    };

    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, { capture: true, passive: true });
    return () => {
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, { capture: true });
      try {
        if (typeof menu.hidePopover === 'function' && menu.matches(':popover-open')) {
          menu.hidePopover();
        }
      } catch {
        // Abaikan saat elemen sudah dilepas.
      }
    };
  }, [buka, pakaiCari]);

  // Tutup saat klik di luar pemicu dan menu.
  useEffect(() => {
    if (!buka) return;
    const onPointerDown = (e) => {
      if (triggerRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      tutup();
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [buka]);

  // Pastikan opsi yang sedang disorot keyboard tetap terlihat dalam daftar gulir.
  useEffect(() => {
    if (!buka || aktifIdx < 0 || !listRef.current) return;
    const el = listRef.current.querySelector(`[data-idx="${aktifIdx}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [buka, aktifIdx]);

  // Pastikan indeks sorotan tetap valid saat daftar terfilter berubah.
  const indeksAktifAman = opsiTampil.length === 0 ? -1 : Math.min(Math.max(aktifIdx, 0), opsiTampil.length - 1);

  const geser = (arah) => {
    if (opsiTampil.length === 0) return;
    setAktifIdx((i) => {
      const dasar = i < 0 || i >= opsiTampil.length ? (arah > 0 ? -1 : 0) : i;
      return (dasar + arah + opsiTampil.length) % opsiTampil.length;
    });
  };

  const cariKetik = (karakter) => {
    const buf = typeBuffer.current;
    clearTimeout(buf.timer);
    buf.text += karakter.toLowerCase();
    buf.timer = setTimeout(() => {
      buf.text = '';
    }, 500);

    const cocok = opsiTampil.findIndex((o) => String(o.label).toLowerCase().startsWith(buf.text));
    if (cocok >= 0) setAktifIdx(cocok);
  };

  const tanganiTombolNav = (e, dariSearch = false) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      tutup({ kembalikanFokus: true });
      return;
    }
    if (e.key === 'Tab') {
      tutup();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!buka) bukaMenu();
      else geser(1);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!buka) bukaMenu(Math.max(options.length - 1, 0));
      else geser(-1);
      return;
    }
    if (e.key === 'Home' && buka) {
      e.preventDefault();
      setAktifIdx(0);
      return;
    }
    if (e.key === 'End' && buka) {
      e.preventDefault();
      setAktifIdx(Math.max(opsiTampil.length - 1, 0));
      return;
    }
    if (e.key === 'Enter' || (!dariSearch && e.key === ' ')) {
      e.preventDefault();
      if (!buka) {
        bukaMenu();
      } else if (indeksAktifAman >= 0 && opsiTampil[indeksAktifAman]) {
        pilih(opsiTampil[indeksAktifAman]);
      }
      return;
    }
    if (!dariSearch && buka && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      cariKetik(e.key);
    }
  };

  const kelasBorder = error
    ? 'border-danger'
    : buka || active
      ? 'border-navy-900'
      : 'border-slate-400 hover:border-slate';

  const teksTampil = terpilih ? terpilih.label : placeholder ?? '';
  const pakaiPlaceholder = !terpilih && placeholder !== undefined;

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={buka}
        aria-controls={buka ? listboxId : undefined}
        aria-activedescendant={buka && indeksAktifAman >= 0 ? `${listboxId}-opt-${indeksAktifAman}` : undefined}
        aria-label={ariaLabel}
        aria-required={ariaRequired}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        onClick={() => (buka ? tutup() : bukaMenu())}
        onKeyDown={(e) => tanganiTombolNav(e, false)}
        className={[
          'relative flex h-12 items-center justify-between gap-2 rounded-md border bg-white pl-3 pr-9 text-left text-base transition-colors md:h-10 md:text-sm',
          'disabled:cursor-not-allowed disabled:border-hairline disabled:bg-ivory-100 disabled:text-slate',
          active && !error ? 'font-medium text-navy-900' : 'text-navy-900',
          buka && !error ? 'ring-2 ring-navy-900/10' : '',
          kelasBorder,
          triggerClassName,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className={`min-w-0 truncate ${pakaiPlaceholder ? 'text-slate' : ''}`}>{teksTampil}</span>
        <ChevronDown
          size={16}
          aria-hidden
          className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 transition-transform duration-200 ${
            buka ? 'rotate-180 text-navy-900' : active ? 'text-navy-900' : 'text-slate'
          }`}
        />
      </button>

      {buka && (
        <div
          ref={menuRef}
          popover="manual"
          onKeyDown={(e) => tanganiTombolNav(e, pakaiCari)}
          style={
            pos
              ? {
                  position: 'fixed',
                  top: pos.top !== undefined ? `${pos.top}px` : 'auto',
                  bottom: pos.bottom !== undefined ? `${pos.bottom}px` : 'auto',
                  left: `${pos.left}px`,
                  right: 'auto',
                  minWidth: `${pos.minWidth}px`,
                  maxWidth: `${pos.maxWidth}px`,
                }
              : { position: 'fixed', visibility: 'hidden' }
          }
          className="anim-toast z-50 m-0 flex flex-col overflow-hidden rounded-md border border-hairline bg-white p-0 text-navy-900 shadow-md"
        >
          {pakaiCari && (
            <div className="relative border-b border-hairline bg-ivory-50 p-1.5">
              <Search size={14} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate" />
              <input
                ref={searchRef}
                type="search"
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value);
                  setAktifIdx(0);
                }}
                placeholder="Cari pilihan…"
                aria-label="Cari pilihan"
                className="h-9 w-full rounded-sm border border-hairline bg-white pl-8 pr-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-700"
              />
            </div>
          )}

          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            style={pos ? { maxHeight: `${pos.maxHeight}px` } : undefined}
            className="overflow-y-auto p-1"
          >
            {opsiTampil.length === 0 ? (
              <li className="px-3 py-2.5 text-center text-xs text-slate">Tidak ada pilihan yang cocok.</li>
            ) : (
              opsiTampil.map((o, idx) => {
                const dipilih = String(o.value) === String(nilaiTeks);
                const disorot = idx === indeksAktifAman;
                return (
                  <li
                    key={String(o.value)}
                    id={`${listboxId}-opt-${idx}`}
                    data-idx={idx}
                    role="option"
                    aria-selected={dipilih}
                    onMouseEnter={() => setAktifIdx(idx)}
                    onMouseDown={(e) => {
                      // Mencegah blur pemicu sebelum klik selesai.
                      e.preventDefault();
                    }}
                    onClick={() => pilih(o)}
                    className={[
                      'flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-sm px-3 py-2 text-sm transition-colors md:min-h-9 md:py-1.5',
                      dipilih
                        ? disorot
                          ? 'bg-navy-800 font-medium text-ivory'
                          : 'bg-navy-900 font-medium text-ivory'
                        : disorot
                          ? 'bg-ivory-100 text-navy-900'
                          : 'text-navy-900 hover:bg-ivory-100',
                    ].join(' ')}
                  >
                    <span className="min-w-0 truncate">{renderOption ? renderOption(o, { dipilih, disorot }) : o.label}</span>
                    {dipilih && <Check size={15} aria-hidden className="shrink-0 text-gold" />}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </>
  );
}
