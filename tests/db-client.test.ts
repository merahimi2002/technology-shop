import { expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@prisma/adapter-pg', () => ({ PrismaPg: class {} }));

it('reuses the development client only until Prisma is regenerated', async () => {
  vi.stubEnv('DATABASE_URL', 'postgresql://localhost/test?sslmode=verify-full');
  vi.stubGlobal('prisma', undefined);
  vi.stubGlobal('prismaConstructor', undefined);
  try {
    vi.doMock('@/generated/prisma/client', () => ({ PrismaClient: class {} }));
    const first = (await import('@/lib/db')).getDb();
    vi.resetModules();
    expect((await import('@/lib/db')).getDb()).toBe(first);
    vi.doMock('@/generated/prisma/client', () => ({ PrismaClient: class {} }));
    vi.resetModules();
    expect((await import('@/lib/db')).getDb()).not.toBe(first);
  } finally {
    vi.doUnmock('@/generated/prisma/client');
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  }
});
