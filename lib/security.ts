import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, randomBytes, scrypt as derive, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { db } from './db';

const scrypt = promisify(derive);
const cookieName = 'cafe_session';
const digest = (value: string) => createHash('sha256').update(value).digest('hex');

export async function verifyPassword(password: string, stored?: string) {
  const [salt, hash] = (stored ?? '00000000000000000000000000000000:' + '0'.repeat(128)).split(':');
  const expected = Buffer.from(hash, 'hex');
  const actual = await scrypt(password, salt, 64) as Buffer;
  return !!stored && expected.length === actual.length && timingSafeEqual(actual, expected);
}

export async function currentAdmin() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const session = await db.session.findUnique({ where: { tokenHash: digest(token) }, include: { admin: { select: { id: true, email: true } } } });
  return session && session.expiresAt > new Date() ? session.admin : null;
}

export async function requireAdmin() {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

export async function openSession(adminId: string) {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);
  await db.$transaction([
    db.session.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
    db.session.create({ data: { tokenHash: digest(token), adminId, expiresAt } }),
  ]);
  (await cookies()).set(cookieName, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SECURE !== 'false', path: '/', expires: expiresAt,
  });
}

export async function closeSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: digest(token) } });
  jar.delete(cookieName);
}

// Next.js checks Origin against Host for all Server Actions. Reject missing origins too.
export async function checkOrigin() {
  if (!(await headers()).get('origin')) throw new Error('Missing request origin.');
}

export async function allowAttempt(key: string, max: number, windowMs: number) {
  const id = digest(key);
  const now = new Date();
  const expiresAt = new Date(+now + windowMs);
  const [result] = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO RateLimit ("key", "count", "expiresAt") VALUES (${id}, 1, ${+expiresAt})
    ON CONFLICT ("key") DO UPDATE SET "count" = CASE WHEN "expiresAt" <= ${+now} THEN 1 ELSE "count" + 1 END,
      "expiresAt" = CASE WHEN "expiresAt" <= ${+now} THEN ${+expiresAt} ELSE "expiresAt" END
    RETURNING "count"`;
  return result.count <= max;
}
