const seed = require('./seed');
const categories = ['Çorbalar', 'Ana Yemekler', 'Mezeler', 'Salatalar', 'Tatlılar', 'İçecekler'];
function restaurant(name, demo) {
  const d = seed(name, demo);
  Object.assign(d, {
    kind: 'Restoran',
    cats: categories,
    theme: 'Kahve',
    layout: 'list',
    hours: '11.30 – 23.00',
    campaigns: [],
  });
  if (!demo) return d;
  const dishes = [
    [
      'Mercimek Çorbası',
      105,
      0,
      'Kırmızı mercimek çorbası, limon ve baharatlı tereyağı ile servis edilir.',
      'Mercimek, havuç, soğan, tereyağı, limon',
      'Süt',
      160,
      '250 ml',
      'Büyük:145',
    ],
    [
      'Izgara Köfte',
      390,
      1,
      'Dana köfte, bulgur pilavı ve közlenmiş sebzelerle servis edilir.',
      'Dana eti, soğan, ekmek, bulgur, domates, biber',
      'Gluten',
      570,
      '1 tabak',
      'Yarım porsiyon:245, Bir buçuk porsiyon:535',
    ],
    [
      'Levrek Fileto',
      520,
      1,
      'Izgara levrek, taze otlar ve limonla servis edilir.',
      'Levrek, zeytinyağı, limon, maydanoz',
      'Balık',
      340,
      '200 g',
    ],
    [
      'Kayseri Mantısı',
      325,
      1,
      'El yapımı mantı, sarımsaklı yoğurt ve tereyağıyla servis edilir.',
      'Un, yumurta, kıyma, yoğurt, sarımsak, tereyağı',
      'Gluten, yumurta, süt',
      490,
      '1 tabak',
      'Yarım porsiyon:190',
    ],
    [
      'Gavurdağı Salatası',
      170,
      3,
      'İnce doğranmış domates ve salatalık, ceviz ve nar ekşisiyle hazırlanır.',
      'Domates, salatalık, ceviz, nar ekşisi, maydanoz',
      'Ceviz',
      210,
      '1 kase',
    ],
    [
      'Humus',
      145,
      2,
      'Nohut ve tahin püresi, zeytinyağı ve kırmızı biberle servis edilir.',
      'Nohut, tahin, limon, zeytinyağı',
      'Susam',
      230,
      '120 g',
    ],
    [
      'Fıstıklı Baklava',
      185,
      4,
      'İnce yufka katları arasında bol Antep fıstığı.',
      'Un, tereyağı, Antep fıstığı, şeker',
      'Gluten, süt, Antep fıstığı',
      320,
      '2 adet',
    ],
    ['Ayran', 65, 5, 'Köpüklü ev ayranı.', 'Yoğurt, su, tuz', 'Süt', 85, '300 ml'],
    ['Portakal Suyu', 105, 5, 'Taze sıkılmış portakal suyu.', 'Portakal', '', 110, '250 ml'],
  ];
  d.products = dishes.map(([name, price, c, desc, ingredients, allergens, k, portion, variants], i) => ({
    id: 'r' + i,
    name,
    price,
    cat: d.cats[c],
    desc,
    ingredients,
    allergens,
    band: [k, k, portion],
    variants: variants || '',
    pic: 'r' + i,
    verified: true,
    featured: [1, 3, 4].includes(i),
    sense: { role: c === 5 ? 'İçecek' : 'Yiyecek' },
  }));
  return d;
}
module.exports = restaurant;
