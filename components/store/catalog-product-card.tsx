import type { Prisma } from '@/generated/prisma/client';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
import { formatProductPrice, ProductCard } from './product-card';
import { formatProductDiscount } from '@/lib/product-price';

export const catalogCartVariantSelect = {
  id: true,
  nameFa: true,
  nameEn: true,
  colorFa: true,
  colorEn: true,
  coverImagePath: true,
  alternateImagePaths: true,
} satisfies Prisma.ProductVariantSelect;

export function getCatalogCartVariant(
  variant: Prisma.ProductVariantGetPayload<{
    select: typeof catalogCartVariantSelect;
  }>,
  locale: string,
  fallbackPath?: string,
) {
  const isPersian = locale === 'fa';
  const color = isPersian ? variant.colorFa : variant.colorEn;
  const path =
    variant.coverImagePath ??
    variant.alternateImagePaths[0] ??
    (color ? undefined : fallbackPath);
  return {
    variant: {
      id: variant.id,
      model: isPersian ? variant.nameFa : variant.nameEn,
      color,
    },
    image: path ? `/api/products/images/${encodeURIComponent(path)}` : null,
  };
}

export const catalogProductCardSelect = {
  id: true,
  slug: true,
  nameFa: true,
  nameEn: true,
  descriptionFa: true,
  descriptionEn: true,
  showWhenOutOfStock: true,
  images: { orderBy: { position: 'asc' }, take: 1, select: { path: true } },
  variants: {
    where: { isActive: true },
    orderBy: [{ price: 'asc' }, { id: 'asc' }],
    select: {
      ...catalogCartVariantSelect,
      price: true,
      originalPrice: true,
      stock: true,
    },
  },
} satisfies Prisma.ProductSelect;

export function getCatalogProductCardProps({
  product,
  category,
  categorySlug,
  locale,
}: {
  product: Prisma.ProductGetPayload<{
    select: typeof catalogProductCardSelect;
  }>;
  category: string;
  categorySlug: string;
  locale: string;
}) {
  const isPersian = locale === 'fa';
  const { productToman, productOutOfStock } = (isPersian ? fa : en).categories;
  const path = product.images[0]?.path;
  const inStock = product.variants.find(({ stock }) => stock > 0);
  const variant = inStock ?? product.variants[0];
  const price = variant ? BigInt(variant.price.toFixed(0)) : undefined;
  const originalPrice = variant?.originalPrice
    ? BigInt(variant.originalPrice.toFixed(0))
    : undefined;
  const hasDiscount =
    price !== undefined && originalPrice !== undefined && originalPrice > price;

  return {
    href: `/${locale}/products/${encodeURIComponent(product.slug)}`,
    name: isPersian ? product.nameFa : product.nameEn,
    description: isPersian ? product.descriptionFa : product.descriptionEn,
    category,
    categorySlug,
    image: path ? `/api/products/images/${encodeURIComponent(path)}` : null,
    price: price === undefined ? undefined : formatProductPrice(price, locale),
    originalPrice: hasDiscount
      ? formatProductPrice(originalPrice, locale)
      : undefined,
    currency: productToman,
    discount: hasDiscount
      ? formatProductDiscount(price, originalPrice, locale)
      : undefined,
    cartVariant: inStock
      ? getCatalogCartVariant(inStock, locale, path)
      : undefined,
    soldOutLabel: inStock ? undefined : productOutOfStock,
    allowSoldOutLink: product.showWhenOutOfStock && Boolean(variant),
  };
}

export function CatalogProductCard(
  props: Parameters<typeof getCatalogProductCardProps>[0],
) {
  return <ProductCard {...getCatalogProductCardProps(props)} />;
}
