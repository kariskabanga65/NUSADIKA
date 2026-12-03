'use client';

import { useEffect, useState } from 'react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { useFormState } from '@/components/ui/useFormState';
import { useToast } from '@/components/ui/Toast';
import { panggilApi } from '@/lib/api/klien';
import { cekPasswordBaru } from '@/lib/validation/auth';

const KOSONG = { passwordBaru: '', konfirmasiPassword: '' };

// P-18: reset password akun lain oleh Admin (FR-013 AC-3: diisi manual oleh admin).
export default function FormResetPassword({ akun, onClose }) {
  const toast = useToast();
  const { nilai, field, setErrors, reset } = useFormState(KOSONG);
  const [proses, setProses] = useState(false);
  const [errorUmum, setErrorUmum] = useState('');

  useEffect(() => {
    if (akun) {
      reset(KOSONG);
      setErrorUmum('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [akun]);

  async function simpan(e) {
    e.preventDefault();
    const fields = {};
    cekPasswordBaru(nilai, fields);
    if (Object.keys(fields).length) {
      setErrors(fields);
      return;
    }
    setProses(true);
    setErrorUmum('');
    const res = await panggilApi(`/api/users/${akun.id}`, { method: 'PATCH', body: nilai });
    setProses(false);
    if (res.ok) {
      toast('Password berhasil direset.');
      onClose();
      return;
    }
    if (res.error.fields) setErrors(res.error.fields);
    else setErrorUmum(res.error.message);
  }

  return (
    <Modal
      open={Boolean(akun)}
      onClose={() => !proses && onClose()}
      title="Reset Password"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={proses}>
            Batal
          </Button>
          <Button type="submit" form="form-reset-password" loading={proses} loadingLabel="Menyimpan…">
            Reset Password
          </Button>
        </>
      }
    >
      <form id="form-reset-password" onSubmit={simpan} noValidate className="space-y-4">
        {akun && (
          <p className="text-slate">
            Atur password baru untuk <strong className="text-navy-900">{akun.email}</strong>. Sampaikan password ini kepada pemilik akun.
          </p>
        )}
        {errorUmum && <Alert variant="danger">{errorUmum}</Alert>}
        <Input label="Password Baru" type="password" autoComplete="new-password" required disabled={proses} hint="Minimal 8 karakter." {...field('passwordBaru')} />
        <Input label="Konfirmasi Password" type="password" autoComplete="new-password" required disabled={proses} {...field('konfirmasiPassword')} />
      </form>
    </Modal>
  );
}
