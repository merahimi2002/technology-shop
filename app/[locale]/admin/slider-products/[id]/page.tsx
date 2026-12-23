import { notFound } from 'next/navigation';
import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { SlideEditor } from '@/components/admin/slide-editor';
export default async function Page({
  params,
  searchParams,
}: PageProps<'/[locale]/admin/slider-products/[id]'>) {
  const { locale, id } = await params;
  await requireAdminUser(locale, '/slider-products/' + id);
  const { slots } = await searchParams;
  const context =
    typeof slots === 'string' && slots.length <= 8192 ? slots : undefined;
  const slides = getDb().homeSlide;
  if (id === 'new') {
    const last = await slides.aggregate({ _max: { position: true } });
    return (
      <SlideEditor
        slots={context}
        key="new"
        position={(last._max.position ?? 0) + 1}
      />
    );
  }
  const slide = await slides.findUnique({ where: { id } });
  if (!slide) notFound();
  return (
    <SlideEditor
      slots={context}
      key={id}
      slide={slide}
      position={slide.position}
    />
  );
}
