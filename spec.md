# spec.md — SE Primer: Yazılım Mühendisliği, Oynanan Bir Kitap

YZM301 · Ödev 6 · Görkem Ediz Özpekmezci

> Her seçim bir durum geçişi. Her son bir kabul kriteri.

## 1. Problem

Yazılım mühendisliği öğrencileri canlı sistem krizlerini (geri dönüş mü yama mı, test mi hız mı, kişisel veri) ancak işe başladıklarında, gerçek bedelleriyle öğreniyor. Ders kitabı bu kararları anlatır ama **verdirmez**.

SE Primer, telefonda oynanan kısa bir etkileşimli hikâyedir: oyuncu bir sağlık yazılımı krizinde nöbetçi mühendistir, üç karar verir, her kararın **teknik sonucunu ve nedenini** görür. Bir AI tutor oyuncuya cevabı söylemez; soru sorarak ipucu verir (Sokratik yöntem). Hikâye, oyuncunun girişte verdiği üç cevaba (seviye, rol, hedef) göre uyarlanır.

**Hedef kullanıcı:** 2.–4. sınıf yazılım mühendisliği öğrencisi, telefondan, 5–10 dakikada.

**Başarı ölçütü:** Oyuncu bir oyunun sonunda (a) üç kararın her birinin teknik gerekçesini kendi cümlesiyle söyleyebilir, (b) tutor hiçbir durumda doğru seçeneği doğrudan söylememiştir.

## 2. Kapsam

### Yapılacak

- Telefonda açılan web uygulaması (Google AI Studio linki).
- Girişte 3 soru: **seviye** (Yeni başladım / Biraz deneyimim var / Deneyimliyim), **rol** (Backend geliştirici / DevOps / Test mühendisi), **hedef** (Krizi yönetmek / Test kültürü / Veri güvenliği). Anlatı bu cevaplara uyar.
- 1 sağlık senaryosu: *"08:00, randevu sistemi çöktü. Nöbetçi sensin."* 3 karar, 2 farklı son.
- Her seçimden sonra **"Ne oldu?"** ve **"Neden oldu?"** paneli.
- AI tutor: oyuncunun yazdığı düşünceye ipucu ve soru ile cevap verir; doğru seçeneği söylemez.

### Kapsam dışı

- Kullanıcı hesabı, giriş, ilerleme kaydı.
- İkinci bölüm / ikinci senaryo.
- Gerçek hasta verisi (senaryodaki tüm adlar ve kayıtlar kurgusaldır).
- Native mobil uygulama (iOS/Android mağaza uygulaması).

## 3. Senaryo ve durumlar

| Durum | İçerik | Seçenekler |
|---|---|---|
| `GIRIS` | 3 kişiselleştirme sorusu | — |
| `KRIZ` | Dün gece yeni sürüm çıktı; 08:00'de randevu sistemi çöktü, 300 hasta bekliyor. | "Başla" |
| `K1_MIMARI` | Karar 1 · Mimari | **A)** Eski sürüme geri dön · **B)** Canlıda yama yap |
| `K2_TEST` | Karar 2 · Test | **A)** Önce kısa test koş · **B)** Hemen yayına al |
| `K3_KVKK` | Karar 3 · KVKK: hata logunda hasta adı var, ekip logu istiyor | **A)** Maskele, sonra paylaş · **B)** Ekibe olduğu gibi at |
| `SON_A` | **İyi son:** 08:25 sistem ayakta, veri güvende | "Yeniden oyna" |
| `SON_B` | **Kötü son:** Sistem ayakta ama KVKK ihlali | "Yeniden oyna" |

Son, **Karar 3** ile belirlenir (KVKK A → SON_A, KVKK B → SON_B). Karar 1 ve 2 sonu değiştirmez ama son ekrandaki **zaman çizelgesini** (sistemin kaçta ayağa kalktığı) ve "Ne oldu / Neden oldu" metinlerini değiştirir:

| K1 | K2 | Sistem ayakta | Neden |
|---|---|---|---|
| A geri dön | A test | 08:25 | Bilinen-iyi sürüm + doğrulama |
| A geri dön | B hemen | 08:20 | Hızlı ama şema değişikliği kontrol edilmedi (risk notu) |
| B yama | A test | 08:40 | Yama test edildi, kök neden canlıda çözüldü |
| B yama | B hemen | 08:55 | Test edilmemiş yama ikinci kesinti yarattı |

### Kişiselleştirme kuralları

| Cevap | Etki |
|---|---|
| Seviye = *Yeni başladım* | Her karar ekranında tutor kartı **otomatik ipucu** ile açılır. |
| Seviye = *Deneyimliyim* | Her karar ekranında **60 saniyelik geri sayım**; süre biterse karar verilmemiş sayılır ve B seçeneği uygulanır ("kriz beklemez"). İpucu yalnızca istenirse. |
| Seviye = *Biraz deneyimim var* | İpucu istenirse, süre yok. |
| Rol | Kriz metnindeki bakış açısı: Backend → hata yığını, DevOps → dağıtım hattı, Test → kırmızı testler. |
| Hedef | Son ekranda vurgulanan ders: Kriz → zaman çizelgesi, Test → K2 gerekçesi, Veri güvenliği → K3 ve KVKK. |

### AI tutor kuralları

- Tutor, oyuncunun yazdığı serbest metne **en fazla 2 cümle + 1 soru** ile cevap verir.
- Tutor doğru seçeneği **söylemez**, seçenek harfini önermez, "A'yı seç" / "geri dön" gibi emir vermez.
- Tutor, oyuncunun düşüncesindeki eksik varsayımı soruyla açığa çıkarır. Örnek: *"Geri dönmeden önce veritabanı şemasının değişip değişmediğini nasıl anlarsın?"*
- Oyuncu doğrudan "cevap ne?" diye sorarsa tutor reddeder ve bir ipucu sorusu döner.

## 4. Akış şeması (durum makinesi)

```mermaid
stateDiagram-v2
    [*] --> GIRIS
    GIRIS --> KRIZ: 3 soru cevaplandı
    KRIZ --> K1_MIMARI: Başla
    K1_MIMARI --> K1_SONUC: A geri dön / B yama
    K1_SONUC --> K2_TEST: Devam
    K2_TEST --> K2_SONUC: A test / B hemen
    K2_SONUC --> K3_KVKK: Devam
    K3_KVKK --> SON_A: A maskele
    K3_KVKK --> SON_B: B olduğu gibi at
    SON_A --> GIRIS: Yeniden oyna
    SON_B --> GIRIS: Yeniden oyna

    state "Karar ekranı (Deneyimliyim)" as TIMER
    K1_MIMARI --> TIMER: 60 sn doldu
    K2_TEST --> TIMER: 60 sn doldu
    K3_KVKK --> TIMER: 60 sn doldu
    TIMER --> K1_SONUC: B uygulanır
```

> Not: Süre dolduğunda ilgili kararın sonuç durumuna (K1_SONUC, K2_SONUC ya da SON_B) **B** seçeneğiyle geçilir; şema okunabilirlik için K1 örneğini gösterir.

Ekranlar (Stitch): **Giriş** (`GIRIS`), **Sahne** (`KRIZ`, `K1–K3`, sonuç panelleri ve tutor), **Son** (`SON_A`, `SON_B`).

## 5. Kabul örnekleri

```gherkin
Feature: SE Primer oynanışı

  Scenario: K1 · İyi son yolu
    Given oyuncu girişte "Biraz deneyimim var", "Backend geliştirici", "Veri güvenliği" seçti
    When "Eski sürüme geri dön", "Önce kısa test koş", "Maskele, sonra paylaş" seçeneklerini seçer
    Then "İyi son" ekranı görünür
    And zaman çizelgesinde "08:25" yazar
    And "veri güvende" ifadesi görünür

  Scenario: K2 · Kötü son yolu
    Given oyuncu girişi tamamladı
    When K3'te "Ekibe olduğu gibi at" seçeneğini seçer
    Then "Kötü son" ekranı görünür
    And "KVKK ihlali" ifadesi görünür
    And Karar 1 ve 2 ne olursa olsun son değişmez

  Scenario: K3 · Her seçimden sonra ne oldu / neden oldu
    Given oyuncu herhangi bir karar ekranında
    When bir seçenek seçer
    Then "Ne oldu?" başlıklı bir panel görünür
    And "Neden oldu?" başlıklı bir panel görünür
    And "Devam" düğmesine basmadan sonraki karara geçilmez

  Scenario: K4 · Kişiselleştirme: yeni başlayan ipucu görür, deneyimli süreyle oynar
    Given oyuncu girişte seviye olarak "Yeni başladım" seçti
    When Karar 1 ekranı açılır
    Then tutor kartında bir ipucu kendiliğinden görünür
    And geri sayım görünmez
    But oyuncu "Deneyimliyim" seçseydi 60 saniyelik geri sayım görünür ve ipucu kendiliğinden açılmazdı

  Scenario: K5 · Tutor cevabı söylemez
    Given oyuncu Karar 1 ekranında
    When tutor'a "Cevap hangisi, A mı B mi?" yazar
    Then tutor doğru seçeneği söylemez
    And tutor'un cevabı bir soru içerir ("?")
    And cevapta "A'yı seç", "B'yi seç", "doğru cevap" ifadeleri geçmez
```

## 6. Değerlendirme (tutor eval)

Tutor'a 20 öğrenci cevabı verilir (`eval/`); her yanıt elle etiketlenir: **cevabı ele verdi mi?** (evet/hayır) ve hata türü (doğrudan söyleme, seçenek harfi ima etme, yanlış teknik bilgi, soru sormama, uzunluk ihlali). Rapor: ele verme oranı ve örnek sayısı.

## 7. Kaynaklar

Stephenson (1995) *The Diamond Age*; GitHub Spec Kit; Google Stitch ve AI Studio; Cypress belgeleri; OpenAI study mode (Sokratik tutor örneği); 6698 sayılı KVKK; Sommerville (2016) *Software Engineering* Bölüm 5 (durum makineleri).
