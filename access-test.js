// Exercise an upgrade from 1.0 and a clean production-mode install on loopback.
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { randomUUID } = require('node:crypto');
const { mkdtempSync, unlinkSync, rmdirSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');

const port = 3764;
const base = 'http://127.0.0.1:' + port + '/api/';
async function checkAccess(legacy) {
  const temp = mkdtempSync(join(tmpdir(), 'menivo-test-'));
  const file = join(temp, 'test.db');
  const db = new DatabaseSync(file);
  if (legacy) {
    db.exec(
      "CREATE TABLE cafes(slug TEXT PRIMARY KEY,data TEXT,rev INTEGER DEFAULT 1,plan TEXT DEFAULT 'Pro',until INTEGER,blocked INTEGER DEFAULT 0)",
    );
  }
  const child = spawn(process.execPath, ['server.js'], {
    cwd: __dirname,
    env: {
      ...process.env,
      PORT: String(port),
      HOST: '127.0.0.1',
      DB: file,
      BASE_URL: legacy ? '' : 'https://menu.example.org',
      ADMIN_EMAIL: 'admin@example.org',
      ADMIN_PASSWORD: randomUUID(),
      OPENAI_API_KEY: '',
    },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  try {
    await once(child.stdout, 'data', { signal: AbortSignal.timeout(10000) });
    let cookie = '';
    const request = (path, data) =>
      fetch(base + path, {
        method: data ? 'POST' : 'GET',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify(data),
      });
    const credentials = { email: 'owner@example.org', pw: randomUUID() };
    const auth = async (data) => {
      const result = await request('login', data);
      assert.equal(result.status, 200);
      cookie = result.headers.get('set-cookie').split(';')[0];
    };
    await auth({ ...credentials, signup: true, slug: 'masa', name: 'Masa', kind: 'Restoran' });
    const row = db.prepare("SELECT * FROM cafes WHERE slug='masa'").get();
    if (legacy) {
      assert.equal(row.until, null);
      db.prepare("UPDATE cafes SET plan='Başlangıç',until=1 WHERE slug='masa'").run();
    } else {
      assert.equal('until' in row, false);
      assert.equal('plan' in row, false);
    }
    await auth(credentials);
    const me = await (await request('me')).json();
    assert.equal(me.local, legacy);
    assert.equal(me.app, 'menivo');
    assert.ok(!me.closed && me.c);
    assert.ok(!('plans' in me || 'pay' in me || 'until' in me.c || 'plan' in me.c));
    const data = me.c.data;
    data.products = Array.from({ length: 3001 }, (_, i) => ({
      id: 'p' + i,
      name: 'Ürün ' + i,
      cat: data.cats[0],
      price: 25,
      desc: 'Çorba',
      ingredients: 'Mercimek',
      verified: true,
    }));
    assert.equal((await request('save', { rev: me.c.rev, data })).status, 200);
    const menu = await (await request('menu/masa')).json();
    assert.equal(menu.d.products.length, 3001);
    assert.equal((await request('platform', {})).status, 403);
    assert.equal((await request('checkout', {})).status, 404);
    db.exec("UPDATE cafes SET blocked=1 WHERE slug='masa'");
    assert.equal((await request('menu/masa')).status, 403);
    assert.equal((await (await request('me')).json()).closed, true);
    db.exec("UPDATE cafes SET blocked=0 WHERE slug='masa'");
    assert.equal((await request('menu/masa')).status, 200);
    console.log(
      legacy
        ? 'OK · eski hesap, bitmiş süre ve 3001 ürün'
        : 'OK · yeni kurulum, süresiz kayıt ve yetki kontrolü',
    );
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      const done = once(child, 'exit');
      child.kill();
      await done;
    }
    db.close();
    for (const suffix of ['', '-wal', '-shm', '-journal']) {
      try {
        unlinkSync(file + suffix);
      } catch (e) {
        if (e.code !== 'ENOENT') throw e;
      }
    }
    rmdirSync(temp);
  }
}
checkAccess(true)
  .then(() => checkAccess(false))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
