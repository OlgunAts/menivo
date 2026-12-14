# Kurulum ve işletim

[Ana sayfa](../README.md) · [Menü yönetimi](../KILAVUZ.md) · [English](../README.en.md)

## Kendi bilgisayarında çalıştırma

Menivo, Node.js ile çalışan bir web uygulamasıdır. SQLite veritabanını kendisi oluşturur. PHP, MySQL ve ayrı bir derleme adımı gerekmez. GitHub Pages tek başına sunucu kodunu çalıştıramaz.

**Gerekenler** arasında [Node.js 24 ve npm](https://nodejs.org/), uygulama klasörüne yazma izni ve ilk indirmeler için internet erişimi bulunur. Node.js 24.18 ile Windows üzerinde denendi. Tarayıcı testleri Google Chrome kullanır.

### Windows'ta ZIP ile

1. [Son sürümü](https://github.com/OlgunAts/menivo/releases/latest) açın. **Assets** altındaki **Source code (zip)** dosyasını indirin.
2. Arşivin tamamını yazılabilir bir klasöre çıkarın. Klasörün içinde `package.json`, `Menivo.cmd` ve `public` bulunmalı.
3. Node.js kuruluysa **Menivo.cmd** dosyasına çift tıklayın. İlk açılış bağımlılıkları indirir. Tarayıcı açılmazsa [yerel paneli](http://127.0.0.1:3741/) ziyaret edin. Sunucuyu çalıştıran pencere açık kalmalıdır.
4. Kapatmak için sunucu penceresinde **Ctrl+C** kullanın. Tekrar açmak için aynı klasördeki başlatıcıyı çalıştırın.

### Terminal ile

Git yüklüyse aşağıdaki komutları sırayla çalıştırın. ZIP kullandıysanız çıkarttığınız klasörde terminal açıp doğrudan `npm ci` adımına geçin.

```sh
git clone https://github.com/OlgunAts/menivo.git
cd menivo
npm ci
npm start
```

Windows PowerShell betik çalıştırmayı engelliyorsa `npm.cmd ci` ve `npm.cmd start` kullanın. İlk denemede bir .env dosyası oluşturmanız gerekmez.

### Beş dakikalık deneme

- [Giriş ekranından](http://127.0.0.1:3741/giris) **Demo restoran** seçin. **Masa ve QR kodlar** bölümünde ilk masayı açın. Müşteri sekmesinde bir yemek seçip sepete ekleyin. Mutfak notu yazıp sipariş verin. Yönetici sekmesinde **Servis ve siparişler** ekranını kontrol edin.
- **Ayarlar → Menü dilleri** üzerinden dilleri kaydedin. Müşteri menüsünü yenileyip üstteki listeden bir dil seçin.
- Kendi ürünlerinizi ayrı tutmak için [yeni işletme kaydı](http://127.0.0.1:3741/kayit) açın. Kafe ve restoran seçenekleri vardır. İşletmenin menü adresi `/m/işletme-kodu` şeklindedir. Adres kodunda 3–40 küçük Latin harfi, rakam ve kısa çizgi kullanılabilir.
- Hesaplar süresiz açılır. Ürün sayısı kotası, ücretli paket veya aktivasyon bulunmaz. Sunucu kapasitesi, dosya boyutu ve istek sıklığı gibi teknik sınırlar geçerlidir.

### Çeviri dosyaları

```sh
npm run models
```

Bu isteğe bağlı komut her hedef dil için örnek bir cümle çevirir. Özellikle çevrimdışı kullanım veya ilk ziyaret öncesinde çalıştırın. Yaklaşık 147 MB dosya sunucudaki `models/` klasörüne yazılır. Aynı dosyalar sonraki açılışlarda kullanılır. Komutu atladığınızda dosyalar dil kullanıldıkça indirilir.

İndirme için Mozilla'nın model kataloğuna, dosya sunucusuna ve GitHub'ın ham dosya hizmetine bağlantı gerekir. Bazı dil çiftlerinde İngilizce ara dil olarak kullanılır. Yerel çeviri OpenAI anahtarı istemez. Çevirileri, özellikle malzemeleri ve alerjenleri gerçek reçeteyle karşılaştırın. Eksik çeviride Türkçe kaynak metin gösterilebilir.

## Yapılandırma

Örnek dosyayı yalnızca ilk kurulumda kopyalayın. Mevcut ayarlarınızı koruyun. Kullanacağınız satırların başındaki `#` işaretini kaldırıp kaydedin. Sunucuyu yeniden başlatın.

| Ortam | Komut |
| --- | --- |
| PowerShell | `Copy-Item .env.example .env` |
| macOS veya Linux | `cp .env.example .env` |

| Değişken | Görevi |
| --- | --- |
| `HOST`, `PORT` | Varsayılan dinleme adresi `127.0.0.1:3741`. |
| `BASE_URL` | Dışarıdan açılan HTTPS kök adresi. Sonunda eğik çizgi olmamalı. Ayarlandığında canlı mod açılır. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Canlı veritabanının ilk platform hesabı. Parola en az 12 karakter olmalı. Sonradan .env düzenlemek mevcut parolayı değiştirmez. |
| `DB` | Özel SQLite yolu. Varsayılan demo ve canlı dosyaları ayrıdır. Aynı dosyayı iki ortamda kullanmayın. |
| `OPENAI_API_KEY` | İsteğe bağlı ürün ve reçete önerileri, fotoğraf işleme, PDF veya görsel aktarımı. |
| `OPENAI_MODEL`, `IMAGE_MODEL` | İsteğe bağlı metin ve görsel modeli seçimi. |
| `ENABLE_CHAT` | `1` ve API anahtarı birlikte ayarlanırsa tüm işletmeler için dış hizmetten menü önerileri açılır. |

OpenAI özelliklerini açtığınızda kullanılan işleve göre metinler, yüklenen dosyalar veya müşteri sorgusu ilgili sağlayıcıya gönderilebilir ve maliyet oluşabilir. Ayrıntılar [kullanım kılavuzundadır](../KILAVUZ.md).

## İnternete açmadan önce

**Yerel demo herkese açık erişime uygun değildir.** Yerel modda örnek yönetici ve platform hesaplarına parolasız girilebilir. Bu modu bir tünel veya ters vekil ile paylaşmayın. Telefonda `127.0.0.1` telefonun kendisini gösterir.

1. Ayrı bir kurulum ve boş bir veri dizini hazırlayın. Node.js ve kalıcı disk sunan bir sunucu kullanın.
2. `BASE_URL` değerini örneğin `https://menu.example.com` yerine kendi alan adınızla ayarlayın. `ADMIN_EMAIL` ve benzersiz bir `ADMIN_PASSWORD` girin. Gizli ayarları ve veritabanını web kökünün dışında tutun.
3. Aynı sunucuda `HOST=127.0.0.1` bırakın. Uygulamayı `npm ci` ardından `npm start` ile çalıştırın. HTTPS bağlantılarını yerel Node.js adresine ileten bir ters vekil kullanın. Statik klasör olarak proje kökünü sunmayın. Yalnızca Node.js uygulamasına yönlendirin.
4. `/giris` adresinde demo düğmelerinin kaybolduğunu doğrulayın. Platform hesabınızla giriş yapın. Kayıt ekranı herkese açıktır. Kapalı kurulum gerekiyorsa kayıt erişimini ayrıca planlayın.
5. Yeni bir işletme, masa ve ürün ekleyin. **Masa ve QR kodlar** üzerinden oluşturduğunuz kodu gerçek bir telefonda, mobil veri kullanarak deneyin. Sipariş, hesap çağrısı, mutfak görünümü ve dil seçimini doğruladıktan sonra kodları bastırın.
6. Bir masa bağlantısı o masaya istek gönderme yetkisi taşır. Açık belgelerde veya hata raporlarında masa kodu paylaşmayın. Kişisel veri saklama, yedekleme, kayıt erişimi, kullanım sınırları ve dış servislerin ücretleri için kendi işletim planınızı oluşturun.

### Yedekleme ve sürüm yükseltme

**1.0 sürümünden geçişte** eski bitiş tarihleri ve paket alanları yok sayılır. Herhangi bir SQL komutu veya hesap yenileme işlemi gerekmez. Yönetici tarafından elle askıya alınan hesapların durumu korunur. Önceki sürümde Stripe etkinleştirdiyseniz eski `/stripe-webhook` hedefini sağlayıcı panelinden devre dışı bırakın ve artık kullanılmayan anahtarları yapılandırmanızdan çıkartın. Menivo artık işletme paketi satışı veya ödeme bildirimi işlemez.

Sunucuyu durdurun. Tüm `data/` klasörünü ve varsa özel `DB` yolunu güvenli bir yerde yedekleyin. `.env` dosyasını ayrıca, erişimi sınırlı biçimde saklayın. Platformdan indirilen SQLite yedeği fotoğrafları kapsamaz. Dosya yolları şöyledir.

| Konum | İçerik |
| --- | --- |
| `data/menivo.db` | Yerel moddaki hesaplar ve menüler |
| `data/production.db` | Canlı modun varsayılan veritabanı |
| `data/img/` | Yüklenen ürün ve işletme fotoğrafları |
| `models/` | Tekrar indirilebilen çeviri dosyaları |

Yeni sürümü ayrı klasöre çıkartın. `npm ci` çalıştırın. Sunucu kapalıyken ayarları ve veri klasörünü yeni sürüme taşıyın. Eski kopyayı doğrulama bitene kadar koruyun. Açılışta aynı işletme, fotoğraf, masa ve sepet akışının çalıştığını kontrol edin. Geri dönmek gerekirse eski sürümü kendi yedeğiyle kullanın.

## Sorun giderme

| Belirti | Kontrol |
| --- | --- |
| Ekran açılmıyor | Terminalde `node -v` ile Node.js sürümünü kontrol edin. `public/index.html` dosyasını açmak yerine sunucuyu çalıştırıp yerel adrese gidin. |
| `EADDRINUSE` | Aynı uygulama çalışıyorsa mevcut sekmeyi açın. Farklı kurulumlar için `PORT` değerini değiştirin. |
| Çeviri eksik | Dilin seçili olduğunu doğrulayın. Terminalde `npm run models` çalıştırın ve indirme hatalarını kontrol edin. |
| Menü görünüyor, sipariş düğmesi yok | Genel bağlantı yerine doğru masanın bağlantısını açın. |
| Chrome testi başlatılamıyor | Google Chrome'u kurun. Testler 3749, 3753, 3758 ve 3764 portlarını kullanır. |
| `npm ci` hata veriyor | ZIP'in tamamını açtığınızı, kilit dosyasını ve npm bağlantısını kontrol edin. Kurulum sürerken uygulamayı başlatmayın. |
