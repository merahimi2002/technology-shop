import { expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { pool, disconnect } = vi.hoisted(() => ({
  pool: vi.fn(),
  disconnect: vi.fn(async () => {}),
}));
vi.mock('pg', () => ({ Pool: pool }));
vi.mock('@prisma/adapter-pg', () => ({ PrismaPg: class {} }));

it('reuses the development client only until Prisma is regenerated', async () => {
  vi.stubEnv('DATABASE_URL', 'postgresql://localhost/test?sslmode=verify-full');
  vi.stubGlobal('shopPgAdapter', undefined);
  vi.stubGlobal('prisma', undefined);
  vi.stubGlobal('prismaConstructor', undefined);
  try {
    vi.doMock('@/generated/prisma/client', () => ({
      PrismaClient: class {
        $disconnect = disconnect;
      },
    }));
    const first = (await import('@/lib/db')).getDb();
    vi.resetModules();
    expect((await import('@/lib/db')).getDb()).toBe(first);
    vi.doMock('@/generated/prisma/client', () => ({
      PrismaClient: class {
        $disconnect = disconnect;
      },
    }));
    vi.resetModules();
    expect((await import('@/lib/db')).getDb()).not.toBe(first);
    expect(disconnect).toHaveBeenCalledTimes(1);
    expect(pool).toHaveBeenCalledTimes(1);
    expect(pool).toHaveBeenCalledWith(
      expect.objectContaining({ max: 2, idleTimeoutMillis: 5000 }),
    );
  } finally {
    vi.doUnmock('@/generated/prisma/client');
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  }
});
