'use client';

import { useTranslations } from 'next-intl';
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';

export const productDetailsGrid =
  'grid items-start gap-7 lg:grid-cols-[minmax(0,1.14fr)_minmax(0,1fr)] lg:gap-10';

type SkeletonProps = {
  imageCount?: number;
  colorCount?: number;
  featureCount?: number;
  relatedCount?: number;
  hasDescription?: boolean;
};
const ProductReadyContext = createContext<
  ((props: SkeletonProps) => void) | null
>(null);

export function ProductDetailsSkeleton({
  imageCount = 4,
  colorCount = 2,
  featureCount = 3,
  relatedCount = 4,
  hasDescription = true,
}: SkeletonProps) {
  const t = useTranslations('productDetails');

  return (
    <div
      role="status"
      aria-busy="true"
      className="motion-reduce:[&_.skeleton]:animate-none"
    >
      <span className="sr-only">{t('loading')}</span>
      <div aria-hidden="true">
        <div className={productDetailsGrid}>
          <div className="min-w-0">
            <div className="skeleton aspect-square rounded-3xl border border-base-300" />
            {imageCount > 1 && (
              <div className="mt-4 flex gap-2 overflow-hidden p-1">
                {Array.from({ length: imageCount }, (_, index) => (
                  <div
                    key={index}
                    className="skeleton size-18 shrink-0 rounded-xl sm:size-22"
                  />
                ))}
              </div>
            )}
          </div>
          <div className="min-w-0 py-1 lg:py-3">
            <div className="mb-4 flex items-center gap-2 py-2">
              <div className="skeleton h-4 w-10" />
              <div className="skeleton h-4 w-24" />
              <div className="skeleton h-4 w-32" />
            </div>
            <div className="skeleton h-10 w-4/5 lg:h-12" />
            <div className="skeleton mt-4 h-6 w-40 sm:h-8" />
            {hasDescription && (
              <div className="mt-5 space-y-3 py-1">
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-2/3" />
              </div>
            )}
            {colorCount > 0 && (
              <div className="mt-6">
                <div className="skeleton h-5 w-10" />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {Array.from({ length: colorCount }, (_, index) => (
                    <div key={index} className="skeleton size-9 rounded-full" />
                  ))}
                  <div className="skeleton h-4 w-16" />
                </div>
              </div>
            )}
            <div className="mt-6 border-t border-base-300 pt-5">
              <div className="skeleton mb-2 h-5 w-12" />
              <div className="skeleton h-8 w-28 rounded-field" />
            </div>
            {featureCount > 0 && (
              <div className="mt-7 border-t border-base-300 pt-5">
                <div className="skeleton mb-3 h-5 w-28" />
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: featureCount }, (_, index) => (
                    <div
                      key={index}
                      className="skeleton h-9 w-24 rounded-field"
                    />
                  ))}
                </div>
              </div>
            )}
            <div className="mt-6 flex items-center gap-3">
              <div className="skeleton h-12 w-36 rounded-full" />
              <div className="skeleton size-12 rounded-full" />
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-[76rem] border-t border-base-300 pt-7 sm:mt-14">
          <div className="skeleton mb-3 h-7 w-40" />
          <div className="skeleton h-16 w-full rounded-2xl" />
        </div>
        {relatedCount > 0 && (
          <div className="mx-auto mt-10 max-w-[76rem] sm:mt-12">
            <div className="skeleton mb-4 h-7 w-40" />
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: relatedCount }, (_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-3xl border border-base-300"
                >
                  <div className="skeleton aspect-[5/4] rounded-none" />
                  <div className="space-y-3 p-5">
                    <div className="skeleton h-4 w-2/5" />
                    <div className="skeleton h-5 w-4/5" />
                    <div className="skeleton h-4 w-full" />
                    <div className="skeleton h-6 w-24" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProductDetailsReady({
  children,
  imageCount,
  colorCount,
  featureCount,
  relatedCount,
  hasDescription,
}: SkeletonProps & { children: ReactNode }) {
  const ready = useContext(ProductReadyContext);
  useLayoutEffect(() => {
    ready?.({
      imageCount,
      colorCount,
      featureCount,
      relatedCount,
      hasDescription,
    });
  }, [
    ready,
    imageCount,
    colorCount,
    featureCount,
    relatedCount,
    hasDescription,
  ]);
  return children;
}

export function ProductDetailsLoading({ children }: { children: ReactNode }) {
  const preview = useSkeletonPreview();
  const [ready, setReady] = useState<SkeletonProps>();
  const [previewSkeleton, setPreviewSkeleton] = useState<SkeletonProps>();
  const showSkeleton = !ready || preview;
  const frame = useRef<HTMLDivElement>(null);
  const skeleton = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const previous = useRef(true);
  const resizeAnimation = useRef<Animation>(undefined);

  useEffect(() => () => resizeAnimation.current?.cancel(), []);

  if (preview && ready && ready !== previewSkeleton) {
    setPreviewSkeleton(ready);
  }

  useLayoutEffect(() => {
    if (previous.current === showSkeleton) return;
    previous.current = showSkeleton;
    const root = frame.current;
    const outgoing = showSkeleton ? content.current : skeleton.current;
    const incoming = showSkeleton ? skeleton.current : content.current;
    if (!root || !outgoing || !incoming) return;

    const from = (
      resizeAnimation.current ? root : outgoing
    ).getBoundingClientRect().height;
    const to = incoming.getBoundingClientRect().height;
    resizeAnimation.current?.cancel();
    resizeAnimation.current = undefined;
    delete root.dataset.resizing;
    if (
      Math.abs(to - from) < 1 ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;

    const animation = root.animate(
      [{ height: `${from}px` }, { height: `${to}px` }],
      { duration: 240, easing: 'cubic-bezier(0.23,1,0.32,1)' },
    );
    resizeAnimation.current = animation;
    root.dataset.resizing = '';
    animation.onfinish = () => {
      if (resizeAnimation.current !== animation) return;
      resizeAnimation.current = undefined;
      delete root.dataset.resizing;
    };
  }, [showSkeleton]);

  const layer =
    'motion-safe:transition-opacity motion-safe:duration-[240ms] motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)] data-[inactive]:pointer-events-none data-[inactive]:absolute data-[inactive]:inset-0 data-[inactive]:overflow-clip data-[inactive]:opacity-0';

  return (
    <div ref={frame} className="relative data-[resizing]:overflow-clip">
      <div
        data-inactive={showSkeleton ? undefined : ''}
        inert={!showSkeleton}
        className={layer}
      >
        <div ref={skeleton} className="flow-root">
          <ProductDetailsSkeleton {...(preview ? ready : previewSkeleton)} />
        </div>
      </div>
      <div
        data-inactive={showSkeleton ? '' : undefined}
        inert={showSkeleton}
        className={layer}
      >
        <div ref={content} className="flow-root">
          <ProductReadyContext value={setReady}>{children}</ProductReadyContext>
        </div>
      </div>
    </div>
  );
}
