'use client';

import { AlertTriangle, CheckCircle2, Trash2, XCircle } from 'lucide-react';
import Alert from './Alert';
import Button from './Button';
import Modal from './Modal';

const IKON_VARIAN = {
  danger: { Icon: Trash2, kelas: 'bg-danger-tint text-danger', tombol: 'danger' },
  reject: { Icon: XCircle, kelas: 'bg-danger-tint text-danger', tombol: 'danger' },
  warning: { Icon: AlertTriangle, kelas: 'bg-warning-tint text-warning', tombol: 'primary' },
  success: { Icon: CheckCircle2, kelas: 'bg-success-tint text-success', tombol: 'primary' },
};

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Hapus',
  loadingLabel,
  variant = 'danger',
  size = 'sm',
  loading,
  error,
  extraAction,
}) {
  const gaya = IKON_VARIAN[variant] ?? IKON_VARIAN.warning;
  const Ikon = gaya.Icon;

  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      size={size}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading} autoFocus>
            Batal
          </Button>
          {extraAction ||
            (onConfirm && (
              <Button variant={gaya.tombol} onClick={onConfirm} loading={loading} loadingLabel={loadingLabel}>
                {confirmLabel}
              </Button>
            ))}
        </>
      }
    >
      <div className="flex gap-4">
        <span className={`grid size-10 shrink-0 place-items-center rounded-full ${gaya.kelas}`}>
          <Ikon size={18} aria-hidden />
        </span>
        <div className="min-w-0 flex-1 space-y-3">
          <div className="text-slate">{description}</div>
          {error && <Alert variant="danger">{error}</Alert>}
        </div>
      </div>
    </Modal>
  );
}
