import { requireAdminUser } from '@/lib/auth/admin-session';
import { listSlides } from '@/lib/home-slides';
import { ContentCards } from '@/components/admin/content-cards';
import { localizedSlide } from '@/lib/home-slide';

export default async function Page({
  params,
}: PageProps<'/[locale]/admin/slider-products'>) {
  const { locale } = await params;
  await requireAdminUser(locale, '/slider-products');
  const slides = await listSlides();
  return (
    <ContentCards
      slides
      cards={slides.map((row) => {
        const slide = localizedSlide(row, locale);
        return {
          slot: row.id,
          position: row.position,
          image: slide.image,
          title: slide.title || slide.subtitle,
          summary:
            slide.description || (slide.title && slide.subtitle) || slide.href,
        };
      })}
    />
  );
}
