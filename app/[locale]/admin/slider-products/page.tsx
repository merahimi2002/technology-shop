import { notFound } from 'next/navigation';
import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { editableSlides } from '@/lib/home-slides';

import { localizedSlide } from '@/lib/home-slide';
import {
  isCategorySelection,
  isSliderDraft,
  carouselItems,
  sliderCounts,
} from '@/lib/home-products';
import { SliderEditor } from '@/components/admin/showcase-editor';

export default async function Page({
  params,
  searchParams,
}: PageProps<'/[locale]/admin/slider-products'>) {
  const { locale } = await params;
  await requireAdminUser(locale, '/slider-products');
  const { slider: sliderId = 'home' } = await searchParams;
  if (typeof sliderId !== 'string') notFound();
  const [slides, settings] = await Promise.all([
    editableSlides(sliderId),
    getDb().slider.findUnique({
      where: { id: sliderId },
      select: {
        nameFa: true,
        nameEn: true,
        sliderDraft: true,
        sliderDirty: true,
        sliderSelection: true,
      },
    }),
  ]);
  if (!settings) notFound();
  const valid = (v: unknown) => isSliderDraft(v) || isCategorySelection(v);
  const draft = valid(settings?.sliderDraft) ? settings.sliderDraft : null;
  const selection =
    draft ??
    (valid(settings?.sliderSelection) ? settings.sliderSelection : null);
  const initial =
    selection &&
    selection.count === selection.ids.length &&
    selection.count > 0 &&
    selection.count <= sliderCounts.length
      ? selection.ids.map((id) => (slides.some((s) => s.id === id) ? id : ''))
      : carouselItems(slides, selection?.ids ?? [], selection?.count)
          .slice(0, sliderCounts.length)
          .map((s) => s.id);
  const cards = slides.map((row) => {
    const slide = localizedSlide(row, locale, true);
    return {
      id: row.id,
      position: row.position,
      image: slide.image,
      title: slide.title || slide.subtitle,
      summary:
        slide.description || (slide.title && slide.subtitle) || slide.href,
    };
  });
  return (
    <SliderEditor
      sliderId={sliderId}
      sliderName={locale === 'fa' ? settings.nameFa : settings.nameEn}
      key={sliderId + slides.map((row) => row.updatedAt.getTime()).join('-')}
      cards={cards}
      initial={initial}
      hasDraft={!!draft || !!settings?.sliderDirty}
    />
  );
}
