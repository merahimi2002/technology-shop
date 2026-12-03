import { z } from 'zod';
import { MAX_PRODUCT_IMAGES } from './product-image-config';

export const productStatuses = ['DRAFT', 'ACTIVE', 'ARCHIVED'] as const;
const text = z.string().trim().min(1).max(160);
export const MAX_PRODUCT_FEATURES = 30;
const features = z.array(text).max(MAX_PRODUCT_FEATURES).optional();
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
          price: z.string().max(18).regex(/^\d+$/),
          stock: z.number().int().min(0).max(2147483647),
          isActive: z.boolean(),
        }),
      )
      .min(1)
      .max(50),
  })
  .superRefine((value, ctx) => {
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
    value.variants.forEach(({ sku, colorFa, colorEn, colorHex }, index) => {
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
    });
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
    pageSize:
      [1, 10, 20, 50, 100].find((n) => String(n) === params.pageSize) ?? 20,
  } as const;
}
