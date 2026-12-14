const localeNames = { tr: 'Türkçe', en: 'English', de: 'Deutsch', ru: 'Русский', ar: 'العربية' };
const isRestaurant = () => D?.kind === 'Restoran';
const menuLangs = () =>
  Object.keys(localeNames).filter((l) => l === 'tr' || !D.languages || D.languages.includes(l));
function languageSettings() {
  return wrap(
    '<form id="languageSettings" onsubmit="event.preventDefault();saveLanguages(this)"><h2>' +
      icon('languages', 22) +
      ' Menü dilleri</h2><p>Müşterileriniz hangi dillerde menüye bakabilsin? Türkçe yazdığınız ürünler ve kategoriler otomatik çevrilir.</p>' +
      wrap(
        Object.entries(localeNames)
          .map(
            ([l, label], i) =>
              '<label><input type="checkbox" name="languages" value="' +
              l +
              '" ' +
              (l === 'tr' ? 'disabled ' : '') +
              (menuLangs().includes(l) ? 'checked' : '') +
              '><span>' +
              ['Türkçe', 'İngilizce', 'Almanca', 'Rusça', 'Arapça'][i] +
              '<small>' +
              (i ? label : 'Ana dil') +
              '</small></span></label>',
          )
          .join(''),
        'languageChoices',
      ) +
      '<small>Yeni ürünler de bu dillerde görünür. İlk çeviri biraz zaman alabilir.</small>' +
      btn('Dilleri kaydet', '', 'check', 'primary') +
      '</form>',
    'panel languagePanel',
  );
}
function saveLanguages(f) {
  const selected = ['tr', ...new FormData(f).getAll('languages')];
  return busy(f.querySelector('button'), async () => {
    await save('Menü dilleri güncellendi', (d) => (d.languages = selected));
    // Prime the local cache once, without blocking navigation.
    for (const l of selected.slice(1))
      api('language/' + encodeURIComponent(S) + '/' + l + '?prepare=1').catch(() => {});
  });
}
let dictionary = Object.create(null),
  langRequest = 0;
function trText(x) {
  return lang !== 'tr' && Object.hasOwn(dictionary, x) ? dictionary[x] : x;
}
const lx = (x) => esc(trText(x));
const phrases = new Map(
  `Dil|Language|Sprache|Язык|اللغة
Tema|Theme|Design|Тема|المظهر
Kapat|Close|Schließen|Закрыть|إغلاق
Bekleyin|Please wait|Bitte warten|Подождите|يرجى الانتظار
Çevriliyor…|Translating…|Übersetzung läuft…|Перевод…|جارٍ الترجمة…
Bazı metinler Türkçe gösteriliyor.|Some items are shown in Turkish.|Einige Texte erscheinen auf Türkisch.|Часть текста показана на турецком.|تظهر بعض النصوص باللغة التركية.
Menü güncellendi|Menu updated|Menü aktualisiert|Меню обновлено|تم تحديث القائمة
Mutfak notu (isteğe bağlı)|Kitchen note (optional)|Küchenhinweis (optional)|Пожелания повару (необязательно)|ملاحظة للمطبخ (اختياري)
Alerjen ve özel beslenme için lütfen personele danışın.|Ask staff about allergies and dietary needs.|Bei Allergien und besonderen Ernährungswünschen fragen Sie unser Team.|По вопросам аллергии и диет обратитесь к персоналу.|يرجى سؤال الموظفين عن الحساسية والاحتياجات الغذائية.
Otomatik çeviri|Automatic translation|Automatische Übersetzung|Машинный перевод|ترجمة آلية
1 tabak|1 plate|1 Teller|1 тарелка|طبق واحد
1 kase|1 bowl|1 Schale|1 миска|وعاء واحد
2 adet|2 pieces|2 Stück|2 шт.|قطعتان
1 porsiyon|1 serving|1 Portion|1 порция|حصة واحدة
1 dilim + yumurta|1 slice + egg|1 Scheibe + Ei|1 ломтик + яйцо|شريحة وبيضة
1 fincan · sade|1 cup · plain|1 Tasse · pur|1 чашка без добавок|فنجان سادة
200 ml · sade|200 ml · plain|200 ml · pur|200 мл без добавок|٢٠٠ مل سادة
1 şişe|1 bottle|1 Flasche|1 бутылка|زجاجة واحدة
Paylaşırsak?|Split this dish?|Teilen?|Разделить?|نشارك الطبق؟
kişi|guests|Gäste|гост.|أشخاص
Kişi başı|Per guest|Pro Person|На человека|للفرد
Bir porsiyon eşit paylaşıldığında|One serving shared equally|Eine Portion zu gleichen Teilen|Одна порция поровну|حصة واحدة بالتساوي
Sırada ne olsun?|What should we add next?|Was kommt als Nächstes?|Что добавить в меню?|ماذا نضيف إلى القائمة؟
Son oylamanın sonucu|Latest poll|Letzte Abstimmung|Итоги опроса|نتيجة التصويت
Menüye girmesini istediğin ürüne oy ver.|Vote for the next menu item.|Stimme für ein neues Gericht ab.|Выберите новинку меню.|صوّت للصنف الجديد.
oy|votes|Stimmen|гол.|أصوات
Berabere|Tie|Gleichstand|Ничья|تعادل
Kazanan|Winner|Gewinner|Победитель|الفائز
Oylama açık|Voting open|Abstimmung läuft|Голосование открыто|التصويت مفتوح
Oy vermek için cihaz depolaması gerekli.|Allow storage to vote.|Zum Abstimmen Speicher zulassen.|Разрешите хранение данных для голосования.|اسمح بالتخزين للتصويت.
Bütçeme göre seç|Pick by budget|Nach Budget wählen|Подобрать по бюджету|اختر حسب الميزانية
İçecek ve yanına bir lezzet|A drink and a bite|Getränk und Snack|Напиток и закуска|مشروب ووجبة خفيفة
Yemek ve ortaya bir tabak|Main course and a shared plate|Gericht und Beilage zum Teilen|Блюдо и общая закуска|طبق رئيسي وطبق مشترك
Kaç kişi?|How many guests?|Wie viele Gäste?|Сколько гостей?|كم شخصًا؟
Kişi azalt|Fewer guests|Weniger Gäste|Меньше гостей|تقليل العدد
Kişi ekle|More guests|Mehr Gäste|Больше гостей|زيادة العدد
Toplam bütçe (₺)|Total budget (₺)|Gesamtbudget (₺)|Общий бюджет (₺)|الميزانية الكلية (₺)
Sınır yok|No limit|Kein Limit|Без ограничений|بلا حد
Yanına bir yiyecek ekle|Add a shared snack|Snack dazu|Добавить закуску|أضف وجبة خفيفة
Ortaya bir tabak ekle|Add a shared plate|Beilage zum Teilen|Добавить общую закуску|أضف طبقًا مشتركًا
Stokta içecek yok.|No drinks available.|Keine Getränke verfügbar.|Нет напитков.|لا توجد مشروبات.
Yemek bulunamadı.|No dishes available.|Keine Gerichte verfügbar.|Нет блюд.|لا توجد أطباق.
Bu seçim için en düşük toplam|Minimum total|Mindestbetrag|Минимальная сумма|الحد الأدنى
Sadece içecekleri göster|Drinks only|Nur Getränke|Только напитки|مشروبات فقط
Sadece yemekleri göster|Main courses only|Nur Hauptgerichte|Только основные блюда|أطباق رئيسية فقط
Bütçeyi artırabilir veya kişi sayısını değiştirebilirsiniz.|Adjust your budget or guest count.|Budget oder Gästezahl ändern.|Измените бюджет или число гостей.|عدّل الميزانية أو عدد الأشخاص.
Herkese bir içecek|One drink per guest|Ein Getränk pro Person|Каждому по напитку|مشروب لكل شخص
Herkese bir yemek|One dish per guest|Ein Gericht pro Person|Каждому по блюду|طبق لكل شخص
Ortak tabak|Shared plate|Zum Teilen|Общая закуска|طبق مشترك
Bu masadaki bazı ürünler artık yok.|Some items are unavailable.|Einige Artikel sind nicht verfügbar.|Некоторые позиции недоступны.|بعض الأصناف غير متوفرة.
Masa kartı|Table plan|Tischübersicht|На стол|ملخص الطاولة
ürün|items|Artikel|поз.|أصناف
Ortaya|To share|Zum Teilen|На всех|للمشاركة
Masa toplamı|Table total|Gesamt|Итого|الإجمالي
Kim ne kadar öder?|Who pays what?|Wer zahlt wie viel?|Кто сколько платит?|كم يدفع كل شخص؟
Ortak tabak eşit bölünür.|The shared plate is split equally.|Die Beilage wird gleich aufgeteilt.|Общая закуска делится поровну.|يُقسّم الطبق المشترك بالتساوي.
Alerjen bilgileri için ürünlere bakın.|See each item for allergens.|Allergene siehe Produktdetails.|Аллергены указаны в описании.|راجع تفاصيل كل صنف لمسببات الحساسية.
Diğer seçenek|Another option|Andere Option|Другой вариант|خيار آخر
Düzenle|Edit|Bearbeiten|Изменить|تعديل
Bağlantıyı kopyala|Copy link|Link kopieren|Скопировать ссылку|نسخ الرابط
Tümünü sepete ekle|Add all to cart|Alle in den Warenkorb|Всё в корзину|أضف الكل إلى السلة
Bu masayı sakla|Save plan|Auswahl speichern|Сохранить|حفظ الاختيارات
Sakladığım masa|Saved plan|Gespeicherte Auswahl|Сохранённый заказ|اختياراتي
Bağlantı|Link|Link|Ссылка|الرابط
Menü bağlantısı kopyalandı. Masa yetkisi paylaşılmaz.|Menu link copied without ordering access.|Menülink ohne Bestellzugriff kopiert.|Ссылка на меню скопирована без права заказа.|تم نسخ رابط القائمة دون صلاحية الطلب.
Masa bu cihazda saklandı|Saved on this device|Auf diesem Gerät gespeichert|Сохранено на устройстве|تم الحفظ على الجهاز
Tarayıcı kayda izin vermedi|Storage blocked|Speichern nicht erlaubt|Сохранение запрещено|التخزين غير مسموح`
    .split('\n')
    .map((row) => {
      const [tr, en, de, ru, ar] = row.split('|');
      return [tr, { tr, en, de, ru, ar }];
    }),
);
const ui = (key, l = lang) => phrases.get(key)?.[l] || key;
async function changeLanguage(value, refresh = false) {
  const target = menuLangs().includes(value) ? value : 'tr',
    request = ++langRequest,
    rev = menuRev;
  const select = $('#menuLanguage'),
    status = $('#translateStatus');
  if (select) {
    select.disabled = true;
    select.value = target;
  }
  if (status) status.textContent = ui('Çevriliyor…', target);
  let payload = { result: {} };
  if (target !== 'tr') {
    try {
      payload = await api('language/' + encodeURIComponent(S) + '/' + target);
      if (payload.rev !== rev) throw Error('stale');
    } catch {
      payload = { result: {}, incomplete: true };
    }
  }
  if (request !== langRequest || rev !== menuRev) return;
  if (!refresh && target !== lang) query = '';
  dictionary = payload.result;
  lang = target;
  try {
    localStorage.setItem('language:' + S, lang);
  } catch {}
  renderMenu();
  if (payload.incomplete) $('#translateStatus').textContent = ui('Bazı metinler Türkçe gösteriliyor.');
}
