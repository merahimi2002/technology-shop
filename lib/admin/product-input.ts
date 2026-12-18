import { z } from 'zod';
import { parseAdminPageSize } from '@/lib/pagination';
import { MAX_PRODUCT_IMAGES } from './product-image-config';
import { readProductSpecification } from '../product-specification';

export const productStatuses = ['DRAFT', 'ACTIVE', 'ARCHIVED'] as const;
export const ratingSources = ['AUTO', 'CUSTOMER', 'MANUAL'] as const;
export const MAX_PRODUCT_RECOMMENDATIONS = 4;
const amount = z.string().max(18).regex(/^\d+$/);
const text = z.string().trim().min(1).max(160);
export const MAX_PRODUCT_FEATURES = 30;
const features = z
  .array(
    z
      .string()
      .trim()
      .min(1)
      .superRefine((entry, context) => {
        const { title, value } = readProductSpecification(entry);
        if (!value.trim())
          context.addIssue({ code: 'custom', message: 'missingValue' });
        if (title.length + value.length > 160) {
          context.addIssue({
            code: 'too_big',
            origin: 'string',
            maximum: 160,
            inclusive: true,
          });
        }
      }),
  )
  .max(MAX_PRODUCT_FEATURES)
  .optional();
export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const categorySchema = z.object({
  slug: slugSchema,
  nameFa: text,
  nameEn: text,
});
export const productSchema = z
  .object({
    id: z.string().max(100),
    updatedAt: z.string().max(40),
    slug: slugSchema,
    nameFa: text,
    nameEn: text,
    descriptionFa: z.string().trim().max(10000),
    descriptionEn: z.string().trim().max(10000),
    featuresFa: features,
    featuresEn: features,
    rating: z.number().min(1).max(5).multipleOf(0.01).nullish(),
    ratingIsSample: z.boolean().optional(),
    ratingSource: z.enum(ratingSources).optional(),
    showWhenOutOfStock: z.boolean().optional(),
    recommendationIds: z
      .array(z.string().min(1).max(100))
      .max(MAX_PRODUCT_RECOMMENDATIONS)
      .nullish(),
    status: z.enum(productStatuses),
    categoryId: z.string().min(1).max(100),
    variants: z
      .array(
        z.object({
          id: z.string().max(100),
          sku: text,
          nameFa: text,
          nameEn: text,
          colorFa: text.nullish(),
          colorEn: text.nullish(),
          colorHex: z
            .string()
            .regex(/^#[0-9a-f]{6}$/i)
            .nullish(),
          coverImageIndex: z
            .number()
            .int()
            .min(0)
            .max(MAX_PRODUCT_IMAGES - 1)
            .nullish(),
          imageIndexes: z
            .array(
              z
                .number()
                .int()
                .min(0)
                .max(MAX_PRODUCT_IMAGES - 1),
            )
            .max(MAX_PRODUCT_IMAGES)
            .optional(),
          price: amount,
          originalPrice: amount.nullish(),
          stock: z.number().int().min(0).max(2147483647),
          isActive: z.boolean(),
        }),
      )
      .min(1)
      .max(50),
  })
  .superRefine((value, ctx) => {
    if (
      value.recommendationIds &&
      (new Set(value.recommendationIds).size !==
        value.recommendationIds.length ||
        value.recommendationIds.includes(value.id))
    )
      ctx.addIssue({
        code: 'custom',
        message: 'invalidRecommendations',
        path: ['recommendationIds'],
      });
    if (value.ratingIsSample && value.rating == null)
      ctx.addIssue({
        code: 'custom',
        message: 'sampleNeedsRating',
        path: ['rating'],
      });
    if (
      new Set(value.variants.filter((v) => v.id).map((v) => v.id)).size !==
      value.variants.filter((v) => v.id).length
    )
      ctx.addIssue({
        code: 'custom',
        message: 'duplicate',
        path: ['variants'],
      });
    const skuCounts = new Map<string, number>();
    for (const { sku } of value.variants)
      skuCounts.set(sku, (skuCounts.get(sku) ?? 0) + 1);
    value.variants.forEach(
      ({ sku, colorFa, colorEn, colorHex, price, originalPrice }, index) => {
        if (
          originalPrice &&
          amount.safeParse(price).success &&
          amount.safeParse(originalPrice).success &&
          BigInt(originalPrice) <= BigInt(price)
        )
          ctx.addIssue({
            code: 'custom',
            message: 'originalPriceOrder',
            path: ['variants', index, 'originalPrice'],
          });
        if ((skuCounts.get(sku) ?? 0) > 1)
          ctx.addIssue({
            code: 'custom',
            message: 'duplicate',
            path: ['variants', index, 'sku'],
          });
        if (colorFa || colorEn || colorHex) {
          const color = { colorFa, colorEn, colorHex };
          for (const key of ['colorFa', 'colorEn', 'colorHex'] as const) {
            if (!color[key])
              ctx.addIssue({
                code: 'custom',
                message: 'color',
                path: ['variants', index, key],
              });
          }
        }
      },
    );
    if (value.id && !z.iso.datetime().safeParse(value.updatedAt).success)
      ctx.addIssue({ code: 'custom', message: 'version', path: ['updatedAt'] });
    if (value.status === 'ACTIVE' && !value.variants.some((v) => v.isActive))
      ctx.addIssue({ code: 'custom', message: 'active', path: ['variants'] });
  });

export type ProductInput = z.infer<typeof productSchema>;

export function parseProductFilters(
  params: Record<string, string | string[] | undefined>,
) {
  return {
    q: typeof params.q === 'string' ? params.q.trim().slice(0, 120) : '',
    status: productStatuses.find((s) => s === params.status) ?? '',
    category:
      typeof params.category === 'string' ? params.category.slice(0, 100) : '',
    page:
      typeof params.page === 'string' && /^\d{1,7}$/.test(params.page)
        ? Math.max(1, Number(params.page))
        : 1,
    pageSize: parseAdminPageSize(params.pageSize),
  } as const;
}
