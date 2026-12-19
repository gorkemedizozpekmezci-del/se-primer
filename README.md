# SE Primer: Yazılım Mühendisliği, Oynanan Bir Kitap

YZM301 · Ödev 6 · Samsun Üniversitesi Yazılım Mühendisliği · **Yazılım Gerçekleme ve Test** dersi · Dr. Nurettin Şenyer ([@seyyah](https://github.com/seyyah)) · Görkem Ediz Özpekmezci

> Her seçim bir durum geçişi. Her son bir kabul kriteri.

Telefonda oynanan kısa bir kriz hikâyesi: *"08:00, randevu sistemi çöktü. Nöbetçi sensin."* Oyuncu üç karar verir (mimari, test, KVKK), her kararın **ne olduğunu** ve **neden olduğunu** görür; bir AI tutor cevabı söylemeden soru sorar. Hikâye girişteki üç cevaba (seviye, rol, hedef) göre uyarlanır.

| | Link |
|---|---|
| **Çalışan uygulama (AI Studio)** | https://ai.studio/apps/62744c9b-7b94-42f8-b68d-f487474349fe |
| **60 sn demo video (Cypress koşusu)** | [`docs/demo.mp4`](docs/demo.mp4) |
| GitHub repo | https://github.com/gorkemedizozpekmezci-del/se-primer |

<img src="docs/giris.png" alt="Giriş ekranı" width="280">

## v2 · Ödev 7: "Hikâyene küçük bir model ekle"

> v1'de uyum yalnızca girişteki 3 cevaba bağlıydı. v2'de Primer, oyuncunun karar ekranındaki **davranışından** zorlandığını sezer ve anlatımı derinleştirir. Bunu sağlayan küçük, göreve özel model şunları yapar:
> - tarayıcıda çalışır,
> - Hugging Face'te commit'e sabitlenmiş adresten iner,
> - Python ile aynı cevabı verdiği diferansiyel testle kanıtlanır.

| | Link |
|---|---|
| **Canlı uygulama (v2, GitHub Pages)** | https://gorkemedizozpekmezci-del.github.io/se-primer/ · parite sayfası: [`?parite`](https://gorkemedizozpekmezci-del.github.io/se-primer/?parite) · v1'e geri alma: [`?v1`](https://gorkemedizozpekmezci-del.github.io/se-primer/?v1) |
| **Hugging Face model (commit'e sabit)** | https://huggingface.co/GorkemEdiz/se-primer-zorlanma/resolve/0b34330649144913907c2325cba8de42960351ff/model.onnx |
| **Demo videosu (iki oyuncu, aynı sahne)** | [`docs/demo-v2.mp4`](docs/demo-v2.mp4) |
| Sürüm, geri alma, gölge/kanarya, ödünleşim matrisi | [`RELEASE.md`](RELEASE.md) |
| Vize sınavı tasarımı | [`SINAV_TASARIMI.md`](SINAV_TASARIMI.md) |

### Kurulum (3 komut)

```bash
pip install -r requirements.txt && python data/uret_veri.py && python train.py   # veri → eğitim → eşik kapısı → model/
python tests/parite.py && python -m unittest tests/test_train.py                 # oracle + kapı/tekrarlanabilirlik testleri
cd app && npm install --legacy-peer-deps && npm run build && cd ../e2e && npm install && npm test   # 21 Cypress testi
```

### Altı adım nerede?

| Adım | Kanıt |
|---|---|
| 1 · Spec (eşik eğitimden önce) | [`spec.md` §8](spec.md): model gereksinimi, ROC-AUC ≥ 0.75 ve recall ≥ 0.60, K6–K9 kabul örnekleri. Eğitim kodundan önce ayrı commit (`80256fe`). |
| 2 · Veri | [`data/oturumlar.csv`](data/oturumlar.csv) (900 karar, `kaynak` sütunu), [`data/SOZLUK.md`](data/SOZLUK.md). Gerçek oturum toplamak için `?veri=1` modu hazır. |
| 3 · Eğit ve ölç | [`train.py`](train.py): tek komut, tohum 42. Eşik altında çıkış kodu 1 verir ve `model/` yazılmaz; bu durum `tests/test_train.py` ile test edildi. Sonuç: **ROC-AUC 0.8425, recall 0.7907**, taban doğruluk 0.573 → model 0.778. |
| 4 · Paketle | [`model/model.onnx`](model/model.onnx), [`model/config.json`](model/config.json) (özellik sırası, sınıflar, eşik, metrikler, sha256), [`model/README.md`](model/README.md) (model kartı). ONNX–sklearn farkı 1.2e-07. |
| 5 · Yayınla | HF repo `GorkemEdiz/se-primer-zorlanma`, commit `0b34330`. [`RELEASE.md`](RELEASE.md): rollback, gölge → kanarya %5 → %25/50/100, ödünleşim matrisi. |
| 6 · Tüket ve test et | Uygulama: [`app/src/model/`](app/src/model). İkinci tüketici (oracle): [`tests/parite.py`](tests/parite.py) → [`tests/parite.json`](tests/parite.json). Cypress: [`e2e/cypress/e2e/v2-model.cy.js`](e2e/cypress/e2e/v2-model.cy.js), en büyük fark **5.7e-08 < 1e-4**; eski 17 test regresyon olarak geçiyor. |

### Model oyunu nasıl değiştiriyor?

Karar ekranında her saniye şu özelliklerle `p = P(zayıf karar)` hesaplanır: seviye, karar no, tereddüt süresi, A↔B gidip gelme sayısı, tutor mesajı sayısı ve önceki zayıf kararlar. `p ≥ 0.5` olduğunda (`config.json → threshold`):
1. Tutor, oyuncu istemeden **yönlendirici bir soru** sorar. Cevabı söylemez; v1 tutor kuralları geçerli.
2. Senaryonun altında kavramı açıklayan **"Derin anlatım"** kartı açılır (rollback / duman testi / veri minimizasyonu).
3. Ekrandaki `Primer uyumu` şeridi `p` değerini ve uyumun açık mı kapalı mı olduğunu gösterir.

Model süre sayacına dokunmaz, böylece v1'in deneyimli oyuncu kuralı ve testleri bozulmaz.

### Sentetik veri: üretici kuralı ve tohum

Gerçek oturum toplanmadı. Bu ödevde veri **yalnızca sentetik** ve ödev metnine göre veri kaleminin yarısı alınır. Üretici: `python data/uret_veri.py`, **tohum 42**, 300 oturum × 3 karar.
- **Oyuncu:** seviye ∈ {0, 1, 2}, olasılıklar 0.40 / 0.35 / 0.25. Gizli beceri z ~ N(μ, 1), μ = (−0.6, 0, +0.6).
- **Gizli zorlanma:** u = −z + zorluk_k + 0.6·önceki_zayıf + N(0, 0.8). Zorluk değerleri K1 = 0, K2 = −0.2, K3 = +0.5.
- **Gözlenen davranış:**
  - tereddüt ~ LogNormal(2.6 + 0.35u, 0.45), 3–120 sn aralığına kırpılır
  - gidip gelme ~ Poisson(1.2 + 0.9u)
  - tutor mesajı ~ Poisson(0.5 + 0.4u + 0.3·[yeni])
- **Etiket:** zayıf karar ~ Bernoulli(σ(1.3u − 0.4)). Deneyimli oyuncuda 60 sn dolarsa etiket 1'dir.

Model u'yu görmez. Metrikler bu üreticinin varsayımlarını ölçer, gerçek oyuncuları değil; bu sınır model kartında da yazılı.

### Kullandığım araçlar ve elle düzelttiklerim (AI beyanı)

- **Claude Code** (Anthropic): spec §8 taslağı, sentetik üretici, `train.py`, parite betiği, onnxruntime-web entegrasyonu, Cypress testleri, RELEASE ve sınav tasarımı. Ben ödevin hedefini ve "yalnızca sentetik veri" kararını verdim, sonuçları kontrol ettim.
- **Hedef seçimi:** Başlangıç reposundaki "ipucu gerekir mi" örneğini kopyalamak yerine, davranışa dayalı "zayıf karar riski" hedefi ve uyumun anlatım derinliğine bağlanması seçildi. Sayacı değiştiren ilk fikir, v1 regresyon testlerini bozacağı için bırakıldı.
- **Düzeltme 1:** İlk denemede Windows konsolu `✓` karakterini yazamadı ve betikler çöktü; çıktı UTF-8'e sabitlendi.
- **Düzeltme 2:** Gerçek bir ödünleşim çıktı: model eğitimde karar anındaki süreyi görüyor, uygulamada ise ekran açıkken her saniye çalışıyor. Bu dağılım kayması gizlenmedi; model kartına ve RELEASE'e (gölge dağıtım ölçütü) yazıldı.
- **Hugging Face:** Modeli web yükleyicisiyle ücretsiz katmana yükledim. İndirilen dosyanın sha256'sı yerel modelle karşılaştırıldı; uygulama da her açılışta bunu doğruluyor.

---

## v1 · Ödev 6

### Teslim haritası

| Teslim (puan) | Kanıt |
|---|---|
| spec.md (20) | [`spec.md`](spec.md): problem, kapsam dışı, 5 kabul örneği (Gherkin), akış şeması (durum makinesi) |
| Tasarım (15) | Stitch ekranları [`design/stitch/`](design/stitch) (giriş, sahne, son: HTML + PNG) ve [`DESIGN.md`](DESIGN.md) ("Tome & Terminal" tasarım sistemi) |
| Çalışan uygulama (20) | AI Studio linki (yukarıda); kaynak kod [`app/`](app). AI Studio'ya verilen talimat: [`prompts/ai-studio-build.md`](prompts/ai-studio-build.md) |
| Tutor eval (25) | [`eval/REPORT.md`](eval/REPORT.md): 20 öğrenci cevabı, elle etiket, hata türleri, oranlar |
| Cypress demo (10) | [`e2e/`](e2e): 17 E2E test (8 yolun hepsi), [`docs/demo.mp4`](docs/demo.mp4) |
| Ürün kararı (10) | Aşağıda: yapmadığım 3 özellik |

## Akış: Stitch → AI Studio → Cypress

1. **Spec:** `spec.md` önce yazıldı; durumlar, kişiselleştirme ve tutor kuralları kabul örneklerine bağlandı.
2. **Stitch:** Tek prompt'la 3 mobil ekran ve tasarım sistemi üretildi, `.zip` olarak dışa aktarıldı.
3. **AI Studio:** Ekranlar (PNG + HTML), `DESIGN.md` ve spec talimatı Build'e verildi; uygulama React + Express olarak üretildi. Cypress için 20 `data-testid` spec'te istendi ve üretilen kodda hepsi var.
4. **Cypress:** Her yol E2E test edildi; demo koşusu video olarak kaydedildi.

## Testler

```
cd app && npm install --legacy-peer-deps && npm run build
cd ../e2e && npm install && npm test
```

`npm test` uygulamayı başlatır (`localhost:3000`) ve 17 testi koşar:

| Dosya | Ne sınıyor | Sonuç |
|---|---|---|
| `paths.cy.js` | 2 × 2 × 2 = 8 yolun hepsi: son yalnız Karar 3'e bağlı, saat Karar 1 + 2'ye bağlı (08:25 / 08:20 / 08:40 / 08:55); yeniden oyna | 9 / 9 |
| `personalization.cy.js` | Yeni başlayan otomatik ipucu görür; deneyimli 60 sn sayaçla oynar ve süre dolunca B uygulanır (`cy.clock`); rol kriz metnini değiştirir | 4 / 4 |
| `tutor.cy.js` | "Cevap hangisi?" sorusuna seçenek söylemeden soruyla döner; sunucu yanıtı balonda; hata durumunda sabit ipucu; boş mesaj gönderilemez | 4 / 4 |
| `demo.cy.js` | 60 sn demo: yeni başlayan oyuncu, tutor ile konuşur, iyi sona ulaşır (`npm run demo`) | 1 / 1 |

Notlar:
- AI Studio uygulamayı TypeScript 7 ile üretti; Cypress'in ts-node yükleyicisi TS 7 ile çalışmadığı için testler TypeScript'siz ayrı bir `e2e/` klasöründe.
- Testler derlenmiş (production) uygulamaya karşı koşar; Vite geliştirme sunucusu ilk ziyarette sayfayı yenileyip test durumunu sıfırlıyordu.

## Tutor eval özeti

20 öğrenci cevabında **cevabı ele verme oranı %0**, soru içeren yanıt 20/20. **Kısıt:** Okul (Workspace) hesabında AI Studio'nun Gemini anahtarı sunucudan **HTTP 403** aldı, bu yüzden 20 yanıtın hepsi spec'teki yedek kuraldan (karara özgü sabit soru) geldi; 7 yanıt (%35) öğrencinin söylediğine değinmedi (bağlamsız yanıt). Ayrıntı: [`eval/REPORT.md`](eval/REPORT.md).

## Ürün kararı: yapmadığım 3 özellik

1. **Kullanıcı hesabı ve ilerleme kaydı:** 5–10 dakikalık tek oturumluk bir deneyimde giriş ekranı oyuncuyu ilk dakikada kaybettirir ve kişisel veri saklama yükü getirir.
2. **İkinci senaryo / bölüm:** Tek senaryoyu 8 yolun hepsi test edilmiş hâlde bitirmek, test edilmemiş iki senaryodan daha değerli.
3. **Native mobil uygulama:** Mağaza onayı ve iki platform bakımı, telefonda zaten açılan bir web linkine bir hafta içinde hiçbir öğrenme değeri eklemez.

## Kaynaklar

Stephenson (1995) *The Diamond Age*; Y Combinator RFS Güz 2026 "The Primer"; GitHub Spec Kit; Google Stitch ve AI Studio; Cypress belgeleri; OpenAI study mode (Sokratik tutor); 6698 sayılı KVKK; Sommerville (2016) *Software Engineering* Bölüm 5.

Senaryodaki tüm kişi ve kayıtlar kurgusaldır; gerçek hasta verisi kullanılmamıştır.
