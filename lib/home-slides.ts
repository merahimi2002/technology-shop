import 'server-only';
import { connection } from 'next/server';
import { getDb } from '@/lib/db';

export async function listSlides(sliderId = 'home') {
  await connection();
  return getDb().publishedSlide.findMany({
    where: { sliderId },
    orderBy: [{ position: 'asc' }, { id: 'asc' }],
  });
}

export async function editableSlides(sliderId = 'home') {
  await connection();
  return getDb().homeSlide.findMany({
    where: { sliderId },
    orderBy: [{ position: 'asc' }, { id: 'asc' }],
  });
}
