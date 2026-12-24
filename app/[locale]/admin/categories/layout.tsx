'use client';
import { CategoryViewProvider } from '@/components/admin/category-view';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdminPageFrame } from '@/components/admin/admin-page-frame';
export default function Layout({ children }: { children: ReactNode }) {
  if (usePathname().endsWith('/categories/new')) return children;
  return (
    <CategoryViewProvider>
      <AdminPageFrame page="categories">{children}</AdminPageFrame>
    </CategoryViewProvider>
  );
}
