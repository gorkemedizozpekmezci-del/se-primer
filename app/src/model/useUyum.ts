// Karar ekranında davranışı izler, modeli her saniye çalıştırır, eşik geçilince uyumu açar (ekran boyunca açık kalır).
import { useCallback, useEffect, useRef, useState } from 'react';
import { loadModel, type Features, type LoadedModel } from './primerModel';

export function useUyum(opts: { decisionId: string; karar_no: number; seviye: number; onceki_zayif: number; aktif: boolean }) {
  const { decisionId, karar_no, seviye, onceki_zayif, aktif } = opts;
  const [model, setModel] = useState<LoadedModel | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [p, setP] = useState<number | null>(null);
  const [uyum, setUyum] = useState(false);
  const basla = useRef(Date.now());
  const sonHover = useRef<'A' | 'B' | null>(null);
  const [gidip, setGidip] = useState(0);
  const [tutor, setTutor] = useState(0);

  useEffect(() => {
    loadModel().then(setModel, (e) => setHata(String(e?.message || e)));
  }, []);

  // Yeni karar ekranı: sayaçları sıfırla
  useEffect(() => {
    basla.current = Date.now();
    sonHover.current = null;
    setGidip(0); setTutor(0); setP(null); setUyum(false);
  }, [decisionId]);

  const ozellikler = useCallback((): Features => ({
    seviye, karar_no, onceki_zayif,
    tereddut_sn: (Date.now() - basla.current) / 1000,
    gidip_gelme: gidip, tutor_mesaj: tutor,
  }), [seviye, karar_no, onceki_zayif, gidip, tutor]);

  useEffect(() => {
    if (!model || !aktif) return;
    let iptal = false;
    const calis = async () => {
      const v = await model.predict(ozellikler());
      if (iptal) return;
      setP(v);
      if (v >= model.config.threshold) setUyum(true);
    };
    calis();
    const t = setInterval(calis, 1000);
    return () => { iptal = true; clearInterval(t); };
  }, [model, aktif, ozellikler]);

  const hover = useCallback((k: 'A' | 'B') => {
    if (sonHover.current && sonHover.current !== k) setGidip((g) => g + 1);
    sonHover.current = k;
  }, []);
  const tutorMesaj = useCallback(() => setTutor((t) => t + 1), []);

  return { model, hata, p, uyum, hover, tutorMesaj, ozellikler, esik: model?.config.threshold ?? 0.5 };
}
