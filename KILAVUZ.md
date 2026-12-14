# Menivo · Kafe ve restoran yönetimi

[Ana sayfa](README.md) · [Kurulum ve sunucu ayarları](docs/KURULUM.md) · [English guide](README.en.md)

Bu kılavuz çalışan bir Menivo kurulumu içindir. İlk kez kullanıyorsanız [yerel kurulumla](docs/KURULUM.md) başlayın.

## Menü dillerini seçme

1. İşletme sahibi olarak **Ayarlar → Menü dilleri** bölümüne girin. Türkçe ana dildir. İngilizce, Almanca, Rusça ve Arapçadan istediğiniz dilleri işaretleyip **Dilleri kaydet** düğmesine dokunun. Yalnız Türkçe seçilirse dil alanı müşteriye gösterilmez.
2. Ürünleri Türkçe girin. Kaydettiğiniz diller için çeviriler arka planda hazırlanır. Yeni veya değişen metinler ilgili dil ilk açıldığında çevrilir. Önceden kayıtlı açıklama çevirileri, Türkçe açıklama değişene kadar korunur.
3. **Menüyü gör** üzerinden kontrol edin. Menü dili işletme bazında müşterinin tarayıcısında hatırlanır. Kategoriler, ürünler, malzemeler, kampanyalar ve sipariş adımları seçilen dilde gösterilir. Yönetim paneli Türkçedir. İşletme adı, adres, iletişim ve özel masa adları korunur.
4. Otomatik çeviride hata olabilir. Özellikle alerjenleri ve malzemeleri kontrol edin. Müşteri, ürün detayında Türkçe aslına da erişebilir. Eksik çeviride özgün metin gösterilir.

Çeviri sunucuda yerel Bergamot motoruyla yapılır. OpenAI anahtarı gerekmez. Kaynak kod paketi modelleri içermez. İlk kullanımda gerekli dosyalar internet üzerinden indirilip `models/` klasöründe tutulur. Dört dil birlikte yaklaşık 147 MB yer kullanır. Tüm dilleri önceden indirmek ve denemek için `npm run models` çalıştırın. Çeviri sonuçları işletme ve kaynak metin bazında SQLite veritabanında saklanır. Model dosyaları müşteri telefonuna indirilmez.

## Restoranlar

- [Sofra Lokantası](http://127.0.0.1:3741/m/sofra) yerel örnek menüdür. Yönetmek için [Giriş](http://127.0.0.1:3741/giris) ekranından **Demo restoran** seçin. Örnek menü gerçek işletme hesabınıza eklenmez.
- Yeni kayıt sırasında **Restoran** türünü seçin. Altı hazır kategoriyle boş menü açılır. Mevcut işletmelerde **Ayarlar → İşletme bilgileri** üzerinden türü değiştirip **Kategoriler** bölümünden eksik kategorileri ekleyebilirsiniz. Mevcut ürünler korunur.
- **Ürün ekle → Önizleme → Diğer seçenekler → Porsiyonlar ve fiyatlar** alanında yarım veya bir buçuk porsiyon gibi seçeneklere fiyat girin. Masa üzerinden sipariş alan restoranlarda müşteriler sepete mutfak notu ekleyebilir. Ürün ve porsiyon adı mutfağa Türkçe, not ise müşterinin yazdığı dilde gider.

## Yerel sürüm

Windows'ta **Menivo.cmd** dosyasını çift tıklayın. Sunucu açıkken komut penceresi açık kalsın. Çalışan sunucu varsa başlatıcı tarayıcıda sayfayı açar. Node.js 24 ve Chrome ile test edildi. İlk kurulumda paketler eksikse npm internet erişimi ister.

- [Panel](http://127.0.0.1:3741/) ilk ziyarette Luna Coffee örnek işletmesini açar.
- [Müşteri menüsü](http://127.0.0.1:3741/m/luna) genel menüdür. Masa işlemleri için panelde **Masa ve QR kodlar → Masa 1 → Aç** yolunu kullanın.
- [Kayıt](http://127.0.0.1:3741/kayit) yeni işletme ve 14 günlük deneme oluşturur. Menü adresi küçük Latin harfleri, rakam ve kısa çizgiden oluşur.
- [Giriş](http://127.0.0.1:3741/giris) ekranından demo kafeyi, demo restoranı veya platform yönetimini seçebilirsiniz. Platformda hesap, süre, paket, destek ve SQLite yedeği bulunur.
- [Tanıtım sayfası](http://127.0.0.1:3741/tanitim) kayıt ve paketlere bağlanır.

Yerel sürümde bilgisayarı kullanan herkes demo yönetimine erişebilir. Örnek fotoğraflar yapay zekâyla üretildi. Luna'nın ziyaret sayıları, tarifleri, içerik ve alerjen bilgileri temsilidir. Gerçek servis için kullanmayın.

## İlk ürün ve sipariş

1. **Ürün ekle** ile adı, kategoriyi ve fiyatı girin. Fotoğraf ve kısa not isteğe bağlıdır. **Önizlemeye geç** ile müşterinin göreceği kartı açın. Gerekirse açıklamayı düzeltin. Malzemeleri ve alerjenleri kontrol edin. Sık kullanılan alerjenleri dokunarak ekleyebilir veya kaldırabilirsiniz. Emin değilseniz **Taslak kaydet** seçin. Yayın için kontrol kutusunu işaretleyip **Menüde yayımla** düğmesine basın. Mevcut üründe **Güncelle** değişiklikleri yayımlar. **Yayından kaldır** ürünü taslaklara taşır.
2. Reçetede her satıra bir standart porsiyondaki gram veya mililitreyi ve aynı malzemenin 100 g veya 100 ml başına etiket değerlerini girin. Toplamlar miktarla orantılı hesaplanır. Ek boyutlar yalnızca fiyatı değiştirir. Ayrı besin değerleri için ayrı ürün açın.
3. Yapay zekâ tarifleri ve hazır değerler tahmindir. Tedarikçi etiketleri, gerçek tarif, porsiyon, alerjen ve çapraz bulaşma verilerini kontrol edin. Malzemeler, açıklama, çeviri ve besin değerlerini ayrı ayrı inceleyin. Doğrulamadan taslak olarak saklayabilirsiniz. İçerik onayı olmadan yayımlanmaz.
4. **Ürünler** listesindeki fiyatı veya stok etiketini tıklayarak güncelleyin. Sol tutamaç masaüstünde sıralamayı değiştirir. **Ayarlar → Değişiklik geçmişi** tüm menüyü seçilen işlem öncesine geri yükler. Bu işlem diğer güncel değişiklikleri de geri alır.
5. **Menü aktar** ile XLSX dosyasını içeri alın. İlk satır başlık olmalı. Sistem ilk çalışma sayfasındaki ad, kategori, fiyat, açıklama, içerik ve alerjen sütunlarını sırasıyla okur. Mevcut ürünlerin üzerine yazmaz. Aktarılan ürünler taslak olur. PDF veya fotoğraf için etkin API gerekir. Dosya sınırı 10 MB.
6. **Menü tasarımı** üzerinden logo ve kapağı yükleyin, temayı seçin. **Ayarlar** bölümünde saatler ve iletişim bilgilerini girin.
7. **Masa ve QR kodlar** sayfasından bir masayı açın. Ürün, porsiyon ve adet seçip sipariş gönderin. Garson ve hesap çağrıları aynı sayfadadır. **Servis ve siparişler** ekranı 10 saniyede bir, müşteri menüsü 20 saniyede bir yenilenir. Menü değiştiğinde eski fiyatla işlem yapılmaması için sepet sıfırlanır. Siparişler ödeme almaz. Kampanyalar duyuru niteliğindedir, indirim kasada uygulanır.
8. **Personel** bölümünde editör veya servis hesabı açın. Servis ekranı mutfak filtresi içerir. **Ayarlar** üzerinden destek talebi oluşturabilirsiniz.

## Yapılandırma

Geliştirici komutları proje klasöründe çalışır. `npm ci` bağımlılıkları kurar, `npm start` sunucuyu çalıştırır, `npm test` Chrome ile bellek içi ayrı bir veritabanında testleri yürütür. Test için 3749 portu boş olmalıdır. Ürün düzenleme testi için `node editor-test.js`, çok dilli restoran ve mobil görünüm testi için `node mobile-test.js` çalıştırılır.

`.env.example` dosyasını `.env` olarak kopyalayın. Gerekli satırlardaki # işaretini kaldırıp değerleri girin ve sunucuyu yeniden başlatın. Anahtarları tarayıcıya, paylaşılan dosyalara veya Git'e koymayın.

- **OPENAI_API_KEY** ürün üretimi, reçete önerisi, görsel düzenleme ve PDF/fotoğraf aktarımını açar. Model adları değiştirilebilir. **ENABLE_CHAT=1** Pro ve Premium için ücretli müşteri önerilerini etkinleştirir. Bu işlemler ilgili içerikleri sağlayıcıya gönderir. Maliyet sınırlarını sağlayıcı hesabınızda yönetin. Yerel modda sınırlı tarifler, fotoğraf iyileştirme ve sözcük/fiyat eşleştirmesi vardır.
- **STRIPE_SECRET** 30 günlük tek seferlik paket satışı açar. Otomatik yenileme yoktur. Ödeme sağlayıcısı hesabının ülke ve para birimi için uygunluğunu kontrol edin. **STRIPE_WEBHOOK_SECRET** ile HTTPS üzerinde /stripe-webhook adresine checkout.session.completed ve checkout.session.async_payment_succeeded olaylarını yönlendirin. Test modunda ödeme ve iptali doğrulayın. Başlangıç paketi 100, diğer paketler 3000 ürüne kadar destekler. Pro ve Premium için farklı özellik kısıtları henüz yok.
- **BASE_URL** sonunda eğik çizgi olmadan herkese açık HTTPS adresidir. Canlı modda **ADMIN_EMAIL** ve en az 12 karakterli benzersiz **ADMIN_PASSWORD** ilk açılışta platform hesabı kurar. Yerel örnek girişleri kapanır. Gerçek bir alan adı ve TLS sonlandıran ters vekil ile 127.0.0.1 üzerindeki Node sunucusuna yönlendirme yapın. Herkese açık adres doğrulanmadan QR baskısı yapmayın. Yerel bağlantılar yalnız bu bilgisayarda çalışır.
- SQLite verileri data/menivo.db veya canlı modda data/production.db altında, yüklenen görseller data/img içindedir. Platform indirmesi yalnız veritabanını kapsar. Tam yedek için sunucuyu durdurup data klasörünü güvenli bir yere kopyalayın. Geri yüklemeden önce mevcut veriyi ayrıca yedekleyin. Canlı kurulum için temiz bir veri dizini kullanın.

## Yayına geçiş kontrolü

Bu teslim yerel olarak doğrulandı. Dış API bağlantıları, gerçek tahsilat, yük ve bağımsız güvenlik denetimi, alan adı ve gerçek telefondan QR akışı canlıya geçmeden sınanmalıdır. Menü düzenleme ve kayıt yetkilerini, kişisel veri saklama sürelerini ve herkese açık yapay zekâ maliyetlerini gözden geçirin. Masa adresini bilen herkes talep oluşturabilir. Siparişi servis öncesi masayla teyit edin. Bu sürümde parola kurtarma e-postası ve otomatik faturalama bulunmaz.

## Porsiyonlar, paylaşım ve bütçe

Standart porsiyonlar, ürün adına göre örnek bir miktar ve yaklaşık enerji verir. İşletme kendi tarifiyle kontrol etmelidir. Önizlemede **Diğer seçenekler → Kalori** bölümünde **Otomatik** varsa tariften hesaplar, **Kendim gireceğim** girdiğiniz değeri kullanır, **Gizle** kalori bilgisini kaldırır. İşletmenin önceden girdiği özel aralıklar değiştirilene kadar korunur. Bilgi yoksa kalori gösterilmez. Paylaşım, fiyatı ve varsa kaloriyi eşit paylara böler. Ek boyutlar için standart kalori kullanılmaz.

Müşteri menüsünde **Bütçeme göre seç** bölümünde kişi sayısı ve toplam tutarla stoktaki standart boy ürünlerden öneriler gelir. Kafede içecek, restoranda kişi başı yemek ve isteğe bağlı bir ortak tabak önerilir. Masa kartında herkes kendi ürününün bedelini ve ortak ürünün eşit payını görür. Kopyalanan bağlantı masa kodunu içermez. Yerel kurulum bağlantıları yalnızca aynı bilgisayarda açılır. Sipariş masa QR kodundan ve sepet onayıyla verilir.

Menü atölyesi ürünlerin kalori kaynaklarını ve yeni ürün oylamasını gösterir. Oylar aynı tarayıcıdan güncellenebilir. Bu bir eğilim yoklamasıdır, tekil kimlik doğrulaması yapılmaz.
