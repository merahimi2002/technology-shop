'use client';
import { ImagePreview } from '@/components/ui/image-preview';
export function CategoryThumbnail({
  id,
  path,
  name,
  large = false,
}: {
  id: string;
  path: string | null;
  name: string;
  large?: boolean;
}) {
  return (
    <span
      className={
        large
          ? 'block size-20 shrink-0 text-primary [&_img]:p-1.5'
          : 'size-10 shrink-0 text-primary'
      }
    >
      <ImagePreview
        image={
          path
            ? '/api/admin/categories/' +
              id +
              '/image?v=' +
              encodeURIComponent(path)
            : null
        }
        alt={name}
        size={large ? 80 : 40}
      />
    </span>
  );
}
