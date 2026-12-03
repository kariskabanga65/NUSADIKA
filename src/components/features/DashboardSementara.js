import { LayoutDashboard } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';

export default function DashboardSementara({ sapaan }) {
  return (
    <>
      <PageHeader eyebrow="Dashboard" title={sapaan} />
      <Card>
        <EmptyState icon={LayoutDashboard} title="Ringkasan belum tersedia" description="Isi dashboard dikerjakan pada tahap berikutnya." />
      </Card>
    </>
  );
}
