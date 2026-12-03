'use client';

import { useEffect, useState } from 'react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { useFormState } from '@/components/ui/useFormState';
import { useToast } from '@/components/ui/Toast';
import { panggilApi } from '@/lib/api/klien';
import { validasiDosen } from '@/lib/validation/master';

const KOSONG = { nidn: '', nama: '', email: '', password: '', konfirmasiPassword: '' };

export default function FormDosen({ open, dosen, onClose, onSaved }) {
  const edit = Boolean(dosen);
  const toast = useToast();
  const { nilai, field, setErrors, berubah, reset } = useFormState(KOSONG);
  const [proses, setProses] = useState(false);
  const [errorUmum, setErrorUmum] = useState('');
  const [konfirmasiTutup, setKonfirmasiTutup] = useState(false);

  useEffect(() => {
    if (!open) return;
    reset(edit ? { ...KOSONG, nidn: dosen.nidn, nama: dosen.nama, email: dosen.email } : KOSONG);
    setErrorUmum('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, dosen]);

  const tutup = () => (berubah && !proses ? setKonfirmasiTutup(true) : !proses && onClose());

  async function simpan(e) {
    e.preventDefault();
    const { data, fields } = validasiDosen(nilai, { denganPassword: !edit });
    if (fields) {
      setErrors(fields);
      return;
    }
    setProses(true);
    setErrorUmum('');
    const body = edit ? data : { ...data, konfirmasiPassword: nilai.konfirmasiPassword };
    const res = await panggilApi(edit ? `/api/dosen/${dosen.id}` : '/api/dosen', { method: edit ? 'PUT' : 'POST', body });
    setProses(false);
    if (res.ok) {
      toast(`Dosen ${res.data.nama} berhasil disimpan.`);
      onSaved(res.data);
      return;
    }
    if (res.error.fields) setErrors(res.error.fields);
    else setErrorUmum(res.error.message);
  }

  return (
    <>
      <Modal
        open={open}
        onClose={tutup}
        title={edit ? 'Edit Dosen' : 'Tambah Dosen'}
        footer={
          <>
            <Button variant="secondary" onClick={tutup} disabled={proses}>
              Batal
            </Button>
            <Button type="submit" form="form-dosen" loading={proses} loadingLabel="Menyimpan…">
              Simpan
            </Button>
          </>
        }
      >
        <form id="form-dosen" onSubmit={simpan} noValidate className="space-y-4">
          {errorUmum && <Alert variant="danger">{errorUmum}</Alert>}
          <Input label="NIDN" inputMode="numeric" maxLength={10} required disabled={proses} {...field('nidn')} />
          <Input label="Nama Lengkap" hint="Sertakan gelar, mis. Dr. Rina Kartikasari, M.Kom." maxLength={100} required disabled={proses} {...field('nama')} />
          <Input label="Email" type="email" maxLength={100} required disabled={proses} {...field('email')} />
          {!edit && (
            <>
              <Input label="Password Awal" type="password" autoComplete="new-password" required disabled={proses} hint="Minimal 8 karakter." {...field('password')} />
              <Input label="Konfirmasi Password" type="password" autoComplete="new-password" required disabled={proses} {...field('konfirmasiPassword')} />
            </>
          )}
        </form>
      </Modal>
      <ConfirmDialog
        open={konfirmasiTutup}
        variant="warning"
        title="Buang perubahan?"
        description="Perubahan yang belum disimpan akan hilang."
        confirmLabel="Buang"
        onClose={() => setKonfirmasiTutup(false)}
        onConfirm={() => {
          setKonfirmasiTutup(false);
          onClose();
        }}
      />
    </>
  );
}
