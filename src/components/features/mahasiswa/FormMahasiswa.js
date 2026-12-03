'use client';

import { useEffect, useState } from 'react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Select from '@/components/ui/Select';
import { useFormState } from '@/components/ui/useFormState';
import { useToast } from '@/components/ui/Toast';
import { panggilApi } from '@/lib/api/klien';
import { PROGRAM_STUDI } from '@/lib/config';
import { ANGKATAN_MIN, LABEL_STATUS_MAHASISWA, STATUS_MAHASISWA, validasiMahasiswa } from '@/lib/validation/master';

const KOSONG = { nim: '', nama: '', email: '', programStudi: '', angkatan: '', status: 'AKTIF', password: '', konfirmasiPassword: '' };
const tahunIni = new Date().getFullYear();
const OPSI_ANGKATAN = Array.from({ length: tahunIni - ANGKATAN_MIN + 1 }, (_, i) => {
  const t = String(tahunIni - i);
  return { value: t, label: t };
});
const OPSI_PRODI = PROGRAM_STUDI.map((p) => ({ value: p, label: p }));
const OPSI_STATUS = STATUS_MAHASISWA.map((s) => ({ value: s, label: LABEL_STATUS_MAHASISWA[s] }));

// mahasiswa = null → tambah; objek → edit. Modal 560 px, 2 kolom di desktop (design.md P-11).
export default function FormMahasiswa({ open, mahasiswa, onClose, onSaved }) {
  const edit = Boolean(mahasiswa);
  const toast = useToast();
  const { nilai, field, setErrors, berubah, reset } = useFormState(KOSONG);
  const [proses, setProses] = useState(false);
  const [errorUmum, setErrorUmum] = useState('');
  const [konfirmasiTutup, setKonfirmasiTutup] = useState(false);

  useEffect(() => {
    if (!open) return;
    reset(edit ? { ...KOSONG, ...mahasiswa, angkatan: String(mahasiswa.angkatan) } : KOSONG);
    setErrorUmum('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mahasiswa]);

  const tutup = () => (berubah && !proses ? setKonfirmasiTutup(true) : !proses && onClose());

  async function simpan(e) {
    e.preventDefault();
    const { data, fields } = validasiMahasiswa(nilai, { denganPassword: !edit });
    if (fields) {
      setErrors(fields);
      return;
    }
    setProses(true);
    setErrorUmum('');
    const body = edit ? data : { ...data, konfirmasiPassword: nilai.konfirmasiPassword };
    const res = await panggilApi(edit ? `/api/mahasiswa/${mahasiswa.id}` : '/api/mahasiswa', { method: edit ? 'PUT' : 'POST', body });
    setProses(false);
    if (res.ok) {
      toast(`Mahasiswa ${res.data.nama} berhasil disimpan.`);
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
        title={edit ? 'Edit Mahasiswa' : 'Tambah Mahasiswa'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={tutup} disabled={proses}>
              Batal
            </Button>
            <Button type="submit" form="form-mahasiswa" loading={proses} loadingLabel="Menyimpan…">
              Simpan
            </Button>
          </>
        }
      >
        <form id="form-mahasiswa" onSubmit={simpan} noValidate className="space-y-4">
          {errorUmum && <Alert variant="danger">{errorUmum}</Alert>}
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="NIM" inputMode="numeric" maxLength={12} required disabled={proses} {...field('nim')} />
            <Input label="Nama Lengkap" maxLength={100} required disabled={proses} {...field('nama')} />
            <div className="md:col-span-2">
              <Input label="Email" type="email" maxLength={100} required disabled={proses} {...field('email')} />
            </div>
            <Select label="Program Studi" required placeholder="Pilih program studi" options={OPSI_PRODI} disabled={proses} {...field('programStudi')} />
            <Select label="Angkatan" required placeholder="Pilih angkatan" options={OPSI_ANGKATAN} disabled={proses} {...field('angkatan')} />
            <Select label="Status" required options={OPSI_STATUS} disabled={proses} {...field('status')} />
            {!edit && <div className="max-md:hidden" />}
            {!edit && (
              <>
                <Input label="Password Awal" type="password" autoComplete="new-password" required disabled={proses} hint="Minimal 8 karakter." {...field('password')} />
                <Input label="Konfirmasi Password" type="password" autoComplete="new-password" required disabled={proses} {...field('konfirmasiPassword')} />
              </>
            )}
          </div>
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
