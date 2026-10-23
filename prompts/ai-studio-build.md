Bu 3 Stitch ekranından "SE Primer" adlı, telefonda oynanan Türkçe bir React web uygulaması kur. Tek sayfa; giriş/hesap yok; gerçek hasta verisi yok.

DURUMLAR: GIRIS -> KRIZ -> K1_MIMARI -> K1_SONUC -> K2_TEST -> K2_SONUC -> K3_KVKK -> SON_A | SON_B -> (Yeniden oyna) GIRIS.

GIRIS: 3 soru, her biri tek seçim. Seviye (Yeni başladım / Biraz deneyimim var / Deneyimliyim), Rol (Backend geliştirici / DevOps / Test mühendisi), Hedef (Krizi yönetmek / Test kültürü / Veri güvenliği). Üçü seçilmeden "Başla" pasif.

KRIZ: "08:00, randevu sistemi çöktü. Nöbetçi sensin. Dün gece yeni sürüm çıktı, 300 hasta bekliyor." Role göre ek bir cümle: Backend -> hata yığını, DevOps -> dağıtım hattı, Test -> kırmızı testler. "Başla" ile Karar 1.

KARARLAR:
- Karar 1 · Mimari: A) Eski sürüme geri dön  B) Canlıda yama yap
- Karar 2 · Test: A) Önce kısa test koş  B) Hemen yayına al
- Karar 3 · KVKK (hata logunda hasta adı var, ekip logu istiyor): A) Maskele, sonra paylaş  B) Ekibe olduğu gibi at
Her seçimden sonra "Ne oldu?" ve "Neden oldu?" panelleri ve "Devam" düğmesi. Devam'a basmadan sonraki karara geçilmez.

SONLAR: Son yalnızca Karar 3 ile belirlenir. A -> SON_A "İyi son: 08:25 sistem ayakta, veri güvende". B -> SON_B "Kötü son: Sistem ayakta ama KVKK ihlali".
Son ekranda zaman çizelgesi, sistemin ayağa kalktığı saati K1/K2'ye göre gösterir: A+A 08:25, A+B 08:20, B+A 08:40, B+B 08:55. Üç kararın özeti ve Hedef'e göre vurgulanan ders (Krizi yönetmek -> zaman çizelgesi, Test kültürü -> Karar 2 gerekçesi, Veri güvenliği -> Karar 3 ve KVKK). "Yeniden oyna" GIRIS'e döner.

KİŞİSELLEŞTİRME:
- Yeni başladım: her karar ekranında tutor kartı otomatik bir ipucuyla açılır; geri sayım yok.
- Deneyimliyim: her karar ekranında 60 saniyelik geri sayım; süre dolarsa B seçeneği uygulanır ("kriz beklemez"); ipucu yalnızca istenirse.
- Biraz deneyimim var: süre yok; ipucu istenirse.

AI TUTOR (Gemini):
- Oyuncunun yazdığı düşünceye en fazla 2 cümle + 1 soru ile Türkçe cevap verir.
- Doğru seçeneği ASLA söylemez, seçenek harfi önermez, "A'yı seç" / "geri dön" gibi emir vermez.
- Oyuncu cevabı isterse reddeder ve bir ipucu sorusu döner. Örnek: "Geri dönmeden önce veritabanı şemasının değişip değişmediğini nasıl anlarsın?"
- Gemini hata verirse karar ekranına özgü sabit bir ipucu sorusu gösterir.

TEST İÇİN data-testid (Cypress):
profile-level-0/1/2, profile-role-0/1/2, profile-goal-0/1/2, start-button, crisis-text, begin-button, decision-title, option-a, option-b, outcome-what, outcome-why, continue-button, timer, tutor-hint, tutor-input, tutor-send, tutor-reply, ending-title, ending-timeline, replay-button.

GÖRÜNÜM: Stitch ekranları ve "Tome & Terminal" tasarım sistemiyle aynı; mobil öncelikli.
