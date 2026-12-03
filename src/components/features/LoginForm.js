'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Lock, Mail } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { tujuanSetelahLogin } from '@/lib/roles';
import { validasiLogin } from '@/lib/validation/auth';

export default function LoginForm({ next, sesiBerakhir }) {
  const router = useRouter();
  const [nilai, setNilai] = useState({ email: '', password: '' });
  const [disentuh, setDisentuh] = useState({});
  const [errorServer, setErrorServer] = useState('');
  const [proses, setProses] = useState(false);
  const refEmail = useRef(null);
  const refPassword = useRef(null);

  const { data, fields } = validasiLogin(nilai);
  const errorField = (nama) => (disentuh[nama] ? fields?.[nama] : undefined);

  const props = (nama) => ({
    name: nama,
    value: nilai[nama],
    disabled: proses,
    error: errorField(nama),
    onChange: (e) => setNilai((n) => ({ ...n, [nama]: e.target.value })),
    onBlur: () => nilai[nama] && setDisentuh((d) => ({ ...d, [nama]: true })),
  });

  async function kirim(e) {
    e.preventDefault();
    setDisentuh({ email: true, password: true });
    if (fields) {
      (fields.email ? refEmail : refPassword).current.focus();
      return;
    }
    setErrorServer('');
    setProses(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const hasil = await res.json();
      if (res.ok) {
        router.replace(tujuanSetelahLogin(hasil.data.user.role, next));
        router.refresh();
        return;
      }
      gagal(res.status >= 500 ? 'Tidak dapat terhubung. Coba lagi.' : hasil.error.message);
    } catch {
      gagal('Tidak dapat terhubung. Coba lagi.');
    }
  }

  function gagal(pesan) {
    // Field harus aktif kembali sebelum dapat difokuskan.
    flushSync(() => {
      setErrorServer(pesan);
      setProses(false);
      setNilai((n) => ({ ...n, password: '' }));
      setDisentuh({});
    });
    refPassword.current.focus();
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      {errorServer ? (
        <Alert variant="danger">{errorServer}</Alert>
      ) : (
        sesiBerakhir && <Alert variant="warning">Sesi berakhir, silakan masuk kembali.</Alert>
      )}
      <Input ref={refEmail} label="Email" type="email" icon={Mail} autoComplete="username" required {...props('email')} />
      <Input ref={refPassword} label="Password" type="password" icon={Lock} autoComplete="current-password" required {...props('password')} />
      <Button type="submit" size="lg" className="w-full" loading={proses} loadingLabel="Memproses…">
        Masuk
      </Button>
    </form>
  );
}
