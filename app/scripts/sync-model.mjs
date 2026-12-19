// Model artefaktını uygulamaya kopyalar ve sürüm sözleşmesini (src/model/release.ts) üretir.
//   ../model/model.onnx + config.json → public/model/  (yerel yedek kopya)
//   ../tests/parite.json              → public/model/  (diferansiyel test girdileri)
//   ../release.json (varsa)           → Hugging Face repo + commit (commit'e sabit indirme adresi)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.resolve(app, '..');
const out = path.join(app, 'public', 'model');
fs.mkdirSync(out, { recursive: true });
for (const [from, to] of [['model/model.onnx', 'model.onnx'], ['model/config.json', 'config.json'], ['tests/parite.json', 'parite.json']]) {
  fs.copyFileSync(path.join(root, from), path.join(out, to));
}
const config = JSON.parse(fs.readFileSync(path.join(root, 'model', 'config.json'), 'utf8'));
const sha = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'model', 'model.onnx'))).digest('hex');
if (sha !== config.model_sha256) throw new Error('model.onnx ile config.json sha256 uyuşmuyor');
const hfPath = path.join(root, 'release.json'); // model/ dışında: train.py model/'i yeniden yazar
const hf = fs.existsSync(hfPath) ? JSON.parse(fs.readFileSync(hfPath, 'utf8')) : null;
const hfBase = hf ? `https://huggingface.co/${hf.repo}/resolve/${hf.commit}/` : '';
fs.writeFileSync(path.join(app, 'src', 'model', 'release.ts'), `// OTOMATİK ÜRETİLDİ: scripts/sync-model.mjs. Elle değiştirmeyin.
export const MODEL_RELEASE = {
  version: ${JSON.stringify(config.version)},
  sha256: ${JSON.stringify(sha)},
  hfRepo: ${JSON.stringify(hf?.repo ?? '')},
  hfCommit: ${JSON.stringify(hf?.commit ?? '')},
  hfBase: ${JSON.stringify(hfBase)},
} as const;
`);
console.log(`✓ model v${config.version} (${sha.slice(0, 12)}…) → public/model/ ${hf ? `· HF ${hf.repo}@${hf.commit.slice(0, 7)}` : '· HF adresi henüz yok (yalnız yerel kopya)'}`);
