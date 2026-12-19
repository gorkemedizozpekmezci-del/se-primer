---
license: mit
library_name: onnx
tags: [onnx, scikit-learn, tabular-classification, education, synthetic-data]
---

# SE Primer · zorlanma (zayıf karar) olasılığı (v2.0.0)

**Amaç:** SE Primer oyununda (yazılım mühendisliği kriz hikâyesi) oyuncunun bir karar ekranında zorlanıp
zayıf seçeneğe gitmek üzere olduğunu davranışından sezmek. `p ≥ 0.5` olduğunda oyun anlatımı
derinleştirir ve tutoru kendiliğinden açar. Model kararı **vermez**; oyuncuya yardım teklif edilip edilmeyeceğini seçer.

## Girdiler (sıra önemli: `config.json → features`)

| Özellik | Anlam |
|---|---|
| `seviye` | 0 yeni · 1 biraz deneyimli · 2 deneyimli |
| `karar_no` | 1 mimari · 2 test · 3 KVKK |
| `tereddut_sn` | karar ekranında geçen saniye |
| `gidip_gelme` | A ile B arasında yer değiştirme sayısı |
| `tutor_mesaj` | bu ekranda tutora yazılan mesaj |
| `onceki_zayif` | önceki zayıf karar sayısı |

`model.onnx`: girdi `input` float32 `[n, 6]`, çıktı `probabilities` `[n, 2]`; `p = probabilities[:, 1]`.

## Veri

`data/oturumlar.csv`: 900 karar satırı, kaynak: {'sentetik': 900}. **Tamamı sentetiktir.**
Üretici kuralı ve tohumu `data/uret_veri.py` ve depo README'sinde. Gerçek oyuncu verisi yoktur; kişisel veri yoktur.

## Metrikler (tabakalı %25 test, n=225, tohum 42)

| ROC-AUC | Recall @ 0.5 | Precision | F1 | Doğruluk | Taban doğruluk | Brier |
|---|---|---|---|---|---|---|
| 0.8425 | 0.7907 | 0.816 | 0.8031 | 0.7778 | 0.5733 | 0.1607 |

**Kabul eşiği (eğitimden önce, spec.md §8):** ROC-AUC ≥ 0.75 ve recall ≥ 0.6. Geçti.
ONNX ile sklearn arasındaki en büyük olasılık farkı: 1.19e-07.

## Katsayılar (standartlaştırılmış girdiler üzerinde)

| Özellik | Katsayı |
|---|---|
| `seviye` | -0.196 |
| `karar_no` | +0.015 |
| `tereddut_sn` | +0.925 |
| `gidip_gelme` | +0.537 |
| `tutor_mesaj` | +0.358 |
| `onceki_zayif` | +0.365 |

## Sınırlar

- **Sentetik veriyle eğitildi.** Metrikler üreticinin varsayımlarını ölçer, gerçek oyuncuları değil. Gerçek oturumlarla yeniden eğitilmeden genellenebilir sayılmamalı.
- `tereddut_sn` eğitimde karar anındaki süredir; uygulamada model ekran açıkken her saniye yeniden çalışır. Bu bir dağılım kaymasıdır (bkz. RELEASE.md, gölge dağıtım).
- Dokunmatik ekranda "gidip gelme" (hover) daha az gözlenir; mobilde olasılık düşük kalabilir.
- Lojistik regresyon doğrusal sınır çizer; etkileşimleri (ör. seviye × süre) yakalamaz.

## Kullanılmaması gereken durumlar

- Not verme, sınav, işe alım ya da bir kişinin yeteneği hakkında karar.
- Oyun dışı herhangi bir bağlam; başka bir arayüzün davranış verisi.

## Sürüm

v2.0.0 · model sha256 `6575aa8508371470…` · Python 3.13.15 · scikit-learn 1.10.0 · skl2onnx 1.21.0 · onnxruntime 1.32.0
