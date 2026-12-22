import 'server-only';

import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

const globalForPrisma = globalThis as unknown as {
  shopPgAdapter?: PrismaPg;
  prisma?: PrismaClient;
  prismaConstructor?: typeof PrismaClient;
};

export function getDb(): PrismaClient {
  // Hot reload can regenerate Prisma while the old client is still cached.
  if (
    globalForPrisma.prisma &&
    globalForPrisma.prismaConstructor === PrismaClient
  )
    return globalForPrisma.prisma;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is required for database operations.');
  }

  const url = new URL(connectionString);
  if (url.searchParams.get('sslmode') !== 'verify-full') {
    throw new Error('DATABASE_URL must use sslmode=verify-full.');
  }

  // Keep the pool across module reloads, even when the generated client changes.
  const adapter = (globalForPrisma.shopPgAdapter ??= new PrismaPg(
    new Pool({
      connectionString,
      max: 2,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 5_000,
      allowExitOnIdle: true,
    }),
  ));
  const client = new PrismaClient({
    adapter,
    // Avoid including query parameters or connection details in logs.
    errorFormat: 'minimal',
    log: [],
  });

  const previous = globalForPrisma.prisma;
  globalForPrisma.prisma = client;
  globalForPrisma.prismaConstructor = PrismaClient;
  // Prisma releases its own listeners without closing the shared external pool.
  if (previous) void previous.$disconnect().catch(() => undefined);
  return client;
}
