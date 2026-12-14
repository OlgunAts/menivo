process.env.DB = ':memory:';
process.env.PORT = 3753;
delete process.env.BASE_URL;
delete process.env.OPENAI_API_KEY;
require('./server');
const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await b.newPage(),
      errs = [];
    p.setDefaultTimeout(3500);
    p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto('http://127.0.0.1:3753');
    await p.getByText('Ürün ekle', { exact: true }).click();
    const shot = async (n) => {
      if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' });
    };
    const fit = async (stage) => {
      const a = await p.locator('#edit').evaluate((f) => {
        const rect = (s) => f.querySelector(s).getBoundingClientRect(),
          a = rect('.editScroll'),
          b = rect('.editActions');
        return [
          f.scrollWidth - f.clientWidth,
          f.querySelector('.editScroll').scrollWidth - f.querySelector('.editScroll').clientWidth,
          Math.round(a.bottom - (f.querySelector('.draftHelp')?.offsetHeight ? rect('.draftHelp').top : b.top)),
          Math.max(0, Math.floor(b.bottom - innerHeight)),
        ];
      });
      assert.deepEqual(a, [0, 0, 0, 0], stage);
    };
    for (const width of [1280, 375, 320, 768]) {
      await p.setViewportSize({ width, height: width === 320 ? 620 : 800 });
      await fit('initial ' + width);
    }
    await p.setViewportSize({ width: 375, height: 800 });
    await p.click('.nextEdit');
    await p.waitForSelector('#infoStep:visible');
    assert.match(await p.innerText('.editError'), /Ürün adını/);
    await p.fill('[name=name]', 'Ice Latte');
    await p.fill('[name=price]', '175');
    const payload = {
      name: 'Çok uzun fotoğraf adı '.repeat(6) + '.png',
      mimeType: 'image/png',
      buffer: await require('sharp')('public/menu.png')
        .extract({ left: 0, top: 0, width: 410, height: 410 })
        .png()
        .toBuffer(),
    };
    await p.setInputFiles('#productPhoto', payload);
    await p.waitForSelector('#shot img');
    await p.click('#clearPhoto');
    await p.setInputFiles('#productPhoto', payload);
    await p.waitForSelector('#shot img');
    await shot('uploaded');
    await p.click('.nextEdit');
    await p.waitForSelector('#reviewStep:visible');
    await fit('review');
    await shot('review');
    await p.click('.saveEdit');
    assert.match(await p.innerText('.editError'), /doğrulayın/);
    await p.check('[name=verified]');
    await p.click('.moreSettings');
    await p.click('#calories>summary');
    await shot('calories');
    await p.locator('#recipe summary').click();
    await p.getByText('Malzeme ekle', { exact: true }).click();
    assert.equal(await p.isChecked('[name=verified]'), false);
    await p.locator('.nutri button').last().click();
    await p.locator('#recipe').evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await shot('nutri');
    await p.getByText('Boyutlar ve fiyatlar', { exact: true }).click();
    await p.getByText('Boyut ekle', { exact: true }).click();
    await p.fill('[name=sizeName]', 'Büyük');
    await p.fill('[name=sizePrice]', '210');
    for (const width of [320, 375, 550, 620, 625, 768, 1366]) {
      await p.setViewportSize({ width, height: 650 });
      await p
        .locator('#optionsStep details')
        .evaluateAll((nodes) => nodes.forEach((x) => (x.open = true)));
      await fit('expanded ' + width);
    }
    await p.click('.finishEdit');
    await p.check('[name=verified]');
    await p.click('.saveEdit');
    await p.waitForSelector('dialog', { state: 'hidden' });
    const me = async () =>
      (await (await p.request.get('http://127.0.0.1:3753/api/me')).json()).c.data.products[0];
    const item = await me();
    assert.equal(item.variants, 'Büyük:210');
    assert.ok(item.pic.startsWith('/img/'));
    await p.click('nav [href="#products"]');
    await p.locator('#list').getByText('Ice Latte', { exact: true }).click();
    await p.click('.nextEdit');
    p.once('dialog', (d) => d.accept());
    await p.click('.draftEdit');
    await p.waitForSelector('dialog', { state: 'hidden' });
    assert.equal((await me()).hidden, true);
    await p.getByText('Ürün ekle', { exact: true }).click();
    await p.fill('[name=name]', 'Yeni ürün örneği');
    await p.fill('[name=price]', '110');
    await p.click('.nextEdit');
    await p.click('.draftEdit');
    await p.waitForSelector('dialog', { state: 'hidden' });
    assert.equal((await me()).hidden, true);
    await p.locator('#list').getByText('Yeni ürün örneği', { exact: true }).click();
    await p.click('.nextEdit');
    await p.fill('[name=ingredients]', 'Kahve, süt');
    await p.locator('.chip').first().click();
    assert.equal(await p.inputValue('[name=allergens]'), 'Süt');
    await p.click('.moreSettings');
    await p.click('#calories>summary');
    await p.selectOption('[name=energyMode]', 'Kendim gireceğim');
    await p.fill('[name=portionK]', '155');
    await p.fill('[name=portion]', '250 ml');
    await p.click('.finishEdit');
    assert.match(await p.innerText('#previewEnergy'), /155 kcal/);
    await p.check('[name=verified]');
    await shot('desktopReview');
    await p.click('.saveEdit');
    await p.waitForSelector('dialog', { state: 'hidden' });
    assert.equal((await me()).hidden, false);
    await p.goto('http://127.0.0.1:3753/m/luna');
    await p.getByText('Yeni ürün örneği', { exact: true }).first().click();
    assert.match(await p.innerText('dialog'), /155 kcal/);
    assert.deepEqual(errs, []);
    console.log('OK: 7 widths, uploads, required fields, recipe, size and price, product, draft');
  } finally {
    await b.close();
  }
})().then(
  () => process.exit(0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
