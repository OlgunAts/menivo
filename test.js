process.env.DB = ':memory:';
process.env.PORT = 3749;
delete process.env.BASE_URL;
delete process.env.OPENAI_API_KEY;
require('./server');
const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  base = 'http://127.0.0.1:3749';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 980 } });
    const errors = [];
    function trace(p) {
      p.setDefaultTimeout(4500);
      p.on('pageerror', (e) => {
        errors.push(e.message);
        console.error(e);
      });
      p.on('console', (m) => {
        if (m.type() === 'error') console.log(m.text().slice(0, 160));
      });
      p.on('response', (r) => {
        if (r.status() >= 400) console.log(r.status(), r.url());
      });
    }
    trace(page);
    const click = (p, t) => p.getByText(t, { exact: true }).first().click();
    await page.goto(base);
    await page.waitForTimeout(650);
    const shot = async (p, n) => {
      if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' });
    };
    await shot(page, 'desk');
    console.log((await page.locator('body').innerText()).slice(0, 300));
    await page.setViewportSize({ width: 390, height: 844 });
    await shot(page, 'mobile');
    await page.setViewportSize({ width: 1440, height: 980 });
    await click(page, 'Ürün ekle');
    await page.fill('[name=name]', 'Ice Latte');
    await page.fill('[name=price]', '198');
    await page.click('.nextEdit');
    await page.check('[name=verified]');
    await click(page, 'Menüde yayımla');
    await page.waitForSelector('dialog', { state: 'hidden' });
    await click(page, 'Ürünler');
    await page.waitForSelector('#list');
    assert.match(await page.innerText('#list'), /Ice Latte/);
    await click(page, 'Menü tasarımı');
    await page.waitForSelector('.phone');
    await click(page, 'Masa ve QR kodlar');
    await page.waitForSelector('img[src^="/api/qr"]');
    const url = await page.locator('[href*="?table="]').first().getAttribute('href');
    const guest = await browser.newPage({ viewport: { width: 390, height: 844 } });
    trace(guest);
    await guest.goto(base + url);
    await guest.waitForSelector('article');
    await shot(guest, 'food');
    assert.equal(await guest.locator('article:not(:has(.energy))').count(), 0);
    await click(guest, 'Kruvasan');
    assert.match(await guest.innerText('dialog'), /230 kcal/);
    await click(guest, '2 kişi');
    assert.match(await guest.innerText('#portionInfo'), /115 kcal/);
    await shot(guest, 'croissant');
    await guest.keyboard.press('Escape');
    await guest.click('.tasteLaunch');
    await click(guest, '200 ₺');
    await click(guest, 'Sadece içecekleri göster');
    assert.ok((await guest.locator('.offer').count()) > 0);
    await guest.check('.budgetBox input[type=checkbox]');
    await guest.click('[title="Kişi ekle"]');
    assert.doesNotMatch(await guest.innerText('body'), /Gövde|Tatlılık|Lezzet haritası/);
    await guest.fill('#limit', '100');
    assert.match(await guest.innerText('#feedback'), /en düşük/);
    await guest.fill('#limit', '500');
    assert.ok((await guest.locator('.offer').count()) <= 5);
    await shot(guest, 'budget');
    await guest.locator('.offer').first().click();
    await guest.waitForSelector('.ticket');
    assert.equal(await guest.locator('.ticket .item').count(), 3);
    assert.ok(parseFloat(await guest.innerText('.amount strong')) <= 500);
    await shot(guest, 'ticket');
    await click(guest, 'Tümünü sepete ekle');
    assert.match(await guest.innerText('dialog'), /Toplam/);
    await guest.reload();
    await page.click('nav [href="#lab"]');
    await click(page, 'Oylamayı bitir');
    await click(page, 'Onayla');
    await page.waitForSelector('#ideas');
    await page.fill('#ideas [name=a]', 'Elmalı çay');
    await page.fill('#ideas [name=b]', 'Naneli çay');
    await click(page, 'Menüde oylamayı başlat');
    await page.waitForSelector('.result');
    await guest.reload();
    await click(guest, 'Elmalı çay');
    await guest.waitForSelector('.result');
    await click(guest, 'Naneli çay');
    await guest.locator('.result').last().getByText('1 oy').waitFor();
    await click(page, 'Yenile');
    await page.locator('.result').last().getByText('1 oy').waitFor();
    assert.match(await page.innerText('#page'), /Kalori bilgileri/);
    await shot(page, 'lab');
    await click(page, 'Oylamayı bitir');
    await click(page, 'Onayla');
    await page.waitForSelector('#ideas');
    await page.click('[href="#tables"]');

    await click(guest, 'Iced Caramel Latte');
    await click(guest, 'Ekle');
    await click(guest, 'Sepet (1)');
    await guest.locator('dialog .fill').click();
    await guest.waitForSelector('dialog', { state: 'hidden' });
    await page.reload();
    await page.click('[href="#orders"]');
    await click(page, 'İlgileniyorum');
    await click(page, 'Tamamla');
    await click(page, 'Ayarlar');
    await page.locator('[title="Geri yükle"]').first().click();
    await click(page, 'Onayla');
    await page.waitForSelector('dialog', { state: 'hidden' });
    assert.ok(
      !(await (await page.request.get(base + '/api/me')).json()).c.data.products.find(
        (p) => p.name === 'Ice Latte',
      ),
    );
    const post = (p, path, data) => p.request.post(base + '/api/' + path, { data });
    assert.equal((await post(guest, 'save', {})).status(), 403);
    assert.ok(
      (
        await post(guest, 'login', {
          signup: true,
          name: 'test',
          email: 'test@example.com',
          slug: 'test',
          pw: 'testpassword',
        })
      ).ok(),
    );
    let data = (await (await guest.request.get(base + '/api/me')).json()).c.data;
    assert.equal(data.products.length, 0);
    assert.equal((await post(guest, 'save', { rev: 2, data })).status(), 409);
    assert.ok((await post(guest, 'save', { rev: 1, data })).ok());
    assert.equal((await post(guest, 'platform', {})).status(), 403);
    assert.equal((await (await guest.request.get(base + '/api/jobs')).json()).length, 0);
    const excel = await (await page.request.get(base + '/api/excel')).body();
    const imported = await page.request.post(base + '/api/import', {
      multipart: { file: { name: 'menu.xlsx', mimeType: 'application/octet-stream', buffer: excel } },
    });
    assert.equal((await imported.json()).products.length, 9);
    await click(page, 'Kategoriler');
    await click(page, 'Kategori ekle');
    await page.fill('dialog [name=cat]', 'Test kategorisi');
    await click(page, 'Kaydet');
    await page.waitForSelector('dialog', { state: 'hidden' });
    await click(page, 'Kampanyalar');
    await click(page, 'Kampanya ekle');
    await page.fill('[name=title]', 'Test kampanyası');
    await page.fill('[name=info]', 'Deneme');
    await click(page, 'Kaydet');
    await page.waitForSelector('dialog', { state: 'hidden' });
    await click(page, 'Menü tasarımı');
    await page.selectOption('[name=theme]', 'Kahve');
    await click(page, 'Tasarımı kaydet');
    await page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector('#phone')).getPropertyValue('--accent').trim() ===
        '#673f2e',
    );
    await guest.reload();
    await guest.waitForSelector('article');
    await click(guest, 'Menü asistanı');
    await guest.fill('#wish', '200 TL altında soğuk kahve');
    await click(guest, 'Öner');
    await guest.waitForSelector('#suggestions .item');
    await guest.keyboard.press('Escape');
    await guest.selectOption('select', 'en');
    await guest.waitForSelector('input[placeholder="Search…"]');
    const info = async () => (await (await page.request.get(base + '/api/me')).json()).c;
    const before = await info();
    process.env.STRIPE_SECRET = 'test';
    process.env.OPENAI_API_KEY = 'test';
    const mockUrl = 'https://checkout.stripe.com/test';
    global.fetch = async (url) => {
      if (url.startsWith('https://api.stripe.com/'))
        return Response.json({
          id: 'cs_test',
          url: mockUrl,
          payment_status: 'paid',
          metadata: { slug: 'luna', plan: 'Premium' },
        });
      if (url === 'https://api.openai.com/v1/responses')
        return Response.json({
          output: [
            {
              type: 'message',
              content: [
                {
                  text: JSON.stringify({
                    desc: 'Test taslağı',
                    ingredients: 'Espresso',
                    cat: 'Kahveler',
                    recipe: [['Espresso', 30, 3, 0, 0, 0]],
                  }),
                },
              ],
            },
          ],
        });
      throw Error('Unexpected network request');
    };
    assert.equal((await (await post(page, 'checkout', { plan: 'Premium' })).json()).url, mockUrl);
    for (let i = 0; i < 2; i++)
      assert.equal(
        (await page.request.get(base + '/api/paid?session=cs_test', { maxRedirects: 0 })).status(),
        302,
      );
    assert.equal((await info()).until, before.until + 2592000000);
    await page.goto(base + '/admin#products');
    await click(page, 'Ürün ekle');
    await page.fill('dialog [name=name]', 'Espresso');
    await page.fill('dialog [name=price]', '100');
    await click(page, 'Yapay zekâ ile oluştur');
    await page.waitForFunction(() => document.querySelector('[name=desc]').value === 'Test taslağı');
    assert.equal(await page.isChecked('[name=verified]'), false);
    await page.keyboard.press('Escape');
    await post(page, 'login', { demo: 'root' });
    await page.goto(base + '/admin');
    await page.waitForSelector('.dashboard');
    assert.match(await page.innerText('body'), /3 işletme/);
    assert.deepEqual(errors, []);
    console.log(
      'OK · panel, menü, sipariş, yetki, geçmiş, Excel, tema, dil, yerel asistan, platform, simüle AI ve ödeme',
    );
  } finally {
    await browser.close();
  }
})().then(
  () => process.exit(0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
