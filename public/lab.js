let pollData = null;
function portionBoard() {
  const active = D.products.filter((p) => !p.hidden);
  const groups = [
    ['recipe', 'Reçeteden hesaplanan'],
    ['owner', 'İşletmenin girdiği'],
    ['guide', 'Standart porsiyon tahmini'],
    ['missing', 'Kalori bilgisi yok'],
  ];
  return wrap(
    '<h2>Kalori bilgileri</h2><p>Yayındaki ürünlerinizi kontrol edin. Bir ürünü düzenleyerek kendi porsiyon değerinizi girebilirsiniz.</p>' +
      groups
        .map(([k, title]) =>
          wrap(
            title + '<b>' + active.filter((p) => (kcal(p)?.[3] || 'missing') === k).length + '</b>',
            'item between',
          ),
        )
        .join(''),
    'panel',
  );
}
function results(a) {
  const total = a.counts[0] + a.counts[1];
  return (
    [a.a, a.b]
      .map(
        (s, i) =>
          '<div class="result">' +
          wrap('<b>' + lx(s) + '</b><span>' + a.counts[i] + ' ' + ui('oy') + '</span>', 'between') +
          '<progress value="' +
          a.counts[i] +
          '" max="' +
          (total || 1) +
          '"></progress></div>',
      )
      .join('') +
    '<small>' +
    total +
    ' ' +
    ui('oy') +
    ' · ' +
    (a.active
      ? ui('Oylama açık')
      : a.counts[0] === a.counts[1]
        ? ui('Berabere')
        : ui('Kazanan') + ' ' + lx(a.counts[0] > a.counts[1] ? a.a : a.b)) +
    '</small>'
  );
}
async function lab() {
  const a = (pollData = await api('pulse/' + S));
  if (tab !== 'lab') return;
  $('#page').innerHTML =
    heading('Menü atölyesi', btn('Yenile', 'refreshLab()', 'refresh-cw')) +
    pair(
      portionBoard(),
      wrap(
        '<h2>Bir sonraki ürün</h2><p>İki fikri müşterilerinize sunun. Katılımcılar aynı tarayıcıdan oylarını değiştirebilir.</p>' +
          (a ? results(a) : '') +
          (a?.active
            ? btn(
                'Oylamayı bitir',
                "ask('Oylama kapatılsın mı?',()=>updatePoll({close:" + key(a.id) + '}))',
                'flag',
                'fill',
              )
            : '<form id="ideas" onsubmit="event.preventDefault();updatePoll(obj(this))">' +
              field(
                'İlk fikir',
                'a',
                '',
                'text',
                'maxlength="60" required placeholder="' +
                  (isRestaurant() ? 'Fırın sütlaç' : 'Vişneli cold brew') +
                  '" ',
              ) +
              field(
                'İkinci fikir',
                'b',
                '',
                'text',
                'maxlength="60" required placeholder="' +
                  (isRestaurant() ? 'Ayva tatlısı' : 'Lavantalı latte') +
                  '" ',
              ) +
              btn('Menüde oylamayı başlat', '', 'vote', 'primary') +
              '</form>'),
        'panel',
      ),
    ) +
    '<br>' +
    heading('Ürünler ve porsiyonlar') +
    wrap(
      D.products
        .map((p, i) =>
          wrap(
            pic(p) +
              '<b class="grow">' +
              esc(p.name) +
              '</b>' +
              energy(p, true) +
              btn('', 'edit(' + i + ')', 'pencil', 'bare', 'Düzenle'),
            'item',
          ),
        )
        .join('') || empty('Ürün ekleyerek başlayın.'),
      'panel',
    );
}
async function refreshLab() {
  stats = await api('stats?days=' + days);
  await lab();
}
async function updatePoll(b) {
  await api('ideas', b);
  closeM();
  await lab();
}
function labEntry() {
  const n = D.products.filter((p) => !p.hidden),
    withK = n.filter(kcal).length;
  return (
    '<a class="labEntry" href="#lab">' +
    icon('orbit', 26) +
    '<div class="grow"><b>Menü atölyesi</b><small>' +
    withK +
    '/' +
    n.length +
    ' üründe kalori · ' +
    'Yeni ürün oylaması</small></div>' +
    icon('arrow-right') +
    '</a>'
  );
}
async function getPulse() {
  const a = await api('pulse/' + S);
  if (!$('#pulse')) return;
  if (
    lang !== 'tr' &&
    a &&
    pollData?.id !== a.id &&
    (!Object.hasOwn(dictionary, a.a) || !Object.hasOwn(dictionary, a.b))
  ) {
    pollData = a;
    await changeLanguage(lang, true);
    return;
  }
  pollData = a;
  paintPoll();
}
function paintPoll() {
  const a = pollData,
    el = $('#pulse');
  if (!a || !el) {
    if (el) el.innerHTML = '';
    return;
  }
  let mine = null;
  try {
    mine = JSON.parse(localStorage.getItem('vote:' + a.id));
  } catch {}
  el.innerHTML =
    '<div class="pulse"><b>' +
    icon('vote') +
    (a.active ? ' ' + ui('Sırada ne olsun?') : ' ' + ui('Son oylamanın sonucu')) +
    '</b>' +
    (a.active
      ? wrap(
          [a.a, a.b]
            .map((v, i) =>
              btn(
                lx(v),
                'busy(this,()=>voteFor(' + i + '))',
                mine?.choice === i ? 'check' : '',
                mine?.choice === i ? 'primary' : '',
              ),
            )
            .join(''),
          'row',
        )
      : '') +
    (mine || !a.active
      ? results(a)
      : '<small>' + ui('Menüye girmesini istediğin ürüne oy ver.') + '</small>') +
    '</div>';
}
async function voteFor(choice) {
  const a = pollData,
    key = 'vote:' + a.id;
  let voter;
  try {
    voter = JSON.parse(localStorage.getItem(key))?.voter || uid();
    localStorage.setItem(key, JSON.stringify({ voter }));
  } catch {
    return toast(ui('Oy vermek için cihaz depolaması gerekli.'));
  }
  pollData = await api('vote', { slug: S, id: a.id, choice, voter });
  localStorage.setItem(key, JSON.stringify({ voter, choice }));
  paintPoll();
}
