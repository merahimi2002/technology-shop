import 'server-only';
import { connection } from 'next/server';
import { getDb } from '@/lib/db';

export async function listSlides() {
  await connection();
  return getDb().publishedSlide.findMany({
    orderBy: [{ position: 'asc' }, { id: 'asc' }],
  });
}

export async function editableSlides() {
  await connection();
  return getDb().homeSlide.findMany({
    orderBy: [{ position: 'asc' }, { id: 'asc' }],
  });
}
