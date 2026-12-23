export const HOME_SELECTION_LIMIT = 12;
export const SHOWCASE_LIMIT = 2;

export function isHomeSelection(ids: unknown): ids is string[] {
  return (
    Array.isArray(ids) &&
    ids.length <= HOME_SELECTION_LIMIT &&
    ids.every(
      (id) =>
        typeof id === 'string' && id.trim().length > 0 && id.length <= 128,
    ) &&
    new Set(ids).size === ids.length
  );
}

export function orderedItems<T extends { id: string }>(
  items: T[],
  ids: string[],
) {
  const byId = new Map(items.map((item) => [item.id, item]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}

export function homepageCategories<T extends { id: string }>(
  categories: T[],
  ids: string[],
) {
  const chosen = orderedItems(categories, ids);
  return chosen.length ? chosen : categories;
}

export function showcaseCategories(
  activeByNewest: string[],
  first?: string | null,
  second?: string | null,
) {
  const active = new Set(activeByNewest);
  const preferredSecond = second && active.has(second) ? second : undefined;
  const primary =
    first && active.has(first)
      ? first
      : (activeByNewest.find((id) => id !== preferredSecond) ??
        preferredSecond);
  const secondary =
    preferredSecond && preferredSecond !== primary
      ? preferredSecond
      : activeByNewest.find((id) => id !== primary);
  return [primary, secondary].filter((id): id is string => !!id);
}
