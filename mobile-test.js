process.env.DB = ':memory:';
process.env.PORT = 3758;
delete process.env.BASE_URL;
delete process.env.OPENAI_API_KEY;
require('./server');
const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  base = 'http://127.0.0.1:3758';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  p.on('pageerror', (e) => {
    console.error(e);
    errors.push(e.message);
  });
  p.setDefaultTimeout(17000);
  const shot = async (name) => {
    await p.evaluate(() => document.fonts.ready);
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png' });
  };
  const fit = async (tag) => {
    const bounds = await p.evaluate(() => [
      innerWidth,
      document.documentElement.scrollWidth,
      document.querySelector('dialog').scrollWidth,
      document.querySelector('dialog').clientWidth,
    ]);
    assert.ok(bounds[1] <= bounds[0] + 1 && bounds[2] <= bounds[3] + 1, tag + ' ' + bounds);
  };
  const resize = async (width) => {
    await p.setViewportSize({ width, height: width > 500 ? 990 : 844 });
  };
  const select = async (lang) => {
    await p.selectOption('#menuLanguage', lang);
    await p.waitForFunction(
      (l) => document.documentElement.lang === l && !document.querySelector('#menuLanguage').disabled,
      lang,
    );
    assert.equal(await p.innerText('#translateStatus'), '');
  };
  const close = () => p.click('dialog > .between .bare');
  const get = async (path) => (await p.request.get(base + '/api/' + path)).json();
  const post = async (path, data) =>
    p.request.post(base + '/api/' + path, { data, headers: { origin: base } });
  try {
    await p.goto(base + '/giris');
    await p.getByText('Demo restoran', { exact: true }).click();
    await p.waitForSelector('#page');
    const info = (await get('me')).c;
    assert.equal(info.data.kind, 'Restoran');
    const url = base + '/m/sofra?table=' + info.data.tables[0].id;
    await p.goto(base + '/admin#account');
    await p.waitForSelector('#languageSettings');
    await shot('settings');
    for (const w of [320, 375, 768, 390]) {
      await resize(w);
      await fit('admin');
    }
    await p.uncheck('input[value=ru]');
    await Promise.all([
      p.waitForResponse((r) => r.url().endsWith('/api/save')),
      p.click('#languageSettings button'),
    ]);
    assert.ok(!(await get('me')).c.data.languages.includes('ru'));
    await p.goto(url);
    await p.waitForSelector('.list article');
    await shot('rest');
    assert.equal(await p.locator('option[value=ru]').count(), 0);
    assert.equal((await p.request.get(base + '/api/language/sofra/ru')).status(), 400);
    await p.click('.tasteLaunch');
    await p.waitForSelector('.offer');
    await shot('restBudget');
    await fit('budget');
    await close();
    await p.goto(base + '/admin#account');
    await p.check('input[value=ru]');
    await Promise.all([
      p.waitForResponse((r) => r.url().endsWith('/api/save')),
      p.click('#languageSettings button'),
    ]);
    await p.goto(url);
    for (const l of ['tr', 'ar', 'ru', 'de', 'en']) {
      await select(l);
      for (const width of [768, 390, 375, 320]) {
        await resize(width);
        await fit('menu ' + l);
      }
      if (l === 'ar') {
        assert.equal(await p.getAttribute('html', 'dir'), 'rtl');
        await shot('rtl');
      }
      await p.click('#firstGroup article');
      await shot('dish' + l);
      await fit('detail ' + l);
      await p.click('.shareTool button');
      await fit('split ' + l);
      if (l === 'en') {
        assert.match(await p.innerText('dialog'), /Grilled meatballs/);
        assert.match(await p.innerText('dialog'), /Half portion/);
        await p.locator('dialog .item button').nth(1).click();
      } else await close();
      await p.click('.tasteLaunch');
      await p.waitForSelector('.offer');
      await fit('offers ' + l);
      await p.locator('.offer').first().click();
      await fit('plan ' + l);
      await close();
      console.log(l, 'OK');
    }
    await select('de');
    await p.click('.dock .primary');
    await fit('basket');
    await p.fill('[name=kitchenNote]', 'Soğansız');
    await shot('basket');
    await p.click('dialog .primary.fill');
    await p.waitForSelector('dialog', { state: 'hidden' });
    const jobs = await get('jobs');
    assert.match(JSON.stringify(jobs), /Izgara Köfte.*Yarım porsiyon.*Soğansız/);
    await p.reload();
    await p.waitForFunction(() => document.documentElement.lang === 'de');
    await p.fill('input[type=search]', 'linsensuppe');
    await p.waitForSelector('#food article');
    await p.goto(base + '/m/luna');
    await select('en');
    await fit('cafe');
    await shot('cafeLang');
    await p.goto(base + '/admin#products');
    await p.getByText('Ürün ekle', { exact: true }).first().click();
    assert.equal(await p.locator('#edit [name=en]').count(), 0);
    assert.match(await p.textContent('#edit'), /Porsiyon ekle/);
    await fit('editor');
    const latest = (await get('me')).c;
    latest.data.products[0].desc = 'Mercimek çorbası sıcak ekmek ile servis edilir.';
    latest.data.products.push({
      ...latest.data.products[0],
      name: 'Taslak Özel',
      hidden: true,
      id: 'hidden',
    });
    assert.ok((await post('save', { rev: latest.rev, data: latest.data })).ok());
    const lang = await get('language/sofra/en');
    assert.ok(lang.result[latest.data.products[0].desc]?.includes('bread'));
    assert.ok(!lang.result['Taslak Özel']);
    assert.ok(
      (
        await post('login', {
          signup: true,
          name: 'Örnek',
          slug: 'ornek',
          kind: 'Restoran',
          email: 'test@example.org',
          pw: 'example-1234',
        })
      ).ok(),
    );
    const fresh = (await get('me')).c.data;
    assert.equal(fresh.products.length, 0);
    assert.ok(fresh.cats.includes('Ana Yemekler'));
    assert.deepEqual(errors, []);
    console.log('PASS restaurant, translation cache, settings, cart, search, RTL, 320–768');
  } finally {
    await browser.close();
  }
})()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
