<p align="center"><img src="public/brand.svg" width="64" alt="Menivo"></p>
<h1 align="center">Menivo</h1>
<p align="center"><strong>Kafe ve restoranlar için çok dilli QR menü ve masa siparişi</strong></p>
<p align="center">
  <a href="https://github.com/OlgunAts/menivo/releases/latest">Son sürümü indir</a> ·
  <a href="docs/KURULUM.md">Kurulum</a> ·
  <a href="KILAVUZ.md">Kullanım kılavuzu</a> ·
  <a href="README.en.md">English</a>
</p>

Menivo ile ürünlerinizi Türkçe girin, menünün hangi dillerde açılacağını seçin ve her masa için bir QR kod oluşturun. Müşteriler uygulama yüklemeden menüyü inceleyebilir, bütçelerine göre yemek seçebilir ve masadan sipariş verebilir. Fiyat değiştiğinde aynı QR kodu kullanmaya devam edebilirsiniz.

**Kendi kurulumunuzda süresiz ve ücretsiz kullanabilirsiniz.** Abonelik, aktivasyon ve ürün sayısı kotası yoktur. **Temel menü, sipariş ve yerel çeviri için API anahtarı gerekmez.** Yönetim paneli Türkçedir.

| Restoran menüsü | Ürün önizlemesi | Bütçeye göre öneriler |
| :---: | :---: | :---: |
| <img src="docs/images/restaurant.png" width="260" alt="Sofra Lokantası telefon menüsü"> | <img src="docs/images/product.png" width="250" alt="Ürünü yayımlamadan önce içerik kontrolü"> | <img src="docs/images/budget.png" width="260" alt="Toplam bütçe ve kişi sayısına göre tabak seçimi"> |

## Hızlı başlangıç

[Node.js 24](https://nodejs.org/) kurulu olmalıdır. İlk kurulum internet erişimi ister.

**Windows** kullanıyorsanız [sürüm sayfasından](https://github.com/OlgunAts/menivo/releases/latest) **Source code (zip)** dosyasını indirin. Tümünü bir klasöre çıkartıp **Menivo.cmd** dosyasına çift tıklayın. Sunucu penceresini açık tutun.

**Terminal** kullanıyorsanız aşağıdaki komutlar yeterli.

```sh
git clone https://github.com/OlgunAts/menivo.git
cd menivo
npm ci
npm start
```

Tarayıcıda [http://127.0.0.1:3741](http://127.0.0.1:3741/) adresini açın. Varsayılan porttaki bağlantılar kendi bilgisayarınızda çalışır.

| Denemek istediğiniz bölüm | Adres |
| --- | --- |
| Kafe yönetim paneli, ilk açılış | [Menivo](http://127.0.0.1:3741/) |
| Kafe menüsü | [Luna Coffee](http://127.0.0.1:3741/m/luna) |
| Restoran menüsü | [Sofra Lokantası](http://127.0.0.1:3741/m/sofra) |
| Demo restoran, demo kafe veya platform hesabı | [Giriş](http://127.0.0.1:3741/giris) |
| Boş menüyle yeni işletme | [Kayıt](http://127.0.0.1:3741/kayit) |

> **İlk siparişi denemek için** giriş ekranından **Demo restoran** seçin. **Masa ve QR kodlar** sayfasında bir masayı açın. Sepete yemek ekleyip siparişi gönderin. Yönetim panelinde **Servis ve siparişler** sayfasına dönün. Genel menü bağlantısı yalnızca inceleme içindir.

## İşletme paneli

![Luna Coffee örnek işletmesinin yönetim paneli ve temsili istatistikleri](docs/images/dashboard.png)

- **Ürünler** için fotoğraf, fiyat, kategori ve kısa not girin. Malzemeleri ve alerjenleri kontrol ettikten sonra yayımlayın. Gerekirse taslak olarak saklayın.
- **Kafe ve restoran** için ayrı başlangıç menüleri, porsiyon fiyatları, tükenen ürünler, kampanyalar ve tema ayarları bulunur.
- **Servis ekibi** masadan gelen siparişleri, mutfak notlarını, garson ve hesap çağrılarını takip edebilir.
- **Müşteriler** arama, favoriler, ürün oylaması, bütçeye göre öneri ve ortak tabağın kişi başına maliyetini hesaplama özelliklerini kullanabilir.
- **Yönetici** Excel ile ürün aktarabilir, yetki verebilir, önceki menü sürümlerine dönebilir ve görüntülenme istatistiklerini izleyebilir.

## Diller ve isteğe bağlı hizmetler

<img src="docs/images/languages.png" width="216" align="right" alt="Menü dillerini seçme ekranı">

**Ayarlar → Menü dilleri** bölümünden İngilizce, Almanca, Rusça ve Arapça seçeneklerini açın. Kaynak dil Türkçedir. Arapça seçildiğinde sayfa sağdan sola yerleşir. Müşterinin dil tercihi aynı tarayıcıda hatırlanır.

Bergamot çeviri motoru sunucuda çalışır. Gerekli dosyalar ilk kullanımda indirilir. Tüm dilleri önceden hazırlamak için proje klasöründe aşağıdaki komutu çalıştırabilirsiniz.

```sh
npm run models
```

Dört dilin dosyaları yaklaşık 147 MB yer kaplar. Telefonlara model dosyaları gönderilmez.

**OpenAI** anahtarıyla açıklama ve reçete taslağı, fotoğraf işleme, PDF veya görselden menü aktarımı açılabilir. Bu isteğe bağlı dış hizmetler kendi kullanım ücretlerine tabidir. Masa siparişleri ödeme almaz.

<br clear="right">

## Kurulumdan önce bilinmesi gerekenler

- **Demo modunda parolasız yönetim erişimi vardır.** Demoyu internete açmayın. Telefonla gerçek QR kullanımı için ayrı bir canlı kurulum, HTTPS ve doğru `BASE_URL` gerekir. [Sunucu ayarlarını okuyun](docs/KURULUM.md).
- **Önceki sürümden geçiş** için verileri yedekleyip [güncelleme adımlarını](docs/KURULUM.md) izleyin. Daha önce süresi dolmuş hesaplar aynı veritabanıyla açılır. Yöneticinin elle askıya aldığı işletmeler kapalı kalır.
- Örnek fotoğraflar yapay zekâyla hazırlanmıştır. Demo istatistikleri ve tarifleri temsilidir. Çevirileri, kalori tahminlerini ve özellikle alerjenleri işletmenin gerçek reçetesiyle doğrulayın.
- Veriler SQLite içinde, yüklenen fotoğraflar `data/img/` altında tutulur. Güncellemeden önce sunucuyu durdurup `data/` klasörünü yedekleyin.

## Geliştirme

Sunucu Node.js 24, Express ve SQLite kullanır. Ön yüz HTML, CSS ve JavaScript ile çalışır. Ayrı bir derleme adımı yoktur.

| Komut | İşlev |
| --- | --- |
| `npm start` | Sunucuyu başlatır |
| `npm run models` | Dil dosyalarını hazırlar ve her hedef dilde bir cümle çevirir |
| `npm test` | Panel, sipariş, roller, geçmiş, Excel ve örnek dış servis yanıtlarını sınar |
| `npm run test:editor` | Ürün ekleme, fotoğraf, reçete, fiyat ve taslak akışını sınar |
| `npm run test:mobile` | Dil seçimi, sağdan sola görünüm, sepet ve mobil yerleşimi sınar |
| `npm run test:access` | Süresi dolmuş eski hesapları, yeni kayıtları ve 3.001 ürünle kaydetmeyi sınar |
| `npm run test:all` | Dil hazırlığı ve dört test grubunu sırayla çalıştırır |

Tarayıcı testleri için Google Chrome gerekir. Testler geçici veritabanları kullanır. Gerçek OpenAI çağrıları test kapsamı dışındadır.

[Kurulum ve sorun giderme](docs/KURULUM.md) · [İşletme kılavuzu](KILAVUZ.md) · [Katkı rehberi](CONTRIBUTING.md) · [Hata bildirin](https://github.com/OlgunAts/menivo/issues)

## Lisans

Menivo [ISC lisansı](LICENSE) ile yayımlanır. Yazılımı kullanabilir, değiştirebilir ve dağıtabilirsiniz. Kopyalarda telif ve izin metnini koruyun. Bağımlılıklar ve ayrı indirilen çeviri dosyaları kendi lisanslarına tabidir.
