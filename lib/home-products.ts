export const HOME_PRODUCT_LIMIT = 12;

export function isHomeSelection(ids: unknown): ids is string[] {
  return (
    Array.isArray(ids) &&
    ids.length <= HOME_PRODUCT_LIMIT &&
    ids.every(
      (id) =>
        typeof id === 'string' && id.trim().length > 0 && id.length <= 128,
    ) &&
    new Set(ids).size === ids.length
  );
}

export function orderedProducts<T extends { id: string }>(
  products: T[],
  ids: string[],
) {
  const byId = new Map(products.map((product) => [product.id, product]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}
