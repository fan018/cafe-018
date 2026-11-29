import { PrismaClient } from '@prisma/client';
const globalDb = globalThis as unknown as { cafeDb?: PrismaClient };
export const db = globalDb.cafeDb ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalDb.cafeDb = db;

export function settings() {
  return db.siteSettings.findUniqueOrThrow({ where: { id: 'site' } });
}
export function activeOffers(now = new Date()) {
  return { enabled: true, startsAt: { lte: now }, endsAt: { gte: now } };
}
