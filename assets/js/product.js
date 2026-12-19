(function () {
  var L = window.LR, S = window.SITE, C = S.contacts, K = window.CONTENT.product, N = window.CONTENT.nav;
  var id = L.param('id');

  L.products().then(function (all) {
    var p = all.filter(function (x) { return x.id === id; })[0];
    if (!p) { document.querySelector('main') ? document.querySelector('main').innerHTML = '<div class="empty" style="padding:120px 20px;text-align:center"><h2 class="display h-m">Товар скоро появится</h2><p class="lead">Каталог обновляется. Обновите страницу через минуту.</p></div>' : location.reload(); return; }
    var one = p.sizes.length === 1;
    var size = one ? p.sizes[0] : '';
    document.title = p.brand + ' — ' + p.name + ' — ' + S.name;
    // разметка товара для поисковиков (schema.org Product): название, бренд, фото, цена, наличие
    try {
      var abs = function (u) { return new URL(u, location.href).href; };
      var ld = document.createElement('script'); ld.type = 'application/ld+json';
      ld.textContent = JSON.stringify({
        '@context': 'https://schema.org', '@type': 'Product',
        name: p.brand + ' — ' + p.name, sku: p.id, brand: { '@type': 'Brand', name: p.brand },
        image: p.images.slice(0, 4).map(function (b) { return abs(L.img(b, 1200)); }),
        description: (p.description || []).join(' ').slice(0, 500),
        offers: { '@type': 'Offer', url: location.href, priceCurrency: 'RUB', price: p.price, availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition' }
      }).replace(/</g, '\\u003c');
      document.head.appendChild(ld);
    } catch (e) {}
    L.setChromeSection(p.section);

    var gallery = p.images.map(function (b, i) {
      return '<div class="card__ph" data-i="' + i + '"><img class="main" src="' + L.img(b, 900) + '" srcset="' + L.srcset(b) + '" sizes="(max-width: 900px) 100vw, 30vw" alt="' + L.esc(p.brand + ' — ' + p.name + ', фото ' + (i + 1)) + '"' + (i > 1 ? ' loading="lazy"' : ' fetchpriority="high"') + ' decoding="async"></div>';
    }).join('');

    var sizes = one
      ? '<div class="psizes"><div class="row"><span class="caps">' + K.size + '</span></div><p style="font-size:16px">' + L.esc(p.sizes[0]) + '</p></div>'
      : '<div class="psizes" id="psizes"><div class="row"><span class="caps">' + K.chooseSize + '</span><small>Размеры ' + (p.category === 'shoes' ? 'EU' : 'IT') + '</small></div><div class="sizes">' +
        p.sizes.map(function (s) { return '<label><input type="radio" name="size" value="' + s + '"><span>' + s + '</span></label>'; }).join('') + '</div></div>';

    var desc = (p.description || []).map(function (t) { return '<p>' + L.esc(t) + '</p>'; }).join('');
    var catUrl = 'catalog.html?section=' + p.section + '&category=' + p.category;

    L.$('#pdp').innerHTML =
      '<div class="gallery-wrap"><div class="gallery" id="gallery">' + gallery + '</div><span class="gallery-count" id="gcount">1 / ' + p.images.length + '</span></div>' +
      '<div class="pinfo">' +
        '<p class="crumbs"><a href="catalog.html?section=' + p.section + '">' + L.secTitle(p.section) + '</a> &nbsp;/&nbsp; <a href="' + catUrl + '">' + L.catTitle(p.category) + '</a></p>' +
        '<a class="pinfo__brand" href="catalog.html?brand=' + encodeURIComponent(p.brand) + '">' + L.brandMark(p.brand) + '</a>' +
        '<h1 class="display h-m">' + L.esc(p.name) + '</h1>' +
        '<p class="pinfo__price">' + L.price(p.price) + '</p>' +
        '<p class="pinfo__note">' + K.stock + '</p>' +
        sizes +
        '<div class="pactions">' +
          '<button class="btn btn--dark" id="buy">' + K.buy + '</button>' +
          '<a class="btn btn--line" id="tg" target="_blank" rel="noopener">' + L.ICON.tg + K.telegram + '</a>' +
          '<button class="fav-line' + (L.isFav(p.id) ? ' on' : '') + '" data-fav="' + p.id + '">' + L.ICON.heart + '<span>' + (L.isFav(p.id) ? K.favOn : K.favAdd) + '</span></button>' +
        '</div>' +
        '<div class="acc">' +
          (desc ? '<details open><summary>' + K.description + '</summary><div class="acc__b">' + desc + '</div></details>' : '') +
          '<details><summary>' + K.deliveryTitle + '</summary><div class="acc__b">' + K.delivery.map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div></details>' +
          '<details><summary>' + K.packTitle + '</summary><div class="acc__b">' + K.pack.map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div></details>' +
        '</div>' +
      '</div>';

    function tgText() {
      return K.tgText + ' ' + p.brand + ' — ' + p.name + (size && !one ? ', размер ' + size : '') + ', ' + L.price(p.price) + '.\n' + location.href;
    }
    function updTg() { L.$('#tg').href = L.tgLink(tgText()); }
    updTg();

    L.$$('input[name=size]').forEach(function (r) {
      r.addEventListener('change', function () { size = r.value; L.$('#psizes').classList.remove('err'); L.$('#psizes .caps').textContent = K.size + ' ' + size; updTg(); });
    });

    L.$('#buy').addEventListener('click', function () {
      if (!size) {
        var ps = L.$('#psizes'); ps.classList.add('err'); ps.querySelector('.caps').textContent = K.chooseSize;
        if (window.innerWidth <= 900) ps.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      L.openOrder({
        product: p, size: size,
        context: p.brand + ' — ' + p.name + (one ? '' : ', размер ' + size) + ', ' + L.price(p.price) + ' (' + p.id + ')'
      });
    });

    document.addEventListener('favs:change', function () {
      var b = L.$('.fav-line'); b.querySelector('span').textContent = L.isFav(p.id) ? K.favOn : K.favAdd;
    });

    // мобильная галерея: счётчик
    var g = L.$('#gallery');
    g.addEventListener('scroll', function () {
      var i = Math.round(g.scrollLeft / g.clientWidth) + 1;
      L.$('#gcount').textContent = i + ' / ' + p.images.length;
    }, { passive: true });

    // крупный просмотр
    g.addEventListener('click', function (e) {
      var ph = e.target.closest('.card__ph'); if (!ph) return;
      var z = L.$('#zoom');
      z.innerHTML = p.images.map(function (b) { return '<img src="' + L.img(b, 1200) + '" alt="">'; }).join('');
      L.open(z);
      var t = z.querySelectorAll('img')[+ph.dataset.i];
      setTimeout(function () { t && t.scrollIntoView(); }, 30);
    });

    // похожие
    // сначала тот же тип вещи, потом та же категория, внутри — тот же бренд; порядок свой для каждого товара
    var seed = function (x) { var h = 0, k = x.id + p.id; for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) | 0; return h; };
    var score = function (x) { return (x.category === p.category ? 4 : 0) + (x.type && x.type === p.type ? 2 : 0) + (x.brand === p.brand ? 1 : 0); };
    var rel = all.filter(function (x) { return x.id !== p.id && x.section === p.section; });
    rel.sort(function (a, b) { return score(b) - score(a) || seed(a) - seed(b); });
    L.$('#related').innerHTML = rel.slice(0, 4).map(function (x) { return L.card(x); }).join('');
    L.reveal();
  });
})();
