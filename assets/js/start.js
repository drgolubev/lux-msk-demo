/* LUX MSK — обложка сайта (start.html).
   Тексты и фото берутся из cover.json, вещи для гида подарков — из products.json. */
(function () {
  var L = window.LR, S = window.SITE;

  // Бегущая строка с брендами
  var names = S.brands.map(function (b) { return '<a href="catalog.html?brand=' + encodeURIComponent(b.name) + '">' + L.esc(b.name) + '</a>'; }).join('');
  L.$('#marquee').innerHTML = '<div>' + names + '</div><div aria-hidden="true">' + names + '</div>';

  // Бюджеты: 1 — до 100 000, 2 — от 100 000 до 300 000, 3 — дороже 300 000
  var BUDGET = { 1: [0, 100000], 2: [100001, 300000], 3: [300001, Infinity] };
  var WHO = { women: 'для неё', men: 'для него' };
  var state = { who: 'women', budget: '2' };

  var coverData = fetch('cover.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });

  Promise.all([L.products(), coverData]).then(function (res) {
    var all = res[0], D = res[1] || {}, C = D.cover || {}, G = D.gifts || {}, GT = D.gates || {};

    // Обложка: подставляем то, что указано в админке
    if (C.title) L.$('#cover-title').textContent = C.title;
    if (C.text) L.$('#cover-text').textContent = C.text;
    if (C.button) L.$('#cover-btn').textContent = C.button;
    if (C.image) {
      var src = L.img(C.image, 1600);
      if (L.$('#cover-img').getAttribute('src') !== src) {
        L.$('#cover-img').src = src;
        L.$('#cover-src-m').srcset = C.imageMobile ? L.img(C.imageMobile, 900) : src;
      }
    }
    if (GT.women) L.$('#gate-women').textContent = GT.women;
    if (GT.men) L.$('#gate-men').textContent = GT.men;

    // Гид подарков можно выключить в админке после праздников
    if (G.show === false) {
      L.$('#gifts').hidden = true;
      L.$('#cover-btn').href = 'index.html';
      return;
    }
    if (G.title) L.$('#gifts-title').textContent = G.title;
    L.$('#gifts-text').textContent = G.text || '';

    function draw() {
      var b = BUDGET[state.budget];
      var list = all.filter(function (p) { return p.section === state.who && p.price >= b[0] && p.price <= b[1]; });
      // сначала аксессуары и сумки — их чаще дарят, потом остальное; внутри — новинки первыми
      var rank = { accessories: 0, bags: 1, shoes: 2, clothing: 3 };
      list.sort(function (x, y) { return (rank[x.category] - rank[y.category]) || ((y.isNew ? 1 : 0) - (x.isNew ? 1 : 0)) || (x.price - y.price); });
      list = list.slice(0, 8);
      var grid = L.$('#gifts-grid');
      grid.innerHTML = list.length ? list.map(function (p) { return L.card(p); }).join('') :
        '<p class="gifts__empty lead">В этом бюджете сейчас ничего нет в наличии. Напишите нам, подберём подарок под заказ.</p>';
      L.$('#gifts-all').href = 'catalog.html?section=' + state.who;
      L.$('#gifts-all').textContent = 'Все вещи ' + WHO[state.who];
      L.reveal(grid);
    }

    L.$$('.gifts__ctrl .chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.dataset.who ? 'who' : 'budget';
        state[key] = btn.dataset[key];
        L.$$('[data-' + key + ']').forEach(function (x) { var on = x === btn; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
        draw();
      });
    });
    draw();
  });
})();
