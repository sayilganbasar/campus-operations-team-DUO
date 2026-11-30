# Campus Operations — DUO Project

## Team Members
- Başar Sayılgan - [252416004]
- İsmail Coşkun - [252416020]
  
## Project
Campus Operations Semester Project

## Selected Problem Area
Kampüs içi ring/servis seferlerinin varış saatlerindeki öngörülemezlik, pik saatlerdeki kapasite yetersizliği ve durak bazlı yığılmaların kampüs içi ulaşım akışını aksatması.

---

## AI Usage Record
- **AI Tool(s):** Gemini
- **AI Role:** Structuring and drafting project scope
- **Human Review:** Completed (Reviewed by Başar Sayılgan, İsmail Coşkun)
- **Final Decision:** Problem area defined and refined individually

---

## MVP Prototipi, Testler ve İzlenebilirlik (v1.1)

Bu proje kapsamında geliştirilen MVP, kampüs ring seferlerinin tahmini varış sürelerini (ETA) ve araç doluluk durumlarını **simülasyon verileri (Demo Data)** üzerinden dijital durak tabelası arayüzüyle sunan statik bir web uygulamasıdır.

* **Canlı MVP Prototipi (GitHub Pages):** [Uygulamayı Tarayıcıda Aç](https://sayilganbasar.github.io/campus-operations-team-DUO/mvp/)

### Süreç, Test ve Hata Ayıklama Dokümanları
Projede alınan tüm kararlar, test sonuçları ve geri bildirim sonrası yapılan iyileştirmeler aşağıdaki belgelerle izlenebilir durumdadır:

* **Gereksinimler ve Kabul Kriterleri:** [docs/mvp-requirements.md](docs/mvp-requirements.md)
* **MVP Test Senaryoları ve Sonuçları (PASS):** [docs/test-cases.md](docs/test-cases.md)
* **Hata Analizi ve v1.1 Refactoring Raporu:** [docs/defect-analysis-v1.1.md](docs/defect-analysis-v1.1.md)
* **Mühendislik Kanıtları ve AI Şeffaflık Kaydı:** [docs/engineering-evidence.md](docs/engineering-evidence.md)

### Uçtan Uca İzlenebilirlik Matrisi (Traceability Matrix)

| Gereksinim / Geri Bildirim | İlgili Kod Modülü | Doğrulama Testi | Durum |
| :--- | :--- | :--- | :--- |
| **REQ-01 & REQ-06:** Örnek duraklar ve simülasyon uyarısı | `mvp/index.html`, `mvp/app.js` | `TC-01` | **PASS** |
| **REQ-02:** Tahmini varış süresi (ETA) ve negatif süre engeli | `mvp/app.js` (`advanceSimulation`) | `TC-02`, `TC-05` | **PASS** |
| **REQ-03:** Doluluk etiketleri (Müsait / Yoğun / Dolu) | `mvp/app.js` (`getOccupancyInfo`) | `TC-03` | **PASS** |
| **REQ-04 & REQ-05:** Simülasyon adımı ilerletme ve sıfırlama | `mvp/index.html`, `mvp/app.js` | `TC-04`, `TC-06` | **PASS** |
| **Geri Bildirim (DEF-01 – DEF-03):** Çift yönlü Akbil + Kapı Sensörü ve Sınır Koruması (`v1.1`) | `mvp/app.js`, `mvp/style.css` | `TC-07`, `TC-08` | **PASS** |

### Yerel Ortamda Çalıştırma
Herhangi bir sunucu kurulumu veya harici paket yüklemesi gerekmez:
1. Repoyu klonlayın veya ZIP olarak indirip klasöre ayıklayın.
2. `mvp/index.html` dosyasını herhangi bir modern tarayıcıda (Chrome, Safari, Edge, Firefox) açın.
