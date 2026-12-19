// Diferansiyel test sayfası (?parite): tests/parite.json'daki 5 girdiyi tarayıcıdaki model (onnxruntime-web)
// ile çalıştırır ve Python oracle'ın (onnxruntime) olasılıklarıyla yan yana gösterir. Cypress bu sayfayı okur.
import { useEffect, useState } from 'react';
import { loadModel, type Features } from '../model/primerModel';
import { MODEL_RELEASE } from '../model/release';

type Case = { name: string; input: Features; p: number };
type Parite = { tolerance: number; oracle: string; model_sha256: string; cases: Case[] };
type Satir = Case & { app: number; fark: number };

export function PariteSayfasi() {
  const [veri, setVeri] = useState<Parite | null>(null);
  const [satirlar, setSatirlar] = useState<Satir[]>([]);
  const [kaynak, setKaynak] = useState('');
  const [hata, setHata] = useState('');

  useEffect(() => {
    (async () => {
      const parite: Parite = await (await fetch(`${import.meta.env.BASE_URL}model/parite.json`)).json();
      setVeri(parite);
      const model = await loadModel();
      setKaynak(model.source === 'huggingface' ? `Hugging Face ${MODEL_RELEASE.hfRepo}@${MODEL_RELEASE.hfCommit.slice(0, 7)}` : 'yerel kopya');
      const out: Satir[] = [];
      for (const c of parite.cases) {
        const app = await model.predict(c.input);
        out.push({ ...c, app, fark: Math.abs(app - c.p) });
      }
      setSatirlar(out);
    })().catch((e) => setHata(String(e?.message || e)));
  }, []);

  const tol = veri?.tolerance ?? 1e-4;
  const hepsi = satirlar.length > 0 && satirlar.every((s) => s.fark < tol);
  return (
    <main className="min-h-screen bg-[#0a122a] text-[#dbe1ff] p-5 font-mono text-xs">
      <h1 className="text-lg font-bold mb-1">Diferansiyel test · Python oracle ↔ tarayıcı</h1>
      <p className="text-[#dec1af] mb-3">
        Model v{MODEL_RELEASE.version} · sha256 {MODEL_RELEASE.sha256.slice(0, 16)}… · kaynak: <span data-cy="kaynak">{kaynak || '…'}</span> · oracle: {veri?.oracle} · tolerans {tol}
      </p>
      {hata && <p data-cy="hata" className="text-[#ffb4ab]">Hata: {hata}</p>}
      <table className="w-full border-collapse">
        <thead>
          <tr className="text-left text-[#58d6f1]">
            <th className="py-1">girdi</th><th>Python p</th><th>uygulama p</th><th>|fark|</th><th></th>
          </tr>
        </thead>
        <tbody>
          {satirlar.map((s) => (
            <tr key={s.name} className="border-t border-[#574335]/40">
              <td className="py-1">{s.name}</td>
              <td>{s.p.toFixed(8)}</td>
              <td><span data-cy="p" data-name={s.name} data-python={s.p}>{s.app.toFixed(8)}</span></td>
              <td>{s.fark.toExponential(2)}</td>
              <td>{s.fark < tol ? '✓' : '✗'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {satirlar.length > 0 && (
        <p data-cy="parite-ozet" className={`mt-3 font-bold ${hepsi ? 'text-[#58d6f1]' : 'text-[#ffb4ab]'}`}>
          {hepsi ? `✓ ${satirlar.length}/${satirlar.length} girdi tolerans içinde` : '✗ tolerans aşıldı'}
        </p>
      )}
    </main>
  );
}
