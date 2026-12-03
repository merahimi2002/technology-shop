import { LayoutGrid } from 'lucide-react';
import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { Subtitle } from '@/components/subtitle';
import { Title } from '@/components/title';
import productEntry from './product-entry.module.css';

export function CategoryBanner({
  locale,
  title,
  label,
  description,
  image,
  homeHref,
  homeLabel,
  breadcrumbsLabel,
  brandLabel,
}: {
  locale: string;
  title: string;
  label: string;
  description: string;
  image: StaticImageData;
  homeHref: string;
  homeLabel: string;
  breadcrumbsLabel: string;
  brandLabel: string;
}) {
  return (
    <header
      data-category-banner-locale={locale}
      className={`relative isolate grid overflow-hidden rounded-box bg-base-100 text-base-content ${productEntry.enter}`}
    >
      <div className="relative isolate col-start-1 row-start-1 self-start">
        <Image
          src={image}
          alt={brandLabel}
          loading="eager"
          fetchPriority="high"
          unoptimized
          className="block h-auto w-full brightness-90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-tr from-primary/12 via-secondary/5 to-accent/12"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-base-100 via-base-100/85 via-34% to-transparent to-83% lg:bg-linear-to-r lg:from-base-100/98 lg:via-base-100/80 lg:via-27% lg:to-57% lg:rtl:bg-linear-to-l"
        />
      </div>
      <div className="relative col-start-1 row-start-2 flex self-start px-5 pt-3 sm:px-8 lg:row-start-1 lg:px-10 lg:pt-5">
        <nav
          className="breadcrumbs badge badge-soft badge-accent h-auto min-w-0 max-w-full rounded-box px-3 py-2 text-sm backdrop-blur-md"
          aria-label={breadcrumbsLabel}
        >
          <ul className="flex-wrap">
            <li>
              <Link href={homeHref}>{homeLabel}</Link>
            </li>
            <li aria-current="page">{title}</li>
          </ul>
        </nav>
      </div>
      <div className="relative col-start-1 row-start-1 self-end px-5 pb-2 sm:px-8 sm:pb-4 lg:max-w-[44%] lg:px-10 lg:pb-8">
        <Subtitle
          icon={<LayoutGrid />}
          className="mb-1 text-xs sm:text-sm lg:mb-4"
          delay={0.075}
        >
          {label}
        </Subtitle>
        <Title as="h1" delay={0.15} className="max-lg:leading-tight">
          {title}
        </Title>
        <p className="mt-3 hidden max-w-md text-sm leading-loose text-base-content sm:text-base lg:block">
          {description}
        </p>
      </div>
      <p className="col-start-1 row-start-3 px-5 pt-3 pb-5 text-sm leading-loose sm:px-8 sm:text-base lg:hidden">
        {description}
      </p>
    </header>
  );
}
