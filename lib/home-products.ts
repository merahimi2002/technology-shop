export const HOME_SELECTION_LIMIT = 12;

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
