require('dotenv').config({ quiet: true });
const { PrismaClient } = require('@prisma/client');
const { randomBytes, scryptSync } = require('node:crypto');
const { Writable } = require('node:stream');
const { createInterface } = require('node:readline');
const db = new PrismaClient();

async function main() {
  const email = (process.argv[2] ?? '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new Error('Usage: npm run admin:create -- you@example.com');
  }
  if (process.stdin.isTTY) process.stderr.write('Admin password (at least 12 characters, input hidden): ');
  const tty = !!process.stdin.isTTY;
  const silentOutput = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const input = createInterface({ input: process.stdin, output: tty ? silentOutput : undefined, terminal: tty });
  let password;
  try {
    for await (const line of input) { password = line; break; }
  } finally {
    input.close();
    if (process.stdin.isTTY) process.stderr.write('\n');
  }
  if (!password || password.length < 12 || password.length > 128) throw new Error('Use a password between 12 and 128 characters.');
  if (await db.adminUser.findUnique({ where: { email } })) throw new Error('An admin already exists with that email.');
  const salt = randomBytes(16).toString('hex');
  const passwordHash = salt + ':' + scryptSync(password, salt, 64).toString('hex');
  await db.adminUser.create({ data: { email, passwordHash } });
  console.log('Admin account created for ' + email);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; }).finally(() => db.$disconnect());
