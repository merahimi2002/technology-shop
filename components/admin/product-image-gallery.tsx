'use client';
import entry from '@/components/store/product-entry.module.css';

import { toast } from 'sonner';
import { Images, Plus } from 'lucide-react';
import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { ImageEditor } from '@/components/ui/image-editor';
import {
  MAX_PRODUCT_IMAGES,
  productImageUrl,
} from '@/lib/admin/product-image-config';

export type ProductImageDraft = {
  key: string;
  path?: string;
  crop?: string | null;
};

export function ProductImageGallery({
  images,
  onChange,
  disabled,
}: {
  images: ProductImageDraft[];
  onChange: (images: ProductImageDraft[]) => void;
  disabled: boolean;
}) {
  const t = useTranslations('adminProducts');
  const format = useFormatter();
  const [newSlot, setNewSlot] = useState<string>();
  return (
    <fieldset className="min-w-0">
      <legend className="font-semibold">
        <span className="flex items-center gap-2">
          <Images
            aria-hidden
            className="size-9 rounded-field bg-info/10 p-2 text-info"
          />
          {t('productImages')}
          <span className="badge badge-soft badge-info badge-sm" dir="ltr">
            {t('selectionCount', {
              count: images.length,
              limit: MAX_PRODUCT_IMAGES,
            })}
          </span>
        </span>
      </legend>
      <p className="my-2 text-sm text-base-content/70">
        {t('productImagesHint', { count: MAX_PRODUCT_IMAGES })}
      </p>
      <div className="flex flex-wrap gap-3">
        {images.map((image, index) => (
          <div
            key={image.key}
            role="group"
            aria-label={t('productImageNumber', { number: index + 1 })}
            className={`${entry.enter} rounded-box border p-3 shadow-sm motion-safe:transition-colors hover:border-primary/50 ${index === 0 ? 'border-primary/40 bg-primary/5' : 'border-base-content/10 bg-base-100'}`}
          >
            <label className="mb-2 flex items-center justify-between gap-2 text-xs">
              {t('productImageOrder')}
              <select
                className="select select-xs w-auto"
                value={index}
                disabled={disabled || images.length < 2}
                onChange={(event) => {
                  const position = Number(event.target.value);
                  const reordered = images.filter(
                    (slot) => slot.key !== image.key,
                  );
                  reordered.splice(position, 0, image);
                  onChange(reordered);
                }}
              >
                {images.map((slot, position) => (
                  <option key={slot.key} value={position}>
                    {format.number(position + 1)}
                  </option>
                ))}
              </select>
            </label>
            <ImageEditor
              onInvalidFile={toast.error}
              fileLabel={t('productImageNumber', { number: index + 1 })}
              image={productImageUrl(image.path)}
              initiallyOpen={image.key === newSlot}
              value={image.crop}
              outputType="image/webp"
              busy={disabled}
              onRemove={() =>
                onChange(images.filter((slot) => slot.key !== image.key))
              }
              onChange={(crop) =>
                onChange(
                  images.map((slot) =>
                    slot.key === image.key ? { ...slot, crop } : slot,
                  ),
                )
              }
            />
          </div>
        ))}
        <button
          type="button"
          className="btn btn-ghost min-h-36 bg-primary/5 text-primary hover:bg-primary/10 w-[5.625rem] flex-col gap-2 self-stretch rounded-box border border-dashed border-primary/40 px-2 py-3 text-xs whitespace-normal sm:min-h-44 sm:w-[7.625rem]"
          disabled={disabled || images.length >= MAX_PRODUCT_IMAGES}
          onClick={() => {
            const key = crypto.randomUUID();
            setNewSlot(key);
            onChange([...images, { key }]);
          }}
        >
          <Plus size={24} aria-hidden="true" />
          {t('addProductImage')}
        </button>
      </div>
    </fieldset>
  );
}
