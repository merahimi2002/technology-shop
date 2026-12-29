import { z } from 'zod';
export const registry = {
  slider: 'slider-products',
  categories: 'home-categories',
  latest: 'home-products',
  best: 'best-sellers',
  readings: 'articles',
  showcase: 'category-showcase',
} as const;
export type Kind = keyof typeof registry;
export const kinds = Object.keys(registry) as Kind[];
const moduleSchema = z
  .object({
    id: z.string().regex(/^[a-zA-Z0-9-]{1,60}$/),
    kind: z.enum(kinds),
    visible: z.boolean(),
    fa: z.string().max(80),
    en: z.string().max(80),
    ids: z.array(z.string().trim().min(1).max(128)).max(12),
    count: z.number().int().min(1).max(12),
    custom: z.boolean(),
    sliderId: z
      .string()
      .regex(/^[a-zA-Z0-9-]{1,60}$/)
      .optional(),
  })
  .refine(
    (m) =>
      new Set(m.ids).size === m.ids.length &&
      (m.kind !== 'showcase' || (m.ids.length <= 3 && m.count <= 3)) &&
      (m.kind !== 'readings' || m.ids.every((id) => /^\d{1,8}$/.test(id))),
  );
export const layoutSchema = z
  .array(moduleSchema)
  .max(24)
  .refine((rows) => new Set(rows.map((m) => m.id)).size === rows.length);
export type Block = z.infer<typeof moduleSchema>;
export function createBlock(kind: Kind, id: string): Block {
  return {
    kind,
    id,
    visible: true,
    fa: '',
    en: '',
    ids: [],
    custom: false,
    ...(kind === 'slider' ? { sliderId: 'home' } : {}),
    count: kind === 'showcase' ? 2 : kind === 'slider' ? 6 : 12,
  };
}
export const initialLayout = kinds.map((k) => createBlock(k, k));
export function moveBlock<T>(rows: T[], from: number, to: number) {
  if (from < 0 || to < 0 || from >= rows.length || to >= rows.length)
    return rows;
  const next = [...rows];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
export type Choices = Record<Kind, { id: string; label: string }[]> & {
  sliders: { id: string; label: string; count: number; available: boolean }[];
};
