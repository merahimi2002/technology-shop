import { Suspense } from 'react';
export default function Layout({
  children,
}: LayoutProps<'/[locale]/admin/slider-products'>) {
  return (
    <Suspense
      fallback={<div className="skeleton h-40 motion-reduce:animate-none" />}
    >
      {children}
    </Suspense>
  );
}
