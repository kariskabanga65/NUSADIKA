'use client';

import { useState } from 'react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useFormState } from '@/components/ui/useFormState';
import { useToast } from '@/components/ui/Toast';
import { panggilApi } from '@/lib/api/klien';
import { validasiGantiPassword } from '@/lib/validation/auth';

const KOSONG = { passwordLama: '', passwordBaru: '', konfirmasiPassword: '' };

// P-40 kartu Keamanan (FR-008). Form dikosongkan setelah berhasil.
export default function FormGantiPassword() {
  const toast = useToast();
  const { nilai, field, setErrors, reset } = useFormState(KOSONG);
  const [proses, setProses] = useState(false);
  const [errorUmum, setErrorUmum] = useState('');

  async function simpan(e) {
    e.preventDefault();
    const { fields } = validasiGantiPassword(nilai);
    if (fields) {
      setErrors(fields);
      return;
    }
    setProses(true);
    setErrorUmum('');
    const res = await panggilApi('/api/auth/password', { method: 'PUT', body: nilai });
    setProses(false);
    if (res.ok) {
      reset(KOSONG);
      toast('Password berhasil diganti.');
      return;
    }
    if (res.error.fields) setErrors(res.error.fields);
    else setErrorUmum(res.error.message);
  }

  return (
    <form onSubmit={simpan} noValidate className="space-y-4">
      {errorUmum && <Alert variant="danger">{errorUmum}</Alert>}
      <Input label="Password Lama" type="password" autoComplete="current-password" required disabled={proses} {...field('passwordLama')} />
      <Input label="Password Baru" type="password" autoComplete="new-password" required disabled={proses} hint="Minimal 8 karakter dan berbeda dari password lama." {...field('passwordBaru')} />
      <Input label="Konfirmasi Password Baru" type="password" autoComplete="new-password" required disabled={proses} {...field('konfirmasiPassword')} />
      <div className="flex justify-end">
        <Button type="submit" loading={proses} loadingLabel="Menyimpan…">
          Simpan Password
        </Button>
      </div>
    </form>
  );
}
