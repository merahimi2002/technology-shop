'use client';
import { usePathname } from 'next/navigation';
import { CatalogViewProvider } from '@/components/admin/catalog-view';
import type { ReactNode } from 'react';
import { AdminPageFrame } from '@/components/admin/admin-page-frame';

export default function Layout({ children }: { children: ReactNode }) {
  const list = usePathname().endsWith('/admin/products');
  return (
    <CatalogViewProvider>
      {list ? (
        <AdminPageFrame page="products">{children}</AdminPageFrame>
      ) : (
        children
      )}
    </CatalogViewProvider>
  );
}
