// Uyum içeriği ve veri toplama modu.
import type { Features } from './primerModel';

/** Model "zorlanıyor" dediğinde gösterilen derin anlatım: kararın arkasındaki kavram (cevabı söylemez). */
export const DERIN_ANLATIM: Record<'K1' | 'K2' | 'K3', { baslik: string; metin: string }> = {
  K1: {
    baslik: 'Geri alma (rollback) ile canlıda yama arasındaki fark',
    metin:
      'Bilinen-iyi sürüme dönmek, kök nedeni bulmadan hizmeti geri getirir; canlıda yama ise teşhisi ve tedaviyi baskı altında aynı anda yapmaktır. Geri dönüşün de bir ön koşulu var: yeni sürüm veritabanı şemasını değiştirdiyse eski kod yeni şemayla çalışmayabilir. Hangi bilgiye sahip olsan kararın kolaylaşırdı?',
  },
  K2: {
    baslik: 'Duman testi (smoke test) neyi satın alır?',
    metin:
      'İki dakikalık bir duman testi, değişiklik kullanıcıya ulaşmadan önce "sistem açılıyor mu, randevu alınabiliyor mu?" sorusunu cevaplar. Doğrulanmamış bir değişiklik 300 hastaya aynı anda gider; ikinci bir kesinti genellikle ilkinden pahalıdır. Burada kazandığın iki dakika neyi riske atıyor?',
  },
  K3: {
    baslik: 'Veri minimizasyonu (KVKK md. 4)',
    metin:
      'Bir hatayı çözmek için hastanın adına değil, hatanın biçimine ihtiyaç vardır. Logu paylaşmadan önce maskelemek ekibin işini durdurmaz; yalnızca gereksiz kişisel veriyi denklemden çıkarır. Ekibin hatayı bulmak için bu logdaki hangi alana gerçekten ihtiyacı var?',
  },
};

// ---- Veri toplama modu (?veri=1): gerçek oturumları toplamak için. Kişisel veri yok; oturum kimliği rastgele. ----
const KEY = 'primer:veri';
export const veriModu = () => new URLSearchParams(location.search).has('veri');
let oturumId = '';
export function yeniOturum() {
  oturumId = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
}
export function kaydet(f: Features, secim: 'A' | 'B' | 'sure_doldu') {
  if (!veriModu()) return;
  if (!oturumId) yeniOturum();
  const satirlar = JSON.parse(localStorage.getItem(KEY) || '[]');
  satirlar.push({
    oturum_id: oturumId, kaynak: 'gercek', ...f, tereddut_sn: Math.round(f.tereddut_sn * 10) / 10,
    secim, zayif_karar: secim === 'A' ? 0 : 1,
  });
  localStorage.setItem(KEY, JSON.stringify(satirlar));
}
export function csvIndir() {
  const satirlar: Record<string, unknown>[] = JSON.parse(localStorage.getItem(KEY) || '[]');
  if (!satirlar.length) return 0;
  const alanlar = ['oturum_id', 'kaynak', 'seviye', 'karar_no', 'tereddut_sn', 'gidip_gelme', 'tutor_mesaj', 'onceki_zayif', 'secim', 'zayif_karar'];
  const csv = [alanlar.join(','), ...satirlar.map((s) => alanlar.map((a) => s[a]).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = 'oturumlar-gercek.csv';
  a.click();
  return satirlar.length;
}
