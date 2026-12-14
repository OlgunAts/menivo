let platformData;
async function platform(data = {}) {
  platformData = await api('platform', data);
  closeM();
  const { cafes, tickets } = platformData;
  app.innerHTML =
    '<div class="dashboard">' +
    wrap(
      logo +
        wrap(
          (me.local
            ? btn('Demo kafe', 'demo(false)', 'coffee') +
              btn('Demo restoran', "demo('restaurant')", 'utensils')
            : '') +
            '<a class="button" href="/api/backup">Yedek indir</a>' +
            btn('Çıkış', 'logout()', 'log-out'),
        ),
      'between',
    ) +
    heading(
      'Platform · ' + cafes.length + ' işletme',
      btn('İşletme ekle', 'createCafe()', 'plus', 'primary'),
    ) +
    wrap(
      cafes
        .map((c, i) =>
          wrap(
            '<div class="grow"><b>' +
              esc(c.name) +
              '</b><small>' +
              esc(c.email) +
              ' · ' +
              esc(c.slug) +
              '</small></div>' +
              (c.blocked ? 'Askıda' : 'Aktif') +
              btn('Düzenle', 'editCafe(' + i + ')', 'pencil'),
            'item',
          ),
        )
        .join(''),
      'panel',
    ) +
    wrap(
      '<h2>Destek talepleri</h2>' +
        tickets
          .map(
            (j) =>
              '<p>' +
              esc(j.slug) +
              ' · ' +
              esc(j.body) +
              '</p>' +
              (j.status === 2
                ? '✓'
                : '<form onsubmit="event.preventDefault();platform({reply:this.elements.reply.value,id:' +
                  j.id +
                  '})">' +
                  field('Yanıt', 'reply', '', 'text', 'required') +
                  btn('Gönder', '', 'send') +
                  '</form>'),
          )
          .join(''),
      'panel',
    ) +
    '</div>';
}
function editCafe(i) {
  let c = platformData.cafes[i];
  dialog(
    esc(c.name),
    '<form onsubmit="event.preventDefault();platform({change:true,blocked:this.elements.blocked.checked,slug:' +
      key(c.slug) +
      '})">' +
      '<p>Askıya alınan işletmenin menüsü ve paneli, yeniden etkinleştirene kadar kapalı kalır.</p>' +
      tick('Askıya al', 'blocked', c.blocked) +
      btn('Kaydet', '', 'save', 'primary') +
      '</form>',
  );
}
function createCafe() {
  dialog(
    'İşletme ekle',
    '<form onsubmit="event.preventDefault();platform({...obj(this),signup:true})">' +
      select('İşletme türü', 'kind', 'Kafe', ['Kafe', 'Restoran']) +
      field('Ad', 'name', '', 'text', 'required') +
      field('Menü adresi', 'slug', '', 'text', 'pattern="[a-z0-9-]{3,40}" required') +
      field('E-posta', 'email', '', 'email', 'required') +
      field('Parola', 'pw', '', 'password', 'minlength="10" required') +
      btn('Oluştur', '', 'plus', 'primary') +
      '</form>',
  );
}
function landing() {
  app.innerHTML =
    '<div class="dashboard">' +
    wrap(logo + '<a class="button" href="/giris">Giriş yap</a>', 'between') +
    '<div class="hero landing"><h1>Bir fotoğrafla başlayan<br> akıllı menünüz.</h1><p>Kafe veya restoranınız için ürünleri Türkçe ekleyin. Menivo menünüzü seçtiğiniz dillere çevirsin. Tek QR kodla paylaşın.</p><a class="button lime" href="/kayit">Menümü oluştur</a></div>' +
    wrap(
      ['Düzenle', 'Paylaş', 'Takip et']
        .map((l, i) =>
          wrap(
            pic({ pic: [0, 'r1', 'r6'][i] }, 'detail') +
              '<h2>' +
              l +
              '</h2><p>' +
              [
                'Ürün açıklamaları için yapay zekâ desteği. Menü çevirisi anahtar gerektirmez.',
                'Masa bazlı karekodlar, garson çağrısı ve siparişler.',
                'En sevilen ürünler ve saatlik ziyaret istatistikleri.',
              ][i] +
              '</p>',
            'panel',
          ),
        )
        .join(''),
      'auto',
    ) +
    '</div>';
}
async function boot() {
  clearInterval(interval);
  app.className = '';
  const path = location.pathname;
  if (path.startsWith('/m/')) return loadMenu();
  me = await api('me');
  U = me.u;
  if (path === '/tanitim' || (path === '/' && !me.local)) return landing();
  if (path === '/giris' || path === '/kayit') return auth(path === '/kayit');
  if (!U && me.local && (path === '/' || path === '/index.html')) {
    await api('login', { demo: 'owner' });
    me = await api('me');
    U = me.u;
    if (!U) {
      auth();
      toast('Oturum açmak için yerel site çerezlerine izin verin.');
      return;
    }
  }
  if (!U) return auth();
  if (U.role === 'root') return platform();
  if (me.closed) {
    app.innerHTML = wrap(
      '<h1>İşletme askıya alındı</h1><p>Platform yöneticinizle iletişime geçin.</p>' +
        btn('Çıkış', 'logout()'),
      'auth',
    );
    return;
  }
  D = me.c.data;
  S = U.slug;
  tab = location.hash.slice(1) || 'home';
  [jobs, stats] = await Promise.all([api('jobs'), isStaff() ? [] : api('stats?days=' + days)]);
  shell();
  interval = setInterval(poll, 10000);
}
window.onhashchange = () => {
  if (U && D) {
    closeM();
    app.className = '';
    tab = location.hash.slice(1) || 'home';
    shell();
    scrollTo(0, 0);
  }
};
boot().catch((e) => {
  app.innerHTML = empty(esc(e.message));
  console.error(e);
});
