import 'server-only';
import { connection } from 'next/server';
import { getDb } from '@/lib/db';

export async function listSlides() {
  await connection();
  return getDb().homeSlide.findMany({
    orderBy: [{ position: 'asc' }, { id: 'asc' }],
  });
}
