const nav = [
  ['home', 'Genel bakış', 'layout-dashboard'],
  ['lab', 'Menü atölyesi', 'orbit'],
  ['products', 'Ürünler', 'package'],
  ['cats', 'Kategoriler', 'layers'],
  ['deals', 'Kampanyalar', 'badge-percent'],
  ['theme', 'Menü tasarımı', 'palette'],
  ['tables', 'Masa ve QR kodlar', 'qr-code'],
  ['orders', 'Servis ve siparişler', 'bell-ring'],
  ['reports', 'İstatistikler', 'chart-no-axes-combined'],
  ['team', 'Personel', 'users'],
  ['account', 'Ayarlar', 'settings-2'],
];
const metric = (k, list = stats) =>
  list.filter((x) => x.k === k && x.d >= 0).reduce((n, x) => n + x.n, 0);
const counts = (k, prop = 'v') => {
  let a = new Map();
  stats.filter((x) => x.d >= 0 && x.k === k).forEach((x) => a.set(x[prop], (a.get(x[prop]) || 0) + x.n));
  return [...a].sort((a, b) => b[1] - a[1]);
};
const activeJobs = () => jobs.filter((j) => j.status < 2 && j.kind !== 'Destek');
const menuUrl = () => '/m/' + S;
const heading = (s, a = '') => wrap('<h1>' + s + '</h1>' + wrap(a), 'between heading');
const newButton = () => btn('Ürün ekle', 'edit()', 'plus', 'primary');
function shell() {
  const links = nav.filter(
    ([k]) => owner() || (!isStaff() && !['team', 'account', 'theme'].includes(k)) || k === 'orders',
  );
  if (!links.some(([k]) => tab === k)) tab = links[0][0];
  const a = links.find(([k]) => k === tab);
  app.innerHTML =
    '<div class="veil" onclick="app.classList.remove(\'open\')"></div><aside>' +
    logo +
    '<nav>' +
    links
      .map(
        ([k, l, i]) =>
          (({ home: 'Çalışma alanı', products: 'Menü yönetimi', tables: 'İşletme', team: 'Yönetim' })[k]
            ? '<small>' +
              { home: 'Çalışma alanı', products: 'Menü yönetimi', tables: 'İşletme', team: 'Yönetim' }[
                k
              ] +
              '</small>'
            : '') +
          '<a href="#' +
          k +
          '" class="' +
          (tab === k ? 'on' : '') +
          '">' +
          icon(i, 19) +
          l +
          (k === 'orders' ? '<em id="counter">' + (activeJobs().length || '') + '</em>' : '') +
          '</a>',
      )
      .join('') +
    '</nav><div class="sidebottom">' +
    (owner()
      ? '<a class="upgrade" href="#account">' +
        icon('crown') +
        esc(me.c.plan) +
        ' paket ' +
        icon('chevron-right', 16) +
        '</a>'
      : '') +
    btn('Çıkış yap', 'logout()', 'log-out', 'bare') +
    '</div></aside><div class="work"><header>' +
    wrap(
      btn('', "app.classList.toggle('open')", 'menu', 'mobile bare', 'Menü') +
        '<b class="shop">' +
        icon('store', 19) +
        esc(D.name) +
        '</b><span class="crumb"> /　' +
        a[1] +
        '</span>',
    ) +
    wrap(
      '<a target="_blank" class="button preview" href="' +
        menuUrl() +
        '">' +
        icon('external-link', 16) +
        '<span>Menüyü gör</span></a>' +
        btn(
          '',
          'location.hash="orders"'.replaceAll('"', '&quot;'),
          'bell',
          'circle ' + (activeJobs().length ? 'dot' : ''),
          'Bildirimler',
        ) +
        btn(esc(D.name.slice(0, 1).toUpperCase()), 'profile()', '', 'avatar', 'Hesabım'),
    ) +
    '</header><section id="page"></section></div>';
  page();
}
function profile() {
  dialog(
    'Hesabım',
    '<p>' +
      esc(U.email) +
      '</p>' +
      wrap(
        btn('Çıkış yap', 'logout()', 'log-out') +
          (me.local
            ? btn('Platform', 'demo(true)', 'shield') +
              (S === 'sofra'
                ? btn('Demo kafe', 'demo(false)', 'coffee')
                : btn('Demo restoran', "demo('restaurant')", 'utensils'))
            : '') +
          btn('Parolayı değiştir', 'password()', 'key-round'),
      ),
  );
}
function password() {
  dialog(
    'Parolayı değiştir',
    '<form onsubmit="event.preventDefault();api(\'password\',obj(this)).then(logout)">' +
      field('Geçerli parola', 'old', '', 'password', 'required') +
      field('Yeni parola', 'pw', '', 'password', 'minlength="10" required') +
      btn('Kaydet', '', 'check', 'primary') +
      '</form>',
  );
}
function page() {
  if (tab === 'lab') {
    $('#page').innerHTML = empty('Menü atölyesi açılıyor…');
    lab();
    return;
  }
  $('#page').innerHTML = { home, products, cats, deals, theme, tables, orders, reports, team, account }[
    tab
  ]();
  if (tab === 'theme') paint();
}
function home() {
  const items = D.products.filter((p) => !p.hidden);
  return (
    wrap(
      '<div><div class="eyebrow">' +
        icon('sparkles', 16) +
        ' MENİVO ASİSTAN</div><h1>Menünüzü yapay zekâyla oluşturun</h1><p>Bir fotoğraf ve birkaç kelime yeter. Açıklamayı Menivo yazsın.</p>' +
        wrap(
          btn('Ürün ekle', 'edit()', 'plus', 'lime') +
            btn('Menü aktar', 'importMenu()', 'scan-line', 'ghost'),
        ) +
        '</div>',
      'hero',
    ) +
    wrap('<h1>Genel bakış</h1>' + period(), 'between heading') +
    wrap(
      [
        ['Menü görüntüleme', metric('open'), 'eye', 'green'],
        ['Ürün görüntüleme', metric('product'), 'mouse-pointer-click', 'violet'],
        ['Yayındaki ürün', items.length, 'package', 'orange'],
        ['Aktif talepler', activeJobs().length, 'bell-ring', 'blue'],
      ]
        .map(([l, n, i, c], j) => {
          const prev = stats
            .filter((x) => x.k === (j ? 'product' : 'open') && x.d < 0)
            .reduce((a, x) => a + x.n, 0);
          return (
            '<a href="#' +
            ['reports', 'reports', 'products', 'orders'][j] +
            '" class="panel stat">' +
            wrap('<span class="ico ' + c + '">' + icon(i, 20) + '</span>' + l) +
            '<strong>' +
            n +
            '</strong><small>' +
            (j < 2
              ? prev
                ? '<b>' +
                  (n >= prev ? '↗ ' : '↘ ') +
                  '%' +
                  Math.abs(Math.round(((n - prev) * 100) / prev)) +
                  '</b> önceki döneme göre'
                : 'Son ' + days + ' günde'
              : j === 2
                ? D.cats.length + ' kategoride'
                : jobs.filter((x) => x.status === 2 && x.kind !== 'Destek').length +
                  ' tamamlandı · son 24 saatte') +
            '</small></a>'
          );
        })
        .join(''),
      'four',
    ) +
    labEntry() +
    wrap(chart() + topProducts(), 'charts') +
    (S === 'luna' && me.local
      ? '<p class="foot">Demo işletme · İlk haftanın grafiğinde örnek ziyaretler bulunur.</p>'
      : '')
  );
}
const period = () =>
  '<select aria-label="Dönem" onchange="days=+this.value;refreshStats()"><option value="7">Son 7 gün</option><option value="30" ' +
  (days === 30 ? 'selected' : '') +
  '>Son 30 gün</option></select>';
async function refreshStats() {
  stats = await api('stats?days=' + days);
  if (tab === 'home' || tab === 'reports') page();
}
function chart() {
  const points = Array.from({ length: days }, (_, i) =>
    metric(
      'open',
      stats.filter((a) => a.d === i),
    ),
  );
  const max = Math.max(4, Math.ceil(Math.max(...points) / 4) * 4);
  const coords = points.map((v, i) => [(i * 470) / (days - 1) + 32, 192 - (168 * v) / max]);
  let line = 'M' + coords[0];
  coords.slice(1).forEach(([x, y], i) => {
    let [a, b] = coords[i],
      m = (x + a) / 2;
    line += ' C' + m + ' ' + b + ' ' + m + ' ' + y + ' ' + x + ' ' + y;
  });
  return (
    '<div class="panel">' +
    wrap(
      '<h2>Menü ziyaretleri</h2><a class="more" href="#reports">Detaylar ' +
        icon('arrow-up-right', 15) +
        '</a>',
      'between',
    ) +
    '<svg class="chart" viewBox="0 0 528 228"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#71cf98" stop-opacity=".48"/><stop offset="100%" stop-color="#71cf98" stop-opacity=".02"/></linearGradient></defs>' +
    [0, 1, 2, 3, 4]
      .map(
        (i) =>
          '<path d="M32 ' +
          (24 + 42 * i) +
          'h470" stroke="#e3eae6" stroke-dasharray="4 4"/><text x="0" y="' +
          (28 + 42 * i) +
          '">' +
          (max * (4 - i)) / 4 +
          '</text>',
      )
      .join('') +
    '<path d="' +
    line +
    'V192H32Z" fill="url(#area)"/><path d="' +
    line +
    '" stroke="#188561" stroke-width="3" fill="none"/>' +
    coords
      .map(
        ([x, y], i) =>
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="4" fill="white" stroke="#188561" stroke-width="2"><title>' +
          points[i] +
          ' ziyaret</title></circle>' +
          (days === 7 || i % 5 === 0
            ? '<text text-anchor="middle" x="' +
              x +
              '" y="217">' +
              new Date(Date.now() - (days - 1 - i) * 86400000).toLocaleDateString('tr-TR', {
                day: 'numeric',
                month: 'short',
              }) +
              '</text>'
            : ''),
      )
      .join('') +
    '</svg></div>'
  );
}
function topProducts() {
  return (
    '<div class="panel">' +
    wrap(
      '<h2>Popüler ürünler</h2><a class="more" href="#products">Tümü ' +
        icon('arrow-right', 15) +
        '</a>',
      'between',
    ) +
    (counts('product')
      .filter(([k]) => product(k))
      .slice(0, 4)
      .map(([k, n]) => {
        let p = product(k);
        return wrap(
          pic(p) +
            '<div class="grow"><b>' +
            esc(p.name) +
            '</b><small>' +
            esc(p.cat) +
            '</small></div>' +
            icon('eye', 15) +
            ' ' +
            n,
          'item',
        );
      })
      .join('') || empty('Görüntülenen ürünler burada görünür.')) +
    '</div>'
  );
}
function reports() {
  const block = (l, a) =>
    wrap(
      '<h2>' +
        l +
        '</h2>' +
        (a
          .slice(0, 10)
          .map(([k, v]) => wrap('<b>' + esc(k) + '</b>' + v, 'item between'))
          .join('') || empty('Henüz veri yok')),
      'panel',
    );
  const cats = new Map();
  for (let [id, v] of counts('product')) {
    let c = product(id)?.cat;
    if (c) cats.set(c, (cats.get(c) || 0) + v);
  }
  return (
    heading('İstatistikler', period()) +
    wrap(chart() + topProducts(), 'charts') +
    pair(
      block('Aranan kelimeler', counts('search')),
      block(
        'Yoğun saatler',
        counts('open', 'h').map(([h, v]) => [h + '.00', v]),
      ),
      block('Kategori görüntülemeleri', [...cats]),
      block(
        'Günlük ziyaretler',
        counts('open', 'd').map(([d, v]) => [date(Date.now() - (days - 1 - d) * 86400000), v]),
      ),
    )
  );
}
function orders() {
  const list = jobs.filter((j) => j.kind !== 'Destek' && (!window.kitchen || j.kind === 'Sipariş'));
  return (
    heading(
      window.kitchen ? 'Mutfak ekranı' : 'Servis ve siparişler',
      btn(
        window.kitchen ? 'Tüm talepler' : 'Mutfak',
        'window.kitchen=!window.kitchen;page()',
        'chef-hat',
      ),
    ) +
    wrap(
      list
        .map((j) =>
          wrap(
            wrap('<b>' + esc(j.desk) + ' · ' + esc(j.kind) + '</b>' + time(j.t), 'between') +
              '<p style="white-space:pre-line">' +
              esc(j.body) +
              '</p>' +
              (j.status === 2
                ? '✓ Tamamlandı'
                : btn(
                    j.status ? 'Tamamla' : 'İlgileniyorum',
                    'job(' + j.id + ',' + j.status + ')',
                    'check',
                    'primary',
                  )),
            'panel',
          ),
        )
        .join('') || empty('Bekleyen talep yok. Yeni talepler otomatik gelir.'),
      'pair',
    )
  );
}
async function job(id, status) {
  await api('job', { id, status });
  await poll();
}
async function poll() {
  const next = await api('jobs');
  if (next.some((x) => !jobs.some((j) => j.id === x.id))) toast('Yeni servis bildirimi');
  jobs = next;
  if ($('#counter')) $('#counter').textContent = activeJobs().length || '';
  if (tab === 'orders') page();
  if (tab === 'home' && !modal.open) await refreshStats();
}
function tables() {
  return (
    heading('Masa ve QR kodlar', owner() ? btn('Masa ekle', 'tableForm()', 'plus', 'primary') : '') +
    (me.local
      ? '<p>Yerel önizleme · Telefonda kullanım için sunucuya herkese açık HTTPS adresi tanımlayın.</p>'
      : '') +
    wrap(
      [{ name: 'Genel menü', id: '' }, ...D.tables]
        .map((t) => {
          const link = menuUrl() + (t.id ? '?table=' + t.id : ''),
            src = '/api/qr?t=' + t.id;
          return wrap(
            '<h2>' +
              esc(t.name) +
              '</h2><img width="156" src="' +
              src +
              '">' +
              wrap(
                '<a class="button" target="_blank" href="' +
                  link +
                  '">Aç</a><a class="button" download="' +
                  esc(t.name) +
                  '.png" href="' +
                  src +
                  '">' +
                  icon('download') +
                  ' PNG</a>' +
                  (owner() && t.id
                    ? btn(
                        '',
                        "ask('Masa silinsin mi?',()=>save('Masa silindi',d=>d.tables=d.tables.filter(t=>t.id!==" +
                          key(t.id) +
                          ')))',
                        'trash-2',
                        'bare',
                        'Sil',
                      )
                    : ''),
                'center row',
              ),
            'panel centerText',
          );
        })
        .join(''),
      'auto',
    )
  );
}
function tableForm() {
  dialog(
    'Masa ekle',
    '<form onsubmit="event.preventDefault();save(\'Masa eklendi\',d=>d.tables.push({id:uid(),name:this.elements.desk.value}))">' +
      field('Masa adı', 'desk', 'Masa ' + (D.tables.length + 1), 'text', 'required') +
      btn('Oluştur', '', 'plus', 'primary') +
      '</form>',
  );
}
function team() {
  return (
    heading('Personel') +
    pair(
      wrap(
        me.team
          .map((t) =>
            wrap(
              '<div>' +
                esc(t.email) +
                '<small>' +
                { owner: 'İşletme sahibi', editor: 'Editör', staff: 'Servis' }[t.role] +
                '</small></div>' +
                (t.role === 'owner'
                  ? ''
                  : btn(
                      '',
                      "ask('Erişim kaldırılsın mı?',()=>member({remove:true,email:" +
                        key(t.email) +
                        '}))',
                      'trash-2',
                      'bare',
                      'Kaldır',
                    )),
              'item between',
            ),
          )
          .join(''),
        'panel',
      ),
      wrap(
        '<h2>Hesap oluştur</h2><form onsubmit="event.preventDefault();member(obj(this))">' +
          field('E-posta', 'email', '', 'email', 'required') +
          field('İlk parola', 'pw', '', 'password', 'required minlength="10"') +
          '<label>Yetki<select name="role"><option value="staff">Servis ve mutfak</option><option value="editor">Menü editörü ve servis</option></select></label>' +
          btn('Personel ekle', '', 'user-plus', 'primary') +
          '</form>',
        'panel',
      ),
    )
  );
}
async function member(b) {
  await api('team', b);
  closeM();
  await boot();
}
function billing() {
  return wrap(
    '<h2>Paketler · 30 gün</h2>' +
      Object.entries(me.plans)
        .map(([plan, v]) =>
          wrap(
            '<b>' +
              esc(plan) +
              ' · ' +
              money(v) +
              '</b>' +
              (me.pay ? btn('Satın al', 'checkout(' + key(plan) + ')', 'credit-card') : ' '),
            'item between',
          ),
        )
        .join('') +
      (!me.pay ? '<p>Çevrimiçi ödeme yapılandırılmadı.</p>' : ''),
    'panel',
  );
}
async function checkout(plan) {
  location.href = (await api('checkout', { plan })).url;
}
function account() {
  return (
    heading('Ayarlar') +
    languageSettings() +
    pair(
      wrap(
        '<h2>İşletme bilgileri</h2><form onsubmit="event.preventDefault();save(\'Bilgiler güncellendi\',d=>Object.assign(d,obj(this)))">' +
          select('İşletme türü', 'kind', D.kind || 'Kafe', ['Kafe', 'Restoran']) +
          '<small>Tür değişikliği mevcut ürün ve kategorilerinizi korur.</small>' +
          field('İşletme adı', 'name', D.name, 'text', 'required') +
          field('Adres', 'address', D.address) +
          field('Çalışma saatleri', 'hours', D.hours) +
          field('WhatsApp · ülke kodu dahil', 'phone', D.phone, 'tel', 'pattern="[0-9]+"') +
          field('Instagram kullanıcı adı', 'instagram', D.instagram) +
          btn('Kaydet', '', 'save', 'primary') +
          '</form>',
        'panel',
      ),
      wrap(
        wrap('<h2>' + esc(me.c.plan) + ' · ' + date(me.c.until) + ' tarihine kadar</h2>', 'panel') +
          billing(),
        'stack',
      ),
      wrap(
        '<h2>Değişiklik geçmişi</h2><p>Geri yükleme, menüyü seçilen işlemden önceki haline getirir.</p>' +
          me.history
            .map((h) =>
              wrap(
                '<div>' +
                  esc(h.label) +
                  '<small>' +
                  esc(h.email) +
                  ' · ' +
                  date(h.t) +
                  ' ' +
                  time(h.t) +
                  '</small></div>' +
                  btn(
                    '',
                    "ask('Geri yüklensin mi?',()=>save('Geri yüklendi',()=>{}," + h.id + '))',
                    'undo-2',
                    'bare',
                    'Geri yükle',
                  ),
                'item between',
              ),
            )
            .join(''),
        'panel',
      ),
      wrap(
        '<h2>Destek</h2><form onsubmit="event.preventDefault();api(\'support\',obj(this)).then(boot)">' +
          field('Mesaj', 'msg', '', 'area', 'required') +
          btn('Gönder', '', 'send', 'primary') +
          '</form>' +
          jobs
            .filter((j) => j.kind === 'Destek')
            .map((j) => '<p>' + esc(j.body) + '</p>')
            .join(''),
        'panel',
      ),
    )
  );
}
