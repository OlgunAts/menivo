const express = require('express'),
  { DatabaseSync } = require('node:sqlite'),
  fs = require('node:fs'),
  crypto = require('node:crypto'),
  sharp = require('sharp'),
  seed = require('./seed'),
  qr = require('qrcode');
process.chdir(__dirname);
const app = express(),
  env = process.env,
  port = +env.PORT || 3741,
  base = env.BASE_URL || 'http://localhost:' + port,
  local = !env.BASE_URL,
  day = 86400000,
  now = Date.now,
  id = () => crypto.randomUUID();
fs.mkdirSync('data/img', { recursive: true });
if (local && env.HOST && !['127.0.0.1', 'localhost', '::1'].includes(env.HOST))
  throw Error('Dış ağ için BASE_URL gerekli');
const db = new DatabaseSync(env.DB || (local ? 'data/menivo.db' : 'data/production.db'));
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS cafes(slug TEXT PRIMARY KEY,data TEXT,rev INTEGER DEFAULT 1,plan TEXT DEFAULT 'Pro',until INTEGER,blocked INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,pass TEXT,role TEXT,slug TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,email TEXT,expires INTEGER);
CREATE TABLE IF NOT EXISTS history(slug TEXT,email TEXT,t INTEGER,label TEXT,data TEXT);
CREATE TABLE IF NOT EXISTS jobs(slug TEXT,t INTEGER,kind TEXT,desk TEXT,body TEXT,status INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS events(slug TEXT,t INTEGER,k TEXT,v TEXT);
CREATE INDEX IF NOT EXISTS ev ON events(slug,t);
CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT);
CREATE TABLE IF NOT EXISTS payments(i TEXT PRIMARY KEY);`);
const run = (q, ...p) => db.prepare(q).run(...p),
  one = (q, ...p) => db.prepare(q).get(...p),
  all = (q, ...p) => db.prepare(q).all(...p);
const hash = (pw, s = id()) => s + ':' + crypto.scryptSync(pw, s, 64).toString('hex'),
  user = (e, p, r, s) => run('INSERT INTO users VALUES(?,?,?,?)', e, hash(p), r, s);
const create = (s, n, d = false, kind = 'Kafe') =>
  run(
    'INSERT INTO cafes(slug,data,until) VALUES(?,?,?)',
    s,
    JSON.stringify(kind === 'Restoran' ? require('./restaurant')(n, d) : seed(n, d)),
    now() + day * (d ? 3650 : 14),
  );
if (!local && one("SELECT * FROM users WHERE email='root@menivo.local'"))
  throw Error('Canlı mod için ayrı veritabanı kullanın');
if (local && !one("SELECT slug FROM cafes WHERE slug='luna'")) {
  create('luna', 'Luna Coffee', true);
  user('demo@menivo.local', id(), 'owner', 'luna');
  user('root@menivo.local', id(), 'root', '');
  for (let j = 0; j < 1000; j++)
    run(
      'INSERT INTO events VALUES(?,?,?,?)',
      'luna',
      now() - Math.floor(Math.random() * day * 7),
      j % 2 ? 'open' : 'product',
      j % 2 ? '' : 'p' + [0, 3, 1, 2, 6, 5, 7, 8, 4][Math.floor(Math.random() ** 2 * 9)],
    );
}
if (
  local &&
  !one("SELECT slug FROM cafes WHERE slug='sofra'") &&
  !one("SELECT email FROM users WHERE email='sofra@menivo.local'")
) {
  create('sofra', 'Sofra Lokantası', true, 'Restoran');
  user('sofra@menivo.local', id(), 'owner', 'sofra');
}
if (!local && !one("SELECT email FROM users WHERE role='root'")) {
  if (!env.ADMIN_EMAIL || env.ADMIN_PASSWORD?.length < 12 || !env.ADMIN_PASSWORD)
    throw Error('ADMIN_EMAIL ve ADMIN_PASSWORD gerekli');
  user(env.ADMIN_EMAIL.toLowerCase(), env.ADMIN_PASSWORD, 'root', '');
}
run(
  'INSERT OR IGNORE INTO settings VALUES(?,?)',
  'plans',
  JSON.stringify({ Başlangıç: 199, Pro: 399, Premium: 699 }),
);
const plans = () => JSON.parse(one("SELECT v FROM settings WHERE k='plans'").v);
const check = (c, m = 'Geçersiz işlem', status = 400) => {
  if (!c) throw Object.assign(Error(m), { status });
};
const cafe = (s) => {
  const r = one('SELECT * FROM cafes WHERE slug=?', s);
  check(r, 'Menü bulunamadı', 404);
  check(!r.blocked && r.until > now(), 'Menü şu anda kapalı', 403);
  r.data = JSON.parse(r.data);
  return r;
};
const limited = (limit, windowMs = 60000) =>
  require('express-rate-limit').rateLimit({
    limit,
    windowMs,
    message: { error: 'Çok sık istek gönderdiniz. Biraz bekleyin.' },
  });
app.use(
  require('helmet')({
    contentSecurityPolicy: {
      directives: {
        'upgrade-insecure-requests': null,
        'script-src-attr': ["'unsafe-inline'"],
        'img-src': ["'self'", 'data:', 'blob:'],
      },
    },
    strictTransportSecurity: !local,
  }),
);
app.use('/i', express.static('node_modules/lucide-static/icons'), (q, r) => r.sendStatus(404));
app.use('/fonts', express.static('node_modules/@fontsource-variable/manrope/files'));
app.use('/img', express.static('data/img'));
app.use(express.static('public', { index: false }));
app.use(
  '/api',
  limited(400),
  (q, r, next) => {
    r.set('Cache-Control', 'no-store');
    if (local && !['localhost', '127.0.0.1', '[::1]'].includes(q.hostname)) return r.sendStatus(403);
    if (q.method === 'POST' && q.headers['sec-fetch-site'] === 'cross-site') return r.sendStatus(403);
    if (
      q.method === 'POST' &&
      q.headers.origin &&
      q.headers.origin !== (local ? 'http://' + q.headers.host : base)
    )
      return r.sendStatus(403);
    q.token = q.headers.cookie?.match(/(?:^|; )sid=([a-f0-9-]+)/)?.[1] || '';
    q.u = one(
      'SELECT email,role,slug FROM sessions JOIN users USING(email) WHERE token=? AND expires>?',
      q.token,
      now(),
    );
    next();
  },
  express.json({ limit: '3mb' }),
);
const post = (path, ...args) => app.post('/api/' + path, ...args);
const auth =
  (...roles) =>
  (q, r, n) => {
    check(roles.includes(q.u?.role), 'Oturum veya yetki gerekli', 403);
    if (q.u.role !== 'root' && q.path !== '/api/checkout') cafe(q.u.slug);
    n();
  };
const owner = auth('owner'),
  editor = auth('owner', 'editor'),
  root = auth('root'),
  staff = auth('owner', 'editor', 'staff');
function session(r, email) {
  const token = id();
  run('DELETE FROM sessions WHERE expires<?', now());
  run('INSERT INTO sessions VALUES(?,?,?)', token, email, now() + day * 7);
  r.cookie('sid', token, { httpOnly: true, sameSite: 'lax', secure: !local, maxAge: day * 7 }).json({
    ok: true,
  });
}
function register(b) {
  const email = b.email.trim().toLowerCase(),
    s = b.slug;
  check(
    /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) &&
      b.pw.length >= 10 &&
      b.name.trim() &&
      /^[a-z0-9-]{3,40}$/.test(s),
    'Bilgileri ve adresi kontrol edin',
  );
  check(
    !one('SELECT slug FROM cafes WHERE slug=?', s) &&
      !one('SELECT email FROM users WHERE email=?', email),
    'E-posta veya adres kullanımda',
  );
  create(s, b.name, false, b.kind);
  user(email, b.pw, 'owner', s);
  return email;
}
post('login', limited(15), ({ body: b }, r) => {
  if (local && b.demo)
    return session(
      r,
      b.demo === 'restaurant'
        ? 'sofra@menivo.local'
        : b.demo === 'root'
          ? 'root@menivo.local'
          : 'demo@menivo.local',
    );
  if (b.signup) return session(r, register(b));
  const u = one('SELECT * FROM users WHERE email=?', b.email.trim().toLowerCase());
  check(u && hash(b.pw, u.pass.split(':')[0]) === u.pass, 'E-posta veya parola yanlış');
  session(r, u.email);
});
post('logout', (q, r) => {
  run('DELETE FROM sessions WHERE token=?', q.token);
  r.clearCookie('sid').json({ ok: true });
});
app.get('/api/me', (q, r) => {
  const u = q.u,
    o = { local, u, base, plans: plans(), ai: !!env.OPENAI_API_KEY, pay: !!env.STRIPE_SECRET };
  if (u && u.role !== 'root') {
    const c = one('SELECT * FROM cafes WHERE slug=?', u.slug);
    if (c.blocked || c.until <= now()) o.closed = true;
    else {
      o.c = c;
      o.c.data = JSON.parse(c.data);
      if (u.role === 'owner') {
        o.team = all('SELECT email,role FROM users WHERE slug=?', u.slug);
        o.history = all(
          'SELECT rowid AS id,email,t,label FROM history WHERE slug=? ORDER BY rowid DESC LIMIT 15',
          u.slug,
        );
      }
    }
  }
  r.json(o);
});
post('team', owner, ({ u, body: b }, r) => {
  const e = b.email.trim().toLowerCase();
  if (b.remove) {
    run(
      "DELETE FROM sessions WHERE email IN (SELECT email FROM users WHERE slug=? AND email=? AND role!='owner')",
      u.slug,
      e,
    );
    run("DELETE FROM users WHERE slug=? AND email=? AND role!='owner'", u.slug, e);
  } else {
    check(
      ['staff', 'editor'].includes(b.role) &&
        b.pw.length >= 10 &&
        e.includes('@') &&
        !one('SELECT email FROM users WHERE email=?', e),
      'E-posta veya parola geçersiz',
    );
    user(e, b.pw, b.role, u.slug);
  }
  r.json({ ok: true });
});
post('password', staff, ({ u, body: b, token }, r) => {
  const p = one('SELECT pass FROM users WHERE email=?', u.email).pass;
  check(b.pw.length >= 10 && p === hash(b.old, p.split(':')[0]), 'Parola bilgileri geçersiz');
  run('UPDATE users SET pass=? WHERE email=?', hash(b.pw), u.email);
  run('DELETE FROM sessions WHERE email=? AND token!=?', u.email, token);
  r.json({});
});
post('save', editor, ({ u, body: b }, r) => {
  const c = cafe(u.slug);
  check(c.rev === b.rev, 'Başka bir değişiklik var. Sayfayı yenileyin.', 409);
  let d = b.data;
  if (b.restore && u.role === 'owner')
    d = JSON.parse(one('SELECT data FROM history WHERE slug=? AND rowid=?', u.slug, b.restore).data);
  if (u.role === 'editor') d = { ...c.data, products: d.products, cats: d.cats, campaigns: d.campaigns };
  check(d.kind === undefined || ['Kafe', 'Restoran'].includes(d.kind), 'İşletme türünü kontrol edin');
  check(
    d.languages === undefined ||
      (Array.isArray(d.languages) &&
        d.languages.includes('tr') &&
        d.languages.every((x) => ['tr', 'en', 'de', 'ru', 'ar'].includes(x))),
    'Menü dillerini kontrol edin',
  );
  check(
    d.campaigns.every((x) => x.title.trim() && (!x.start || !x.end || x.start <= x.end)),
    'Kampanya tarihlerini ve başlığı kontrol edin',
  );
  check(
    new Set(d.tables.map((x) => x.name.trim())).size === d.tables.length &&
      d.tables.every((x) => x.name.trim()),
    'Masa adları farklı olmalı',
  );
  check(
    d.name.trim() &&
      d.cats.length &&
      d.cats.every((x) => typeof x === 'string' && x.trim()) &&
      new Set(d.cats).size === d.cats.length,
    'Kategori ve işletme adını kontrol edin',
  );
  check(
    ['Orman', 'Kahve', 'Minimal', 'Lüks', 'Modern', 'Neon'].includes(d.theme) &&
      ['list', 'grid'].includes(d.layout) &&
      [d.logo, d.cover].every((x) => !x || /^\/img\/[a-f0-9-]+\.webp$/.test(x)),
    'Görsel veya tema geçersiz',
  );
  check(
    d.products.every(
      (p) =>
        (p.hidden || (p.verified && p.desc?.trim())) &&
        (!p.band ||
          (Array.isArray(p.band) &&
            p.band.length === 3 &&
            Number.isInteger(p.band[0]) &&
            Number.isInteger(p.band[1]) &&
            p.band[0] >= 0 &&
            p.band[1] >= p.band[0] &&
            p.band[1] <= 15000 &&
            typeof p.band[2] === 'string')) &&
        (!p.sense ||
          ([p.sense.x, p.sense.y].every(
            (x) => x == null || (Number.isInteger(x) && x >= 0 && x <= 100),
          ) &&
            ['Otomatik', 'İçecek', 'Yiyecek'].includes(p.sense.role))) &&
        (!p.nutrition ||
          (p.nutrition.length === 4 && p.nutrition.every((v) => Number.isFinite(v) && v >= 0))),
    ),
    'Yayın için ürün bilgilerini doğrulayın',
  );
  check(d.products.length <= (c.plan === 'Başlangıç' ? 100 : 3000), 'Ürün sınırına ulaşıldı');
  check(
    d.products.every(
      (p) =>
        p.name.trim() &&
        d.cats.includes(p.cat) &&
        Number.isFinite(p.price) &&
        p.price >= 0 &&
        /^[\w-]+$/.test(p.id) &&
        (!p.verified || p.ingredients?.trim()) &&
        (!p.variants || p.variants.split(',').every((x) => /^[^:]+:\s*\d+(\.\d{1,2})?$/.test(x.trim()))),
    ),
    'Ürün adı, kategori, içerik, fiyat veya boyut biçimini kontrol edin',
  );
  check(
    new Set(d.products.map((p) => p.id)).size === d.products.length &&
      d.tables.every((t) => /^[\w-]+$/.test(t.id)),
  );
  const data = JSON.stringify(d);
  check(data.length < 2400000, 'Menü boyutu çok büyük');
  db.exec('BEGIN');
  try {
    run(
      'INSERT INTO history VALUES(?,?,?,?,?)',
      u.slug,
      u.email,
      now(),
      String(b.label || 'Düzenleme'),
      JSON.stringify(c.data),
    );
    run('UPDATE cafes SET data=?,rev=rev+1 WHERE slug=?', data, u.slug);
    run(
      'DELETE FROM history WHERE slug=? AND rowid NOT IN (SELECT rowid FROM history WHERE slug=? ORDER BY rowid DESC LIMIT 25)',
      u.slug,
      u.slug,
    );
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  r.json({ ok: true });
});
function visible(d) {
  return d.products.filter((p) => !p.hidden);
}
app.get('/api/menu/:slug', (q, r) => {
  const c = cafe(q.params.slug),
    d = c.data,
    desk = d.tables.find((t) => t.id === q.query.table);
  delete d.tables;
  d.products = visible(d).map(({ note, recipe, ...p }) =>
    p.verified ? p : (({ ingredients, allergens, nutrition, diet, ...rest }) => rest)(p),
  );
  d.campaigns = d.campaigns.filter(
    (a) =>
      (!a.start || a.start <= new Date(now() + 10800000).toISOString().slice(0, 10)) &&
      (!a.end || a.end >= new Date(now() + 10800000).toISOString().slice(0, 10)),
  );
  r.json({ d, desk, rev: c.rev });
});
post('event', limited(90), ({ body: b }, r) => {
  cafe(b.slug);
  check(['product', 'open', 'search', 'taste'].includes(b.k));
  if (b.k === 'taste') check(/^[0-3]-[0-3]$/.test(b.v));
  run('INSERT INTO events VALUES(?,?,?,?)', b.slug, now(), b.k, String(b.v || '').slice(0, 65));
  r.json({});
});
app.get('/api/stats', editor, ({ u, query }, r) => {
  const n = [7, 30].includes(+query.days) ? +query.days : 7,
    start = Math.floor((now() + 10800000) / day) * day - 10800000 - (n - 1) * day;
  r.json(
    all(
      'SELECT k,v,floor((t-?)/86400000.0) AS d, CAST((t+10800000)%86400000/3600000 AS INT) AS h,count(*) AS n FROM events WHERE slug=? AND t>=? GROUP BY k,v,d,h',
      start,
      u.slug,
      start - day * n,
    ),
  );
});
post('service', limited(12), ({ body: b }, r) => {
  const d = cafe(b.slug).data,
    t = d.tables.find((t) => t.id === b.table);
  check(t && ['Garson', 'Hesap', 'Sipariş'].includes(b.kind), 'Masa QR kodu gerekli');
  let body = '';
  if (b.kind === 'Sipariş') {
    check(b.items?.length && b.items.length <= 50);
    body = b.items
      .map((x) => {
        const p = visible(d).find((p) => p.id === x.id && !p.out);
        check(p && Number.isInteger(x.qty) && x.qty > 0 && x.qty <= 50, 'Ürün şu anda mevcut değil');
        const v = x.size && (p.variants || '').split(',').find((a) => a.trim().split(':')[0] === x.size);
        check(!x.size || v);
        const price = v ? +v.split(':')[1] : p.price;
        check(x.price === price, 'Fiyat değişti. Menüyü yenileyin.');
        return x.qty + ' × ' + p.name + ' ' + (x.size || '') + ' · ' + (x.qty * price).toFixed(2) + ' ₺';
      })
      .join('\n');
  }
  if (b.kind === 'Sipariş' && typeof b.note === 'string' && b.note.trim())
    body += ' · Mutfak notu — ' + b.note.replace(/\s+/g, ' ').trim().slice(0, 160);
  run('INSERT INTO jobs(slug,t,kind,desk,body) VALUES(?,?,?,?,?)', b.slug, now(), b.kind, t.name, body);
  r.json({ ok: true });
});
app.get('/api/jobs', staff, ({ u }, r) => {
  cafe(u.slug);
  r.json(
    all(
      'SELECT rowid AS id,* FROM jobs WHERE slug=? AND (status<2 OR t>?) ORDER BY status,t DESC',
      u.slug,
      now() - day,
    ),
  );
});
post('job', staff, ({ body: b, u }, r) => {
  cafe(u.slug);
  run(
    'UPDATE jobs SET status=status+1 WHERE slug=? AND rowid=? AND status=? AND status<2',
    u.slug,
    b.id,
    b.status,
  );
  r.json({});
});
app.get('/api/qr', staff, async ({ u, query }, r) => {
  r.type('png').send(
    await qr.toBuffer(base + '/m/' + u.slug + (query.t ? '?table=' + encodeURIComponent(query.t) : ''), {
      width: 900,
      margin: 3,
    }),
  );
});
post('platform', root, ({ body: b }, r) => {
  if (b.signup) register(b);
  if (b.plans) {
    check(Object.keys(plans()).every((k) => +b.plans[k] > 0));
    run("UPDATE settings SET v=? WHERE k='plans'", JSON.stringify(b.plans));
  }
  if (b.change) {
    check(Object.hasOwn(plans(), b.plan));
    run('UPDATE cafes SET plan=?,until=?,blocked=? WHERE slug=?', b.plan, b.until, +!!b.blocked, b.slug);
  }
  if (b.reply)
    run(
      "UPDATE jobs SET body=body||?,status=2 WHERE rowid=? AND kind='Destek'",
      '\nYanıt: ' + b.reply,
      b.id,
    );
  r.json({
    cafes: all(
      "SELECT slug,plan,until,blocked,json_extract(data,'$.name') AS name,(SELECT email FROM users WHERE users.slug=cafes.slug AND role='owner') AS email FROM cafes",
    ),
    tickets: all("SELECT rowid as id,* FROM jobs WHERE kind='Destek' ORDER BY t DESC LIMIT 100"),
  });
});
post('support', owner, ({ u, body: b }, r) => {
  run(
    "INSERT INTO jobs(slug,t,kind,desk,body) VALUES(?,?,'Destek','Destek',?)",
    u.slug,
    now(),
    b.msg.slice(0, 800),
  );
  r.json({});
});
app.get('/api/backup', root, async (q, r) => {
  const f = 'data/' + id() + '.db';
  await require('node:sqlite').backup(db, f);
  r.download(f, 'menivo.db', () => fs.unlinkSync(f));
});
require('./ballot')({ db, run, one, app, post, editor, cafe, check, limited, local });
require('./translations')({ app, one, run, cafe, check, limited });
require('./services')({
  db,
  post,
  app,
  owner,
  editor,
  check,
  env,
  base,
  plans,
  cafe,
  run,
  one,
  limited,
  sharp,
  id,
});
app.use((e, q, r, next) => {
  if (!e.status) console.error(e.message.slice(0, 120));
  r.status(e.status || 400).json({
    error: e.status ? e.message : 'İşlem tamamlanamadı. Dosyayı veya alanları kontrol edin.',
  });
});
app.get(/^(?!\/api\/).*/, (_, r) => r.sendFile(__dirname + '/public/index.html'));
app.listen(port, env.HOST || '127.0.0.1', () => console.log('Menivo ' + base));
