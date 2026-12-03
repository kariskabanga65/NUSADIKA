'use client';

import { AlertTriangle, Trash2 } from 'lucide-react';
import Alert from './Alert';
import Button from './Button';
import Modal from './Modal';

export default function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = 'Hapus', variant = 'danger', loading, error, extraAction }) {
  const Ikon = variant === 'danger' ? Trash2 : AlertTriangle;
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading} autoFocus>
            Batal
          </Button>
          {extraAction ??
            (onConfirm && (
              <Button variant={variant === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
                {confirmLabel}
              </Button>
            ))}
        </>
      }
    >
      <div className="flex gap-4">
        <span className={`grid size-10 shrink-0 place-items-center rounded-full ${variant === 'danger' ? 'bg-danger-tint text-danger' : 'bg-warning-tint text-warning'}`}>
          <Ikon size={18} aria-hidden />
        </span>
        <div className="space-y-3">
          <div className="text-slate">{description}</div>
          {error && <Alert variant="danger">{error}</Alert>}
        </div>
      </div>
    </Modal>
  );
}
