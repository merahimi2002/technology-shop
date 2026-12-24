'use client';
import { CatalogViewProvider } from '@/components/admin/catalog-view';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdminPageFrame } from '@/components/admin/admin-page-frame';
export default function Layout({ children }: { children: ReactNode }) {
  const editor = usePathname().endsWith('/categories/new');
  return (
    <CatalogViewProvider>
      {editor ? (
        children
      ) : (
        <AdminPageFrame page="categories">{children}</AdminPageFrame>
      )}
    </CatalogViewProvider>
  );
}
