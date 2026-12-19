// Primer v2 · tarayıcıda çıkarım (onnxruntime-web).
// Model, Hugging Face'teki COMMIT'E SABİTLENMİŞ adresten indirilir; indirilemezse uygulamayla gelen aynı
// dosyaya düşülür. Her iki durumda da dosyanın sha256'sı sürüm sözleşmesindeki değerle karşılaştırılır.
import * as ort from 'onnxruntime-web';
import { MODEL_RELEASE } from './release';

export type Features = {
  seviye: number;
  karar_no: number;
  tereddut_sn: number;
  gidip_gelme: number;
  tutor_mesaj: number;
  onceki_zayif: number;
};

type Config = {
  version: string;
  threshold: number;
  features: { name: keyof Features }[];
  onnx: { input: string; outputs: { probabilities: string }; positive_class_index: number };
  model_sha256: string;
};

export type LoadedModel = {
  config: Config;
  source: 'huggingface' | 'yerel';
  predict: (f: Features) => Promise<number>;
};

ort.env.wasm.numThreads = 1; // crossOriginIsolated gerektirmesin (GitHub Pages)
ort.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ort.env.versions.web}/dist/`;

const LOCAL = `${import.meta.env.BASE_URL}model/`;

async function sha256(buf: ArrayBuffer) {
  const h = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function fetchPair(base: string): Promise<{ config: Config; bytes: ArrayBuffer }> {
  const [c, m] = await Promise.all([fetch(base + 'config.json'), fetch(base + 'model.onnx')]);
  if (!c.ok || !m.ok) throw new Error(`indirilemedi (${c.status}/${m.status})`);
  const config = (await c.json()) as Config;
  const bytes = await m.arrayBuffer();
  const digest = await sha256(bytes);
  if (digest !== MODEL_RELEASE.sha256 || config.model_sha256 !== MODEL_RELEASE.sha256) {
    throw new Error(`sha256 uyuşmuyor (${digest.slice(0, 12)}…)`);
  }
  return { config, bytes };
}

let loading: Promise<LoadedModel> | null = null;

export function loadModel(): Promise<LoadedModel> {
  if (loading) return loading;
  loading = (async () => {
    // Kill switch / geri alma: ?v1 → model hiç yüklenmez, oyun v1 kurallarıyla oynar (RELEASE.md · Rollback)
    if (new URLSearchParams(location.search).has('v1')) throw new Error('v1 modu: model kapalı');
    let pair: { config: Config; bytes: ArrayBuffer };
    let source: LoadedModel['source'] = 'huggingface';
    try {
      if (!MODEL_RELEASE.hfBase) throw new Error('HF adresi yok');
      pair = await fetchPair(MODEL_RELEASE.hfBase);
    } catch (e) {
      console.warn('[primer] Hugging Face modeli alınamadı, yerel kopya kullanılıyor:', e);
      pair = await fetchPair(LOCAL);
      source = 'yerel';
    }
    const { config, bytes } = pair;
    const session = await ort.InferenceSession.create(new Uint8Array(bytes), { executionProviders: ['wasm'] });
    const names = config.features.map((f) => f.name);
    const predict = async (f: Features) => {
      const x = new ort.Tensor('float32', Float32Array.from(names.map((n) => f[n])), [1, names.length]);
      const out = await session.run({ [config.onnx.input]: x });
      const probs = out[config.onnx.outputs.probabilities].data as Float32Array;
      return probs[config.onnx.positive_class_index];
    };
    return { config, source, predict };
  })();
  loading.catch(() => { loading = null; });
  return loading;
}
