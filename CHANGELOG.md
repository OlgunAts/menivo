# Sürüm geçmişi

## 1.1.0

- Yeni ve mevcut işletmeler için deneme süresi, abonelik, ücretli paket ve ürün sayısı kotaları kaldırıldı.
- Daha önce süresi dolan işletmeler aynı veritabanıyla yeniden kullanılabilir. Yöneticinin elle askıya aldığı hesaplar korunur.
- Tanıtım, kayıt, ayarlar ve platform ekranları sadeleştirildi. İşletme paketi ödemeleri ve Stripe bağlantısı kaldırıldı.
- Yeni kurulum ve eski veritabanı uyumluluğu için `npm run test:access` eklendi.

[Güncelleme adımlarını okuyun](docs/KURULUM.md).

## 1.0.0

Menivo’nun ilk herkese açık sürümü.

- Kafe ve restoran için iki ayrı örnek işletme, Türkçe yönetim paneli ve mobil QR menü.
- Türkçeden İngilizce, Almanca, Rusça ve Arapçaya yerel çeviri. Arapça için sağdan sola düzen.
- Ürün önizleme, taslak, onay, porsiyon, alerjen, tahmini kalori ve Excel aktarımı.
- Masa siparişi, mutfak notu, servis talepleri, bütçe önerileri ve ortak tabak paylaşımı.
- Windows başlatıcısı, terminal kurulumu, isteğe bağlı model indirme komutu ve Playwright testleri.

Kurulum için [başlangıç rehberini](README.md) okuyun. İlk kurulumda bağımlılıklar ve dil dosyaları ayrıca indirilir.
