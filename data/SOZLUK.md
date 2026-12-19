# Veri sözlüğü: `data/oturumlar.csv`

Her satır, bir oyuncunun bir karar ekranında verdiği **bir karar**dır. Bir oturum 3 satırdır (K1 mimari, K2 test, K3 KVKK).

| Sütun | Tür | Birim / değerler | Anlamı | Modelde |
|---|---|---|---|---|
| `oturum_id` | metin | 12 hex karakter | Rastgele üretilen oturum kimliği. Hiçbir kişiye, cihaza ya da hesaba bağlanamaz. | hayır |
| `kaynak` | metin | `gercek` \| `sentetik` | Satırın nereden geldiği. Bu sürümde tüm satırlar `sentetik`. | hayır |
| `seviye` | tam sayı | 0 yeni · 1 biraz deneyimli · 2 deneyimli | Girişte oyuncunun kendini nasıl tanımladığı. | **evet** |
| `karar_no` | tam sayı | 1 · 2 · 3 | Hangi karar ekranı (1 mimari, 2 test, 3 KVKK). | **evet** |
| `tereddut_sn` | ondalık | saniye (0,1 hassasiyet), 3–120 | Karar ekranı açıldıktan seçim yapılana kadar geçen süre. Deneyimli oyuncuda 60'ta süre doldu. | **evet** |
| `gidip_gelme` | tam sayı | adet | İmlecin ya da parmağın A ve B seçenekleri arasında kaç kez yer değiştirdiği (kararsızlık). | **evet** |
| `tutor_mesaj` | tam sayı | adet | Bu karar ekranında tutora yazılan mesaj sayısı. | **evet** |
| `onceki_zayif` | tam sayı | 0–2 | Bu karardan önceki ekranlarda verilen zayıf karar sayısı. | **evet** |
| `secim` | metin | `A` \| `B` \| `sure_doldu` | Oyuncunun seçimi. | hayır (hedefin kaynağı) |
| `zayif_karar` | tam sayı | 0 \| 1 | **Hedef.** 1 = sonucu `success` olmayan seçenek (bu senaryoda B) ya da süre doldu. | hedef |

## Toplanmayanlar (KVKK, veri minimizasyonu)

Ad, e-posta, cihaz kimliği, IP, konum, tarayıcı parmak izi ve serbest metin (tutora yazılan **içerik**) toplanmaz. Tutor için yalnızca mesaj **sayısı** tutulur.

## Nasıl üretildi

- **Sentetik satırlar:** `python data/uret_veri.py` (tohum 42, 300 oturum = 900 satır). Üretici kuralı dosyanın başında ve README'de yazılı.
- **Gerçek satırlar** (bu sürümde yok): uygulama `?veri=1` ile açılınca her karar aynı sütunlarla `kaynak=gercek` olarak tarayıcıda (localStorage) birikir. Son ekrandaki "Veriyi indir" düğmesi CSV verir. Sunucuya hiçbir şey gönderilmez.
