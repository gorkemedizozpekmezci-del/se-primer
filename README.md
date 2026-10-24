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

## Teslim haritası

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
