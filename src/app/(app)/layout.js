import Shell from '@/components/layout/Shell';
import { wajibHalaman } from '@/lib/auth/session';

export default async function AppLayout({ children }) {
  const user = await wajibHalaman();
  return <Shell user={user}>{children}</Shell>;
}
