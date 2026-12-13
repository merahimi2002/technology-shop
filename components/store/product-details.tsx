'use client';

import {
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Heart,
  Star,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { PiShoppingCartFill, PiShoppingCartLight } from 'react-icons/pi';
import { GradientButton } from '@/components/gradient-button';
import { Title } from '@/components/title';
import { ImagePreview } from '@/components/ui/image-preview';
import { SoldOutStamp } from './sold-out-stamp';
import {
  selectionKey,
  selectionPath,
  useStorefrontSelections,
} from './storefront-selections';
import { productDetailsGrid } from './product-details-skeleton';
import { useHorizontalDrag } from './use-horizontal-drag';
import productEntry from './product-entry.module.css';

type Variant = {
  id: string;
  modelKey: string;
  name: string;
  price: string;
  originalPrice?: string;
  discount?: string;
  available: boolean;
  color?: { name: string; hex: string };
  colorName?: string | null;
  images?: string[];
};
const galleryArrowClass =
  'btn btn-circle btn-soft btn-primary pointer-events-auto disabled:border-base-300! disabled:bg-base-200! disabled:text-base-content/55! disabled:opacity-75!';
const variantTextTransition =
  'motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:starting:opacity-60';

export function ProductDetails({
  href,
  name,
  images: productImages,
  variants,
  currency,
  rating,
  features = [],
  breadcrumb,
}: {
  href: string;
  name: string;
  images: string[];
  variants: Variant[];
  currency: string;
  rating?: number;
  features?: readonly string[];
  breadcrumb: ReactNode;
}) {
  const t = useTranslations('productDetails');
  const format = useFormatter();
  const ratingScore =
    rating !== undefined && Number.isFinite(rating)
      ? Math.max(1, Math.min(5, rating))
      : null;
  const ratingNumber =
    ratingScore === null
      ? null
      : format.number(ratingScore, { maximumFractionDigits: 2 });
  const catalog = useTranslations('categories');
  const {
    selections,
    toggle,
    pending: selectionsPending,
  } = useStorefrontSelections();
  const zoom = useRef<HTMLDialogElement>(null);
  const thumbnails = useRef<HTMLUListElement>(null);
  const thumbnailDrag = useHorizontalDrag(false, true);
  const selectedThumbnail = useRef<HTMLButtonElement>(null);
  const zoomFrame = useRef<HTMLDivElement>(null);
  const zoomPicture = useRef<HTMLDivElement>(null);
  const swipeTrack = useRef<HTMLDivElement>(null);
  const swipeAnimation = useRef<Animation>(undefined);
  const skipZoomFade = useRef(false);
  const lastZoomImage = useRef<string>(undefined);
  const swipeStart = useRef<{
    id: number;
    x: number;
    y: number;
    offset: number;
  }>(undefined);
  const images = Array.from(
    new Set([
      ...productImages,
      ...variants.flatMap(({ images }) => images ?? []),
    ]),
  );
  const initialVariant =
    variants.find(({ available }) => available) ?? variants[0];
  const [photo, setPhoto] = useState(() =>
    Math.max(0, images.indexOf(initialVariant?.images?.[0] ?? '')),
  );
  const [variantId, setVariantId] = useState(initialVariant?.id);
  const [filterModels, setFilterModels] = useState(false);
  const modelFilterName = useId();
  const variant = variants.find(({ id }) => id === variantId);
  const unavailable = !variant?.available;
  const productSoldOut = !variants.some(({ available }) => available);
  const models = new Map<string, Variant[]>();
  for (const option of variants) {
    const options = models.get(option.modelKey);
    if (options) options.push(option);
    else models.set(option.modelKey, [option]);
  }
  const colorVariants = variants.filter(
    (option) => option.modelKey === variant?.modelKey && option.color,
  );
  const path = selectionPath(href);
  const selection = {
    href,
    name,
    image: variant?.images?.[0] ?? productImages[0],
  };
  const cartSelection = variant
    ? {
        ...selection,
        image:
          variant.images?.[0] ?? (variant.colorName ? null : productImages[0]),
        variant: {
          id: variant.id,
          model: variant.name,
          color: variant.colorName,
        },
      }
    : null;
  const inBag =
    !unavailable &&
    cartSelection !== null &&
    selections.cart.some(
      (item) =>
        selectionKey('cart', item) === selectionKey('cart', cartSelection),
    );
  const favorite = selections.favorite.some(
    (item) => selectionPath(item.href) === path,
  );
  const CartIcon = inBag ? PiShoppingCartFill : PiShoppingCartLight;
  const image = images[photo];
  const multipleImages = images.length > 1;

  useLayoutEffect(() => {
    const list = thumbnails.current;
    const selected = selectedThumbnail.current;
    if (!list || !selected) return;
    const bounds = list.getBoundingClientRect();
    const item = selected.getBoundingClientRect();
    const left = item.left - bounds.left - 4;
    const right = item.right - bounds.right + 4;
    if (left < 0 || right > 0) {
      list.scrollBy({
        left: left < 0 ? left : right,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      });
    }
  }, [photo]);

  const resetSwipe = useCallback(() => {
    swipeStart.current = undefined;
    swipeAnimation.current?.cancel();
    swipeAnimation.current = undefined;
    swipeTrack.current?.style.removeProperty('translate');
  }, []);

  useLayoutEffect(() => {
    resetSwipe();
    const frame = zoomFrame.current;
    const picture = zoomPicture.current;
    if (!frame || !picture || !image) return;

    const observer = new ResizeObserver(() => {
      if (!zoom.current?.open) return;
      const { width, height } = picture.getBoundingClientRect();
      if (!width || !height) return;
      const photoChanged = lastZoomImage.current !== image;
      if (
        photoChanged &&
        lastZoomImage.current &&
        !skipZoomFade.current &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        picture.animate([{ opacity: 0.25 }, { opacity: 1 }], {
          duration: 240,
          easing: 'ease-out',
        });
      }
      frame.style.width = `${width}px`;
      frame.style.height = `${height}px`;
      frame.dataset.sized = '';
      lastZoomImage.current = image;
      skipZoomFade.current = false;
    });
    observer.observe(picture);
    return () => observer.disconnect();
  }, [image, resetSwipe]);

  function selectPhoto(index: number) {
    setPhoto(index);
    const matches = variants.filter((option) =>
      option.images?.includes(images[index]),
    );
    if (matches.length === 1) setVariantId(matches[0].id);
  }

  function movePhoto(step: number) {
    resetSwipe();
    selectPhoto(Math.min(images.length - 1, Math.max(0, photo + step)));
  }

  function selectVariant(id: string) {
    setVariantId(id);
    const cover =
      variants.find((option) => option.id === id)?.images?.[0] ??
      productImages[0];
    if (cover) setPhoto(images.indexOf(cover));
  }

  function settleSwipe(offset: number, step: number) {
    const track = swipeTrack.current;
    const width = zoomFrame.current?.clientWidth;
    if (!track || !width || !offset) {
      resetSwipe();
      return;
    }

    function finish() {
      if (step) {
        skipZoomFade.current = true;
        selectPhoto(photo + step);
      } else {
        resetSwipe();
      }
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }

    const animation = track.animate(
      [{ translate: `${offset}px 0` }, { translate: `${-step * width}px 0` }],
      {
        duration: 220,
        easing: 'cubic-bezier(0.2, 0.75, 0.25, 1)',
        fill: 'forwards',
      },
    );
    swipeAnimation.current = animation;
    animation.onfinish = finish;
  }

  return (
    <div className={productDetailsGrid}>
      <div className="min-w-0">
        <div
          className={`relative isolate aspect-square overflow-hidden rounded-3xl border border-base-300 bg-base-200 dark:border-white/10 dark:bg-[#101119] ${productEntry.enter}`}
        >
          <div
            className={`absolute inset-0 motion-safe:transition-opacity motion-safe:duration-[240ms] motion-safe:ease-out ${unavailable ? 'opacity-65 grayscale' : ''}`}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,color-mix(in_srgb,var(--color-primary)_23%,transparent),transparent_73%)] dark:bg-[radial-gradient(ellipse_at_50%_46%,color-mix(in_srgb,var(--color-primary)_42%,transparent),transparent_73%)]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] bg-size-[26px_26px] opacity-[0.07] mask-[radial-gradient(ellipse_at_center,#000,transparent_75%)]"
            />
            <div
              aria-hidden="true"
              className="absolute -end-10 top-12 size-36 rounded-full border border-current opacity-10 sm:size-52"
            />
            <div
              aria-hidden="true"
              className="absolute -start-12 bottom-12 size-36 rounded-full border border-current opacity-10 sm:size-56"
            />
            <div
              className="group/lens absolute inset-[10%] drop-shadow-[0_20px_16px_#0003]"
              onPointerMove={(event) => {
                if (!image || productSoldOut || event.pointerType !== 'mouse')
                  return;
                const frame = event.currentTarget;
                const bounds = frame.getBoundingClientRect();
                frame.style.setProperty(
                  '--lens-x',
                  `${event.clientX - bounds.left}px`,
                );
                frame.style.setProperty(
                  '--lens-y',
                  `${event.clientY - bounds.top}px`,
                );
                frame.dataset.magnifying = '';
              }}
              onPointerLeave={(event) => {
                delete event.currentTarget.dataset.magnifying;
              }}
            >
              <div
                key={image}
                className="size-full motion-safe:transition-opacity motion-safe:duration-[240ms] motion-safe:ease-out motion-safe:starting:opacity-25 [&>span]:grid-rows-[minmax(0,1fr)] [&>span]:bg-transparent"
              >
                <ImagePreview image={image} alt={name} size={720} />
              </div>
              {image && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-base-200 opacity-0 [clip-path:circle(clamp(38px,8vw,75px)_at_var(--lens-x,50%)_var(--lens-y,50%))] group-data-magnifying/lens:opacity-100 dark:bg-[#101119]"
                >
                  <div className="absolute inset-0 scale-200 [transform-origin:var(--lens-x,50%)_var(--lens-y,50%)] [&>span]:grid-rows-[minmax(0,1fr)] [&>span]:bg-transparent">
                    <ImagePreview image={image} size={720} />
                  </div>
                </div>
              )}
            </div>
            {variant?.discount && (
              <span className="absolute start-5 top-0 min-w-16 rounded-b-xl bg-linear-to-br from-[color-mix(in_srgb,var(--color-accent)_78%,black)] to-[color-mix(in_srgb,var(--color-accent)_44%,black)] px-4 py-2 text-center text-sm font-bold text-white">
                {variant.discount}
              </span>
            )}
            {image && (
              <button
                type="button"
                className="btn btn-circle absolute end-4 top-4 border-base-300 bg-base-100 text-primary"
                aria-label={t('zoom')}
                disabled={productSoldOut}
                onClick={() => zoom.current?.showModal()}
              >
                <ZoomIn size={19} aria-hidden="true" />
              </button>
            )}
          </div>
          <div
            aria-hidden={!unavailable}
            className="pointer-events-none absolute inset-0 grid place-items-center aria-hidden:opacity-0 motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)]"
          >
            <SoldOutStamp label={catalog('productOutOfStock')} />
          </div>
        </div>
        {multipleImages && (
          <ul
            ref={thumbnails}
            {...thumbnailDrag}
            className={`mt-4 flex gap-2 overflow-x-auto overscroll-x-contain p-1 select-none [scrollbar-color:var(--color-primary)_var(--color-base-300)] [scrollbar-width:thin] pointer-fine:cursor-grab pointer-fine:[&_button]:cursor-grab pointer-fine:data-[dragging]:cursor-grabbing pointer-fine:data-[dragging]:[&_button]:cursor-grabbing ${productEntry.enter} delay-75`}
          >
            {images.map((source, index) => (
              <li key={source} className="shrink-0">
                <button
                  ref={photo === index ? selectedThumbnail : undefined}
                  type="button"
                  aria-label={t('photo', { number: index + 1 })}
                  aria-pressed={photo === index}
                  disabled={productSoldOut}
                  onClick={() => selectPhoto(index)}
                  className="btn btn-square size-18 rounded-xl border border-base-300 bg-base-100 p-1 aria-pressed:border-primary aria-pressed:ring-2 aria-pressed:ring-primary/35 sm:size-22"
                >
                  <ImagePreview image={source} size={88} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {image && (
          <dialog
            ref={zoom}
            className="modal"
            aria-label={t('zoom')}
            onClose={() => {
              lastZoomImage.current = undefined;
              resetSwipe();
              skipZoomFade.current = false;
              const frame = zoomFrame.current;
              if (frame) {
                frame.removeAttribute('style');
                delete frame.dataset.sized;
              }
            }}
            onKeyDown={(event) => {
              if (
                !multipleImages ||
                (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
              )
                return;
              event.preventDefault();
              movePhoto(event.key === 'ArrowLeft' ? 1 : -1);
            }}
          >
            <div className="relative my-12 w-fit">
              <form method="dialog" className="absolute -top-12 right-0">
                <button
                  type="submit"
                  className="btn btn-circle btn-soft btn-error"
                  aria-label={t('close')}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </form>
              <div
                ref={zoomFrame}
                className="group/zoom relative touch-pan-y overflow-hidden rounded-box shadow-xl select-none motion-safe:transition-[width,height] motion-safe:duration-[260ms] motion-safe:ease-out"
                onDragStart={(event) => event.preventDefault()}
                onPointerDown={(event) => {
                  if (
                    !multipleImages ||
                    swipeAnimation.current ||
                    !event.isPrimary ||
                    event.button !== 0
                  )
                    return;
                  swipeStart.current = {
                    id: event.pointerId,
                    x: event.clientX,
                    y: event.clientY,
                    offset: 0,
                  };
                  event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={(event) => {
                  const start = swipeStart.current;
                  if (start?.id !== event.pointerId || !swipeTrack.current)
                    return;
                  const dx = event.clientX - start.x;
                  const dy = event.clientY - start.y;
                  if (!start.offset && Math.abs(dx) <= Math.abs(dy)) return;
                  const limit = event.currentTarget.clientWidth;
                  const atEdge =
                    dx < 0 ? photo === images.length - 1 : photo === 0;
                  start.offset = Math.max(
                    -limit,
                    Math.min(limit, atEdge ? dx * 0.25 : dx),
                  );
                  swipeTrack.current.style.translate = `${start.offset}px 0`;
                }}
                onPointerUp={(event) => {
                  const start = swipeStart.current;
                  if (start?.id !== event.pointerId) return;
                  swipeStart.current = undefined;
                  const direction = start.offset < 0 ? 1 : -1;
                  const target = photo + direction;
                  const threshold = Math.min(
                    64,
                    event.currentTarget.clientWidth * 0.2,
                  );
                  const step =
                    Math.abs(start.offset) >= threshold &&
                    target >= 0 &&
                    target < images.length
                      ? direction
                      : 0;
                  settleSwipe(start.offset, step);
                }}
                onLostPointerCapture={(event) => {
                  const start = swipeStart.current;
                  if (start?.id !== event.pointerId) return;
                  swipeStart.current = undefined;
                  settleSwipe(start.offset, 0);
                }}
              >
                <div
                  ref={swipeTrack}
                  className="relative group-data-sized/zoom:absolute group-data-sized/zoom:inset-0"
                >
                  {images[photo - 1] && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-y-0 right-full w-full [&>span]:bg-transparent"
                    >
                      <ImagePreview
                        image={images[photo - 1]}
                        size={960}
                        loading="eager"
                      />
                    </div>
                  )}
                  {images[photo + 1] && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-y-0 left-full w-full [&>span]:bg-transparent"
                    >
                      <ImagePreview
                        image={images[photo + 1]}
                        size={960}
                        loading="eager"
                      />
                    </div>
                  )}
                  <div
                    key={image}
                    ref={zoomPicture}
                    className="w-max group-data-sized/zoom:absolute group-data-sized/zoom:top-1/2 group-data-sized/zoom:left-1/2 group-data-sized/zoom:-translate-1/2 [&>span]:block [&>span]:size-auto [&_img]:size-auto [&_img]:max-h-[min(67dvh,42rem)] [&_img]:max-w-[92vw] sm:[&_img]:max-w-[min(80vw,48rem)]"
                  >
                    <ImagePreview
                      image={image}
                      alt={name}
                      size={960}
                      loading="eager"
                    />
                  </div>
                </div>
              </div>
              {multipleImages && (
                <div
                  dir="ltr"
                  className="pointer-events-none absolute inset-x-0 top-full mt-2 flex justify-center gap-2 sm:-inset-x-14 sm:top-1/2 sm:mt-0 sm:-translate-y-1/2 sm:justify-between"
                >
                  <button
                    type="button"
                    className={galleryArrowClass}
                    aria-label={t('nextPhoto')}
                    disabled={photo === images.length - 1}
                    onClick={() => movePhoto(1)}
                  >
                    <ChevronLeft size={20} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={galleryArrowClass}
                    aria-label={t('previousPhoto')}
                    disabled={photo === 0}
                    onClick={() => movePhoto(-1)}
                  >
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
            <form method="dialog" className="modal-backdrop">
              <button aria-label={t('close')} />
            </form>
          </dialog>
        )}
      </div>

      <section className="min-w-0 py-1 lg:py-3">
        {breadcrumb}
        <Title as="h1" delay={0.075} className="wrap-anywhere">
          {name}
        </Title>
        <p
          className={`mt-4 flex min-h-6 flex-wrap items-center gap-x-2.5 gap-y-1 text-sm ${productEntry.enter} delay-100`}
        >
          <span className="inline-flex gap-0.5" dir="ltr" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
              <span
                key={index}
                className="relative block size-4 text-base-content/45"
              >
                <Star size={16} />
                <span
                  className="absolute inset-y-0 left-0 overflow-hidden text-warning"
                  style={{
                    width: `${Math.max(0, Math.min(100, (ratingScore ?? 0) * 100 - index * 100))}%`,
                  }}
                >
                  <Star size={16} className="fill-current" />
                </span>
              </span>
            ))}
          </span>
          {ratingNumber === null ? (
            <span className="text-base-content/75">{t('noRating')}</span>
          ) : (
            <>
              <span className="sr-only">
                {t('ratingLabel', { score: ratingNumber })}
              </span>
              <bdi aria-hidden="true" className="font-bold tabular-nums">
                {ratingNumber}
              </bdi>
            </>
          )}
        </p>
        <div
          className={`mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 ${productEntry.enter} delay-150`}
          aria-live="polite"
        >
          {variant && (
            <div className="space-y-1">
              {variant.originalPrice && (
                <p className="text-sm text-base-content/65">
                  <span className="sr-only">{t('originalPrice')}</span>
                  <del>
                    <bdi>{variant.originalPrice}</bdi> {currency}
                  </del>
                </p>
              )}
              <p className="flex flex-wrap items-center gap-1.5 text-primary">
                <bdi
                  key={variant.price}
                  className={`text-2xl leading-none font-extrabold tabular-nums sm:text-3xl ${variantTextTransition}`}
                >
                  {variant.price}
                </bdi>
                <span className="text-sm font-medium">{currency}</span>
              </p>
            </div>
          )}
        </div>
        {colorVariants.length > 0 && (
          <fieldset className={`mt-6 ${productEntry.enter} delay-200`}>
            <legend className="text-sm font-bold">{t('color')}</legend>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {colorVariants.map(({ id, color, available }) => {
                if (!color) return null;
                const label = available
                  ? color.name
                  : t('unavailableVariant', { name: color.name });
                return (
                  <button
                    key={id}
                    type="button"
                    aria-label={label}
                    title={label}
                    aria-pressed={id === variantId}
                    disabled={productSoldOut}
                    onClick={() => selectVariant(id)}
                    className="btn btn-circle size-9 border border-base-300 bg-base-100 p-1 aria-pressed:border-primary aria-pressed:ring-2 aria-pressed:ring-primary/25 motion-safe:transition-[box-shadow,border-color] motion-safe:duration-150"
                  >
                    <span
                      aria-hidden="true"
                      className="relative size-full overflow-hidden rounded-full border border-base-content/15"
                      style={{ backgroundColor: color.hex }}
                    >
                      {!available && (
                        <span className="absolute inset-0 grid place-items-center">
                          <span className="h-0.5 w-[140%] shrink-0 -rotate-45 rounded-full bg-error ring-1 ring-base-100" />
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
              {variant?.color && (
                <span
                  key={variant.color.name}
                  className={`text-sm text-base-content/75 ${variantTextTransition}`}
                >
                  {variant.color.name}
                </span>
              )}
            </div>
          </fieldset>
        )}

        {models.size > 0 && (
          <fieldset
            className={`mt-6 border-t border-base-300 pt-5 ${productEntry.enter} delay-200`}
          >
            <legend className="sr-only">{t('variant')}</legend>
            <p className="mb-2 text-sm font-semibold" aria-hidden="true">
              {t('variant')}
            </p>
            {models.size === 1 ? (
              <span className="badge badge-soft badge-secondary h-8 max-w-full truncate">
                <bdi>{variant?.name}</bdi>
              </span>
            ) : (
              <form
                className="filter min-w-0 gap-y-1 motion-reduce:[&_input]:transition-none"
                onSubmit={(event) => event.preventDefault()}
                onReset={(event) => {
                  event.preventDefault();
                  setFilterModels(false);
                }}
              >
                <input
                  type="reset"
                  value="×"
                  aria-label={t('showAllModels')}
                  title={t('showAllModels')}
                  className="btn btn-square btn-sm btn-soft btn-error"
                />
                {Array.from(models, ([modelKey, options]) => {
                  const { name } = options[0];
                  const label = options.some(({ available }) => available)
                    ? name
                    : t('unavailableVariant', { name });
                  return (
                    <input
                      key={modelKey}
                      type="radio"
                      name={modelFilterName}
                      value={modelKey}
                      aria-label={label}
                      title={label}
                      checked={filterModels && modelKey === variant?.modelKey}
                      disabled={productSoldOut}
                      onChange={() => {
                        const sameColor = variant?.color?.hex;
                        const next =
                          options.find(
                            (option) =>
                              sameColor && option.color?.hex === sameColor,
                          ) ??
                          options.find(({ available }) => available) ??
                          options[0];
                        selectVariant(next.id);
                        setFilterModels(true);
                      }}
                      className="btn btn-sm btn-soft btn-secondary max-w-full truncate"
                    />
                  );
                })}
              </form>
            )}
          </fieldset>
        )}
        {features.length > 0 && (
          <section
            className={`mt-7 border-t border-base-300 pt-5 ${productEntry.enter} delay-250`}
          >
            <h2 className="mb-3 text-sm font-bold">{t('features')}</h2>
            <ul className="flex flex-wrap gap-2">
              {features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-1.5 rounded-field bg-base-200 px-3 py-2 text-sm"
                >
                  <CircleCheck
                    size={15}
                    aria-hidden="true"
                    className="shrink-0 text-secondary"
                  />
                  {feature}
                </li>
              ))}
            </ul>
          </section>
        )}
        <div
          className={`mt-6 flex items-center gap-3 ${productEntry.enter} delay-300`}
        >
          <GradientButton
            className="h-12 w-fit"
            icon={<CartIcon />}
            disabled={unavailable || selectionsPending}
            aria-pressed={inBag}
            onClick={() => {
              if (!unavailable && cartSelection) toggle('cart', cartSelection);
            }}
          >
            {catalog(
              inBag ? 'productActions.cartSelected' : 'productActions.cart',
            )}
          </GradientButton>
          <button
            type="button"
            className="btn btn-square btn-outline btn-accent size-12 rounded-full aria-pressed:bg-accent/10 aria-pressed:text-accent"
            disabled={unavailable || selectionsPending}
            aria-label={catalog(
              favorite
                ? 'productActions.favoriteSelected'
                : 'productActions.favorite',
            )}
            aria-pressed={favorite}
            onClick={() => toggle('favorite', selection)}
          >
            <Heart
              size={20}
              aria-hidden="true"
              className={favorite ? 'fill-accent text-accent' : undefined}
            />
          </button>
        </div>
      </section>
    </div>
  );
}
