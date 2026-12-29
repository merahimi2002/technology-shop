export const HOME_SELECTION_LIMIT = 12;
export type LatestSelection = { ids: string[]; count: number };
export function latestSelection(input: unknown): LatestSelection | null {
  // Legacy drafts and preview links only contain IDs.
  if (isHomeSelection(input))
    return { ids: input, count: HOME_SELECTION_LIMIT };
  if (
    !input ||
    typeof input !== 'object' ||
    !('ids' in input) ||
    !('count' in input)
  )
    return null;
  const { ids, count } = input;
  if (
    !isHomeSelection(ids) ||
    typeof count !== 'number' ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > HOME_SELECTION_LIMIT
  )
    return null;
  return { ids, count };
}
export const ZIGZAG_COUNT = 10;
export type BestSellerSelection = { layout: 1 | 2; ids: string[] };
export function bestSellerSelection(
  value: unknown,
): BestSellerSelection | null {
  // Older drafts and preview links stored the ordered IDs alone.
  if (isHomeSelection(value)) return { layout: 1, ids: value };
  if (
    !value ||
    typeof value !== 'object' ||
    !('layout' in value) ||
    !('ids' in value)
  )
    return null;
  const { layout, ids } = value;
  if ((layout !== 1 && layout !== 2) || !isHomeSelection(ids)) return null;
  if (layout === 2 && ids.length !== 0 && ids.length !== ZIGZAG_COUNT)
    return null;
  return { layout, ids };
}
export const showcaseSizes = [1, 2, 3] as const;
export type ShowcaseSize = (typeof showcaseSizes)[number];
export function showcaseSize(n?: number): ShowcaseSize {
  return n === 1 || n === 3 ? n : 2;
}
export type ShowcaseSlot = {
  category: string;
  ids: string[];
  limit: ShowcaseSize;
};
export const showcaseSelect = {
  showcaseLimits: true,
  showcaseCategoryId: true,
  showcaseProductIds: true,
  secondShowcaseCategoryId: true,
  secondShowcaseProductIds: true,
  thirdShowcaseCategoryId: true,
  thirdShowcaseProductIds: true,
} as const;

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

export const categoryCounts = [3, 6, 9, 12, 0] as const;
export type CategorySelection = {
  ids: string[];
  count: (typeof categoryCounts)[number];
};
export function isCategorySelection(
  value: unknown,
): value is CategorySelection {
  return (
    !!value &&
    typeof value === 'object' &&
    'ids' in value &&
    isHomeSelection(value.ids) &&
    'count' in value &&
    categoryCounts.some((n) => n === value.count)
  );
}

export function carouselItems<T extends { id: string }>(
  categories: T[],
  ids: string[],
  count = 0,
) {
  const chosen = orderedItems(categories, ids);
  return chosen.length
    ? chosen
    : count
      ? categories.slice(0, count)
      : categories;
}

export const homepageCategories = carouselItems;

export function showcaseSlots(
  activeByNewest: string[],
  settings: Pick<
    import('@/generated/prisma/client').SiteSettings,
    keyof typeof showcaseSelect
  > | null,
) {
  const active = [...new Set(activeByNewest)];
  const preferred = [
    settings?.showcaseCategoryId,
    settings?.secondShowcaseCategoryId,
    settings?.thirdShowcaseCategoryId,
  ];
  const picks = [
    settings?.showcaseProductIds,
    settings?.secondShowcaseProductIds,
    settings?.thirdShowcaseProductIds,
  ];
  const categories = active.slice(0, 3).map((_, i) => preferred[i]);
  const used = new Set<string>();
  const reserved = categories.map((id) => {
    if (!id || !active.includes(id) || used.has(id)) return null;
    used.add(id);
    return id;
  });
  const fallback = active.filter((id) => !used.has(id));
  return reserved.map((id, i): ShowcaseSlot => ({
    category: id ?? fallback.shift()!,
    ids: id ? (picks[i] ?? []) : [],
    limit: showcaseSize(settings?.showcaseLimits[i]),
  }));
}

export function reorderShowcase(ids: string[], from: number, to: number) {
  const result = [...ids];
  const [item] = result.splice(from, 1);
  result.splice(to, 0, item);
  return result;
}

export function validShowcase(value: unknown): value is ShowcaseSlot[] {
  return (
    Array.isArray(value) &&
    value.length >= 1 &&
    value.length <= 3 &&
    value.every(
      (slot) =>
        slot &&
        typeof slot.category === 'string' &&
        slot.category.trim().length > 0 &&
        slot.category.length <= 128 &&
        showcaseSizes.includes(slot.limit) &&
        isHomeSelection(slot.ids) &&
        slot.ids.length <= slot.limit,
    ) &&
    new Set(value.map((s) => s.category)).size === value.length
  );
}

export function showcaseFields(slots: ShowcaseSlot[]) {
  const [first, second, third] = slots;
  return {
    showcaseLimits: slots.map((s) => s.limit),
    showcaseCategoryId: first.category,
    showcaseProductIds: first.ids,
    secondShowcaseCategoryId: second?.category ?? null,
    secondShowcaseProductIds: second?.ids ?? [],
    thirdShowcaseCategoryId: third?.category ?? null,
    thirdShowcaseProductIds: third?.ids ?? [],
  };
}

export const sliderCounts = [1, 2, 3, 4, 5, 6] as const;
// Keep saved order, close deleted slots and append newly created slides.
export function sliderOrder(initial: string[], available: string[]) {
  const existing = new Set(available);
  return [
    ...new Set([...initial.filter((id) => existing.has(id)), ...available]),
  ];
}
export function isSliderSelection(
  value: unknown,
): value is { ids: string[]; count: number } {
  return (
    !!value &&
    typeof value === 'object' &&
    'ids' in value &&
    isHomeSelection(value.ids) &&
    'count' in value &&
    value.count === value.ids.length &&
    value.count >= 1 &&
    value.count <= sliderCounts.length
  );
}
export function swapSlide(ids: string[], index: number, id: string) {
  const next = Array.from(
    { length: Math.max(ids.length, index + 1) },
    (_, i) => ids[i] ?? '',
  );
  const other = next.indexOf(id);
  if (other !== -1) next[other] = next[index];
  next[index] = id;
  return next;
}

export function isSliderDraft(
  value: unknown,
): value is { ids: string[]; count: number } {
  return (
    !!value &&
    typeof value === 'object' &&
    'ids' in value &&
    Array.isArray(value.ids) &&
    'count' in value &&
    value.count === value.ids.length &&
    value.count >= 1 &&
    value.count <= sliderCounts.length &&
    isHomeSelection(value.ids.filter((id) => id !== ''))
  );
}
export function sliderContext(input: unknown) {
  if (typeof input !== 'string' || input.length > 8192) return null;
  try {
    const { ids, index } = JSON.parse(input);
    if (
      isSliderDraft({ ids, count: ids.length }) &&
      Number.isInteger(index) &&
      index >= -1 &&
      index < ids.length
    )
      return { ids: ids as string[], index: index as number };
  } catch {
    return null;
  }
  return null;
}
