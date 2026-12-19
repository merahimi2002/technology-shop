import { Toaster } from '@/components/ui/sonner';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Toaster />
      <AdminShell>{children}</AdminShell>
    </>
  );
}
