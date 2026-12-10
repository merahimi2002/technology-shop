export function formatProductPrice(rials: bigint, locale: string) {
  const format = new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : 'en');
  const conversionRate = BigInt(10);
  const tomans = format.format(rials / conversionRate);
  const fraction = rials % conversionRate;
  if (fraction === BigInt(0)) return tomans;
  const decimal =
    format.formatToParts(1.1).find((part) => part.type === 'decimal')?.value ??
    '.';
  return tomans + decimal + format.format(fraction);
}

export function formatProductDiscount(
  price: bigint,
  originalPrice: bigint,
  locale: string,
) {
  if (originalPrice <= price) return undefined;
  const precision = BigInt(10000);
  const basisPoints =
    ((originalPrice - price) * precision + originalPrice / BigInt(2)) /
    originalPrice;
  if (!basisPoints) return undefined;
  return new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : 'en', {
    style: 'percent',
    maximumFractionDigits: 2,
  }).format(Number(basisPoints) / Number(precision));
}
