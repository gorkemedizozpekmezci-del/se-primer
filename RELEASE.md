# RELEASE.md: SE Primer v2.0 · `primer-zorlanma` modeli

## v2.0 neler değişti?

| | v1 (Ödev 6) | v2.0 (bu sürüm) |
|---|---|---|
| Uyum | Yalnızca girişteki 3 cevaba bağlı sabit kurallar | Karar ekranındaki **davranıştan** öğrenen küçük model (sklearn LogisticRegression → ONNX) |
| Model kararı | – | `p = P(zayıf karar)` her saniye yeniden hesaplanır; `p ≥ 0.5` olunca tutor kendiliğinden yönlendirici soru sorar ve "Derin anlatım" kartı açılır |
| Çıkarım | – | Tarayıcıda `onnxruntime-web` (WASM, tek iş parçacığı) |
| Testler | 17 Cypress E2E | 17 E2E (**regresyon**, değişmeden geçiyor) + 4 yeni (parite K8, sha sözleşmesi, uyum K6/K7) + 3 Python birim testi (eval kapısı, tekrarlanabilirlik, veri sözleşmesi) |

## Sabitlenen sürüm

| | |
|---|---|
| Hugging Face repo | https://huggingface.co/GorkemEdiz/se-primer-zorlanma |
| **Sabitlenen commit** | `0b34330649144913907c2325cba8de42960351ff` |
| İndirme adresi (tüketiciler bunu kullanır, `main`'i değil) | https://huggingface.co/GorkemEdiz/se-primer-zorlanma/resolve/0b34330649144913907c2325cba8de42960351ff/model.onnx |
| `model.onnx` sha256 | `6575aa8508371470d00fc730ec43773b6818f6d7e01c48e65d8237c0a0e3ec58` |
| Test metrikleri | ROC-AUC 0.8425 · recall@0.5 0.7907 · precision 0.816 (eşik: AUC ≥ 0.75, recall ≥ 0.60) |

Uygulama sürüm sözleşmesini `app/src/model/release.ts` dosyasından okur. Bu dosyayı `app/scripts/sync-model.mjs` üretir; kaynağı `release.json` (HF repo + commit) ve `model/config.json`. İndirilen dosyanın sha256'sı sözleşmeyle **eşleşmezse model kullanılmaz**: HF'deki `main` dalı değişse bile uygulama ona kaymaz.

## Geri alma (Rollback)

Sorunun büyüklüğüne göre üç kademe var:

1. **Anında (dağıtım gerekmez):** `?v1` parametresiyle model hiç yüklenmez, oyun v1 kurallarıyla oynar. Bir sorun bildirildiğinde destek önce bu bağlantıyı verir.
2. **Önceki model sürümüne dönüş:** `release.json` içindeki `commit` önceki commit'e çekilir, `npm run build:pages` ile yeniden yayınlanır. `model/config.json` ve `model.onnx` da aynı commit'ten geri alınır (`git checkout <eski-etiket> -- model/`). sha256 sözleşmesi uyuşmazlığı derleme anında yakalar.
3. **Model indirilemezse ya da sha256 tutmazsa:** uygulama, aynı sürümün kendisiyle gelen kopyasını (`public/model/`) kullanır. O da yoksa v1 kurallarına düşer. Oyun hiçbir durumda durmaz.

v2.0 ilk model sürümü olduğu için "bir önceki sürüm" v1 kurallarıdır (kademe 1).

## Yeni sürümü güvenle devreye alma

Senaryo: v2.1, gerçek oturumlarla (`?veri=1` ile toplanan `kaynak=gercek` satırlar) yeniden eğitildi.

| Aşama | Bu oyunda nasıl işler | Geçiş ölçütü |
|---|---|---|
| **Gölge (shadow)** | v2.0 ekranda kararı vermeye devam eder. v2.1 aynı özelliklerle arka planda çalışır; `p` değeri yalnızca veri toplama satırına yazılır, oyuncu hiçbir değişiklik görmez. | 100+ gerçek karar üzerinde v2.1'in ROC-AUC'u ≥ 0.75 ve v2.0'dan düşük değil; iki modelin uyum açma kararı %20'den fazla ayrışmıyor |
| **Kanarya (%5)** | `oturum_id`'nin özetine göre oturumların %5'i v2.1'i görür. Aynı oyuncu oturum boyunca aynı sürümde kalır. | Kanarya grubunda uyum açılma oranı v2.0'a göre ±10 puan içinde; oyunu yarıda bırakma oranı artmıyor; parite ve regresyon testleri yeşil |
| **Aşamalı geçiş** | %25 → %50 → %100. Her adımda en az bir gün beklenir. | Her adımda aynı ölçütler. Bozulma görülürse sabitlenen commit v2.0'a geri çekilir (Rollback 2) |

Bunu mümkün kılan iki şey var: model **commit'e sabitlendiği** için hangi kullanıcının hangi modeli gördüğü her zaman bellidir (versioning); parite testi ve sha256 sözleşmesi, "Python'da ölçtüğümüz model ile tarayıcıda koşan model aynı mı?" sorusunu her derlemede cevaplar (validation). Bu ikisi, Shankar vd.'nin (2022) üretimde ML için tanımladığı 3V'den (Velocity, Validation, Versioning) Validation ve Versioning'e denk düşer.

## Mimari dağıtım kararı ve ödünleşim matrisi

| Soru | **Tarayıcı · `onnxruntime-web`** (seçilen) | Cihaz içi mobil · Expo + `onnxruntime-react-native` | Kendi sunucum · Render.com (FastAPI / Rails `onnxruntime`) |
|---|---|---|---|
| **1. İnternet zorunlu mu, gecikme nasıl?** | İlk açılışta model (553 bayt, HF'den) ve WASM çalışma zamanı (ölçülen aktarım ~4,7 MB, jsDelivr'den, sonra önbellekte) iner; sonraki her çıkarım yereldir ve ağ beklemez. Oyun zaten web'den açıldığı için ek bağımlılık yok. | Model uygulamaya gömülüdür; internetsiz çalışır, gecikme en düşüktür. Ama güncelleme mağaza ya da OTA dağıtımı ister. | Her çıkarım bir ağ isteğidir: model her saniye çalıştığı için saniyede bir istek demektir. Ücretsiz Render örneği uyuyunca ilk istek 30+ sn gecikir. |
| **2. Veri cihazdan çıkar mı? (KVKK)** | **Hayır.** Davranış özellikleri (süre, gidip gelme) tarayıcıda kalır. Veri toplama yalnızca `?veri=1` ile ve yerel CSV olarak yapılır. | Hayır. | **Evet.** Her saniye davranış verisi sunucuya gider; aydınlatma metni, saklama süresi ve sunucu güvenliği gerekir. |
| **3. Model gizli kalır mı?** | Hayır: `model.onnx` herkese açık indirilebilir. Bu model için sorun değil, çünkü HF reposu zaten açık ve 6 katsayılık bir lojistik regresyonun ticari sırrı yok. | Hayır: APK açılıp model çıkarılabilir. | Model sunucuda kalır, ama istek-yanıt üzerinden çok sayıda sorguyla taklit edilebilir (model çıkarma / REA riski); hız sınırlama gerekir. |
| **Maliyet** | 0 $ (GitHub Pages + HF Hub + jsDelivr) | 0 $ (Expo ücretsiz katman) ama ikinci kod tabanı | 0 $ ama uyuyan örnek ve bakım yükü |

**Karar:** Tarayıcı. Model saniyede bir çalışıyor (sunucu için pahalı ve yavaş), girdisi kişisel davranış verisi (cihazda kalmalı) ve modelin gizli kalmasına gerek yok. Mobil cihaz içi çalıştırma, gelecekte çevrimdışı oynanış istenirse ikinci adım olur.

## Kaynaklar

- Amershi vd. (2019), *Software Engineering for Machine Learning: A Case Study*, ICSE-SEIP: yaşayan ML yaşam döngüsü, izleme geri beslemesi
- Shankar vd. (2022), *Operationalizing Machine Learning: An Interview Study*: Velocity, Validation, Versioning
- Mitchell vd. (2019), *Model Cards for Model Reporting*: `model/README.md` bu yapıyı izler
- Breck vd. (2017), *The ML Test Score*: model/kod parite testi ("training/serving skew") ve eğitim tekrarlanabilirliği
- Sommerville, *Software Engineering* (10. baskı) Bl. 8 (V&V: parite testi doğrulamadır, kullanıcı oturumlarıyla ölçüm geçerlemedir), Bl. 25 (konfigürasyon yönetimi: commit'e sabitleme)
- Hugging Face Hub belgeleri: `resolve/<revision>` adresleri · ONNX Runtime Web belgeleri · `skl2onnx`
