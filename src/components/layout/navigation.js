// Struktur menu per role (design.md §6.1). `siap: false` = halaman belum dibuat.
// `awalan` = cakupan path item bila berbeda dari href (mis. tab laporan).
import { Award, BarChart3, BookOpen, ClipboardList, GraduationCap, History, LayoutDashboard, Presentation, UserCog } from 'lucide-react';

export const MENU = {
  ADMIN: [
    { items: [{ label: 'Dashboard', href: '/admin', icon: LayoutDashboard, siap: true }] },
    {
      grup: 'Data Master',
      items: [
        { label: 'Mahasiswa', href: '/admin/mahasiswa', icon: GraduationCap, siap: true },
        { label: 'Dosen', href: '/admin/dosen', icon: Presentation, siap: true },
        { label: 'Mata Kuliah', href: '/admin/mata-kuliah', icon: BookOpen, siap: true },
      ],
    },
    {
      grup: 'Akademik',
      items: [
        { label: 'KRS', href: '/admin/krs', icon: ClipboardList, siap: true },
        { label: 'Nilai', href: '/admin/nilai', icon: Award, siap: true },
      ],
    },
    { grup: 'Laporan', items: [{ label: 'Laporan Akademik', href: '/admin/laporan/mahasiswa', awalan: '/admin/laporan', icon: BarChart3, siap: true }] },
    { grup: 'Sistem', items: [{ label: 'Pengguna', href: '/admin/users', icon: UserCog, siap: true }] },
  ],
  DOSEN: [
    { items: [{ label: 'Dashboard', href: '/dosen', icon: LayoutDashboard, siap: true }] },
    {
      grup: 'Pengajaran',
      items: [
        { label: 'Mata Kuliah Saya', href: '/dosen/mata-kuliah', icon: BookOpen, siap: true },
        { label: 'Rekap Nilai', href: '/dosen/rekap-nilai', icon: BarChart3, siap: true },
      ],
    },
  ],
  MAHASISWA: [
    { items: [{ label: 'Dashboard', href: '/mahasiswa', icon: LayoutDashboard, siap: true }] },
    {
      grup: 'Akademik',
      items: [
        { label: 'Mata Kuliah', href: '/mahasiswa/mata-kuliah', icon: BookOpen, siap: true },
        { label: 'KRS Saya', href: '/mahasiswa/krs', icon: ClipboardList, siap: true },
        { label: 'Riwayat KRS', href: '/mahasiswa/krs/riwayat', icon: History, siap: true },
        { label: 'Nilai (KHS)', href: '/mahasiswa/nilai', icon: Award, siap: true },
      ],
    },
  ],
};

// Item menu yang paling cocok untuk sebuah path: sama persis atau awalan terpanjang
// (mis. /admin/mahasiswa/12 → Mahasiswa). Dashboard hanya aktif bila sama persis.
export function itemAktif(role, pathname) {
  let terbaik = null;
  for (const item of MENU[role].flatMap((b) => b.items)) {
    const cakupan = item.awalan ?? item.href;
    const cocok = pathname === item.href || pathname === cakupan || (cakupan.split('/').length > 2 && pathname.startsWith(`${cakupan}/`));
    if (cocok && (!terbaik || cakupan.length > (terbaik.awalan ?? terbaik.href).length)) terbaik = item;
  }
  return terbaik;
}
