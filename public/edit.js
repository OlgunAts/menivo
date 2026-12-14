let filterCat = '',
  searchText = '',
  draft,
  recipe,
  imported;
function products() {
  return (
    heading('Ürünler', btn('Aktar', 'importMenu()', 'scan-line') + newButton()) +
    wrap(
      wrap(
        '<input aria-label="Ürün ara" placeholder="Ürün ara…" value="' +
          esc(searchText) +
          '" oninput="searchText=this.value;filterProducts()">' +
          select(
            '',
            'category',
            filterCat,
            ['Tümü', ...D.cats],
            'onchange="filterCat=this.selectedIndex?this.value:\'\';filterProducts()"',
          ) +
          btn('Toplu fiyat', 'bulk()', 'percent') +
          '<a class="button" href="/api/excel">' +
          icon('download') +
          ' Excel</a>',
        'tools',
      ) +
        '<div id="list">' +
        listProducts() +
        '</div>',
      'panel',
    )
  );
}
function filterProducts() {
  $('#list').innerHTML = listProducts();
}
function listProducts() {
  return (
    D.products
      .map((p, i) => [p, i])
      .filter(([p]) => (!filterCat || p.cat === filterCat) && lower(p.name).includes(lower(searchText)))
      .map(([p, i]) =>
        wrap(
          drag(i, 'products') +
            pic(p) +
            '<div class="grow"><a onclick="edit(' +
            i +
            ')"><b>' +
            esc(p.name) +
            '</b></a><small>' +
            esc(p.cat) +
            (kcal(p) ? ' · ' + bandText(kcal(p)) : '') +
            (p.hidden ? ' · Taslak' : '') +
            (!p.verified ? ' · İçerik onayı bekliyor' : '') +
            '</small></div>' +
            btn(money(p.price), 'price(' + i + ')', '', 'bare') +
            btn(
              p.out ? 'Tükendi' : 'Stokta',
              "save('Stok güncellendi',d=>d.products[" + i + '].out=' + !p.out + ')',
              '',
              p.out ? 'warn badge' : 'badge',
            ) +
            btn('', 'edit(' + i + ')', 'pencil', 'bare', 'Düzenle') +
            btn('', "removeItem('products'," + i + ')', 'trash-2', 'bare', 'Sil'),
          'item productrow',
        ),
      )
      .join('') || empty('Ürün bulunamadı.')
  );
}
function drag(i, k) {
  return (
    '<span class="drag" draggable="true" ondragstart="window.dragIndex=' +
    i +
    '" ondragend="window.dragIndex=null">' +
    icon('grip-vertical') +
    '</span>'
  );
}
document.addEventListener('dragover', (e) => {
  if (e.target.closest('.item .drag,.item') && window.dragIndex != null) e.preventDefault();
});
document.addEventListener('drop', (e) => {
  const t = e.target.closest('.item')?.querySelector('.drag');
  if (!t || window.dragIndex == null) return;
  e.preventDefault();
  const i = window.dragIndex,
    j = Number(t.getAttribute('ondragstart').split('=')[1]);
  if (i !== j) save('Sıra değişti', (d) => d[tab].splice(j, 0, d[tab].splice(i, 1)[0]));
});
function removeItem(k, i) {
  ask('Silinsin mi?', () => save('Silindi', (d) => d[k].splice(i, 1)));
}
function price(i) {
  dialog(
    'Fiyatı değiştir',
    "<form onsubmit=\"event.preventDefault();save('Fiyat güncellendi',d=>d.products[" +
      i +
      '].price=+this.elements.price.value)">' +
      priceField(D.products[i].price) +
      btn('Kaydet', '', 'check', 'primary') +
      '</form>',
  );
}
const priceField = (v) => field('Fiyat (₺)', 'price', v, 'number', 'min="0" step=".01" required');
function bulk() {
  dialog(
    'Toplu fiyat güncelle',
    '<form onsubmit="event.preventDefault();applyBulk(obj(this))">' +
      select('Kategori', 'cat', 'Tümü', ['Tümü', ...D.cats]) +
      field(
        'Değişim (%) · indirim için eksi girin',
        'amount',
        10,
        'number',
        'min="-100" max="1000" step=".1" required',
      ) +
      '<p>Tüm porsiyon fiyatları dahildir.</p>' +
      btn('Uygula', '', 'check', 'primary') +
      '</form>',
  );
}
function applyBulk(b) {
  const adjust = (v) => Math.round(v * (100 + Number(b.amount))) / 100;
  save('Toplu fiyat', (d) =>
    d.products
      .filter((p) => b.cat === 'Tümü' || b.cat === p.cat)
      .forEach((p) => {
        p.price = adjust(p.price);
        if (p.variants) p.variants = p.variants.replace(/:\s*([\d.]+)/g, (_, v) => ':' + adjust(v));
      }),
  );
}
function missingCategories() {
  return ['Çorbalar', 'Ana Yemekler', 'Mezeler', 'Salatalar', 'Tatlılar', 'İçecekler'].filter(
    (x) => !D.cats.some((c) => lower(c) === lower(x)),
  );
}
function addCategories() {
  return save('Restoran kategorileri eklendi', (d) => d.cats.push(...missingCategories()));
}
function cats() {
  return (
    heading('Kategoriler', btn('Kategori ekle', 'category()', 'plus', 'primary')) +
    (isRestaurant() && missingCategories().length
      ? wrap(
          '<p>' +
            esc(missingCategories().join(', ')) +
            '</p>' +
            btn('Bu kategorileri ekle', 'addCategories()', 'utensils'),
          'panel',
        )
      : '') +
    wrap(
      D.cats
        .map((x, i) => {
          const n = D.products.filter((p) => p.cat === x).length;
          return wrap(
            drag(i) +
              '<b class="grow">' +
              esc(x) +
              '</b>' +
              n +
              ' ürün' +
              btn('', 'category(' + i + ')', 'pencil', 'bare', 'Düzenle') +
              (!n && D.cats.length > 1
                ? btn('', "removeItem('cats'," + i + ')', 'trash-2', 'bare', 'Sil')
                : ''),
            'item',
          );
        })
        .join(''),
      'panel',
    )
  );
}
function category(i = -1) {
  dialog(
    'Kategori',
    '<form onsubmit="event.preventDefault();rename(' +
      i +
      ',this.elements.cat.value.trim())">' +
      field('Kategori adı', 'cat', D.cats[i], 'text', 'required') +
      btn('Kaydet', '', 'check', 'primary') +
      '</form>',
  );
}
function rename(i, x) {
  filterCat = '';
  save('Kategori kaydedildi', (d) => {
    if (i < 0) d.cats.push(x);
    else {
      d.products.forEach((p) => {
        if (p.cat === d.cats[i]) p.cat = x;
      });
      d.cats[i] = x;
    }
  });
}
function deals() {
  return (
    heading('Kampanyalar', btn('Kampanya ekle', 'deal()', 'plus', 'primary')) +
    wrap(
      D.campaigns
        .map((x, i) =>
          wrap(
            '<div class="grow"><b>' +
              esc(x.title) +
              '</b><p>' +
              esc(x.info) +
              '</p><small>' +
              esc(x.start) +
              ' – ' +
              esc(x.end) +
              '</small></div>' +
              btn('', 'deal(' + i + ')', 'pencil', 'bare', 'Düzenle') +
              btn('', "removeItem('campaigns'," + i + ')', 'trash-2', 'bare', 'Sil'),
            'item',
          ),
        )
        .join('') || empty('Aktif kampanya yok.'),
      'panel',
    )
  );
}
function deal(i = D.campaigns.length) {
  const p = D.campaigns[i] || {};
  dialog(
    'Kampanya duyurusu',
    "<form onsubmit=\"event.preventDefault();save('Kampanya kaydedildi',d=>d.campaigns[" +
      i +
      ']=obj(this))">' +
      field('Başlık', 'title', p.title, 'text', 'required') +
      field('Açıklama ve koşullar', 'info', p.info, 'area', 'required') +
      pair(field('Başlangıç', 'start', p.start, 'date'), field('Bitiş', 'end', p.end, 'date')) +
      btn('Kaydet', '', 'check', 'primary') +
      '</form>',
  );
}

function edit(i = -1) {
  draft = structuredClone(D.products[i] || { id: uid(), cat: filterCat || D.cats[0] });
  recipe = draft.recipe || [];
  const p = draft;
  const photo =
    '<div class="photoBlock"><div id="shot">' +
    (p.pic ? pic(p, 'big') : icon('image-plus', 28)) +
    '</div><div class="photoText"><b>Ürün fotoğrafı</b><div class="row">' +
    btn(
      p.pic ? 'Değiştir' : 'Fotoğraf seç',
      "document.getElementById('productPhoto').click()",
      'upload',
      'pickPhoto',
    ) +
    '<input id="productPhoto" name="file" type="file" accept="image/*" hidden onchange="previewUpload(this)"><button type="button" id="clearPhoto" class="bare" onclick="window.clearPhoto()" ' +
    (p.pic ? '' : 'hidden') +
    '>Kaldır</button></div>' +
    tick('Işık ve renkleri iyileştir', 'enhance', true) +
    '</div></div>';
  const studioBox = me.ai
    ? '<details><summary>Fotoğraf stüdyosu</summary>' +
      select('Arka plan', 'style', 'Traverten', ['Traverten', 'Ceviz', 'Antrasit']) +
      '<p>Görsel OpenAI ile yeniden işlenir. Ürün ve porsiyonu kontrol edin.</p>' +
      wrap(
        btn('Stüdyo çekimi oluştur', 'runEdit(this,studio)', 'wand-sparkles') +
          btn('Geri al', 'undoPhoto()', 'undo-2'),
      ) +
      '</details>'
    : '';

  const live = i >= 0 && !p.hidden;
  const info =
    photo +
    studioBox +
    field(
      'Ürün adı',
      'name',
      p.name,
      'text',
      'required placeholder="Örn. ' + (isRestaurant() ? 'Izgara köfte' : 'Buzlu latte') + '"',
    ) +
    pair(select('Kategori', 'cat', p.cat, D.cats), priceField(p.price)) +
    '<div class="writeBox">' +
    field(
      'Nasıl hazırlıyorsunuz? <small>İsteğe bağlı</small>',
      'note',
      p.note,
      'area',
      'rows="2" placeholder="Örn. ' +
        (isRestaurant()
          ? 'Izgara köfte, bulgur pilavı ve közlenmiş biber'
          : 'Çift espresso, soğuk süt ve buz') +
        '"',
    ) +
    (me.ai ? btn('Yapay zekâ ile oluştur', 'prepareReview(true)', 'sparkles', 'makeCopy') : '') +
    '<p id="hint">' +
    (me.ai
      ? 'Yapay zekâyı seçerseniz fotoğraf ve notunuz OpenAI ile işlenir.'
      : 'Önizlemede düzenleyebileceğiniz bir açıklama hazırlayacağız.') +
    '</p></div>';
  const review =
    '<div class="previewTitle">' +
    icon('eye', 16) +
    ' Menü önizlemesi' +
    btn('Ürün bilgilerini değiştir', 'editStep(0)', 'pencil', 'bare') +
    '</div>' +
    '<div id="productSummary"></div>' +
    '<div class="copyArea">' +
    btn('Açıklamayı düzenle', 'changeCopy()', 'pencil', 'bare') +
    '<div id="copyEdit" hidden>' +
    field(
      'Menü açıklaması',
      'desc',
      p.desc,
      'area',
      'rows="2" placeholder="Müşterinin göreceği açıklamayı yazın"',
    ) +
    '</div></div>' +
    '<div class="checks"><h3>İçinde ne var?</h3><p id="checkPrompt"></p>' +
    field(
      'Malzemeler',
      'ingredients',
      p.ingredients,
      'text',
      'placeholder="Örn. ' + (isRestaurant() ? 'Dana eti, soğan, ekmek' : 'Espresso, süt, buz') + '"',
    ) +
    field('Alerjenler', 'allergens', p.allergens, 'text', 'placeholder="Örn. Süt, yumurta"') +
    '<div class="allergyPicks">' +
    ['Süt', 'Yumurta', 'Gluten', 'Soya', 'Fındık']
      .map((x) => btn(x, 'pickAllergen(' + key(x) + ',this)', 'plus', 'chip'))
      .join('') +
    '</div>' +
    '<p>Etiketi ve mutfakta çapraz temas ihtimalini kontrol edin. Gerekirse listeye başka alerjenler yazın.</p>' +
    '<div class="approval">' +
    tick('Malzemeleri ve alerjenleri kontrol ettim', 'verified', p.verified) +
    '</div></div>' +
    '<button type="button" class="moreSettings" onclick="editStep(2)">' +
    icon('settings-2') +
    '<span><b>Diğer seçenekler</b><small>Kalori, fiyat ve stok</small></span><small>İsteğe bağlı</small>' +
    icon('chevron-right') +
    '</button>';
  const settings =
    '<div class="extras"><p>İhtiyacınız olan ayarı açın. Diğerlerini olduğu gibi bırakabilirsiniz.</p>' +
    '<details id="calories"><summary>' +
    icon('flame') +
    'Kalori <small id="calorieStatus"></small></summary>' +
    sensesEditor(p) +
    '<details id="recipe"><summary>Malzemelerden hesapla</summary><p>Yalnızca otomatik hesaplama için kullanılır. Miktarı bir porsiyon için, besin değerlerini ise 100 g veya 100 ml için girin.</p><div id="rows"></div>' +
    btn('Malzeme ekle', "recipe.push(['',100,0,0,0,0]);unverify();renderRecipe();showSenses()", 'plus') +
    '<p id="sum"></p></details></details>' +
    '<details><summary>' +
    icon('cup-soda') +
    (isRestaurant()
      ? 'Porsiyonlar ve fiyatlar</summary><p>İlk fiyat bir porsiyon içindir. Yarım veya bir buçuk porsiyon için ayrı fiyat ekleyebilirsiniz.</p><div id="sizes"></div>'
      : 'Boyutlar ve fiyatlar</summary><p>İlk adımda girdiğiniz fiyat standart boy içindir. Farklı boy satıyorsanız ekleyin.</p><div id="sizes"></div>') +
    btn(isRestaurant() ? 'Porsiyon ekle' : 'Boyut ekle', 'addSize()', 'plus') +
    '</details>' +
    '<details><summary>' +
    icon('store') +
    'Stok ve menüdeki yeri</summary>' +
    tick('Menünün başında öne çıkar', 'featured', p.featured) +
    tick('Tükendi olarak göster', 'out', p.out) +
    select('Ürün türü', 'role', p.sense?.role || 'Otomatik', ['Otomatik', 'İçecek', 'Yiyecek']) +
    '</details>' +
    '<details><summary>' +
    icon('tag') +
    'Etiketler ve beslenme bilgisi</summary>' +
    field('Etiketler', 'tags', p.tags, 'text', 'placeholder="Örn. Soğuk, meyveli"') +
    field('Beslenme bilgisi', 'diet', p.diet) +
    '</details></div>';
  dialog(
    i < 0 ? 'Yeni ürün' : 'Ürünü düzenle',
    '<form id="edit" novalidate onsubmit="event.preventDefault()" data-live="' +
      live +
      '">' +
      '<div class="editSteps">' +
      btn('<span>1</span> Ürün bilgileri', 'editStep(0)') +
      btn('<span>2</span> Önizleme', 'prepareReview(false)') +
      '</div>' +
      '<div class="editScroll"><section id="infoStep">' +
      info +
      '</section><section id="reviewStep" hidden>' +
      review +
      '</section><section id="optionsStep" hidden>' +
      settings +
      '</section></div>' +
      '<div class="editError" role="alert" hidden></div>' +
      (!live ? '<div class="draftHelp">Taslaklar müşterilere görünmez.</div>' : '') +
      '<div class="editActions">' +
      btn('Vazgeç', 'closeM()', '', 'cancelEdit') +
      btn('Önizlemeye geç', 'prepareReview(false)', 'arrow-right', 'primary nextEdit') +
      btn(live ? 'Yayından kaldır' : 'Taslak kaydet', 'submitEdit(this.form,true)', '', 'draftEdit') +
      btn(
        live ? 'Güncelle' : 'Menüde yayımla',
        'submitEdit(this.form,false)',
        'check',
        'primary saveEdit',
      ) +
      btn('Önizlemeye dön', 'editStep(1)', 'arrow-left', 'primary finishEdit') +
      '</div></form>',
    true,
  );
  modal.classList.add('productEditor');
  modal.setAttribute('aria-label', i < 0 ? 'Yeni ürün' : 'Ürünü düzenle');
  modal.addEventListener('close', () => modal.removeAttribute('aria-label'), { once: true });
  modal.oncancel = (e) => {
    const f = $('#edit');
    if (!f) return;
    if (f.dataset.busy || f.dataset.step === '2') {
      e.preventDefault();
      if (!f.dataset.busy) editStep(1);
    }
  };
  const close = modal.querySelector('.between button');
  close.onclick = () => {
    if ($('#edit').dataset.step === '2') editStep(1);
    else closeM();
  };
  if (p.variants)
    for (const v of p.variants.split(',')) {
      const [name, price] = v.trim().split(':');
      addSize(name, price);
    }
  renderRecipe();
  const f = $('#edit');
  f.dataset.title = i < 0 ? 'Yeni ürün' : 'Ürünü düzenle';
  syncAllergens();
  f.addEventListener('input', (e) => {
    if (['ingredients', 'allergens', 'name', 'note', 'diet', 'desc'].includes(e.target.name)) unverify();
    $('.editError').hidden = true;
    if (e.target.name === 'allergens') syncAllergens();
    if (['desc', 'ingredients'].includes(e.target.name)) f.dataset.custom = 'yes';
    showSenses();
  });
  editStep(0);
}
function addSize(label = '', price = '') {
  $('#sizes').insertAdjacentHTML(
    'beforeend',
    wrap(
      field(
        isRestaurant() ? 'Porsiyon' : 'Boyut',
        'sizeName',
        label,
        'text',
        'placeholder="' + (isRestaurant() ? 'Yarım porsiyon' : 'Büyük') + '" pattern="[^:,]+" required',
      ) +
        field('Fiyat (₺)', 'sizePrice', price, 'number', 'min="0" step="0.01" required') +
        btn('', "this.closest('.sizeRow').remove()", 'trash-2', 'bare', 'Boyutu kaldır'),
      'sizeRow',
    ),
  );
  if (!label) $('#sizes').lastElementChild.querySelector('input').focus();
}

function allergensList() {
  return $('#edit')
    .elements.allergens.value.split(/[,;]+/)
    .map((x) => x.trim())
    .filter(Boolean);
}
function syncAllergens() {
  const values = allergensList().map(lower);
  for (const b of $$('.allergyPicks button')) {
    const on = values.includes(lower(b.textContent));
    b.setAttribute('aria-pressed', String(on));
    b.querySelector('i').style.setProperty('--icon', 'url(/i/' + (on ? 'check' : 'plus') + '.svg)');
  }
}
function pickAllergen(x) {
  const f = $('#edit'),
    list = allergensList(),
    has = list.some((k) => lower(k) === lower(x));
  f.elements.allergens.value = (has ? list.filter((k) => lower(k) !== lower(x)) : [...list, x]).join(
    ', ',
  );
  f.elements.allergens.dispatchEvent(new Event('input', { bubbles: true }));
}
function changeCopy() {
  const box = $('#copyEdit');
  box.hidden = !box.hidden;
  $('.copyArea button').innerHTML = box.hidden
    ? icon('pencil', 15) + 'Açıklamayı düzenle'
    : icon('check', 15) + 'Düzenlemeyi bitir';
  if (!box.hidden) $('#edit').elements.desc.focus();
}
function prepareReview(useAI) {
  const f = $('#edit'),
    v = f.elements;
  if (!v.name.value.trim()) return editError('Ürün adını girin.', v.name);
  if (!v.price.value || !v.price.validity.valid)
    return editError('Standart satış fiyatını girin.', v.price);
  const raw = JSON.stringify([v.name.value, v.note.value]);
  if (
    useAI ||
    (!me.ai &&
      !f.dataset.custom &&
      (!v.desc.value.trim() || (f.dataset.generated && f.dataset.generated !== raw)))
  ) {
    return runEdit(useAI ? $('.makeCopy') : $('.nextEdit'), generate);
  }
  if (!v.desc.value.trim() && v.note.value.trim()) v.desc.value = v.note.value.trim();
  editStep(1);
}
function editStep(step) {
  const f = $('#edit');
  if (!f || f.dataset.busy) return;
  f.dataset.step = step;
  $('#infoStep').hidden = step !== 0;
  $('#reviewStep').hidden = step !== 1;
  $('#optionsStep').hidden = step !== 2;
  $('.editSteps').hidden = step === 2;
  modal.querySelector('h2').textContent = step === 2 ? 'Diğer seçenekler' : f.dataset.title;
  $$('.editSteps button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === step)));
  $('.editScroll').scrollTop = 0;
  $('.editError').hidden = true;
  if (step === 1) {
    const v = f.elements;
    $('#productSummary').innerHTML =
      pic(draft) +
      '<div class="grow"><div class="between"><b>' +
      esc(v.name.value) +
      '</b><strong>' +
      money(v.price.value) +
      '</strong></div><p id="previewDesc"></p><span id="previewEnergy"></span> <span id="previewFlags"></span></div>';
    showPreviewFile();
    syncAllergens();
    if (!v.desc.value.trim() && $('#copyEdit').hidden) changeCopy();
  }
  showSenses();
}
function showPreviewFile() {
  const f = $('#productPhoto').files[0];
  if (!f) return;
  const image = new Image();
  image.className = 'pic';
  image.alt = '';
  image.style.objectFit = 'cover';
  image.src = URL.createObjectURL(f);
  image.onload = image.onerror = () => URL.revokeObjectURL(image.src);
  $('#productSummary .pic').replaceWith(image);
}
function clearPhoto() {
  const shot = $('#shot');
  delete shot.dataset.prev;
  draft.pic = '';
  $('#productPhoto').value = '';
  shot.innerHTML = icon('image-plus', 28);
  $('#clearPhoto').hidden = true;
  $('.pickPhoto').innerHTML = icon('upload') + 'Fotoğraf seç';
}
function editError(msg, control) {
  if (control) {
    const step = control.closest('#infoStep') ? 0 : control.closest('#optionsStep') ? 2 : 1;
    if (+$('#edit').dataset.step !== step) editStep(step);
    for (let el = control.parentElement; el && el !== modal; el = el.parentElement)
      if (el.tagName === 'DETAILS') el.open = true;
    if (control.name === 'desc' && $('#copyEdit').hidden) changeCopy();
    control.focus();
    control.scrollIntoView({ block: 'center' });
  }
  const err = $('.editError');
  err.textContent = msg;
  err.hidden = false;
}
async function runEdit(b, fn) {
  const f = $('#edit');
  if (f.dataset.busy) return;
  if (fn === generate && !f.elements.name.value.trim())
    return editError('Önce ürün adını girin.', f.elements.name);
  f.dataset.busy = '1';
  f.inert = true;
  modal.querySelector('.between button').disabled = true;
  $('.editError').hidden = true;
  const restore = () => {
    if (f.isConnected) modal.querySelector('.between button').disabled = false;
    f.inert = false;
    delete f.dataset.busy;
  };
  try {
    await busy(b, fn);
    if (f.isConnected && fn === generate) {
      restore();
      editStep(1);
    }
  } catch (e) {
    if (f.isConnected) {
      restore();
      editError(e.message);
    }
  } finally {
    restore();
  }
}
function submitEdit(f, asDraft) {
  if (f.dataset.busy) return;
  if (f.dataset.step !== '1') return;
  const v = f.elements;
  if (!v.name.value.trim()) return editError('Ürün adını girin.', v.name);
  for (const el of f.querySelectorAll('input,select,textarea')) {
    if (!el.validity.valid)
      return editError(el === v.price ? 'Geçerli bir fiyat girin.' : el.validationMessage, el);
  }
  if (!asDraft && !v.desc.value.trim())
    return editError('Menü açıklaması girin veya taslak olarak saklayın.', v.desc);
  if ((!asDraft || v.verified.checked) && !v.ingredients.value.trim())
    return editError('Doğrulama için içindekileri girin.', v.ingredients);
  if (!asDraft && !v.verified.checked)
    return editError('Yayınlamak için içeriği doğrulayın veya taslak olarak saklayın.', v.verified);
  if (v.energyMode.value === 'Kendim gireceğim' && !v.portionK.value)
    return editError('Bir porsiyonun kalorisini girin veya Otomatik seçin.', v.portionK);
  const bad = recipe.findIndex((r) => !r[0].trim() || r[1] <= 0);
  if (!asDraft && v.verified.checked && bad >= 0)
    return editError('Malzeme adını ve miktarını kontrol edin.', v['r' + bad + 'x0']);
  const sizes = $$('.sizeRow').map((r) => r.querySelector('[name=sizeName]').value.trim());
  if (sizes.some((n) => !n) || new Set(sizes.map(lower)).size !== sizes.length)
    return editError('Boyut adları boş veya aynı olamaz.', f.querySelector('[name=sizeName]'));
  if (
    asDraft &&
    f.dataset.live === 'true' &&
    !confirm('Bu ürün menüden kaldırılacak. Taslak olarak saklamak istiyor musunuz?')
  )
    return;
  runEdit($(asDraft ? '.draftEdit' : '.saveEdit'), () => storeProduct(f, asDraft));
}
const pantry = {
  Espresso: [3, 0.1, 0.4, 0.2],
  Süt: [61, 3.2, 4.8, 3.3],
  Buz: [0, 0, 0, 0],
  Şeker: [400, 0, 100, 0],
  'Karamel şurubu': [300, 0, 75, 0],
  Çilek: [32, 0.7, 7.7, 0.3],
  Labne: [220, 5, 4, 20],
  Un: [364, 10, 76, 1],
  Tereyağı: [717, 1, 0, 81],
  Yumurta: [143, 13, 1, 10],
};
function renderRecipe() {
  $('#rows').innerHTML =
    recipe
      .map((row, j) =>
        wrap(
          row
            .map((v, i) =>
              field(
                ['Malzeme', 'g / ml', 'kcal', 'Protein', 'Karb.', 'Yağ'][i],
                'r' + j + 'x' + i,
                v,
                i ? 'number' : 'text',
                (i ? 'min="0" step="any"' : 'list="pantry"') +
                  ' oninput="updateRecipe(' +
                  j +
                  ',' +
                  i +
                  ',this.value)"',
              ),
            )
            .join('') +
            btn(
              '',
              'recipe.splice(' + j + ',1);renderRecipe();unverify();showSenses()',
              'x',
              'bare',
              'Kaldır',
            ),
          'nutri',
        ),
      )
      .join('') +
    '<datalist id="pantry">' +
    Object.keys(pantry)
      .map((x) => '<option>' + x + '</option>')
      .join('') +
    '</datalist><small>Enerji ve makrolar 100 g veya 100 ml başınadır.</small>';
  sum();
}
function unverify() {
  $('#edit').elements.verified.checked = false;
}
function updateRecipe(j, i, x) {
  unverify();
  recipe[j][i] = i ? +x : x;
  if (!i && Object.hasOwn(pantry, x)) {
    recipe[j] = [x, recipe[j][1], ...pantry[x]];
    recipe[j].slice(2).forEach((v, k) => ($('#edit').elements['r' + j + 'x' + (k + 2)].value = v));
  }
  sum();
}
function sum() {
  const a = [2, 3, 4, 5].map(
    (i) => Math.round(recipe.reduce((a, r) => a + (r[1] * r[i]) / 100, 0) * 10) / 10,
  );
  $('#sum').textContent = recipe.length ? nutrition(a) : '';
  return recipe.length ? a : null;
}
const nutrition = (a) =>
  a[0] +
  ' kcal · ' +
  a[1] +
  ' g ' +
  wordsPlus('protein', 'protein', 'Eiweiß', 'белка', 'بروتين') +
  ' · ' +
  a[2] +
  ' g ' +
  wordsPlus('karbonhidrat', 'carbs', 'Kohlenhydrate', 'углеводов', 'كربوهيدرات') +
  ' · ' +
  a[3] +
  ' g ' +
  wordsPlus('yağ', 'fat', 'Fett', 'жира', 'دهون');
function previewUpload(input) {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) {
    input.value = '';
    return editError('Fotoğraf en fazla 10 MB olabilir.');
  }
  $('#clearPhoto').hidden = false;
  delete $('#shot').dataset.prev;
  $('.pickPhoto').innerHTML = icon('upload') + 'Değiştir';
  const image = new Image();
  image.className = 'pic big';
  image.style.objectFit = 'cover';
  image.src = URL.createObjectURL(file);
  image.onload = () => URL.revokeObjectURL(image.src);
  image.onerror = () => {
    URL.revokeObjectURL(image.src);
    if (image.isConnected) {
      clearPhoto();
      editError('Görsel açılamadı. Başka bir dosya seçin.');
    }
  };
  $('#shot').replaceChildren(image);
}
async function ensurePhoto(f) {
  const file = f.elements.file.files[0];
  if (file) {
    draft.pic = await upload(file, f.elements.enhance.checked);
    $('#shot').innerHTML = pic(draft, 'big');
    f.elements.file.value = '';
  }
}
async function studio() {
  const f = $('#edit');
  await ensurePhoto(f);
  const prev = draft.pic;
  const a = await api('studio', { pic: prev, style: f.elements.style.selectedIndex });
  draft.pic = a.pic;
  $('#shot').dataset.prev = prev;
  $('#shot').innerHTML = pic(draft, 'big');
}
function undoPhoto() {
  const s = $('#shot');
  if (s.dataset.prev) {
    draft.pic = s.dataset.prev;
    s.innerHTML = pic(draft, 'big');
  }
}
async function generate() {
  const f = $('#edit'),
    b = obj(f);
  if (!b.name.trim()) return toast('Önce ürün adını girin');
  await ensurePhoto(f);
  if (!me.ai) {
    recipe = [];
    renderRecipe();
  }
  const name = lower(b.name),
    latte = /latte|cappuccino|americano/.test(name) && !name.includes('matcha');
  let data = {
    desc: b.note
      ? b.note.trim().replace(/[.!]+$/, '') + '.'
      : isRestaurant()
        ? b.name + '.'
        : b.name + ' ile kısa bir mola.',
    ingredients: b.note,
    tags: '',
  };
  if (latte && !me.ai) {
    recipe = [['Espresso', 30, ...pantry.Espresso]];
    if (!name.includes('americano'))
      recipe.push(['Süt', name.includes('cappuccino') ? 120 : 200, ...pantry.Süt]);
    if (/caramel|karamel/.test(name)) recipe.push(['Karamel şurubu', 15, ...pantry['Karamel şurubu']]);
    if (/ice|soğuk/.test(name)) recipe.push(['Buz', 100, ...pantry.Buz]);
    data = {
      ...data,
      ingredients: recipe.map((r) => r[0]).join(', '),
      allergens: name.includes('americano') ? '' : 'Süt',
      cat: 'Kahveler',
      tags: /ice|soğuk/.test(name) ? 'Soğuk' : 'Sıcak',
    };
    if (!b.note)
      data.desc = name.includes('americano')
        ? 'Espressonun sade ve yoğun aroması.'
        : 'Espresso ve sütün yumuşak, dengeli buluşması.';
    renderRecipe();
    $('#recipe').open = false;
  }
  if (!me.ai && !latte) {
    const templates = [
      [
        /mercimek çorbasi/,
        'Kırmızı mercimekle hazırlanan sıcak bir çorba.',
        'Çorbalar',
        'Süt',
        [],
        'Kırmızı mercimek, havuç, soğan, tereyağı',
      ],
      [
        /izgara köfte/,
        'Izgarada pişen, baharatlı ve sulu dana köfteler.',
        'Ana Yemekler',
        'Gluten',
        [],
        'Dana kıyma, soğan, ekmek, baharat',
      ],
      [
        /kayseri mantisi/,
        'Sarımsaklı yoğurt ve tereyağı eşliğinde Kayseri mantısı.',
        'Ana Yemekler',
        'Gluten, yumurta, süt',
        [],
        'Un, yumurta, kıyma, yoğurt, sarımsak, tereyağı',
      ],
      [
        /^humus$/,
        'Nohut ve tahinin zeytinyağıyla buluştuğu kremamsı meze.',
        'Mezeler',
        'Susam',
        [],
        'Nohut, tahin, limon, zeytinyağı',
      ],
      [/^ayran$/, 'Ferahlatıcı, köpüklü ayran.', 'İçecekler', 'Süt', [], 'Yoğurt, su, tuz'],
      [
        /^(sade |tereyağli )?(kruvasan|croissant)$/,
        'Kat kat açılmış, tereyağlı ve çıtır kruvasan.',
        'Kahvaltı',
        'Gluten, süt, yumurta',
        [],
      ],
      [
        /cheesecake/,
        'Karamelize bisküvi tabanı ve yumuşak labne dolgulu cheesecake.',
        'Tatlılar',
        'Gluten, süt, yumurta, soya',
        [
          ['Labne', 80],
          ['Şeker', 12],
          ['Yumurta', 15],
          ['Tereyağı', 8],
          ['Bisküvi', 25, 480, 6, 70, 19],
          ['Lotus kreması', 15, 584, 3, 57, 38],
        ],
      ],
      [
        /limonata/,
        'Taze limonla ferah bir mola.',
        'Soğuk İçecekler',
        '',
        [
          ['Limon suyu', 50, 22, 0.4, 7, 0.2],
          ['Şeker', 18],
          ['Su', 200, 0, 0, 0, 0],
          ['Buz', 60],
        ],
      ],
      [
        /brownie|browni/,
        'Yoğun çikolatalı, yumuşak dokulu brownie.',
        'Tatlılar',
        'Gluten, süt, yumurta, soya',
        [
          ['Bitter çikolata', 30, 550, 6, 50, 36],
          ['Yumurta', 20],
          ['Un', 18],
          ['Şeker', 20],
          ['Tereyağı', 15],
        ],
      ],
      [
        /matcha/,
        'Matcha ve sütün dengeli buluşması.',
        'Soğuk İçecekler',
        'Süt',
        [
          ['Matcha', 3, 325, 30, 39, 5],
          ['Süt', 200],
          ['Buz', 80],
        ],
      ],
    ];
    const a = templates.find(([re]) => re.test(name));
    if (a) {
      recipe = a[4].map((r) => (r.length > 2 ? r : [...r, ...pantry[r[0]]]));
      data = {
        ...data,
        desc: b.note || a[1],
        cat: a[2],
        allergens: a[3],
        ingredients: recipe.length
          ? recipe.map((r) => r[0]).join(', ')
          : a[5] || 'Un, tereyağı, süt, yumurta, maya',
      };
      renderRecipe();
      $('#recipe').open = false;
    }
  }
  if (me.ai) {
    data = await api('generate', { name: b.name, note: b.note, pic: draft.pic });
    recipe = [];
    renderRecipe();
    if (
      Array.isArray(data.recipe) &&
      data.recipe.length &&
      data.recipe.every(
        (r) =>
          Array.isArray(r) &&
          r.length === 6 &&
          typeof r[0] === 'string' &&
          r.slice(1).every((n) => Number.isFinite(n) && n >= 0),
      )
    ) {
      recipe = data.recipe;
      renderRecipe();
      $('#recipe').open = false;
    }
  }
  f.dataset.generated = JSON.stringify([b.name, b.note]);
  delete f.dataset.custom;
  if (!me.ai && b.note.trim()) {
    data.ingredients = b.note.trim();
    recipe = [];
    renderRecipe();
  }
  for (const k of ['desc', 'ingredients', 'allergens', 'tags'])
    if (typeof data[k] === 'string' && (k !== 'cat' || D.cats.includes(data[k])))
      f.elements[k].value = data[k];
  unverify();
  showSenses();
  $('#hint').textContent = 'Yeniden oluşturursanız açıklama ve içerik güncellenir.';
}
async function storeProduct(f, asDraft) {
  await ensurePhoto(f);
  let p = { ...draft };
  for (const k of ['name', 'note', 'cat', 'desc', 'ingredients', 'allergens', 'tags', 'diet'])
    p[k] = f.elements[k].value.trim();
  if (p.desc !== draft.desc) for (const l of ['en', 'de', 'ru', 'ar']) delete p[l];
  p.hidden = asDraft;
  for (const k of ['featured', 'out', 'verified']) p[k] = f.elements[k].checked;
  if (asDraft) p.verified = false;
  if (!p.hidden && !p.verified)
    return toast('Yayın için içeriği doğrulayın veya taslak olarak kaydedin.');
  if (p.verified && recipe.some((r) => !r[0].trim() || r[1] <= 0))
    return toast('Malzeme adı ve miktarı gerekli.');
  if (!p.hidden && !p.desc) return toast('Açıklama ekleyin veya oluşturun.');
  p.variants = $$('.sizeRow')
    .map(
      (r) =>
        r.querySelector('[name=sizeName]').value.trim() +
        ':' +
        Number(r.querySelector('[name=sizePrice]').value),
    )
    .join(', ');
  p.price = +f.elements.price.value;
  p.recipe = recipe;
  p.nutrition = sum();
  setSenses(f, p, true);
  await save(asDraft ? 'Taslak kaydedildi, menüde görünmez' : 'Ürün menüde yayımlandı', (d) => {
    let i = d.products.findIndex((x) => x.id === p.id);
    if (i < 0) d.products.unshift(p);
    else d.products[i] = p;
  });
}
function importMenu() {
  dialog(
    'Menü aktar',
    '<p>Excel dosyasının ilk satırı başlık olmalı. Sütunlar sırasıyla ad, kategori, fiyat, açıklama, içerik ve alerjenler.</p><a class="more" href="/api/excel">Örnek Excel indir</a><p>' +
      (me.ai
        ? 'PDF ve fotoğraflar OpenAI ile okunur.'
        : 'PDF ve fotoğraf için OpenAI anahtarı gerekir.') +
      '</p><input type="file" id="importFile" accept=".xlsx,.pdf,image/*">' +
      btn('Dosyayı oku', 'busy(this,readFile)', 'scan-line', 'primary') +
      '<div id="imported"></div>',
  );
}
async function readFile() {
  const f = $('#importFile').files[0];
  if (!f) return toast('Dosya seçin');
  const fd = new FormData();
  fd.append('file', f);
  const a = await api('import', fd);
  imported = a.products
    .filter((p) => p.name)
    .map((x) => ({
      id: uid(),
      hidden: true,
      verified: false,
      price: +x.price || 0,
      ...Object.fromEntries(
        ['name', 'cat', 'desc', 'ingredients', 'allergens', 'tags', 'en', 'de', 'ru', 'ar'].map((k) => [
          k,
          String(x[k] || ''),
        ]),
      ),
    }));
  $('#imported').innerHTML = imported.length
    ? imported.map((p) => wrap('<b>' + esc(p.name) + '</b>' + money(p.price), 'item between')).join('') +
      btn('Taslaklara ekle', 'saveImport()', 'plus', 'primary')
    : empty('Ürün bulunamadı');
}
function saveImport() {
  save('Menü aktarıldı', (d) => {
    for (let p of imported) {
      p.cat = p.cat || d.cats[0];
      if (!d.cats.includes(p.cat)) d.cats.push(p.cat);
      d.products.push(p);
    }
  });
}
