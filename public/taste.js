// Reference serving estimates for familiar menu items. Actual recipes take precedence.
const guide = [
  [/mercimek çorbasi/, 160, '250 ml', false],
  [/izgara köfte/, 570, '1 tabak', false],
  [/levrek fileto/, 340, '200 g', false],
  [/kayseri mantisi/, 490, '1 tabak', false],
  [/gavurdaği salatasi/, 210, '1 kase', false],
  [/^humus$/, 230, '120 g', false],
  [/fistikli baklava/, 320, '2 adet', false],
  [/^ayran$/, 85, '300 ml', true],
  [/çikolatali kruvasan|chocolate croissant|pain au chocolat/, 350, '80 g', false],
  [/^(sade |tereyağli |butter )?(kruvasan|croissant)$/, 230, '57 g', false],
  [/lotus cheesecake|biscoff cheesecake/, 440, '120 g', false],
  [/san sebastian|cheesecake/, 360, '110 g', false],
  [/brownie|browni/, 350, '80 g', false],
  [/avokado tost|avocado toast/, 370, '1 dilim + yumurta', false],
  [/tiramisu/, 330, '110 g', false],
  [/cookie|kurabiye/, 240, '50 g', false],
  [/waffle/, 530, '1 porsiyon', false],
  [/karamel.*latte|caramel.*latte|vanilya.*latte|vanilla.*latte/, 190, '330 ml', true],
  [/matcha.*(çilek|strawberry)|(çilek|strawberry).*matcha/, 180, '330 ml', true],
  [/matcha/, 130, '300 ml', true],
  [/^(iced? |soğuk |sicak |caffe |caffè )?latte$/, 130, '300 ml', true],
  [/cappuccino/, 90, '200 ml', true],
  [/flat white/, 110, '180 ml', true],
  [/mocha/, 270, '330 ml', true],
  [/milkshake/, 380, '350 ml', true],
  [/limonata|lemonade/, 100, '300 ml', true],
  [/portakal suyu/, 110, '250 ml', true],
  [/smoothie/, 210, '300 ml', true],
  [
    /^(iced? |soğuk |sicak )?(americano|cold brew|filtre kahve|espresso|türk kahvesi)$/,
    5,
    '1 fincan · sade',
    true,
  ],
  [/^(çay|yeşil çay|siyah çay|bitki çayi)$/, 2, '200 ml · sade', true],
  [/^(su|sade soda|maden suyu)$/, 0, '1 şişe', true],
];
function reference(p) {
  return guide.find((a) => a[0].test(lower(p.name).trim().replace(/\s+/g, ' ')));
}
function isDrink(p) {
  const role = p.sense?.role;
  if (role === 'İçecek' || role === 'Yiyecek') return role === 'İçecek';
  return (
    reference(p)?.[3] ??
    /içecek|kahve|çay|drink|latte|coffee|juice|çikolata içeceği|espresso/.test(
      lower(p.cat + ' ' + p.name),
    )
  );
}
const wordsPlus = (tr, en, de, ru, ar) => ({ tr, en, de, ru, ar })[lang] || tr;
function kcal(p) {
  if (p.energyOff) return null;
  if (p.manualEnergy && p.band) return [...p.band, 'owner'];
  const value = p.nutrition?.[0];
  if (p.verified && Number.isFinite(value))
    return [Math.round(value), Math.round(value), t(13), 'recipe'];
  if (p.band) return [...p.band, 'owner'];
  const g = reference(p);
  return g ? [g[1], g[1], g[2], 'guide'] : null;
}
const bandText = ([lo, hi]) => '≈ ' + lo + (lo === hi ? '' : '–' + hi) + ' kcal';
function energy(p, full = false) {
  const a = kcal(p);
  if (!a) return '';
  const source =
    a[3] === 'recipe'
      ? wordsPlus('Reçete hesabı', 'Recipe', 'Rezept', 'Рецепт', 'الوصفة')
      : a[3] === 'owner'
        ? wordsPlus(
            'İşletme tahmini',
            'House estimate',
            'Schätzung des Hauses',
            'Оценка заведения',
            'تقدير المطعم',
          )
        : wordsPlus(
            'Porsiyon tahmini',
            'Serving estimate',
            'Portionsschätzung',
            'Оценка порции',
            'تقدير الحصة',
          );
  return (
    '<div class="energy ' +
    (full ? 'expanded' : '') +
    '">' +
    icon('flame', 15) +
    '<b>' +
    bandText(a) +
    '</b>' +
    (full ? '<span>' + source + ' · ' + lx(ui(a[2])) + '</span>' : '') +
    '</div>'
  );
}
function totalEnergy(list) {
  if (!list.length || list.some((x) => !x)) return '';
  const total = [0, 1].map((i) => list.reduce((s, a) => s + a[i], 0));
  return (
    '<div class="energy">' +
    icon('flame', 16) +
    wordsPlus('Toplam', 'Total', 'Gesamt', 'Всего', 'المجموع') +
    ' ' +
    bandText(total) +
    '</div>'
  );
}

function sensesEditor(p) {
  const old = p.band,
    legacy = old && old[0] !== old[1];
  const mode = p.energyOff
    ? 'Gizle'
    : old && (p.manualEnergy || !p.nutrition)
      ? legacy
        ? 'Mevcut aralık'
        : 'Kendim gireceğim'
      : 'Otomatik';
  return (
    '<div class="senseEdit">' +
    select(
      'Menüde kalori görünsün mü?',
      'energyMode',
      mode,
      ['Otomatik', 'Kendim gireceğim', ...(legacy ? ['Mevcut aralık'] : []), 'Gizle'],
      'onchange="showSenses()"',
    ) +
    '<div id="ownCalories">' +
    pair(
      field(
        'Bir porsiyon kaç kcal?',
        'portionK',
        legacy ? '' : old?.[0],
        'number',
        'min="0" max="15000" step="1" placeholder="Örn. 230"',
      ),
      field(
        'Porsiyon büyüklüğü',
        'portion',
        old?.[2],
        'text',
        'placeholder="Örn. 1 adet, 57 g" maxlength="60"',
      ),
    ) +
    '</div><div id="bandHint"></div></div>'
  );
}
function setSenses(f, p) {
  const v = f.elements,
    mode = v.energyMode.value,
    manual = mode === 'Kendim gireceğim';
  p.manualEnergy = manual || mode === 'Mevcut aralık';
  p.energyOff = mode === 'Gizle';
  if (manual)
    p.band =
      v.portionK.value !== ''
        ? [Number(v.portionK.value), Number(v.portionK.value), v.portion.value.trim() || '1 porsiyon']
        : null;
  if (mode === 'Otomatik') p.band = null;
  p.sense = { role: v.role.value };
}
function showSenses() {
  const f = $('#edit');
  if (!f) return;
  const v = f.elements,
    manual = v.energyMode.value === 'Kendim gireceğim';
  $('#ownCalories').hidden = !manual;
  v.portionK.disabled = v.portion.disabled = !manual;
  const p = { ...draft, name: v.name.value, cat: v.cat.value, verified: true, nutrition: sum() };
  setSenses(f, p);
  const a = manual && !p.band ? null : kcal(p);
  const hint = p.energyOff
    ? 'Müşteriler kalori bilgisini görmeyecek.'
    : manual
      ? 'Bir tabak, bir dilim veya bir bardak için toplam kaloriyi girin.'
      : !a
        ? 'Bu ürün için tahmin yok. Kalori girmeden devam edebilirsiniz.'
        : a[3] === 'recipe'
          ? 'Kalori, aşağıdaki malzeme miktarlarından hesaplanır.'
          : a[3] === 'guide'
            ? 'Ürün adına göre yaklaşık değer. Porsiyonunuz farklıysa kendi değerinizi girebilirsiniz.'
            : 'Önceden kaydettiğiniz aralık gösterilir.';
  $('#bandHint').innerHTML = (a ? energy(p, true) : '') + '<p>' + hint + '</p>';
  $('#calorieStatus').textContent = a ? bandText(a) : 'Gösterilmiyor';
  if (!$('#previewEnergy')) return;
  $('#previewEnergy').textContent = a ? bandText(a) : '';
  $('#previewDesc').textContent = v.desc.value;
  $('#previewFlags').textContent = [
    v.featured.checked ? 'Öne çıkan' : '',
    v.out.checked ? 'Tükendi' : '',
  ]
    .filter(Boolean)
    .join(' · ');
  $('#checkPrompt').textContent = v.verified.checked
    ? 'Yayın için onayladınız.'
    : 'Yayımlamadan önce malzemeleri ve alerjenleri kontrol edin.';
}
function portionTool(p) {
  if (isDrink(p)) return '';
  return (
    '<div class="shareTool">' +
    wrap(
      '<b>' +
        ui('Paylaşırsak?') +
        '</b>' +
        wrap(
          [2, 3, 4]
            .map((n) => btn(n + ' ' + ui('kişi'), 'splitFood(this,' + key(p.id) + ',' + n + ')'))
            .join(''),
        ),
      'between',
    ) +
    '<div id="portionInfo" aria-live="polite"></div></div>'
  );
}
function splitFood(el, id, n) {
  const p = product(id),
    a = kcal(p);
  $$('.shareTool button').forEach((b) => b.classList.toggle('primary', el === b));
  $('#portionInfo').innerHTML =
    '<small>' +
    ui('Kişi başı') +
    ' · ' +
    money(p.price / n) +
    (a ? ' · ' + bandText([Math.round(a[0] / n), Math.round(a[1] / n)]) : '') +
    '<br>' +
    (cents(p) % n
      ? (cents(p) % n) +
        ' ' +
        ui('kişi') +
        ' × ' +
        money(Math.ceil(cents(p) / n) / 100) +
        ', ' +
        (n - (cents(p) % n)) +
        ' ' +
        ui('kişi') +
        ' × ' +
        money(Math.floor(cents(p) / n) / 100) +
        ''
      : ui('Bir porsiyon eşit paylaşıldığında')) +
    '</small>';
}

let sizeCount = 1,
  budget = '',
  shared = true,
  routes = [],
  route = 0;
const cents = (p) => Math.round(p.price * 100);
function launchBudget() {
  return (
    '<button class="tasteLaunch" onclick="openBudget()"><span class="orbit">' +
    icon('wallet', 23) +
    '</span><span><strong>' +
    ui('Bütçeme göre seç') +
    '</strong><span>' +
    ui(
      planGroups(D.products)[1].length
        ? isRestaurant()
          ? 'Yemek ve ortaya bir tabak'
          : 'İçecek ve yanına bir lezzet'
        : isRestaurant()
          ? 'Herkese bir yemek'
          : 'Herkese bir içecek',
    ) +
    '</span></span>' +
    icon('chevron-right') +
    '</button>'
  );
}
function openBudget() {
  const canShare = !!planGroups(D.products)[1].length;
  if (!canShare) shared = false;
  dialog(
    ui('Bütçeme göre seç'),
    '<div class="budgetBox">' +
      wrap(
        '<b>' +
          ui('Kaç kişi?') +
          '</b>' +
          wrap(
            btn('', 'setPeople(-1)', 'minus', 'circle', ui('Kişi azalt')) +
              '<strong id="howMany">' +
              sizeCount +
              '</strong>' +
              btn('', 'setPeople(1)', 'plus', 'circle', ui('Kişi ekle')),
          ),
        'between',
      ) +
      field(
        ui('Toplam bütçe (₺)'),
        'limit',
        budget,
        'number',
        'min="0" step="0.01" placeholder="' +
          ui('Sınır yok') +
          '"  id="limit" oninput="budget=this.value;findOffers()"',
      ) +
      wrap(
        (isRestaurant() ? [400, 750, 1000, 1500] : [200, 300, 500, 750])
          .map((n) => btn(n + ' ₺', 'useBudget(' + n + ')'))
          .join(''),
        'quickBudget row',
      ) +
      (canShare
        ? tick(
            ui(isRestaurant() ? 'Ortaya bir tabak ekle' : 'Yanına bir yiyecek ekle'),
            'shared',
            shared,
            'onchange="shared=this.checked;findOffers()"',
          )
        : '') +
      '<div id="offers" aria-live="polite"></div></div>',
  );
  findOffers();
}
function setPeople(i) {
  sizeCount = Math.max(1, Math.min(6, sizeCount + i));
  $('#howMany').textContent = sizeCount;
  findOffers();
}
function useBudget(n) {
  budget = budget === String(n) ? '' : String(n);
  $('#limit').value = budget;
  findOffers();
}
function planGroups(available) {
  const sorted = available.filter((p) => !p.out).sort((a, b) => a.price - b.price);
  if (!isRestaurant()) return [sorted.filter(isDrink), sorted.filter((p) => !isDrink(p))];
  const food = sorted.filter((p) => !isDrink(p) && !/tatli|dessert/.test(lower(p.cat)));
  const side = (p) => /meze|salata|başlangiç|garnitür|ara sicak/.test(lower(p.cat));
  const mains = food.filter((p) => !side(p) && !lower(p.cat).includes('çorba'));
  return mains.length ? [mains, food.filter(side)] : [food, []];
}
function findOffers() {
  $$('.quickBudget button').forEach((b) =>
    b.classList.toggle('primary', String(parseInt(b.textContent)) === budget),
  );
  const [drinks, foods] = planGroups(D.products);
  const panel = $('#offers'),
    limit = budget === '' ? Infinity : Math.round(Number(budget) * 100);
  if (!drinks.length)
    return (panel.innerHTML = empty(ui(isRestaurant() ? 'Yemek bulunamadı.' : 'Stokta içecek yok.')));
  if (shared && !foods.length) return drinksOnly();
  const min = cents(drinks[0]) * sizeCount + (shared ? cents(foods[0]) : 0);
  if (min > limit)
    return (panel.innerHTML =
      '<p id="feedback">' +
      ui('Bu seçim için en düşük toplam') +
      ' <b>' +
      money(min / 100) +
      '</b>. ' +
      (shared && min - cents(foods[0]) <= limit
        ? btn(
            ui(isRestaurant() ? 'Sadece yemekleri göster' : 'Sadece içecekleri göster'),
            'drinksOnly()',
            isRestaurant() ? 'utensils' : 'coffee',
            'primary fill',
          )
        : ui('Bütçeyi artırabilir veya kişi sayısını değiştirebilirsiniz.')) +
      '</p>');
  // Rotate the starting drink to offer different combinations within the same total.
  const cheapest = Array(sizeCount).fill(drinks[0]);
  if (shared) cheapest.push(foods[0]);
  routes = [{ items: cheapest, cost: min }];
  const seen = new Set([
    cheapest
      .map((p) => p.id)
      .sort()
      .join(','),
  ]);
  const extras = shared ? foods.filter((p) => cents(p) + sizeCount * cents(drinks[0]) <= limit) : [null];
  for (let k = 0; k < extras.length && routes.length < 12; k++) {
    for (let j = 0; j < drinks.length && routes.length < 12; j++) {
      const food = extras[(j + k) % extras.length],
        moneyLeft = limit - (food ? cents(food) : 0);
      if (moneyLeft < cents(drinks[0]) * sizeCount) continue;
      const items = [];
      let cost = 0;
      for (let i = 0; i < sizeCount; i++) {
        let drink = drinks[(j + i) % drinks.length];
        if (cost + cents(drink) + (sizeCount - i - 1) * cents(drinks[0]) > moneyLeft) drink = drinks[0];
        items.push(drink);
        cost += cents(drink);
      }
      if (food) {
        items.push(food);
        cost += cents(food);
      }
      const token = items
        .map((p) => p.id)
        .sort()
        .join(',');
      if (!seen.has(token)) {
        seen.add(token);
        routes.push({ items, cost });
      }
    }
  }
  routes.sort((a, b) => a.cost - b.cost);
  if (routes.length > 5)
    routes = [0, 1, 2, 3, 4].map((i) => routes[Math.round((i * (routes.length - 1)) / 4)]);
  panel.innerHTML =
    '<small>' +
    ui(isRestaurant() ? 'Herkese bir yemek' : 'Herkese bir içecek') +
    (shared ? ' + ' + ui('Ortak tabak') : '') +
    ' · ' +
    t(13) +
    '</small>' +
    routes
      .map(({ items, cost }, i) => {
        const names = [...new Set(items)].map((p) => {
          const count = items.filter((v) => v === p).length;
          return (count > 1 ? count + ' × ' : '') + lx(p.name);
        });
        return (
          '<button class="offer" onclick="route=' +
          i +
          ';showPlan(routes[route].items,sizeCount)">' +
          pic(items[0]) +
          '<span class="grow">' +
          names.join(' + ') +
          '</span><span><b>' +
          money(cost / 100) +
          '</b>' +
          (sizeCount > 1
            ? '<small>' + ui('Kişi başı') + ' ' + money(cost / 100 / sizeCount) + '</small>'
            : '') +
          '</span>' +
          icon('chevron-right', 16) +
          '</button>'
        );
      })
      .join('');
}
function drinksOnly() {
  shared = false;
  $('.budgetBox input[type=checkbox]').checked = false;
  findOffers();
}
function planURL(items, n) {
  const u = new URL(location.href);
  u.search = '';
  u.hash = '';
  u.searchParams.set('plan', n + ':' + items.map((p) => p.id).join(','));
  return u.toString();
}
function restorePlan() {
  const code = new URL(location.href).searchParams.get('plan');
  if (!code) return;
  const [count, ids] = code.split(':'),
    n = +count;
  if (!/^[1-6]$/.test(count) || !ids || ids.length > 550) return;
  const items = ids.split(',').map(product);
  const groups = planGroups(D.products);
  if (
    items.length < n ||
    items.length > n + 1 ||
    items.some((p, i) => !p || p.out || !groups[i < n ? 0 : 1].includes(p))
  )
    return toast(ui('Bu masadaki bazı ürünler artık yok.'));
  sizeCount = n;
  shared = items.length > n;
  showPlan(items, n, true);
}
let planItems = [],
  planSize = 0;
function showPlan(items, n, fromLink = false) {
  planItems = items;
  planSize = n;
  const total = items.reduce((s, p) => s + cents(p), 0);

  dialog(
    ui('Masa kartı'),
    '<div class="ticket"><div class="between"><strong>' +
      esc(D.name) +
      '</strong><small>' +
      n +
      ' ' +
      ui('kişi') +
      ' · ' +
      items.length +
      ' ' +
      ui('ürün') +
      '</small></div>' +
      items
        .map((p, i) => {
          return wrap(
            pic(p) +
              '<div class="grow"><small>' +
              (i === n ? ui('Ortaya') : i + 1 + '. ' + ui('kişi')) +
              '</small><b>' +
              lx(p.name) +
              '</b>' +
              energy(p) +
              '</div><b>' +
              money(p.price) +
              '</b>',
            'item',
          );
        })
        .join('') +
      wrap(
        '<b>' + ui('Masa toplamı') + '</b><strong>' + money(total / 100) + '</strong>',
        'between amount',
      ) +
      totalEnergy(items.map(kcal)) +
      (n > 1
        ? '<details><summary>' +
          ui('Kim ne kadar öder?') +
          '</summary>' +
          items
            .slice(0, n)
            .map((p, i) => {
              const sharedCost = items[n] ? cents(items[n]) : 0,
                share = Math.floor(sharedCost / n) + (i < sharedCost % n ? 1 : 0);
              return wrap(
                i + 1 + '. ' + ui('kişi') + ' <b>' + money((cents(p) + share) / 100) + '</b>',
                'between',
              );
            })
            .join('') +
          '<small>' +
          ui('Ortak tabak eşit bölünür.') +
          '</small></details>'
        : '') +
      '<small>' +
      t(13) +
      ' · ' +
      ui('Alerjen bilgileri için ürünlere bakın.') +
      '</small></div>' +
      (!fromLink && routes.length > 1
        ? btn(
            ui('Diğer seçenek') + ' · ' + (route + 1) + '/' + routes.length,
            'route=(route+1)%routes.length;showPlan(routes[route].items,sizeCount)',
            'shuffle',
            'fill',
          )
        : '') +
      wrap(
        btn(ui('Düzenle'), 'openBudget()', 'sliders-horizontal') +
          btn(ui('Bağlantıyı kopyala'), 'sharePlan()', 'link-2'),
        'row planbuttons',
      ) +
      (desk
        ? btn(ui('Tümünü sepete ekle'), 'addPlan()', 'shopping-bag', 'primary fill')
        : btn(ui('Bu masayı sakla'), 'keepPlan()', 'bookmark', 'primary fill')) +
      '<div id="sharebox"></div>',
  );
}
async function sharePlan() {
  const url = planURL(planItems, planSize);
  try {
    await navigator.clipboard.writeText(url);
    toast(ui('Menü bağlantısı kopyalandı. Masa yetkisi paylaşılmaz.'));
  } catch {
    $('#sharebox').innerHTML = field(
      ui('Bağlantı'),
      'link',
      url,
      'text',
      'readonly onclick="this.select()"',
    );
  }
}
function keepPlan() {
  try {
    localStorage.setItem('plan:' + S, planURL(planItems, planSize));
    closeM();
    renderMenu();
    toast(ui('Masa bu cihazda saklandı'));
  } catch {
    toast(ui('Tarayıcı kayda izin vermedi'));
  }
}
function savedLink() {
  try {
    const url = localStorage.getItem('plan:' + S);
    if (url && url.startsWith(location.origin + location.pathname + '?plan='))
      return (
        '<a class="savedPlan" href="?plan=' +
        esc(new URL(url).searchParams.get('plan')) +
        (desk ? '&amp;table=' + encodeURIComponent(desk.id) : '') +
        '">' +
        icon('bookmark', 15) +
        ' ' +
        ui('Sakladığım masa') +
        '</a>'
      );
  } catch {}
  return '';
}
function addPlan() {
  for (const p of planItems) {
    const x = cart.find((c) => c.id === p.id && !c.size);
    if (x) x.qty++;
    else cart.push({ id: p.id, size: '', price: p.price, qty: 1 });
  }
  basket();
}
