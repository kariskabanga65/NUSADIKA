import { wajibHalaman } from '@/lib/auth/session';

export default async function Layout({ children }) {
  await wajibHalaman('MAHASISWA');
  return children;
}
