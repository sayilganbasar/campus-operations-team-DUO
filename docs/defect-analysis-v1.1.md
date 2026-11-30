# Defect Analysis & Iterative Improvement Log (v1.0 → v1.1)

- **Project:** Campus Operations – Ring Transit Optimization
- **Team:** Team DUO
- **Iteration:** v1.1 (Hata Ayıklama ve Çift Yönlü Yolcu Takip Güncellemesi)

---

## 1. Tespit Edilen Hatalar (Defect Identification)

| Defect ID | Hata Başlığı | Kök Neden (Root Cause) | Çözüm (v1.1) |
| :--- | :--- | :--- | :--- |
| **DEF-01** | **Tek Yönlü Sayım (Akbil) Körlüğü** | Sadece biniş (Akbil) verisine dayalı modelde, durakta kimse binmeyip yolcuların yarısı indiğinde araç dolu görünmeye devam ediyordu. | Her durağa **Akbil (Biniş `+`)** ile birlikte **Kapı Sensörü (İniş `-`)** simülasyonu eklendi. |
| **DEF-02** | **Seyir Halinde Rastgele Yolcu Değişimi** | `v1.0` sürümünde kapılar kapalıyken bile her adımda sabit `passengerDelta` ile yolcu sayısı değişiyordu. | Yolcu değişimi yalnızca durak varışlarına (`ETA = 0`) ve sensör olaylarına bağlandı. |
| **DEF-03** | **Sınır Değer (Boundary) Taşma Riski** | Manuel testlerde yolcu sayısının `0` altına düşmesi veya `40` kapasitesini aşması riski vardı. | `0 <= passengers <= 40` sınır koruması ve canlı telemetri uyarısı eklendi. |

---

## 2. Yeni Eklenen Edge-Case Test Senaryoları

### TC-07: Sıfır Biniş / %50 İniş Senaryosunun Doğrulanması (DEF-01)
- **Requirement / Defect ID:** DEF-01
- **Test Steps:**
  1. Durak C (`38/40` yolcu - `Dolu`) kartındaki **"Test: 0 Biniş / %50 İniş Simüle Et"** butonuna tıklayın.
- **Expected Result:** Akbil binişi `0`, sensör inişi `-19` olarak işlenir; yolcu sayısı `19/40` (%48) olur ve tabela rozeti otomatik olarak **Müsait** durumuna döner.
- **Status:** PASS

### TC-08: Kapasite ve Negatif Yolcu Sınır Koruması (DEF-03)
- **Requirement / Defect ID:** DEF-03
- **Test Steps:**
  1. Yolcu sayısı `0` iken **"-1 Sensör (İniş)"** butonuna tıklayın.
  2. Yolcu sayısı `40` iken **"+1 Akbil (Biniş)"** butonuna tıklayın.
- **Expected Result:** Sistem negatif yolcu veya kapasite aşımı üretmez; alt telemetri günlüğünde kırmızı `[Sınır Koruması]` uyarısı gösterir.
- **Status:** PASS
