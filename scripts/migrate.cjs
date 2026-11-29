require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { spawnSync } = require('node:child_process');
const db = new PrismaClient();

async function main() {
  // Open the database first so SQLite can create it in restricted workspaces.
  try {
    await db.$queryRaw`SELECT 1`;
  } finally {
    await db.$disconnect();
  }
  const migration = spawnSync(process.execPath, [require.resolve('prisma/build/index.js'), 'migrate', 'deploy'], { stdio: 'inherit' });
  if (migration.error) throw migration.error;
  process.exitCode = migration.status ?? 1;
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
