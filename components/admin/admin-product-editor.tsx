'use client';
import entry from '@/components/store/product-entry.module.css';
import { useCatalogMotion } from './use-catalog-motion';

import { AdminPageFrame } from './admin-page-frame';
import { AdminActionButton } from '@/components/admin/admin-action-button';
import { toast } from 'sonner';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { useId, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { ProductRatingStars } from '@/components/store/product-rating-stars';
import {
  Check,
  Plus,
  X,
  Package,
  Layers,
  Eye,
  Star,
  Users,
  WandSparkles,
  PenLine,
  Barcode,
  Tags,
  Boxes,
  Palette,
  Languages,
  Link2,
} from 'lucide-react';
import { RequiredFieldLabel } from '@/components/store/required-field-label';
import { FormError } from '@/components/ui/form-error';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import { ProductEditorSkeleton } from './product-editor-skeleton';
import {
  ProductImageGallery,
  type ProductImageDraft,
} from './product-image-gallery';
import {
  MAX_PRODUCT_IMAGE_UPLOAD_BYTES,
  productImageUrl,
} from '@/lib/admin/product-image-config';
import { ImagePreview } from '@/components/ui/image-preview';
import { uniqueNameFromEnglish } from '@/lib/admin/unique-name';
import {
  readProductSpecification,
  writeProductSpecification,
} from '@/lib/product-specification';
import {
  productSchema,
  productStatuses,
  ratingSources,
  MAX_PRODUCT_FEATURES,
  type ProductInput,
} from '@/lib/admin/product-input';
import {
  saveProduct,
  type SaveProductResult,
} from '@/app/[locale]/admin/products/actions';
import {
  ProductRecommendationsEditor,
  type RecommendationOption,
} from './product-recommendations-editor';
type Category = {
  products: { id: string }[];
  id: string;
  nameFa: string;
  nameEn: string;
};
type ProductDraft = Omit<
  ProductInput,
  'variants' | 'featuresFa' | 'featuresEn'
> & {
  variants: (Omit<
    ProductInput['variants'][number],
    'stock' | 'coverImageIndex' | 'imageIndexes'
  > & {
    stock: string | number;
    imageKeys: string[];
  })[];
};
const featureKeys = ['featuresFa', 'featuresEn'] as const;
const specificationFields = ['title', 'value'] as const;
type FeatureRow = Record<
  (typeof featureKeys)[number],
  ReturnType<typeof readProductSpecification>
> & { id: string };
const productEditorSection =
  'min-w-0 rounded-box border border-base-content/10 bg-base-100 p-4 shadow-sm sm:p-5';
const defaultVariantColor = '#000000';
const emptyVariant = () => ({
  id: '',
  sku: '',
  nameFa: '',
  nameEn: '',
  price: '0',
  stock: 0,
  isActive: true,
  imageKeys: [],
});
export function AdminProductEditor({
  product,
  categories,
  imagePaths = [],
  recommendationOptions,
}: {
  product?: ProductInput;
  categories: Category[];
  imagePaths?: string[];
  recommendationOptions: RecommendationOption[];
}) {
  const t = useTranslations('adminProducts');
  const productText = useTranslations('productDetails');
  const format = useFormatter();
  const locale = useLocale();
  const router = useRouter();
  const formId = useId();
  const statusLabel = useId();
  const informationId = useId();
  const [informationTab, setInformationTab] = useState<
    'overview' | 'technicalReview'
  >('overview');
  const path = `/${locale}/admin/products`;
  const [draft, setDraft] = useState<ProductDraft>(
    product
      ? {
          ...product,
          variants: product.variants.map(
            ({ coverImageIndex, imageIndexes, ...variant }) => ({
              ...variant,
              imageKeys: (
                imageIndexes ??
                (coverImageIndex == null ? [] : [coverImageIndex])
              )
                .map((index) => imagePaths[index])
                .filter(Boolean),
            }),
          ),
        }
      : {
          id: '',
          updatedAt: '',
          slug: '',
          nameFa: '',
          nameEn: '',
          descriptionFa: '',
          descriptionEn: '',
          status: 'DRAFT',
          categoryId: categories[0]?.id ?? '',
          variants: [emptyVariant()],
        },
  );
  const [featureRows, setFeatureRows] = useState<FeatureRow[]>(() =>
    Array.from(
      {
        length: Math.max(
          1,
          product?.featuresFa?.length ?? 0,
          product?.featuresEn?.length ?? 0,
        ),
      },
      (_, index) => ({
        id: String(index),
        featuresFa: readProductSpecification(product?.featuresFa?.[index]),
        featuresEn: readProductSpecification(product?.featuresEn?.[index]),
      }),
    ),
  );
  const [customName, setCustomName] = useState(Boolean(product));
  const [images, setImages] = useState<ProductImageDraft[]>(() =>
    imagePaths.map((path) => ({ key: path, path })),
  );
  const [result, setResult] = useState<SaveProductResult | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [pending, startTransition] = useTransition();
  const [ratingInput, setRatingInput] = useState(
    product?.rating?.toString() ?? '',
  );
  const skeletonPreview = useSkeletonPreview();
  const { ref: motionRef } = useCatalogMotion<HTMLFieldSetElement>(
    'editor',
    skeletonPreview,
  );
  const automaticIds =
    categories
      .find((c) => c.id === draft.categoryId)
      ?.products.map((p) => p.id) ?? [];
  if (skeletonPreview)
    return (
      <ProductEditorSkeleton
        variantCount={draft.variants.length}
        imageCount={images.length}
        manual={draft.recommendationIds != null}
        recommendationCount={
          draft.recommendationIds?.length ?? automaticIds.length
        }
      />
    );
  const localized = (item: Category) =>
    locale === 'fa' ? item.nameFa : item.nameEn;
  const savedImages = images.filter((image) =>
    Boolean(image.crop || (image.crop === undefined && image.path)),
  );
  const normalizedRating = ratingInput
    .trim()
    .replace(/[۰-۹٠-٩]/g, (digit) =>
      String(digit.charCodeAt(0) - (digit >= '۰' ? '۰' : '٠').charCodeAt(0)),
    )
    .replace('٫', '.');
  const rating =
    normalizedRating === ''
      ? null
      : /^\d+(?:\.\d{1,2})?$/.test(normalizedRating)
        ? Number(normalizedRating)
        : Number.NaN;
  const validation = productSchema.safeParse({
    ...draft,
    rating,
    ratingIsSample: rating !== null && Boolean(draft.ratingIsSample),
    featuresFa: featureRows
      .map((row) => writeProductSpecification(row.featuresFa))
      .filter(Boolean),
    featuresEn: featureRows
      .map((row) => writeProductSpecification(row.featuresEn))
      .filter(Boolean),
    variants: draft.variants.map(({ imageKeys, ...variant }) => {
      return {
        ...variant,
        originalPrice: variant.originalPrice?.trim() || null,
        colorFa: variant.colorFa?.trim() || null,
        colorEn: variant.colorEn?.trim() || null,
        colorHex: variant.colorHex?.trim() || null,
        imageIndexes: imageKeys
          .map((key) => savedImages.findIndex((image) => image.key === key))
          .filter((index) => index >= 0),
        stock: variant.stock === '' ? Number.NaN : Number(variant.stock),
      };
    }),
  });
  const issues = validation.success
    ? []
    : validation.error.issues.filter(
        (issue) => submitted || issue.code === 'too_big',
      );
  function fieldFeedback(path: string, message: string, serverError?: string) {
    const fieldIssues = issues.filter((issue) => {
      const issuePath = issue.path.join('.');
      return issuePath === path || issuePath.startsWith(`${path}.`);
    });
    const invalid = fieldIssues.length > 0 || Boolean(serverError);
    const limit = fieldIssues.find((issue) => issue.code === 'too_big');
    const errorMessage =
      limit &&
      path !== 'rating' &&
      path !== 'recommendationIds' &&
      !path.startsWith('features')
        ? t(
            path.endsWith('.stock')
              ? 'validation.stockLimit'
              : path.endsWith('.price') || path.endsWith('.originalPrice')
                ? 'validation.priceLimit'
                : 'validation.lengthLimit',
            { max: Number(limit.maximum) },
          )
        : fieldIssues.some(
              (issue) =>
                issue.code === 'custom' && issue.message === 'duplicate',
            )
          ? t('validation.duplicate')
          : (serverError ?? message);
    const id = `${statusLabel}-error-${path}`;
    return {
      attributes: {
        'aria-invalid': invalid || undefined,
        'aria-describedby': invalid ? id : undefined,
      },
      error: invalid ? <FormError id={id}>{errorMessage}</FormError> : null,
    };
  }
  const ratingFeedback = fieldFeedback('rating', t('validation.rating'));
  function updateVariant(
    index: number,
    patch: Partial<ProductDraft['variants'][number]>,
  ) {
    setDraft((current) => ({
      ...current,
      variants: current.variants.map((variant, position) =>
        position === index ? { ...variant, ...patch } : variant,
      ),
    }));
  }
  function field(
    key: 'nameFa' | 'nameEn' | 'slug' | 'descriptionFa' | 'descriptionEn',
  ) {
    const long = key.startsWith('description');
    const feedback = fieldFeedback(
      key,
      t(
        key === 'slug'
          ? 'validation.slug'
          : long
            ? 'validation.description'
            : 'validation.name',
      ),
      key === 'slug' &&
        result &&
        typeof result === 'object' &&
        result.slug === draft.slug.trim()
        ? t('validation.productSlugDuplicate')
        : undefined,
    );
    const props = {
      ...feedback.attributes,
      name: key,
      dir: key.endsWith('Fa') ? 'rtl' : 'ltr',
      value: draft[key],
      required: !long,
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        const value = e.target.value;
        if (key === 'slug') setCustomName(true);
        setDraft({
          ...draft,
          [key]: value,
          ...(key === 'nameEn' && !customName
            ? { slug: uniqueNameFromEnglish(value) }
            : {}),
        });
      },
    };
    return (
      <label className="fieldset min-w-0">
        <span className="fieldset-legend">
          {key === 'slug' ? (
            <Link2 size={15} aria-hidden className="text-primary" />
          ) : (
            <Languages size={15} aria-hidden className="text-primary" />
          )}
          {long ? t(key) : <RequiredFieldLabel>{t(key)}</RequiredFieldLabel>}
        </span>
        {long ? (
          <textarea
            {...props}
            className="textarea min-h-32 w-full leading-7 aria-invalid:textarea-error"
            rows={3}
          />
        ) : (
          <input
            {...props}
            pattern={key === 'slug' ? '[a-z0-9]+(-[a-z0-9]+)*' : undefined}
            className="input w-full aria-invalid:input-error"
          />
        )}
        {feedback.error}
      </label>
    );
  }

  const cover = images[0];
  const displayName =
    (locale === 'fa' ? draft.nameFa : draft.nameEn).trim() ||
    draft.nameFa.trim() ||
    draft.nameEn.trim() ||
    t('newProduct');
  const score = rating !== null && rating >= 0 && rating <= 5 ? rating : null;
  const content = (
    <div className="p-4 sm:p-5">
      {!categories.length ? (
        <div className="alert alert-info">
          <p>{t('categoryFirst')}</p>
          <Link
            href={`/${locale}/admin/categories`}
            className="btn btn-primary btn-sm"
          >
            {t('categories')}
          </Link>
        </div>
      ) : (
        <form
          id={formId}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
            setResult(null);
            if (!validation.success) {
              toast.error(t('validation.review'));
              const invalidInformation = validation.error.issues.find(
                ({ path: [field] }) =>
                  typeof field === 'string' &&
                  (field.startsWith('description') ||
                    field.startsWith('features')),
              );
              if (invalidInformation) {
                setInformationTab(
                  String(invalidInformation.path[0]).startsWith('description')
                    ? 'overview'
                    : 'technicalReview',
                );
              }
              return;
            }
            startTransition(async () => {
              const imageForm = new FormData();
              for (const image of savedImages) {
                if (image.crop) {
                  const bytes = Uint8Array.from(atob(image.crop), (character) =>
                    character.charCodeAt(0),
                  );
                  if (bytes.length > MAX_PRODUCT_IMAGE_UPLOAD_BYTES) {
                    toast.error(t('results.invalidImage'));
                    return;
                  }
                  imageForm.append(
                    'image',
                    new File([bytes], 'product.webp', { type: 'image/webp' }),
                  );
                } else if (image.crop === undefined && image.path) {
                  imageForm.append('image', image.path);
                }
              }
              const response = await saveProduct(
                validation.data,
                imageForm,
              ).catch(() => 'unavailable' as const);
              setResult(response);
              if (response === 'saved') {
                toast.success(t(product ? 'productUpdated' : 'productCreated'));
                router.push(path);
                router.refresh();
              } else
                toast.error(
                  t(
                    `results.${typeof response === 'string' ? response : 'duplicate'}`,
                  ),
                );
            });
          }}
        >
          <fieldset
            ref={motionRef}
            disabled={pending}
            className="grid min-w-0 gap-5"
          >
            <section className="min-w-0 overflow-hidden rounded-box border border-base-content/10 bg-base-100 shadow-sm">
              <div className="flex min-w-0 flex-wrap items-center gap-4 bg-linear-to-l from-accent/15 via-primary/5 to-secondary/10 p-4 sm:p-5 rtl:bg-linear-to-r">
                <div className="size-16 shrink-0 rounded-box bg-base-100 p-1 shadow-sm ring-1 ring-base-content/5 sm:size-20 [&_img]:p-1">
                  <ImagePreview
                    alt={displayName}
                    size={80}
                    image={
                      cover?.crop
                        ? `data:image/webp;base64,${cover.crop}`
                        : productImageUrl(cover?.path)
                    }
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span
                    className={`badge badge-sm badge-soft ${draft.status === 'ACTIVE' ? 'badge-success' : draft.status === 'ARCHIVED' ? 'badge-neutral' : 'badge-warning'}`}
                  >
                    {t(`statuses.${draft.status}`)}
                  </span>
                  <p
                    className="mt-1 truncate text-lg font-bold sm:text-xl"
                    title={displayName}
                  >
                    <bdi>{displayName}</bdi>
                  </p>
                  {draft.slug && (
                    <p className="truncate text-sm text-base-content/60">
                      <bdi dir="ltr">{draft.slug}</bdi>
                    </p>
                  )}
                </div>
                <div className="flex w-full flex-wrap items-center justify-between gap-4 border-t border-base-content/10 pt-3 sm:w-auto sm:flex-col sm:items-end sm:gap-2 sm:border-0 sm:pt-0">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <ProductRatingStars score={score ?? 0} />
                    {score !== null && <bdi>{format.number(score)}</bdi>}
                  </div>
                  <span className="text-sm text-base-content/70">
                    {t('variants')}{' '}
                    <b className="badge badge-sm badge-soft badge-primary">
                      {format.number(draft.variants.length)}
                    </b>
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-base-content/10 px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center gap-3">
                  <h3
                    id={statusLabel}
                    className="flex items-center gap-2 text-sm font-bold"
                  >
                    <Eye
                      aria-hidden
                      className="size-8 rounded-full bg-accent/10 p-1.5 text-accent"
                    />
                    {t('statusVisibility')}
                  </h3>
                  <div
                    role="radiogroup"
                    aria-labelledby={statusLabel}
                    aria-required="true"
                    className="flex min-h-10 flex-wrap items-center gap-2"
                  >
                    {productStatuses.map((status) => (
                      <label
                        key={status}
                        className="label cursor-pointer rounded-full border border-base-content/10 px-3 py-2 text-sm text-base-content has-checked:border-accent/40 has-checked:bg-accent/10 motion-safe:transition-colors"
                      >
                        <input
                          type="radio"
                          name="status"
                          value={status}
                          className="radio radio-accent radio-sm"
                          checked={draft.status === status}
                          required
                          onChange={() => setDraft({ ...draft, status })}
                        />
                        {t(`statuses.${status}`)}
                      </label>
                    ))}
                  </div>
                </div>
                <label className="flex cursor-pointer items-center gap-3 rounded-full bg-base-200/60 px-3 py-2 text-sm font-medium has-checked:bg-accent/10">
                  {t('showWhenOutOfStock')}
                  <input
                    type="checkbox"
                    className="toggle toggle-accent toggle-sm ms-auto shrink-0"
                    checked={Boolean(draft.showWhenOutOfStock)}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        showWhenOutOfStock: event.target.checked,
                      })
                    }
                  />
                </label>
              </div>
            </section>
            <section className={productEditorSection}>
              <ProductImageGallery
                images={images}
                onChange={(nextImages) => {
                  setImages(nextImages);
                  setDraft((current) => ({
                    ...current,
                    variants: current.variants.map((variant) => ({
                      ...variant,
                      imageKeys: variant.imageKeys.filter((key) =>
                        nextImages.some((image) => image.key === key),
                      ),
                    })),
                  }));
                }}
                disabled={pending}
              />
            </section>
            <section className={productEditorSection}>
              <h3 className="mb-3 flex items-center gap-2 font-semibold">
                <Package
                  aria-hidden
                  className="size-9 rounded-field bg-primary/10 p-2 text-primary"
                />
                {t('productInformation')}
              </h3>
              <div className="grid min-w-0 gap-x-4 sm:grid-cols-2 xl:grid-cols-4">
                {field('nameFa')}
                {field('nameEn')}
                {field('slug')}
                <div className="fieldset min-w-0">
                  <span className="fieldset-legend">
                    <RequiredFieldLabel>{t('category')}</RequiredFieldLabel>
                  </span>
                  <SearchableSelect
                    required
                    label={t('category')}
                    value={draft.categoryId}
                    options={categories.map((c) => ({
                      value: c.id,
                      label: localized(c),
                      keywords: locale === 'fa' ? c.nameEn : c.nameFa,
                    }))}
                    onChange={(categoryId) =>
                      setDraft({ ...draft, categoryId })
                    }
                  />
                </div>
              </div>

              <div className="mt-4 grid min-w-0 gap-3 lg:grid-cols-[minmax(15rem,2fr)_3fr]">
                <div className="min-w-0 rounded-box border border-warning/25 bg-warning/5 p-4">
                  <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                    <span className="flex items-center gap-2">
                      <Star
                        size={17}
                        className="fill-warning text-warning"
                        aria-hidden
                      />
                      {t('rating')}
                    </span>
                    <input
                      {...ratingFeedback.attributes}
                      className="input w-20 text-center font-semibold tabular-nums aria-invalid:input-error"
                      dir="ltr"
                      inputMode="decimal"
                      name="rating"
                      value={ratingInput}
                      onChange={(event) => {
                        const value = event.target.value;
                        setRatingInput(value);
                        if (!value.trim())
                          setDraft((current) => ({
                            ...current,
                            ratingIsSample: false,
                          }));
                      }}
                    />
                  </label>
                  <div className="relative mt-3 flex w-fit" dir="ltr">
                    <ProductRatingStars score={score ?? 0} size={26} />
                    <div className="absolute inset-0 flex">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          type="button"
                          className="flex-1 cursor-pointer rounded-field hover:bg-warning/20 focus-visible:outline-2 focus-visible:outline-primary"
                          key={value}
                          aria-label={productText('ratingLabel', {
                            score: format.number(value),
                          })}
                          aria-pressed={score === value}
                          onClick={() => setRatingInput(String(value))}
                        />
                      ))}
                    </div>
                  </div>
                  <label className="label mt-3 gap-2 text-sm text-base-content">
                    <input
                      type="checkbox"
                      className="checkbox checkbox-primary checkbox-sm"
                      checked={Boolean(draft.ratingIsSample)}
                      disabled={rating === null}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          ratingIsSample: event.target.checked,
                        })
                      }
                    />
                    {productText('sampleRating')}
                  </label>
                  {ratingFeedback.error}
                </div>
                <fieldset className="min-w-0 rounded-box border border-base-content/10 bg-base-200/40 p-3">
                  <legend className="sr-only">{t('ratingSource')}</legend>
                  <p aria-hidden className="mb-2 px-1 text-sm font-semibold">
                    {t('ratingSource')}
                  </p>
                  <div className="grid gap-1">
                    {ratingSources.map((source) => {
                      const Icon = {
                        AUTO: WandSparkles,
                        CUSTOMER: Users,
                        MANUAL: PenLine,
                      }[source];
                      return (
                        <label
                          key={source}
                          className="flex cursor-pointer items-center gap-2 rounded-field border border-transparent px-2 py-2 text-sm hover:bg-base-100 has-checked:border-primary/25 has-checked:bg-primary/10 has-checked:text-primary"
                        >
                          <Icon size={16} aria-hidden className="shrink-0" />
                          {t(`ratingSources.${source}`)}
                          <input
                            type="radio"
                            name="ratingSource"
                            value={source}
                            checked={(draft.ratingSource ?? 'AUTO') === source}
                            onChange={() =>
                              setDraft({ ...draft, ratingSource: source })
                            }
                            className="radio radio-primary radio-sm ms-auto shrink-0"
                          />
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              </div>
            </section>
            <section
              aria-label={productText('information')}
              className={`tabs tabs-border ${productEditorSection}`}
            >
              <input
                type="radio"
                name={informationId}
                className="tab font-semibold motion-reduce:before:transition-none"
                aria-label={productText('overview')}
                aria-controls={`${informationId}-overview`}
                checked={informationTab === 'overview'}
                onChange={() => setInformationTab('overview')}
              />
              <div
                id={`${informationId}-overview`}
                className="tab-content min-w-0 pt-3"
              >
                <div className="grid gap-4 lg:grid-cols-2">
                  {field('descriptionFa')}
                  {field('descriptionEn')}
                </div>
              </div>
              <input
                type="radio"
                name={informationId}
                className="tab font-semibold motion-reduce:before:transition-none"
                aria-label={productText('technicalReview')}
                aria-controls={`${informationId}-technical-review`}
                checked={informationTab === 'technicalReview'}
                onChange={() => setInformationTab('technicalReview')}
              />
              <div
                id={`${informationId}-technical-review`}
                className="tab-content min-w-0 pt-3"
              >
                <p className="mb-2 text-sm text-base-content/70">
                  {t('specificationHint')}
                </p>
                <div className="space-y-2">
                  {featureRows.map((row) => (
                    <div
                      key={row.id}
                      className={
                        entry.enter +
                        ' grid items-end gap-x-3 rounded-box border border-base-content/10 bg-base-200/40 p-3 focus-within:border-primary/40 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]'
                      }
                    >
                      {featureKeys.map((key) => (
                        <fieldset
                          key={key}
                          className="fieldset grid min-w-0 gap-x-2 lg:grid-cols-2"
                        >
                          <legend className="fieldset-legend text-primary">
                            <Languages aria-hidden size={15} />
                            {t(key)}
                          </legend>
                          {specificationFields.map((field) => (
                            <label key={field} className="min-w-0">
                              <span className="mb-1 block">
                                {productText(
                                  field === 'title'
                                    ? 'specificationName'
                                    : 'specificationValue',
                                )}
                              </span>
                              <input
                                className="input w-full"
                                dir={key === 'featuresFa' ? 'rtl' : 'ltr'}
                                value={row[key][field]}
                                onChange={(event) => {
                                  const value = event.target.value;
                                  setFeatureRows((rows) =>
                                    rows.map((item) =>
                                      item.id === row.id
                                        ? {
                                            ...item,
                                            [key]: {
                                              ...item[key],
                                              [field]: value,
                                            },
                                          }
                                        : item,
                                    ),
                                  );
                                }}
                              />
                            </label>
                          ))}
                        </fieldset>
                      ))}
                      <button
                        type="button"
                        className="btn btn-square btn-soft btn-error justify-self-end sm:mb-1"
                        aria-label={t('removeFeature')}
                        onClick={() =>
                          setFeatureRows((rows) =>
                            rows.filter((item) => item.id !== row.id),
                          )
                        }
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
                {featureKeys.map((key) => (
                  <div key={key}>
                    {
                      fieldFeedback(
                        key,
                        t(
                          issues.some(
                            (issue) =>
                              issue.path[0] === key &&
                              issue.message === 'missingValue',
                          )
                            ? 'validation.specificationValue'
                            : 'validation.features',
                        ),
                      ).error
                    }
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-soft btn-primary btn-sm mt-3"
                  disabled={featureRows.length >= MAX_PRODUCT_FEATURES}
                  onClick={() => {
                    const id = crypto.randomUUID();
                    setFeatureRows((rows) => [
                      ...rows,
                      {
                        id,
                        featuresFa: readProductSpecification(),
                        featuresEn: readProductSpecification(),
                      },
                    ]);
                  }}
                >
                  <Plus size={16} aria-hidden="true" />
                  {t('addFeature')}
                </button>
              </div>
            </section>

            <section className={productEditorSection}>
              <h3 className="flex items-center gap-2 font-semibold">
                <Layers
                  aria-hidden
                  className="size-9 rounded-field bg-accent/10 p-2 text-accent"
                />
                {t('variants')}
              </h3>
              <p className="my-2 text-xs leading-6 text-base-content/60">
                {t('variantHint')}
              </p>
              {issues
                .filter((issue) => issue.path.join('.') === 'variants')
                .map((issue) => (
                  <div key={issue.message}>
                    <FormError>
                      {t(
                        issue.message === 'active'
                          ? 'validation.active'
                          : issue.message === 'duplicate'
                            ? 'validation.duplicate'
                            : 'validation.variantCount',
                      )}
                    </FormError>
                  </div>
                ))}
              <div className="space-y-3">
                {draft.variants.map((v, index) => (
                  <fieldset
                    key={index}
                    className={
                      entry.enter +
                      ' min-w-0 rounded-box border border-base-content/10 bg-base-100 px-3 pb-4 shadow-sm focus-within:border-primary/40 sm:px-5'
                    }
                  >
                    <legend className="sr-only">
                      {t('variantNumber', { number: index + 1 })}
                    </legend>
                    <div className="-mx-3 mb-3 flex flex-wrap items-center gap-3 rounded-t-box border-b border-base-content/10 bg-linear-to-br from-primary/10 to-base-200/40 px-3 py-3 sm:-mx-5 sm:px-5">
                      <span className="grid size-9 shrink-0 place-items-center rounded-field bg-base-100 text-primary shadow-sm">
                        {v.colorHex ? (
                          <span
                            className="size-6 rounded-full border border-base-content/20"
                            style={{ backgroundColor: v.colorHex }}
                          />
                        ) : (
                          <Palette size={18} aria-hidden />
                        )}
                      </span>
                      <div className="min-w-24 flex-1">
                        <p className="text-xs font-semibold text-primary">
                          {t('variantNumber', { number: index + 1 })}
                        </p>
                        <p className="truncate text-sm font-bold">
                          <bdi>
                            {(locale === 'fa' ? v.nameFa : v.nameEn) ||
                              v.nameFa ||
                              v.nameEn ||
                              v.sku}
                          </bdi>
                        </p>
                      </div>
                      <div className="ms-auto flex items-center gap-3">
                        <label className="label cursor-pointer gap-2 text-xs font-medium text-base-content">
                          <input
                            type="checkbox"
                            className="toggle toggle-success toggle-sm"
                            checked={v.isActive}
                            onChange={(e) =>
                              updateVariant(index, {
                                isActive: e.target.checked,
                              })
                            }
                          />
                          {t('variantActive')}
                        </label>
                        {!v.id && draft.variants.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-square btn-sm btn-soft btn-error"
                            aria-label={t('removeVariant')}
                            onClick={() =>
                              setDraft({
                                ...draft,
                                variants: draft.variants.filter(
                                  (_, i) => i !== index,
                                ),
                              })
                            }
                          >
                            <X size={16} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="grid gap-x-4 gap-y-1 sm:grid-cols-3">
                      {(
                        [
                          'nameFa',
                          'nameEn',
                          'sku',
                          'price',
                          'originalPrice',
                          'stock',
                        ] as const
                      ).map((key) => {
                        const feedback = fieldFeedback(
                          `variants.${index}.${key}`,
                          t(
                            `validation.${key === 'nameFa' || key === 'nameEn' ? 'name' : key}`,
                          ),
                          key === 'sku' &&
                            result &&
                            typeof result === 'object' &&
                            result.skus.includes(v.sku.trim())
                            ? t('validation.productSkuDuplicate')
                            : undefined,
                        );
                        return (
                          <label className="fieldset min-w-0" key={key}>
                            <span className="fieldset-legend">
                              {key === 'sku' ? (
                                <Barcode
                                  aria-hidden
                                  size={15}
                                  className="text-secondary"
                                />
                              ) : key === 'stock' ? (
                                <Boxes
                                  aria-hidden
                                  size={15}
                                  className="text-info"
                                />
                              ) : key === 'price' || key === 'originalPrice' ? (
                                <Tags
                                  aria-hidden
                                  size={15}
                                  className="text-success"
                                />
                              ) : (
                                <Languages
                                  aria-hidden
                                  size={15}
                                  className="text-primary"
                                />
                              )}
                              {key === 'originalPrice' ? (
                                t('originalPrice')
                              ) : (
                                <RequiredFieldLabel>
                                  {t(
                                    key === 'nameFa'
                                      ? 'modelFa'
                                      : key === 'nameEn'
                                        ? 'modelEn'
                                        : key === 'price'
                                          ? 'variantPrice'
                                          : key,
                                  )}
                                </RequiredFieldLabel>
                              )}
                            </span>
                            <input
                              {...feedback.attributes}
                              className="input w-full aria-invalid:input-error"
                              dir={key === 'nameFa' ? 'rtl' : 'ltr'}
                              type={key === 'stock' ? 'number' : 'text'}
                              inputMode={
                                key === 'price' ||
                                key === 'originalPrice' ||
                                key === 'stock'
                                  ? 'numeric'
                                  : undefined
                              }
                              min={key === 'stock' ? 0 : undefined}
                              pattern={
                                key === 'price' || key === 'originalPrice'
                                  ? '[0-9]{1,18}'
                                  : undefined
                              }
                              required={key !== 'originalPrice'}
                              value={v[key] ?? ''}
                              onChange={(e) =>
                                updateVariant(index, { [key]: e.target.value })
                              }
                            />
                            {feedback.error}
                          </label>
                        );
                      })}
                    </div>
                    <div className="mt-3 grid gap-x-4 border-t border-dashed border-base-content/15 pt-3 sm:grid-cols-3">
                      {(['colorFa', 'colorEn', 'colorHex'] as const).map(
                        (key) => {
                          const feedback = fieldFeedback(
                            `variants.${index}.${key}`,
                            t(
                              key === 'colorHex'
                                ? 'validation.colorHex'
                                : 'validation.name',
                            ),
                          );
                          if (key === 'colorHex')
                            return (
                              <div className="fieldset min-w-0" key={key}>
                                <label className="fieldset min-w-0 p-0">
                                  <span className="fieldset-legend">
                                    {t(key)}
                                  </span>
                                  <input
                                    {...feedback.attributes}
                                    type="color"
                                    className="input h-10 w-full cursor-pointer p-1 aria-invalid:input-error"
                                    value={v.colorHex ?? defaultVariantColor}
                                    onChange={(event) =>
                                      updateVariant(index, {
                                        colorHex: event.target.value,
                                      })
                                    }
                                  />
                                </label>
                                {(v.colorFa || v.colorEn || v.colorHex) && (
                                  <button
                                    type="button"
                                    className="btn btn-ghost btn-xs justify-self-start text-error"
                                    onClick={() =>
                                      updateVariant(index, {
                                        colorFa: null,
                                        colorEn: null,
                                        colorHex: null,
                                      })
                                    }
                                  >
                                    {t('clearVariantColor')}
                                  </button>
                                )}
                                {feedback.error}
                              </div>
                            );
                          return (
                            <label className="fieldset min-w-0" key={key}>
                              <span className="fieldset-legend">{t(key)}</span>
                              <input
                                {...feedback.attributes}
                                className="input w-full aria-invalid:input-error"
                                dir={key === 'colorFa' ? 'rtl' : 'ltr'}
                                value={v[key] ?? ''}
                                onChange={(event) => {
                                  const value = event.target.value;
                                  const otherName =
                                    key === 'colorFa' ? v.colorEn : v.colorFa;
                                  updateVariant(index, {
                                    [key]: value,
                                    colorHex:
                                      value.trim() || otherName?.trim()
                                        ? (v.colorHex ?? defaultVariantColor)
                                        : null,
                                  });
                                }}
                              />
                              {feedback.error}
                            </label>
                          );
                        },
                      )}
                      <fieldset className="mt-4 min-w-0 rounded-box bg-base-200/60 px-3 pb-3 pt-1 sm:col-span-3">
                        <legend className="px-1 text-sm font-semibold">
                          {t('variantImage')}
                        </legend>
                        <p className="mb-2 text-xs text-base-content/70">
                          {t(
                            savedImages.length
                              ? 'variantImageHint'
                              : 'variantImageEmpty',
                          )}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {images.map((image, position) => {
                            if (!savedImages.includes(image)) return null;
                            const selected = v.imageKeys.includes(image.key);
                            const assigned = draft.variants.some(
                              (other, otherIndex) =>
                                otherIndex !== index &&
                                other.imageKeys.includes(image.key),
                            );
                            const label = t('productImageNumber', {
                              number: format.number(position + 1),
                            });
                            return (
                              <button
                                key={image.key}
                                type="button"
                                aria-label={
                                  v.imageKeys[0] === image.key
                                    ? t('variantImageCover', { image: label })
                                    : label
                                }
                                aria-pressed={selected}
                                disabled={assigned && !selected}
                                className="btn btn-square relative size-16 rounded-box border-base-content/10 bg-base-100 p-1 aria-pressed:border-primary aria-pressed:ring-2 aria-pressed:ring-primary/30 disabled:opacity-40"
                                onClick={() =>
                                  updateVariant(index, {
                                    imageKeys: selected
                                      ? v.imageKeys.filter(
                                          (key) => key !== image.key,
                                        )
                                      : [...v.imageKeys, image.key],
                                  })
                                }
                              >
                                <ImagePreview
                                  image={
                                    image.crop
                                      ? `data:image/webp;base64,${image.crop}`
                                      : productImageUrl(image.path)
                                  }
                                  size={64}
                                />
                                {selected && (
                                  <span className="absolute -top-1 -start-1 grid size-5 place-items-center rounded-full bg-primary text-primary-content">
                                    <Check aria-hidden size={14} />
                                  </span>
                                )}
                                <span className="badge badge-sm absolute end-0 bottom-0">
                                  {format.number(position + 1)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                    </div>
                  </fieldset>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-soft btn-primary btn-sm mt-3"
                disabled={draft.variants.length >= 50}
                onClick={() =>
                  setDraft({
                    ...draft,
                    variants: [...draft.variants, emptyVariant()],
                  })
                }
              >
                <Plus size={16} aria-hidden="true" />
                {t('addVariant')}
              </button>
            </section>
            <section className="min-w-0">
              <ProductRecommendationsEditor
                automaticIds={automaticIds}
                products={recommendationOptions}
                selected={draft.recommendationIds ?? null}
                onChange={(recommendationIds) =>
                  setDraft({ ...draft, recommendationIds })
                }
              />
              {
                fieldFeedback(
                  'recommendationIds',
                  t('validation.recommendations'),
                ).error
              }
            </section>
          </fieldset>
        </form>
      )}
    </div>
  );
  return (
    <AdminPageFrame
      page="products"
      action={
        categories.length > 0 && (
          <div className="ms-auto flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className="btn btn-soft btn-error rounded-full"
              disabled={pending}
              onClick={() => router.push(path)}
            >
              <X size={16} aria-hidden="true" />
              {t('cancel')}
            </button>
            <AdminActionButton
              pending={pending}
              pendingLabel={t('saving')}
              type="submit"
              form={formId}
              className="btn btn-success rounded-full"
            >
              {t('save')}
            </AdminActionButton>
          </div>
        )
      }
    >
      {content}
    </AdminPageFrame>
  );
}
