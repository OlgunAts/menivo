# Menivo'ya katkıda bulunma

## Bir sorun bildirmek

[Issues](https://github.com/OlgunAts/menivo/issues) bölümünde önce aynı sorunun bildirilip bildirilmediğine bakın. Tekrarlama adımlarını, beklediğiniz sonucu ve gördüğünüz davranışı yazın. İşletim sistemi, tarayıcı, Node.js sürümü ve mobil ekran genişliği yardımcı olur.

Herkese açık bir kayda gerçek işletme verilerini, masa QR bağlantılarını, müşteri notlarını, veritabanını, parolaları, API anahtarlarını veya oturum çerezlerini eklemeyin. Ekran görüntüleri için demo verilerini kullanın.

## Değişiklik hazırlama

1. Depoyu kendi hesabınıza çatallayın. Kopyanızda kısa bir dal açın.
2. Node.js 24 ile `npm ci` ve `npm start` çalıştırın.
3. Birbiriyle ilgili değişiklikleri aynı istekte tutun. Davranış değiştiyse uygun testi ve belgeleri güncelleyin.
4. Google Chrome kurulu bir ortamda `npm run test:all` çalıştırın. İlk kullanımda dil dosyaları indirilir. Testlerde boş 3749, 3753, 3758 ve 3764 portları gerekir.
5. Arayüz değişikliklerini dar ekranda ve Arapça sağdan sola görünümde kontrol edin. İsteğinizde neyi değiştirdiğinizi ve hangi testleri geçtiğinizi açıklayın.

## Dosyalar

| Konum | Sorumluluk |
| --- | --- |
| `server.js` | Sunucu, SQLite tabloları, oturumlar, yetkiler ve siparişler |
| `seed.js`, `restaurant.js` | Örnek kafe ve restoran içerikleri |
| `services.js`, `ballot.js` | Dosya aktarımı, dış servisler ve oylama |
| `translations.js` | Terim sözlüğü, çeviri motoru ve önbellek |
| `public/admin.js`, `public/edit.js` | Yönetim paneli ve ürün formu |
| `public/menu.js`, `public/taste.js`, `public/languages.js` | Müşteri menüsü, porsiyonlar, bütçe ve dil seçimi |
| `access-test.js` | Yeni hesaplar ve eski veritabanıyla uyumluluk |
| `test.js`, `editor-test.js`, `mobile-test.js` | Playwright tarayıcı testleri |

Özel test verilerinizi ve `.env` dosyanızı Git dışında tutun. Testler bellek içi SQLite kullanır. Fotoğraf testleri `data/img/` altında örnek dosyalar oluşturabilir. Geliştirme için ayrı bir klasör kullanın.
