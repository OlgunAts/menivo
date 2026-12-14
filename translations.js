const langs = ['en', 'de', 'ru', 'ar'];
const glossary = new Map(
  `1 tabak|1 plate|1 Teller|1 тарелка|طبق واحد
1 kase|1 bowl|1 Schale|1 миска|وعاء واحد
2 adet|2 pieces|2 Stück|2 шт.|قطعتان
Soğan|Onion|Zwiebel|Лук|بصل
Kıyma|Minced meat|Hackfleisch|Фарш|لحم مفروم
Dana kıyma|Minced beef|Rinderhack|Говяжий фарш|لحم بقري مفروم
Dana eti|Beef|Rindfleisch|Говядина|لحم بقري
Tavuk|Chicken|Hähnchen|Курица|دجاج
Havuç|Carrot|Karotte|Морковь|جزر
Ekmek|Bread|Brot|Хлеб|خبز
Bulgur|Bulgur|Bulgur|Булгур|برغل
Domates|Tomato|Tomate|Помидор|طماطم
Biber|Pepper|Paprika|Перец|فلفل
Levrek|Sea bass|Wolfsbarsch|Сибас|قاروص
Sarımsak|Garlic|Knoblauch|Чеснок|ثوم
Salatalık|Cucumber|Gurke|Огурец|خيار
Maydanoz|Parsley|Petersilie|Петрушка|بقدونس
Limon|Lemon|Zitrone|Лимон|ليمون
Zeytinyağı|Olive oil|Olivenöl|Оливковое масло|زيت الزيتون
Mercimek|Lentils|Linsen|Чечевица|عدس
Nohut|Chickpeas|Kichererbsen|Нут|حمص
Nar ekşisi|Pomegranate molasses|Granatapfelsirup|Гранатовый соус|دبس الرمان
Tahin|Tahini|Tahin|Тахини|طحينة
Tuz|Salt|Salz|Соль|ملح
Portakal|Orange|Orange|Апельсин|برتقال
Karamelli|Caramel|Karamell|Карамельный|بالكراميل
Ferah|Refreshing|Erfrischend|Освежающий|منعش
Tuzlu|Savory|Herzhaft|Несладкий|مالح
Matcha|Matcha|Matcha|Матча|ماتشا
Karamel|Caramel|Karamell|Карамель|كراميل
Çilek|Strawberry|Erdbeere|Клубника|فراولة
Badem|Almond|Mandel|Миндаль|لوز
Hardal|Mustard|Senf|Горчица|خردل
Kereviz|Celery|Sellerie|Сельдерей|كرفس
Kabuklu deniz ürünleri|Shellfish|Schalentiere|Морепродукты в панцире|محار وقشريات
Yumuşakçalar|Molluscs|Weichtiere|Моллюски|رخويات
Sülfitler|Sulphites|Sulfite|Сульфиты|كبريتيت
Acı bakla|Lupin|Lupine|Люпин|ترمس
Sert kabuklu yemişler|Tree nuts|Schalenfrüchte|Орехи|مكسرات
Buğday|Wheat|Weizen|Пшеница|قمح
Laktoz|Lactose|Laktose|Лактоза|لاكتوز
Her gün 14.00 – 16.00 arası kahvenin yanında kruvasan %20 indirimli. Kasada uygulanır.|Get 20% off a croissant with coffee every day from 14:00 to 16:00. Discount applied at checkout.|Täglich von 14 bis 16 Uhr gibt es zum Kaffee 20 % Rabatt auf ein Croissant. Der Rabatt wird an der Kasse abgezogen.|Ежедневно с 14:00 до 16:00 скидка 20% на круассан при заказе кофе. Скидка действует на кассе.|خصم 20٪ على الكرواسون مع القهوة يوميًا من 14:00 إلى 16:00. يُطبّق الخصم عند الدفع.
İnce yufka katları arasında bol Antep fıstığı.|Layers of thin filo pastry filled with pistachios.|Hauchdünner Filoteig mit reichlich Pistazien.|Тонкие слои теста фило с щедрой начинкой из фисташек.|طبقات رقيقة من عجينة الفيلو محشوة بالفستق الحلبي.
Köpüklü ev ayranı.|Frothy homemade ayran.|Schaumiger hausgemachter Ayran.|Домашний айран с пенкой.|عيران منزلي برغوة كثيفة.
Izgara levrek, taze otlar ve limonla servis edilir.|Grilled sea bass with fresh herbs and lemon.|Gegrillter Wolfsbarsch mit frischen Kräutern und Zitrone.|Сибас на гриле со свежей зеленью и лимоном.|قاروص مشوي مع الأعشاب الطازجة والليمون.
Dana köfte, bulgur pilavı ve közlenmiş sebzelerle servis edilir.|Beef meatballs served with bulgur pilaf and roasted vegetables.|Rindfleischbällchen mit Bulgurpilaw und geröstetem Gemüse.|Говяжьи котлеты с пловом из булгура и печёными овощами.|كفتة لحم بقري مع البرغل والخضروات المشوية.
Kahveler|Coffee|Kaffee|Кофе|القهوة
Tatlılar|Desserts|Desserts|Десерты|الحلويات
Soğuk İçecekler|Cold drinks|Kalte Getränke|Холодные напитки|مشروبات باردة
Kahvaltı|Breakfast|Frühstück|Завтрак|الفطور
Genel|General|Allgemein|Общее|عام
Çorbalar|Soups|Suppen|Супы|الشوربات
Ana Yemekler|Main courses|Hauptgerichte|Основные блюда|الأطباق الرئيسية
Mezeler|Meze|Vorspeisen|Закуски|المقبلات
Salatalar|Salads|Salate|Салаты|السلطات
İçecekler|Drinks|Getränke|Напитки|المشروبات
Mercimek Çorbası|Lentil soup|Linsensuppe|Чечевичный суп|شوربة العدس
Izgara Köfte|Grilled meatballs|Gegrillte Köfte|Кёфте на гриле|كفتة مشوية
Levrek Fileto|Sea bass fillet|Wolfsbarschfilet|Филе сибаса|فيليه القاروص
Kayseri Mantısı|Kayseri dumplings|Kayseri-Manti|Манты по-кайсерийски|مانتي قيصري
Gavurdağı Salatası|Gavurdağı walnut salad|Gavurdağı-Walnusssalat|Салат с грецкими орехами|سلطة الجوز التركية
Humus|Hummus|Hummus|Хумус|حمص
Fıstıklı Baklava|Pistachio baklava|Pistazienbaklava|Пахлава с фисташками|بقلاوة بالفستق
Ayran|Ayran|Ayran|Айран|عيران
Portakal Suyu|Orange juice|Orangensaft|Апельсиновый сок|عصير البرتقال
Kruvasan|Croissant|Croissant|Круассан|كرواسون
Naneli Limonata|Mint lemonade|Minzlimonade|Мятный лимонад|ليمون بالنعناع
Avokado Tost|Avocado toast|Avocadotoast|Тост с авокадо|توست الأفوكادو
Bitter Brownie|Dark chocolate brownie|Schokoladenbrownie|Шоколадный брауни|براوني الشوكولاتة
Büyük|Large|Groß|Большой|كبير
Küçük|Small|Klein|Маленький|صغير
Yarım porsiyon|Half portion|Halbe Portion|Половина порции|نصف حصة
Bir buçuk porsiyon|One and a half portions|Anderthalb Portionen|Полторы порции|حصة ونصف
Süt|Milk|Milch|Молоко|حليب
Yumurta|Egg|Ei|Яйцо|بيض
Gluten|Gluten|Gluten|Глютен|غلوتين
Soya|Soy|Soja|Соя|صويا
Fındık|Hazelnut|Haselnuss|Фундук|بندق
Antep fıstığı|Pistachio|Pistazie|Фисташка|فستق
Ceviz|Walnut|Walnuss|Грецкий орех|جوز
Balık|Fish|Fisch|Рыба|سمك
Susam|Sesame|Sesam|Кунжут|سمسم
Yer fıstığı|Peanut|Erdnuss|Арахис|فول سوداني
Tereyağı|Butter|Butter|Сливочное масло|زبدة
Un|Flour|Mehl|Мука|دقيق
Buz|Ice|Eis|Лёд|ثلج
Su|Water|Wasser|Вода|ماء
Yoğurt|Yogurt|Joghurt|Йогурт|لبن
Şeker|Sugar|Zucker|Сахар|سكر
Kahve molası|Coffee break|Kaffeepause|Кофе-брейк|استراحة قهوة
Vişneli cold brew|Sour cherry cold brew|Cold Brew mit Sauerkirsche|Колд брю с вишней|قهوة باردة بالكرز
Lavantalı latte|Lavender latte|Lavendel-Latte|Лавандовый латте|لاتيه باللافندر`
    .split('\n')
    .map((row) => {
      const [k, ...v] = row.split('|');
      return [k.toLocaleLowerCase('tr'), v];
    }),
);
let engine,
  queue = Promise.resolve();

// Retry interrupted bodies too. The provider still validates each file's SHA-256.
async function fetchModel(url) {
  let chunks = [], offset = 0;
  for (let attempt = 0; ; attempt++) {
    try {
      const headers = { 'Accept-Encoding': 'identity' };
      if (offset) headers.Range = 'bytes=' + offset + '-';
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(120000) });
      if (response.status === 416 && offset) {
        await response.body?.cancel();
        chunks = [];
        offset = 0;
        throw new Error('Model download must restart');
      }
      if (!response.ok) {
        if (response.status < 500 && response.status !== 429) return response;
        await response.body?.cancel();
        throw new Error('Model download HTTP ' + response.status);
      }
      if (response.status === 206) {
        const range = response.headers.get('content-range') || '';
        if (!range.startsWith('bytes ' + offset + '-')) {
          await response.body?.cancel();
          throw new Error('Invalid model download range');
        }
      } else {
        // The server may ignore Range and send the full file.
        chunks = [];
        offset = 0;
      }
      for await (const chunk of response.body) {
        chunks.push(chunk);
        offset += chunk.length;
      }
      return new Response(Buffer.concat(chunks));
    } catch (error) {
      if (attempt >= 5) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000 * Math.min(4, 2 ** attempt)));
    }
  }
}
async function translate(text, lang) {
  if (!engine) {
    const { createProvider } = await import('@molecule/api-ai-translation-bergamot');
    engine = createProvider({
      fetch: fetchModel,
      cacheDir: require('node:path').join(__dirname, 'models'),
      recordsMaxAgeMs: Number.MAX_SAFE_INTEGER,
      maxLoadedPairs: 2,
      workers: 1,
    });
  }
  const out = await engine.translate({ sourceLang: 'tr', targetLang: lang, text });
  return out.translations.map((x) => x.text.trim());
}

// Optional preflight for first-time installs and hosts that will run offline.
if (require.main === module) {
  (async () => {
    for (const lang of langs) {
      console.log('Dil hazırlanıyor / Preparing tr → ' + lang);
      const [sample] = await translate(['Bugünün çorbası sıcak ekmek ile servis edilir.'], lang);
      if (!sample) throw Error('Boş çeviri / Empty translation');
      console.log(sample);
    }
  })().catch((error) => {
    console.error(error.message, error.cause?.message || '');
    console.error('Bağlantıyı kontrol edip yeniden deneyin / Check connectivity and retry: npm run models');
    process.exitCode = 1;
  });
}
module.exports = ({ app, one, run, cafe, check, limited }) => {
  run(
    'CREATE TABLE IF NOT EXISTS localized(slug TEXT,lang TEXT,source TEXT,result TEXT,PRIMARY KEY(slug,lang,source))',
  );
  const pending = new Map();
  app.get('/api/language/:slug/:lang', limited(60), async (q, r) => {
    const { slug, lang } = q.params,
      c = cafe(slug),
      d = c.data;
    check(langs.includes(lang) && (!d.languages || d.languages.includes(lang)), 'Dil mevcut değil');
    const vote = one('SELECT id,a,b FROM ideas WHERE slug=? ORDER BY rowid DESC LIMIT 1', slug);
    const key = JSON.stringify([slug, c.rev, lang, vote?.id]);
    if (!pending.has(key)) {
      const job = async () => {
        const values = new Set(),
          multi = new Map(),
          result = Object.create(null);
        const add = (x) => {
          if (typeof x === 'string' && x.trim()) values.add(x);
        };
        const list = (x) => {
          if (!x) return;
          const pieces = x
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean);
          multi.set(x, pieces);
          pieces.forEach(add);
        };
        d.cats.forEach(add);
        add(vote?.a);
        add(vote?.b);
        const date = new Date(Date.now() + 10800000).toISOString().slice(0, 10);
        for (const a of d.campaigns) {
          if ((a.start && a.start > date) || (a.end && a.end < date)) continue;
          add(a.title);
          add(a.info);
        }
        for (const p of d.products.filter((p) => !p.hidden)) {
          add(p.name);
          add(p.desc);
          list(p.tags);
          if (p.verified) add(p.diet);
          add(p.band?.[2]);
          if (p.verified) {
            list(p.ingredients);
            list(p.allergens);
          }
          if (p.variants) for (const v of p.variants.split(',')) add(v.split(':')[0].trim());
          if (p[lang] && p.desc) result[p.desc] = p[lang];
        }
        const missing = [];
        for (const x of values) {
          const fixed = glossary.get(x.toLocaleLowerCase('tr'))?.[langs.indexOf(lang)];
          if (fixed) result[x] = fixed;
          else if (!result[x]) {
            if (
              /^([0-9.,]+\s*(ml|g)|Cappuccino|Espresso|Iced Americano|Iced Caramel Latte|Lotus Cheesecake|Strawberry Matcha)$/i.test(
                x,
              )
            )
              result[x] = x;
            else {
              const old = one(
                'SELECT result FROM localized WHERE slug=? AND lang=? AND source=?',
                slug,
                lang,
                x,
              );
              if (old) result[x] = old.result;
              else missing.push(x);
            }
          }
        }
        let incomplete = false;
        for (let i = 0; i < missing.length; i += 24) {
          const chunk = missing.slice(i, i + 24);
          try {
            const out = await translate(chunk, lang);
            chunk.forEach((x, j) => {
              if (!out[j]) {
                incomplete = true;
                return;
              }
              result[x] = out[j];
              run('INSERT OR REPLACE INTO localized VALUES(?,?,?,?)', slug, lang, x, out[j]);
            });
          } catch (e) {
            console.error('Çeviri', e.message.slice(0, 120));
            incomplete = true;
            break;
          }
        }
        for (const [x, parts] of multi)
          result[x] = parts.map((v) => result[v] || v).join(lang === 'ar' ? '، ' : ', ');
        return { rev: c.rev, result, incomplete };
      };
      const promise = queue.then(job).finally(() => pending.delete(key));
      pending.set(key, promise);
      queue = promise.catch(() => {});
    }
    const payload = await pending.get(key);
    r.json(q.query.prepare === '1' ? { incomplete: payload.incomplete } : payload);
  });
};
