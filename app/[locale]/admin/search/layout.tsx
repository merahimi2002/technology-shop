import type { ReactNode } from 'react';
import { AdminSearchPageFrame } from '@/components/admin/admin-page-frame';

export default function Layout({ children }: { children: ReactNode }) {
  return <AdminSearchPageFrame>{children}</AdminSearchPageFrame>;
}
