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
  const { slots, slider: sliderId = 'home' } = await searchParams;
  if (
    typeof sliderId !== 'string' ||
    !(await getDb().slider.findUnique({
      where: { id: sliderId },
      select: { id: true },
    }))
  )
    notFound();
  const context =
    typeof slots === 'string' && slots.length <= 8192 ? slots : undefined;
  const slides = getDb().homeSlide;
  if (id === 'new') {
    const last = await slides.aggregate({
      where: { sliderId },
      _max: { position: true },
    });
    return (
      <SlideEditor
        sliderId={sliderId}
        slots={context}
        key="new"
        position={(last._max.position ?? 0) + 1}
      />
    );
  }
  const slide = await slides.findUnique({ where: { id, sliderId } });
  if (!slide) notFound();
  return (
    <SlideEditor
      sliderId={sliderId}
      slots={context}
      key={id}
      slide={slide}
      position={slide.position}
    />
  );
}
