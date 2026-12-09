(function () {
  var L = window.LR, S = window.SITE, C = S.contacts, T = window.CONTENT, sec = L.section();

  document.title = T.meta.homeTitle;
  L.$$('.js-sec-link').forEach(function (a) { a.href = 'catalog.html?section=' + sec + '&new=1'; });

  // Бегущая строка: бренды из config.js, повторены дважды для бесшовного круга
  var names = S.brands.map(function (b) { return '<a href="catalog.html?brand=' + encodeURIComponent(b.name) + '">' + L.esc(b.name) + '</a>'; }).join('');
  L.$('#marquee').innerHTML = '<div>' + names + '</div><div aria-hidden="true">' + names + '</div>';

  // Образ недели: фото + вещи из него. Меняется здесь: img — фото образа, items — id товаров из products.json
  var LOOKS = {
    women: { img: 'assets/demo/products/loro-piana-cashmere-turtleneck-2', items: ['loro-piana-cashmere-turtleneck', 'bottega-veneta-liberta', 'gianvito-rossi-ankle-boots', 'chanel-black-sunglasses'] },
    men:   { img: 'assets/demo/products/brunello-cucinelli-trousers-4',   items: ['tom-ford-denim-shirt', 'brunello-cucinelli-trousers', 'santoni-chelsea', 'prada-re-nylon-crossbody'] }
  };
  // Мужской раздел (тёмная секция)
  var MEN = ['kiton-wool-coat', 'zegna-cashmere-jumper', 'loro-piana-silk-jacket', 'loro-piana-open-walk'];

  L.products().then(function (all) {
    var byId = function (id) { return all.filter(function (p) { return p.id === id; })[0]; };
    var mine = all.filter(function (p) { return p.section === sec; });
    var list = mine.filter(function (p) { return p.isNew; }).concat(mine.filter(function (p) { return !p.isNew; })).slice(0, 8);
    L.$('#new-grid').innerHTML = list.map(function (p) { return L.card(p); }).join('');
    L.$('#men-grid').innerHTML = MEN.map(byId).filter(Boolean).map(function (p) { return L.card(p); }).join('');

    var look = LOOKS[sec] || LOOKS.women, K = T.look;
    var items = look.items.map(byId).filter(Boolean);
    L.$('#look-img').src = L.img(look.img, 900);
    L.$('#look-text').innerHTML = K.text[sec] || K.text.women;
    L.$('#look-list').innerHTML = items.map(function (p) {
      var url = 'product.html?id=' + encodeURIComponent(p.id);
      return '<li><a class="look__th" href="' + url + '"><img src="' + L.img(p.images[0], 600) + '" alt="" loading="lazy"></a>' +
        '<a class="look__meta" href="' + url + '"><span class="card__brand">' + L.esc(p.brand) + '</span><span class="card__name">' + L.esc(p.name) + '</span><span class="card__price">' + L.price(p.price) + '</span></a>' +
        '<a class="link" href="' + url + '">' + K.order + '</a></li>';
    }).join('');
    var sum = items.reduce(function (s, p) { return s + p.price; }, 0);
    L.$('#look-sum').textContent = L.price(sum);
    L.$('#look-all').addEventListener('click', function () {
      L.openOrder({
        title: K.orderAll,
        context: K.title + ': ' + items.map(function (p) { return p.brand + ' — ' + p.name + ' (' + p.id + ')'; }).join('; ') + '. Итого ' + L.price(sum),
        comment: 'Размеры: '
      });
    });
    L.reveal();
  });

  // Бренды: одним шрифтом. Если в config.js указан файл логотипа — показываем его.
  L.$('#brands-grid').innerHTML = S.brands.map(function (b) {
    return '<a href="catalog.html?brand=' + encodeURIComponent(b.name) + '" aria-label="' + L.esc(b.name) + '">' +
      (b.logo ? '<img src="' + b.logo + '" alt="' + L.esc(b.name) + '" loading="lazy">' : L.esc(b.name)) + '</a>';
  }).join('');

  var K = T.contacts;
  L.$('#contacts-grid').innerHTML =
    '<div><span class="caps">' + K.address + '</span><p>' + L.esc(C.address) + '</p></div>' +
    '<div><span class="caps">' + K.hours + '</span><p>' + L.esc(C.hours) + '</p></div>' +
    '<div><span class="caps">' + K.phone + '</span><a href="tel:' + C.phoneRaw + '">' + L.esc(C.phone) + '</a></div>' +
    '<div><span class="caps">' + K.write + '</span><a href="' + L.tgLink() + '" target="_blank" rel="noopener">Telegram</a><br><a href="https://wa.me/' + C.whatsapp + '" target="_blank" rel="noopener">WhatsApp</a></div>';
  L.reveal();
})();
