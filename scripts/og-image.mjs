// npm run og — renderiza scripts/og-image.html em public/og-image.png (1200×630).
// Usa o Chrome instalado no Mac (CHROME_PATH para sobrescrever), sem dependências extras.
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const src = 'file://' + resolve('scripts/og-image.html');
const out = resolve('public/og-image.png');

execFileSync(
  chrome,
  ['--headless=new', '--no-sandbox', '--hide-scrollbars', '--window-size=1200,630', `--screenshot=${out}`, src],
  { stdio: 'inherit' },
);
console.log('Gerado:', out);
