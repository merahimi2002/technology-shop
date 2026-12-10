import { describe, expect, it, vi } from 'vitest';
import { selectionKey } from '@/components/store/storefront-selections';

vi.mock('@/app/[locale]/(store)/selection-actions', () => ({
  syncAccountSelections: vi.fn(),
}));

const first = {
  href: '/fa/products/example',
  name: 'Example',
  variant: { id: 'first', model: 'Standard', color: 'Black' },
};
const second = {
  ...first,
  href: '/en/products/example',
  variant: { id: 'second', model: 'Pro', color: 'Silver' },
};

describe('storefront selection identity', () => {
  it('distinguishes cart variants while keeping the same variant across locales', () => {
    expect(selectionKey('cart', first)).not.toBe(selectionKey('cart', second));
    expect(selectionKey('cart', first)).toBe(
      selectionKey('cart', { ...first, href: second.href }),
    );
  });

  it('keeps older cart entries separate and wishlist and comparison product-based', () => {
    expect(selectionKey('cart', first)).not.toBe(
      selectionKey('cart', { href: first.href, name: first.name }),
    );
    expect(selectionKey('favorite', first)).toBe(
      selectionKey('favorite', second),
    );
    expect(selectionKey('compare', first)).toBe(
      selectionKey('compare', second),
    );
  });
});
