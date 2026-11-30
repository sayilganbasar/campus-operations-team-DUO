# Defect Analysis & System Logic (v1.0 → v1.1)

- **Project:** Campus Operations – Ring Transit Optimization
- **Team:** Team DUO
- **Iteration:** v1.1 (Hata Ayıklama, Çift Yönlü Yolcu Takibi ve Dijital Durak Tabelası)

---

## 1. Bu Sistem Nasıl Çalışır? (Projeyi İlk Kez İnceleyenler İçin Özet)

Bu projede yer alan web arayüzü, kampüs ring seferlerindeki doluluk ve varış süresi bilgisini **simülasyon verileriyle** gösteren bir prototiptir. Sistemi ilk kez inceleyenler için gerçek hayattaki kurgu ile ekrandaki bileşenlerin karşılığı aşağıdadır:

* **Duraktaki Dijital Tabela (Öğrencinin Gördüğü Ekran):** Ekranda yer alan koyu renkli LED/LCD tasarımlı panolar, kampüs duraklarında bulunan akıllı bilgi ekranlarını temsil eder. Durakta bekleyen öğrenci bu ekrana herhangi bir veri girmez; yalnızca yaklaşan ringin tahmini varış süresini (ETA) ve içerideki doluluk oranını görür.
* **Otobüs İçi Donanım (Verinin Toplandığı Yer):** Gerçek senaryoda araca binen öğrenciler validatöre **Akbil basar (`+1` biniş)**. Ancak araçtan inerken kimse kart basmaz; bunun yerine kapı üstündeki **kızılötesi yolcu sayım sensörü (`-1` iniş)** araçtan çıkan kişileri sayar.
* **Tabelaların Altındaki Test Butonları (Simülatör Kumandası):** Bu prototipte gerçek bir ring otobüsü veya fiziksel sensör bağlı olmadığı için, otobüsün içindeki yolcu hareketlerini (örneğin *"durakta kimse binmedi ama içeridekilerin yarısı indi"* durumunu) canlı test edebilmek amacıyla her tabelanın altına geliştirici test butonları eklenmiştir.

---

## 2. Tespit Edilen Hatalar ve Mühendislik Çözümleri

`v1.0` sürümü incelendiğinde ortaya çıkan en büyük mantık hatası (**Hayalet Doluluk Hatası**) ve diğer sınır durumları şu şekilde giderilmiştir:

| Defect ID | Tespit Edilen Hata | Gerçek Hayattaki Sorun (Kök Neden) | v1.1 Çözümü |
| :--- | :--- | :--- | :--- |
| **DEF-01** | **Tek Yönlü Sayım (Sadece Akbil) Körlüğü** | İnerken Akbil basılmadığı için sistem yalnızca binişleri sayarsa, durakta kimse binmeyip yolcuların yarısı indiğinde bile tabela aracı **Dolu** göstermeye devam eder; duraktaki öğrenci boşuna aracı kaçırır. | Her durağa **Akbil (Biniş `+`)** ile birlikte **Kapı Sensörü (İniş `-`)** mantığı entegre edildi. |
| **DEF-02** | **Seyir Halinde Yolcu Değişimi Hatası** | `v1.0` sürümünde araç duraklar arasında giderken (kapılar kapalıyken) bile her adımda yolcu sayısı kendi kendine değişiyordu. | Yolcu sayısı değişimi yalnızca aracın durağa ulaştığı anlara (`ETA = 0`) ve sensör tetiklemelerine bağlandı. |
| **DEF-03** | **Sınır Değer (Boundary) Taşma Riski** | Manuel sensör testlerinde yolcu sayısının `0` altına düşmesi veya `40` araç kapasitesini aşması riski bulunuyordu. | `0 <= yolcu <= 40` sınır koruması ve canlı telemetri uyarısı eklendi. |

---

## 3. Hata Ayıklama ve Edge-Case Test Kayıtları

| Test ID | İlgili Hata | Test Adımları | Beklenen ve Gerçekleşen Sonuç | Durum |
| :--- | :--- | :--- | :--- | :--- |
| **TC-07** | DEF-01 | Durak C (`38/40` - `Dolu`) kartındaki **"Test: 0 Biniş / %50 İniş Simüle Et"** butonuna basılır. | Akbil binişi `0`, sensör inişi `-19` olarak işlendi; yolcu sayısı `19/40` (`%48`) oldu ve tabela otomatik olarak **Müsait** durumuna geçti. | **PASS** |
| **TC-08** | DEF-03 | Yolcu sayısı `0` iken **"-1 Sensör"** ve `40` iken **"+1 Akbil"** butonlarına basılır. | Sistem negatif yolcu veya kapasite aşımı üretmedi; alt telemetri günlüğünde kırmızı `[Sınır Koruması]` uyarısı görüntülendi. | **PASS** |
