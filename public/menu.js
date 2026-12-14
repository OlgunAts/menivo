const themes = {
  Orman: ['#124537', '#f5f7ee'],
  Kahve: ['#673f2e', '#faf4ea'],
  Minimal: ['#24262b', '#ffffff'],
  Lüks: ['#ac7d32', '#fff8eb'],
  Modern: ['#5f4ac6', '#f6f4ff'],
  Neon: ['#af2577', '#fff3fa'],
};
function theme() {
  return (
    heading('Menü tasarımı') +
    wrap(
      wrap(
        '<form id="theme" oninput="paint()" onsubmit="event.preventDefault();saveTheme(this)">' +
          select(
            'Tema',
            'theme',
            D.theme,
            Object.keys(themes),
            'onchange="this.form.elements.accent.value=themes[this.value][0];paint()"',
          ) +
          field('Vurgu rengi', 'accent', D.accent || themes[D.theme][0], 'color') +
          select('Yazı tipi', 'font', D.font, ['Manrope', 'Georgia', 'Arial']) +
          select('Düzen', 'layout', D.layout, ['grid', 'list']) +
          field('Logo', 'logo', '', 'file', 'accept="image/*"') +
          field('Kapak fotoğrafı', 'cover', '', 'file', 'accept="image/*"') +
          tick('Koyu tema', 'dark', D.dark) +
          tick('Yüklenen görselleri kaldır', 'reset', false) +
          btn('Tasarımı kaydet', '', 'save', 'primary') +
          '</form>',
        'panel',
      ) + '<div class="phone" id="phone"></div>',
      'pair',
    )
  );
}
function paint() {
  const f = $('#theme'),
    a = obj(f),
    d = { ...D, ...a, dark: !!a.dark, logo: D.logo, cover: D.cover };
  for (let k of ['logo', 'cover'])
    if (a[k].size) d[k] = URL.createObjectURL(a[k]);
    else if (a.reset) d[k] = '';
  $('#phone').className = 'phone cafe ' + (d.dark ? 'dark' : '');
  $('#phone').style = themeStyle(d);
  $('#phone').innerHTML =
    cafeHead(d) +
    '<h2>' +
    esc(d.cats[0]) +
    '</h2>' +
    wrap(
      d.products
        .slice(0, 4)
        .map((p) => card(p, true))
        .join(''),
      'cards ' + a.layout,
    );
}
async function saveTheme(f) {
  const a = obj(f);
  for (const k of ['logo', 'cover']) a[k] = a[k].size ? await upload(a[k]) : a.reset ? '' : D[k];
  a.dark = !!a.dark;
  delete a.reset;
  await save('Tasarım güncellendi', (d) => Object.assign(d, a));
}
const themeStyle = (d) =>
  '--accent:' +
  (/^#[a-f0-9]{6}$/i.test(d.accent) ? d.accent : themes[d.theme][0]) +
  ';--paper:' +
  themes[d.theme][1] +
  ';font-family:' +
  (['Georgia', 'Arial'].includes(d.font) ? d.font : 'Manrope') +
  ',sans-serif';
const words = {
  tr: [
    'Tümü',
    'Ürün ara',
    'Favoriler',
    'Menü asistanı',
    'Garson',
    'Hesap',
    'Ekle',
    'Tükendi',
    'İçindekiler',
    'Alerjenler',
    'Sepet',
    'Siparişi gönder',
    'Öner',
    'Standart',
    'Yanında iyi gider',
    'Gönderildi',
    'Öne çıkanlar',
    'Sonuç yok',
    'Servis',
    'Tercihinizi yazın',
  ],
  en: [
    'All',
    'Search',
    'Favorites',
    'Menu assistant',
    'Waiter',
    'Bill',
    'Add',
    'Sold out',
    'Ingredients',
    'Allergens',
    'Cart',
    'Send order',
    'Suggest',
    'Standard',
    'Pairs well with',
    'Sent',
    'Featured',
    'No results',
    'Service',
    'Your preferences',
  ],
  de: [
    'Alle',
    'Suche',
    'Favoriten',
    'Menüassistent',
    'Kellner',
    'Rechnung',
    'Hinzufügen',
    'Ausverkauft',
    'Zutaten',
    'Allergene',
    'Warenkorb',
    'Bestellen',
    'Empfehlen',
    'Standard',
    'Dazu passt',
    'Gesendet',
    'Empfohlen',
    'Keine Treffer',
    'Service',
    'Ihre Wünsche',
  ],
  ru: [
    'Все',
    'Поиск',
    'Избранное',
    'Помощник',
    'Официант',
    'Счёт',
    'Добавить',
    'Нет',
    'Состав',
    'Аллергены',
    'Корзина',
    'Заказать',
    'Подобрать',
    'Стандарт',
    'Вместе с',
    'Отправлено',
    'Популярное',
    'Нет результатов',
    'Сервис',
    'Ваши пожелания',
  ],
  ar: [
    'الكل',
    'بحث',
    'المفضلة',
    'مساعد القائمة',
    'النادل',
    'الحساب',
    'أضف',
    'نفد',
    'المكونات',
    'الحساسية',
    'السلة',
    'إرسال الطلب',
    'اقتراح',
    'عادي',
    'يناسب',
    'تم الإرسال',
    'مميز',
    'لا نتائج',
    'الخدمة',
    'تفضيلاتك',
  ],
};
let lang = 'tr',
  desk,
  cat = '',
  query = '',
  favorites = [],
  cart = [],
  dark,
  searchTimer,
  kitchenNote = '',
  menuRev;
const t = (i) => words[lang][i],
  desc = (p) => esc(p[lang] || trText(p.desc)),
  eventLog = (k, v) => api('event', { slug: S, k, v });
function deskLabel() {
  return esc(
    (desk?.name || '').replace(
      /^Masa(?=\s+\d+$)/i,
      wordsPlus('Masa', 'Table', 'Tisch', 'Стол', 'طاولة'),
    ),
  );
}
function cafeHead(d) {
  return (
    '<div class="cafehead">' +
    (d.cover ? '<img class="cover" src="' + esc(d.cover) + '">' : '') +
    (d.logo
      ? '<img width="60" height="60" src="' + esc(d.logo) + '">'
      : '<span>' + icon(d.kind === 'Restoran' ? 'utensils' : 'coffee', 30) + '</span>') +
    '<div><h1>' +
    esc(d.name) +
    '</h1><div class="row">' +
    icon('clock', 15) +
    '<bdi dir="ltr">' +
    esc(d.hours) +
    '</bdi>' +
    (desk ? '<bdi class="tableName">' + deskLabel() + '</bdi>' : '') +
    '</div></div></div>'
  );
}
function card(p, preview = false) {
  return (
    '<article ' +
    (!preview
      ? 'onclick="detail(' +
        key(p.id) +
        ')" tabindex="0" onkeydown="if(event.key===\'Enter\')this.click()"'
      : '') +
    '>' +
    pic(p, 'food') +
    (!preview
      ? btn(
          '',
          'event.stopPropagation();favorite(' + key(p.id) + ')',
          'heart',
          'fav ' + (favorites.includes(p.id) ? 'liked' : ''),
          t(2),
        )
      : '') +
    '<section><b>' +
    lx(p.name) +
    '</b>' +
    energy(p) +
    '<p>' +
    desc(p) +
    '</p>' +
    wrap(
      '<strong>' + money(p.price) + '</strong>' + (p.out ? t(7) : icon('circle-plus', 23)),
      'between',
    ) +
    '</section></article>'
  );
}
async function loadMenu() {
  S = location.pathname.split('/')[2];
  const table = new URLSearchParams(location.search).get('table') || '';
  const get = () => api('menu/' + encodeURIComponent(S) + '?table=' + encodeURIComponent(table));
  const a = await get();
  D = a.d;
  desk = a.desk;
  menuRev = a.rev;
  dark = D.dark;
  try {
    favorites = JSON.parse(localStorage.getItem('fav' + S) || '[]');
  } catch {
    favorites = [];
  }
  document.title = D.name + ' · Menivo';
  eventLog('open');
  renderMenu();
  let saved;
  try {
    saved = localStorage.getItem('language:' + S);
  } catch {}
  if (saved && saved !== 'tr') await changeLanguage(saved);
  restorePlan();
  interval = setInterval(async () => {
    const a = await get();
    if (menuRev === a.rev) getPulse();
    if (menuRev !== a.rev) {
      D = a.d;
      desk = a.desk;
      menuRev = a.rev;
      closeM();
      cat = '';
      cart = [];
      kitchenNote = '';
      await changeLanguage(lang, true);
      toast(ui('Menü güncellendi'));
    }
  }, 20000);
}
function renderMenu() {
  document.documentElement.lang = lang;
  document.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.body.className = 'cafe ' + (dark ? 'dark' : '');
  document.body.style = themeStyle(D);
  app.innerHTML =
    '<div class="menu">' +
    wrap(
      (menuLangs().length > 1
        ? '<select id="menuLanguage" aria-label="' +
          ui('Dil') +
          '" onchange="changeLanguage(this.value)">' +
          menuLangs()
            .map(
              (k) =>
                '<option value="' +
                k +
                '" ' +
                (lang === k ? 'selected' : '') +
                '>' +
                localeNames[k] +
                '</option>',
            )
            .join('') +
          '</select>'
        : '') +
        wrap(
          btn('', 'dark=!dark;renderMenu()', dark ? 'sun' : 'moon', 'circle', ui('Tema')) +
            btn('', "choose('*')", 'heart', 'circle', t(2)) +
            btn('<span>' + t(3) + '</span>', 'assistant()', 'sparkles', 'primary assistantBtn', t(3)),
        ),
      'between menuBar',
    ) +
    '<div id="translateStatus" role="status"></div>' +
    cafeHead(D) +
    (planGroups(D.products)[0].length ? launchBudget() : '') +
    savedLink() +
    D.campaigns
      .map((c) =>
        wrap(
          icon('badge-percent', 24) +
            '<div><b>' +
            lx(c.title) +
            '</b><div>' +
            lx(c.info) +
            '</div></div>',
          'promo row',
        ),
      )
      .join('') +
    '<div class="menutools"><input type="search" placeholder="' +
    t(1) +
    '…" value="' +
    esc(query) +
    '" oninput="searchMenu(this.value)"><div id="chips" class="row"></div></div><div id="firstGroup"></div><div id="pulse"></div><div id="food"></div>' +
    wrap(
      esc(D.address) +
        (D.phone
          ? '<a target="_blank" href="https://wa.me/' + encodeURIComponent(D.phone) + '">WhatsApp</a>'
          : '') +
        (D.instagram
          ? '<a target="_blank" href="https://instagram.com/' +
            encodeURIComponent(D.instagram) +
            '">Instagram</a>'
          : ''),
      'center row',
    ) +
    '<small class="centerText">Menivo</small></div><div id="bar"></div>';
  choose(cat);
  bar();
  getPulse();
}
function guestSearchText(p) {
  const values = [p.name, p.desc, p.tags, p.cat, p.ingredients];
  return [...values, ...values.map(trText), p[lang]].join(' ');
}
function searchMenu(v) {
  query = v;
  choose(cat);
  clearTimeout(searchTimer);
  if (v.trim()) searchTimer = setTimeout(() => eventLog('search', v), 850);
}
function choose(c) {
  cat = c;
  $('#chips').innerHTML =
    ['', ...D.cats]
      .map((k) => btn(lx(k || t(0)), 'choose(' + key(k) + ')', '', c === k ? 'primary' : ''))
      .join('') + (cat === '*' ? btn(t(2), "choose('')", 'heart', 'primary') : '');
  const current = $('#chips .primary');
  if (current) {
    const box = $('#chips'),
      x = current.getBoundingClientRect(),
      b = box.getBoundingClientRect();
    if (x.right > b.right || x.left < b.left)
      box.scrollLeft += x.left - b.left - (b.width - x.width) / 2;
  }
  const list = D.products.filter(
    (p) =>
      (!c || p.cat === c || (c === '*' && favorites.includes(p.id))) &&
      lower(guestSearchText(p)).includes(lower(query)),
  );
  const group = (title, a) =>
    a.length
      ? '<h2>' + lx(title) + '</h2>' + wrap(a.map((p) => card(p)).join(''), 'cards ' + D.layout)
      : '';
  $('#firstGroup').innerHTML =
    !c && !query
      ? group(
          t(16),
          list.filter((p) => p.featured && !p.out),
        )
      : '';
  $('#pulse').hidden = !!c || !!query;
  $('#food').innerHTML =
    (c === '*'
      ? group(t(2), list)
      : D.cats
          .map((k) =>
            group(
              k,
              list.filter((p) => p.cat === k),
            ),
          )
          .join('')) || empty(t(17));
}
function favorite(id) {
  favorites = favorites.includes(id) ? favorites.filter((k) => k !== id) : [...favorites, id];
  localStorage.setItem('fav' + S, JSON.stringify(favorites));
  choose(cat);
}
function detail(id) {
  const p = product(id);
  if (!p) return;
  eventLog('product', id);
  const pairs = D.products
    .filter((x) => x.id !== id && !x.out && isDrink(x) !== isDrink(p))
    .sort((a, b) => a.price - b.price)
    .slice(0, 2);
  const variants = [
    ['', p.price],
    ...(p.variants ? p.variants.split(',').map((x) => x.trim().split(':')) : []),
  ];
  dialog(
    lx(p.name),
    pic(p, 'detail') +
      energy(p, true) +
      '<p>' +
      desc(p) +
      '</p>' +
      wrap(lx(p.tags || '') + ' ' + lx(p.diet || ''), 'more') +
      (p.verified
        ? '<p><b>' +
          t(8) +
          '</b> · ' +
          lx(p.ingredients) +
          '</p><p><b>' +
          t(9) +
          '</b> · ' +
          lx(p.allergens || '—') +
          '</p>' +
          (lang === 'tr'
            ? ''
            : '<div class="original"><small>' +
              ui('Otomatik çeviri') +
              ' · ' +
              ui('Alerjen ve özel beslenme için lütfen personele danışın.') +
              '</small><details><summary>Türkçe</summary><p dir="ltr" lang="tr">' +
              esc(p.ingredients) +
              '<br>Alerjenler · ' +
              esc(p.allergens || '—') +
              '</p></details></div>') +
          (p.nutrition && !p.energyOff && !p.manualEnergy
            ? '<p>' + nutrition(p.nutrition).split(' · ').slice(1).join(' · ') + ' · ' + t(13) + '</p>'
            : '')
        : '') +
      variants
        .map(([size, price]) =>
          wrap(
            '<b>' +
              (size ? lx(size) : t(13)) +
              ' · ' +
              money(price) +
              '</b>' +
              (!p.out && desk
                ? btn(
                    t(6),
                    'addCart(' + key(id) + ',' + key(size) + ',' + Number(price) + ')',
                    'plus',
                    'primary',
                  )
                : p.out
                  ? t(7)
                  : ''),
            'item between',
          ),
        )
        .join('') +
      portionTool(p) +
      (pairs.length
        ? '<h3>' +
          t(14) +
          '</h3>' +
          wrap(pairs.map((x) => btn(lx(x.name), 'detail(' + key(x.id) + ')')).join(''))
        : ''),
  );
}
function bar() {
  if (desk)
    $('#bar').innerHTML = wrap(
      btn(t(18), 'service()', 'bell-ring') +
        btn(
          t(10) + ' (' + cart.reduce((s, p) => s + p.qty, 0) + ')',
          'basket()',
          'shopping-bag',
          'primary',
        ),
      'dock row',
    );
}
function service() {
  dialog(
    deskLabel(),
    wrap(btn(t(4), "sendJob('Garson')", 'bell-ring') + btn(t(5), "sendJob('Hesap')", 'receipt')),
  );
}
async function sendJob(kind) {
  await api('service', {
    kind,
    slug: S,
    table: desk.id,
    items: cart,
    note: kind === 'Sipariş' ? kitchenNote : '',
  });
  if (kind === 'Sipariş') {
    cart = [];
    kitchenNote = '';
  }
  closeM();
  bar();
  toast(t(15));
}
function addCart(id, size, price) {
  const p = cart.find((p) => p.id === id && p.size === size);
  if (p) p.qty++;
  else cart.push({ id, qty: 1, size, price });
  closeM();
  bar();
  toast(t(10) + ' ✓');
}
function basket() {
  cart = cart.filter((p) => p.qty > 0);
  bar();
  dialog(
    t(10),
    cart
      .map((p, i) =>
        wrap(
          '<div class="grow">' +
            lx(product(p.id).name) +
            ' ' +
            lx(p.size) +
            '<br>' +
            money(p.qty * p.price) +
            '</div>' +
            btn('', 'cart[' + i + '].qty--;basket()', 'minus', 'bare', '−') +
            p.qty +
            btn('', 'cart[' + i + '].qty++;basket()', 'plus', 'bare', '+'),
          'item',
        ),
      )
      .join('') +
      (cart.length
        ? (isRestaurant()
            ? field(
                ui('Mutfak notu (isteğe bağlı)'),
                'kitchenNote',
                kitchenNote,
                'text',
                'maxlength="160" oninput="kitchenNote=this.value"',
              )
            : '') +
          totalEnergy(cart.flatMap((x) => Array(x.qty).fill(x.size ? null : kcal(product(x.id))))) +
          btn(
            t(11) + ' · ' + money(cart.reduce((s, x) => s + x.price * x.qty, 0)),
            "busy(this,()=>sendJob('Sipariş'))",
            'send',
            'primary fill',
          )
        : empty(t(17))),
  );
}
function assistant() {
  dialog(
    t(3),
    '<form onsubmit="event.preventDefault();busy(this.querySelector(\'button\'),suggest)">' +
      field(
        t(19),
        'wish',
        '',
        'text',
        'id="wish" required placeholder="' +
          (isRestaurant()
            ? wordsPlus(
                '400 TL altında köfte',
                'Meatballs under 400 TL',
                'Köfte unter 400 TL',
                'Кёфте до 400 TL',
                'كفتة بأقل من 400 ليرة',
              )
            : wordsPlus(
                '200 TL altında soğuk kahve',
                'Coffee under 200 TL',
                'Kaffee unter 200 TL',
                'Кофе до 200 TL',
                'قهوة بأقل من 200 ليرة',
              )) +
          '"',
      ) +
      btn(t(12), '', 'sparkles', 'primary') +
      '</form><div id="suggestions"></div>',
  );
}
async function suggest() {
  const q = lower($('#wish').value),
    limit = Number(q.match(/\d+/)?.[0]) || Infinity;
  let list = D.products.filter((p) => !p.out && p.price <= limit);
  const sensitive =
    /aler|allerg|gluten|lakto|vegan|diyet|intoler|süt[s ]üz|nut.free|аллер|глютен|حساس|غلوتين/.test(q);
  if (sensitive) {
    $('#suggestions').innerHTML = empty(ui('Alerjen ve özel beslenme için lütfen personele danışın.'));
    return;
  }
  const result = await api('suggest', { slug: S, query: q }).catch(() => null);
  if (result) list = list.filter((p) => result.ids.includes(p.id));
  else {
    const terms = q
      .replace(/[0-9]/g, '')
      .split(/\s+/)
      .filter(
        (w) =>
          w.length > 2 &&
          ![
            'under',
            'unter',
            'بأقل',
            'altında',
            'altinda',
            'bir',
            'istiyorum',
            'olan',
            'daha',
            'kadar',
          ].includes(w),
      );
    const score = (p) => terms.reduce((s, w) => s + Number(lower(guestSearchText(p)).includes(w)), 0);
    list = list.filter((p) => !terms.length || score(p)).sort((a, b) => score(b) - score(a));
  }
  $('#suggestions').innerHTML =
    list
      .slice(0, 3)
      .map((p) =>
        wrap(
          pic(p) +
            '<b class="grow">' +
            lx(p.name) +
            '</b>' +
            btn(money(p.price), 'detail(' + key(p.id) + ')'),
          'item',
        ),
      )
      .join('') || empty(t(17));
}
