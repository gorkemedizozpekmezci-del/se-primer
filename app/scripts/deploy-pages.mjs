// GitHub Pages yayını (ücretsiz): app/dist'i gh-pages dalına koyar. Kullanım: npm run deploy:pages
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });
run('npm run build:pages', app);
const remote = execSync('git remote get-url origin', { cwd: app }).toString().trim();
const sha = execSync('git rev-parse --short HEAD', { cwd: app }).toString().trim();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pages-'));
fs.cpSync(path.join(app, 'dist'), tmp, { recursive: true });
fs.writeFileSync(path.join(tmp, '.nojekyll'), '');
run('git init -q -b gh-pages', tmp);
run('git add -A', tmp);
run(`git -c user.name="deploy" -c user.email="deploy@users.noreply.github.com" commit -q -m "Pages: main@${sha}"`, tmp);
run(`git push -q -f ${remote} gh-pages`, tmp);
console.log(`✓ gh-pages ← main@${sha}`);
