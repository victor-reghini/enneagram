// npm run db:migrate — aplica docs/neon.sql no banco apontado por DATABASE_URL (ambiente ou .env).
import { readFileSync, existsSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';

function loadDotEnv() {
  if (!existsSync('.env')) return;
  for (const line of readFileSync('.env', 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

loadDotEnv();
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL não definida (ambiente ou .env).');
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const statements = readFileSync('docs/neon.sql', 'utf8')
  .split('\n')
  .map((l) => l.replace(/--.*$/, ''))
  .join('\n')
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);

for (const stmt of statements) {
  await sql.query(stmt);
  console.log('ok:', stmt.split('\n')[0].slice(0, 80));
}
const [{ count }] = await sql.query('select count(*)::int as count from enneagram_results');
console.log(`Migração aplicada. Linhas em enneagram_results: ${count}`);
