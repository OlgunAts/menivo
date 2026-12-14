const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s)),
  app = $('#app'),
  modal = $('#modal');
let me = {},
  D,
  U,
  S,
  stats = [],
  jobs = [],
  tab = '',
  days = 7,
  interval,
  toastTimeout;
const esc = (x) =>
    String(x ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    ),
  key = (x) => esc(JSON.stringify(String(x))),
  uid = () => crypto.randomUUID(),
  lower = (x) =>
    String(x || '')
      .toLocaleLowerCase('tr')
      .replaceAll('ı', 'i'),
  money = (n) => Number(n).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' ₺',
  date = (t) => new Date(t).toLocaleDateString('tr-TR'),
  time = (t) => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
  obj = (f) => Object.fromEntries(new FormData(f)),
  today = () => new Date(Date.now() + 10800000).toISOString().slice(0, 10);
const icon = (n, w = 18) =>
  n ? '<i aria-hidden="true" style="--icon:url(/i/' + n + '.svg);--w:' + w + 'px"></i>' : '';
const btn = (text, action = '', ic = '', cls = '', title = '') =>
  '<button type="' +
  (action ? 'button' : 'submit') +
  '" class="' +
  cls +
  '" ' +
  (title ? 'aria-label="' + esc(title) + '" title="' + esc(title) + '"' : '') +
  ' onclick="' +
  action +
  '">' +
  icon(ic) +
  text +
  '</button>';
const logo = '<a class="logo" href="/"><img width="36" src="/brand.svg">menivo</a>';
const field = (label, n, v = '', type = 'text', a = '') =>
  '<label>' +
  label +
  (type === 'area'
    ? '<textarea name="' + n + '" ' + a + '>' + esc(v) + '</textarea>'
    : '<input name="' + n + '" type="' + type + '" value="' + esc(v) + '" ' + a + '>') +
  '</label>';
const select = (label, n, v, arr, a = '') =>
  '<label>' +
  label +
  '<select name="' +
  n +
  '" ' +
  a +
  '>' +
  arr.map((x) => '<option ' + (x === v ? 'selected' : '') + '>' + esc(x) + '</option>').join('') +
  '</select></label>';
const tick = (l, n, v, a = '') =>
  '<label class="tick"><input type="checkbox" name="' +
  n +
  '" ' +
  (v ? 'checked ' : '') +
  a +
  '>' +
  l +
  '</label>';
const wrap = (html, cls = 'row') => '<div class="' + cls + '">' + html + '</div>',
  pair = (...a) => wrap(a.join(''), 'pair'),
  empty = (s) => wrap(s, 'empty');
const pic = (p, cls = '') => {
  let x = p?.pic ?? '';
  const dish = /^r[0-8]$/.test(x);
  if (dish) x = x.slice(1);
  return (
    '<div class="pic ' +
    cls +
    '" style="' +
    (/^[0-8]$/.test(x)
      ? 'background-image:url(/' +
        (dish ? 'restaurant' : 'menu') +
        '.webp);background-size:306% 306%;background-position:' +
        (x % 3) * 50 +
        '% ' +
        Math.floor(x / 3) * 50 +
        '%'
      : /^\/img\/[\w-]+.webp$/.test(x)
        ? 'background-image:url(' + esc(x) + ')'
        : '') +
    '">' +
    (x ? '' : icon(isRestaurant() ? 'utensils' : 'coffee', 26)) +
    '</div>'
  );
};
function toast(s) {
  $('#toast').textContent = s;
  $('#toast').className = 'show';
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => ($('#toast').className = ''), 4300);
  (modal.open ? modal : document.body).append($('#toast'));
}
function closeM() {
  modal.close();
  document.body.append($('#toast'));
}
function dialog(title, body, wide = false) {
  document.body.append($('#toast'));
  modal.className = wide ? 'wide' : '';
  modal.innerHTML =
    wrap('<h2>' + title + '</h2>' + btn('', 'closeM()', 'x', 'bare', ui('Kapat')), 'between') + body;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
modal.onclose = () => {
  if ($('#toast')) document.body.append($('#toast'));
};
document.addEventListener('click', (e) => {
  if (e.target.closest('nav a')) app.classList.remove('open');
});
modal.onclick = (e) => {
  if (e.target === modal && e.clientX < modal.getBoundingClientRect().left) closeM();
};
async function api(path, data) {
  const res = await fetch(
    '/api/' + path,
    data === undefined
      ? {}
      : data instanceof FormData
        ? { method: 'POST', body: data }
        : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          },
  );
  const result = await res.json();
  if (!res.ok) throw Error(result.error);
  return result;
}
window.onunhandledrejection = (e) => toast(e.reason.message || 'Bağlantıyı kontrol edin');
async function busy(b, fn) {
  const old = b.innerHTML;
  b.disabled = true;
  b.innerHTML = icon('loader-circle') + ' ' + ui('Bekleyin');
  try {
    await fn();
  } finally {
    b.disabled = false;
    b.innerHTML = old;
  }
}
async function upload(file, enhance = false) {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('enhance', enhance);
  return (await api('photo', fd)).pic;
}
const owner = () => U.role === 'owner',
  isStaff = () => U.role === 'staff',
  product = (id) => D.products.find((x) => x.id === id);
async function save(label, change, restore) {
  const data = structuredClone(D);
  change(data);
  await api('save', { data, label, rev: me.c.rev, restore });
  closeM();
  await boot();
  toast('Kaydedildi · ' + label);
}
function ask(title, fn) {
  dialog(
    esc(title),
    '<p>Bu işlemi onaylıyor musunuz?</p>' +
      wrap(btn('Vazgeç', 'closeM()') + btn('Onayla', 'confirmTask()', '', 'primary'), 'end'),
  );
  window.confirmTask = fn;
}
async function logout() {
  await api('logout', {});
  location.href = '/giris';
}
function auth(sign = false) {
  app.innerHTML =
    '<div class="auth">' +
    logo +
    '<form class="panel" onsubmit="event.preventDefault();login(this,' +
    sign +
    ')"><h1>' +
    (sign ? 'İşletmenizi ekleyin' : 'Tekrar hoş geldiniz') +
    '</h1>' +
    (sign
      ? select('İşletme türü', 'kind', 'Kafe', ['Kafe', 'Restoran']) +
        field('İşletme adı', 'name', '', 'text', 'required') +
        field(
          'Menü adresi · /m/',
          'slug',
          '',
          'text',
          'required pattern="[a-z0-9-]{3,40}" placeholder="benim-menum"',
        )
      : '') +
    field('E-posta', 'email', '', 'email', 'required') +
    field('Parola', 'pw', '', 'password', 'minlength="10" required placeholder="En az 10 karakter"') +
    btn(sign ? '14 gün ücretsiz başla' : 'Giriş yap', '', 'arrow-right', 'primary fill') +
    btn(sign ? 'Zaten hesabım var' : 'Yeni işletme oluştur', 'auth(' + !sign + ')', '', 'bare fill') +
    (me.local
      ? wrap(
          btn('Demo kafe', 'demo(false)', 'coffee') +
            btn('Demo restoran', "demo('restaurant')", 'utensils') +
            btn('Platform', 'demo(true)', 'shield'),
          'demoButtons',
        )
      : '') +
    '</form></div>';
}
async function login(f, signup) {
  await api('login', { ...obj(f), signup });
  location.href = '/admin';
}
async function demo(root) {
  await api('login', { demo: root === 'restaurant' ? 'restaurant' : root ? 'root' : 'owner' });
  location.href = '/admin';
}
