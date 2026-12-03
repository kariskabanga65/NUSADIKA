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
import { validasiMataKuliah } from '@/lib/validation/master';

const KOSONG = { kode: '', nama: '', sks: '', semester: '', dosenId: '' };
const OPSI_SKS = [1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: `${n} SKS` }));
const OPSI_SEMESTER = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ value: String(n), label: `Semester ${n}` }));

export default function FormMataKuliah({ open, mataKuliah, dosen, onClose, onSaved }) {
  const edit = Boolean(mataKuliah);
  const toast = useToast();
  const { nilai, field, ubah, setErrors, berubah, reset } = useFormState(KOSONG);
  const [proses, setProses] = useState(false);
  const [errorUmum, setErrorUmum] = useState('');
  const [konfirmasiTutup, setKonfirmasiTutup] = useState(false);

  useEffect(() => {
    if (!open) return;
    reset(
      edit
        ? { kode: mataKuliah.kode, nama: mataKuliah.nama, sks: String(mataKuliah.sks), semester: String(mataKuliah.semester), dosenId: String(mataKuliah.dosen.id) }
        : KOSONG,
    );
    setErrorUmum('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mataKuliah]);

  const tutup = () => (berubah && !proses ? setKonfirmasiTutup(true) : !proses && onClose());

  async function simpan(e) {
    e.preventDefault();
    const { data, fields } = validasiMataKuliah(nilai);
    if (fields) {
      setErrors(fields);
      return;
    }
    setProses(true);
    setErrorUmum('');
    const res = await panggilApi(edit ? `/api/mata-kuliah/${mataKuliah.id}` : '/api/mata-kuliah', { method: edit ? 'PUT' : 'POST', body: data });
    setProses(false);
    if (res.ok) {
      toast(`Mata kuliah ${res.data.kode} berhasil disimpan.`);
      onSaved(res.data);
      return;
    }
    if (res.error.fields) setErrors(res.error.fields);
    else setErrorUmum(res.error.message);
  }

  const kode = field('kode');

  return (
    <>
      <Modal
        open={open}
        onClose={tutup}
        title={edit ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah'}
        footer={
          <>
            <Button variant="secondary" onClick={tutup} disabled={proses}>
              Batal
            </Button>
            <Button type="submit" form="form-mata-kuliah" loading={proses} loadingLabel="Menyimpan…">
              Simpan
            </Button>
          </>
        }
      >
        <form id="form-mata-kuliah" onSubmit={simpan} noValidate className="space-y-4">
          {errorUmum && <Alert variant="danger">{errorUmum}</Alert>}
          <Input label="Kode" maxLength={8} required disabled={proses} hint="Contoh: INF301" {...kode} onChange={(e) => ubah('kode', e.target.value.toUpperCase())} />
          <Input label="Nama Mata Kuliah" maxLength={100} required disabled={proses} {...field('nama')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="SKS"
              required
              placeholder="Pilih SKS"
              options={OPSI_SKS}
              disabled={proses}
              hint={edit ? 'Perubahan SKS tidak mengubah SKS pada KRS yang sudah tercatat.' : undefined}
              {...field('sks')}
            />
            <Select label="Semester" required placeholder="Pilih semester" options={OPSI_SEMESTER} disabled={proses} {...field('semester')} />
          </div>
          <Select label="Dosen Pengampu" required placeholder="Pilih dosen" options={dosen.map((d) => ({ value: String(d.id), label: d.nama }))} disabled={proses} {...field('dosenId')} />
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
