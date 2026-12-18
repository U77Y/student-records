import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)];
if (scripts.length === 0) throw new Error('No inline JavaScript block found in index.html');
for (let i = 0; i < scripts.length; i += 1) {
  new Script(scripts[i][1], { filename: `index.html:inline-script-${i + 1}` });
}
process.stdout.write(`Validated syntax for ${scripts.length} inline JavaScript block(s).\\n`);
