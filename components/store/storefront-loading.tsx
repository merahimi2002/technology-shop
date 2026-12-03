'use client';
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';

const StorefrontReadyContext = createContext<
  ((value: { preview: ReactNode }) => void) | null
>(null);

export function StorefrontReady({
  children,
  preview,
}: {
  children: ReactNode;
  preview?: ReactNode;
}) {
  const ready = useContext(StorefrontReadyContext);
  useLayoutEffect(() => {
    ready?.({ preview });
  }, [ready, preview]);
  return children;
}
export function StorefrontLoading({
  children,
  fallback,
  showPreview = true,
  duration = 240,
}: {
  children: ReactNode;
  fallback: ReactNode;
  showPreview?: boolean;
  duration?: number;
}) {
  const preview = useSkeletonPreview() && showPreview;
  const [ready, setReady] = useState<{ preview: ReactNode }>();
  const [previewSkeleton, setPreviewSkeleton] = useState<{
    preview: ReactNode;
  }>();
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
      document.documentElement.hasAttribute('data-locale-moving') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;

    const animation = root.animate(
      [{ height: `${from}px` }, { height: `${to}px` }],
      { duration, easing: 'cubic-bezier(0.23,1,0.32,1)' },
    );
    resizeAnimation.current = animation;
    root.dataset.resizing = '';
    animation.onfinish = () => {
      if (resizeAnimation.current !== animation) return;
      resizeAnimation.current = undefined;
      delete root.dataset.resizing;
    };
  }, [showSkeleton, duration]);

  const layer =
    'motion-safe:transition-opacity motion-safe:duration-(--storefront-loading-duration) motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)] [[data-locale-moving]_&]:transition-none data-[inactive]:pointer-events-none data-[inactive]:absolute data-[inactive]:inset-0 data-[inactive]:overflow-clip data-[inactive]:opacity-0';

  return (
    <div
      ref={frame}
      className="relative data-[resizing]:overflow-clip"
      style={
        { '--storefront-loading-duration': `${duration}ms` } as CSSProperties
      }
    >
      <div
        data-inactive={showSkeleton ? undefined : ''}
        inert={!showSkeleton}
        className={layer}
      >
        <div ref={skeleton} className="flow-root">
          {(preview ? ready : previewSkeleton)?.preview ?? fallback}
        </div>
      </div>
      <div
        data-inactive={showSkeleton ? '' : undefined}
        inert={showSkeleton}
        className={layer}
      >
        <div ref={content} className="flow-root">
          <StorefrontReadyContext value={setReady}>
            {children}
          </StorefrontReadyContext>
        </div>
      </div>
    </div>
  );
}
