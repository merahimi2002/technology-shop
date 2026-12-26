import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { allowed } from '@/lib/home-layout-data';
import { PreviewBridge } from './preview-bridge';
import '@/styles/hero.css';
import '@/styles/home-textures.css';
async function Preview() {
  if (!(await allowed())) notFound();
  return <PreviewBridge />;
}
export default function Page() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
