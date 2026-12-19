# Sınav tasarımı: "Sizinle uyumlanan" bir vize sorusu

**Fikir:** Ezberi değil gerekçeyi ölçmek için öğrenciye tanımı sormuyorum. Ona, kavramların **birbirine karıştığı** gerçekçi bir olay veriyorum ve kararını savunmasını istiyorum. Soru iki aşamalı: öğrenci önce kısa bir cevap yazar, sonra cevabındaki boşluğa göre seçilen bir **takip sorusu** alır. Sınavın uyumlu kısmı bu takip sorusu.

---

### Soru (40 puan, kapalı kitap, 25 dakika)

Bir hastane, bekleyen hastanın "randevuya gelmeme" olasılığını tahmin eden küçük bir model eğitti (Python, scikit-learn → `model.onnx`). Model mobil uygulamada cihaz içinde çalışıyor. Ekip, yayından önce **300 girdilik bir diferansiyel test** koştu: aynı 300 hasta profili hem Python'da (onnxruntime) hem telefonda çalıştırıldı ve tolerans `1e-4` seçildi.

Sonuç: **297/300 geçti.** Geçmeyen 3 girdinin hepsinde yaş alanı `-1` (eksik veri kodu) ve fark `3e-3`.

Proje yöneticisi şöyle diyor: *"%99 geçti, model doğru çalışıyor, yayınlayalım. Zaten modelin doğruluğu %86."*

**a)** Bu testte **test kahini (oracle)** hangisi ve neden? Tolerans neden `0` değil? `1e-4` neyi garanti eder, neyi etmez? *(10)*

**b)** Yöneticinin cümlesinde iki ayrı iddia var. Hangisi **doğrulama** (verification: "ürünü doğru yaptık mı?"), hangisi **geçerleme** (validation: "doğru ürünü yaptık mı?") sorusu? 297/300 hangisini kanıtlar? %86 doğruluk hangisini? *(10)*

**c)** 3 başarısız girdi için yayın kararınız ne? Hatanın olası kök nedenini (eğitimde/uygulamada `-1`'in nasıl işlendiği) ve bunu kalıcı olarak yakalayacak testi (karakterizasyon mu, regresyon mu, ikisi mi?) yazın. *(10)*

**d)** Yeni modeli 10.000 kullanıcıya nasıl açarsınız? Gölge, kanarya ve geri alma adımlarını **bu senaryoya özel** ölçütlerle yazın. *(10)*

### Uyumlu takip sorusu (yalnızca biri sorulur, +10 puan)

| Öğrencinin ilk cevabındaki boşluk | Takip sorusu |
|---|---|
| Oracle'ı "telefondaki model" dedi | "Python da yanlış olabilir mi? İki uygulama da yanlışsa diferansiyel test bunu yakalar mı? Yakalamazsa ne yakalar?" |
| 297/300'ü "geçti" diye kabul etti | "Bu 3 hasta yaşlı ve eksik kayıtlı hastalarsa, %1 hata kimi etkiliyor? Hata oranını mı, etkilenen grubu mu raporlarsınız?" |
| Toleransı "daha küçük yapalım" diye çözdü | "float32 ile float64 arasındaki fark bir hata mı? Toleransı neye göre seçersiniz: sayısal hassasiyete mi, karar eşiğine mi?" |
| Her şeyi doğru yanıtladı | "Model doğru ama hastaneler arası veri dağılımı farklıysa hangi test bunu yakalar? 3V'den hangisi?" |

### Beklenen kavramlar ve çeldiriciler

- **Oracle:** eğitimdeki referans uygulama (Python). Diferansiyel test **ortak hataları yakalamaz**; yalnızca iki uygulamanın ayrıştığı yeri bulur. *Çeldirici:* "Doğru cevap telefondaki değerdir."
- **Tolerans:** float32 yuvarlama gürültüsünü gerçek hatadan ayırır; karar eşiğine (ör. 0,5) yakın girdilerde `1e-4` bile kararı değiştirebilir. *Çeldirici:* "Tolerans ne kadar küçükse o kadar iyi."
- **V&V:** 297/300 doğrulamadır (iki uygulama aynı mı); %86 doğruluk test kümesinde geçerlemeye yakındır ama gerçek hastada ölçülmemiştir. *Çeldirici:* "Yüksek doğruluk, uygulamanın doğru çalıştığını kanıtlar."
- **Karakterizasyon vs regresyon:** önce mevcut davranışı (`-1` için ne üretiyor) kayda geçirmek, sonra düzeltip bu 3 girdiyi kalıcı regresyon testine eklemek. *Çeldirici:* "Başarısız girdileri test kümesinden çıkaralım."
- **Devreye alma:** gölgede gerçek veride iki modeli kıyaslamak, %5 kanarya, metrik eşiği ve commit'e sabitlenmiş sürüme geri dönüş. *Çeldirici:* "Önce herkese açıp sorun çıkarsa düzeltiriz."

**Neden bu soru?** Hiçbir tanımı doğrudan sormuyor ama her tanım olmadan cevaplanamıyor. Takip sorusu da öğrencinin kendi eksiğini hedef aldığı için, Primer'ın oyuncuya yaptığını sınavda öğrenciye yapıyor.
