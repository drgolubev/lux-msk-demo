(function () {
  var L = window.LR, S = window.SITE, P = L.param, K = window.CONTENT.catalog, N = window.CONTENT.nav;
  var SEC = { women: N.women, men: N.men, all: K.allSections };

  var st = {
    section: P('section') || ((P('q') || P('brand') || P('fav')) ? 'all' : L.section()),
    category: P('category') || '',
    brands: P('brand') ? P('brand').split(',') : [],
    sizes: P('size') ? P('size').split(',') : [],
    q: P('q') || '',
    isNew: P('new') === '1',
    fav: P('fav') === '1',
    sort: P('sort') || ''
  };
  var all = [];

  function syncURL() {
    var u = new URLSearchParams();
    if (st.section) u.set('section', st.section);
    if (st.category) u.set('category', st.category);
    if (st.brands.length) u.set('brand', st.brands.join(','));
    if (st.sizes.length) u.set('size', st.sizes.join(','));
    if (st.q) u.set('q', st.q);
    if (st.isNew) u.set('new', '1');
    if (st.fav) u.set('fav', '1');
    if (st.sort) u.set('sort', st.sort);
    history.replaceState(null, '', 'catalog.html?' + u.toString());
    if (st.section !== 'all') localStorage.setItem('lr_section', st.section);
  }

  function match(p, skip) {
    skip = skip || {};
    if (st.fav && !L.isFav(p.id)) return false;
    if (!skip.section && st.section !== 'all' && p.section !== st.section) return false;
    if (!skip.category && st.category && p.category !== st.category) return false;
    if (!skip.brands && st.brands.length && st.brands.indexOf(p.brand) < 0) return false;
    if (!skip.sizes && st.sizes.length && !p.sizes.some(function (s) { return st.sizes.indexOf(s) > -1; })) return false;
    if (st.isNew && !p.isNew) return false;
    if (st.q) {
      var hay = (p.brand + ' ' + p.name + ' ' + L.catTitle(p.category) + ' ' + (p.description || []).join(' ')).toLowerCase();
      if (!st.q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; })) return false;
    }
    return true;
  }

  function opt(type, name, value, label, checked, count) {
    return '<label><input type="' + type + '" name="' + name + '" value="' + L.esc(value) + '"' + (checked ? ' checked' : '') + '><i></i><span>' + L.esc(label) + (count != null ? ' <small style="color:#b0a89e">' + count + '</small>' : '') + '</span></label>';
  }

  function filtersHTML() {
    var base = all.filter(function (p) { return match(p, { brands: 1 }); });
    var brandCount = {};
    base.forEach(function (p) { brandCount[p.brand] = (brandCount[p.brand] || 0) + 1; });
    // показываем бренды из конфига в его порядке + те, что есть в товарах
    var names = S.brands.map(function (b) { return b.name; });
    all.forEach(function (p) { if (names.indexOf(p.brand) < 0) names.push(p.brand); });
    names = names.filter(function (n) { return brandCount[n] || st.brands.indexOf(n) > -1; });

    var sizeSet = [];
    all.filter(function (p) { return match(p, { sizes: 1 }); }).forEach(function (p) {
      p.sizes.forEach(function (s) { if (s !== 'Один размер' && sizeSet.indexOf(s) < 0) sizeSet.push(s); });
    });
    var order = ['XS', 'S', 'M', 'L', 'XL'];
    sizeSet.sort(function (a, b) {
      var ia = order.indexOf(a), ib = order.indexOf(b);
      if (ia > -1 || ib > -1) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      return parseFloat(a) - parseFloat(b);
    });

    return '<form onsubmit="return false"><div class="fgroup"><h5>' + K.search + '</h5><input class="fsearch" name="q" type="search" value="' + L.esc(st.q) + '" placeholder="' + N.searchPlaceholder + '"></div>' +
      '<div class="fgroup"><h5>' + K.section + '</h5>' + ['women', 'men', 'all'].map(function (s) { return opt('radio', 'section', s, SEC[s], st.section === s); }).join('') + '</div>' +
      '<div class="fgroup"><h5>' + K.category + '</h5>' + opt('radio', 'category', '', K.allCategories, !st.category) + S.categories.map(function (c) { return opt('radio', 'category', c.id, c.title, st.category === c.id); }).join('') + '</div>' +
      (names.length ? '<div class="fgroup"><h5>' + K.brand + '</h5>' + names.map(function (n) { return opt('checkbox', 'brand', n, n, st.brands.indexOf(n) > -1, brandCount[n] || 0); }).join('') + '</div>' : '') +
      (sizeSet.length ? '<div class="fgroup"><h5>' + K.size + '</h5><div class="sizes">' + sizeSet.map(function (s) { return '<label><input type="checkbox" name="size" value="' + s + '"' + (st.sizes.indexOf(s) > -1 ? ' checked' : '') + '><span>' + s + '</span></label>'; }).join('') + '</div></div>' : '') +
      '<div class="fgroup">' + opt('checkbox', 'new', '1', K.onlyNew, st.isNew) + '</div>' +
      '<button class="freset" type="button" data-reset>' + K.reset + '</button></form>';
  }

  function readFrom(root, changed) {
    var g = function (n) { return L.$$('[name="' + n + '"]', root); };
    if (changed.name === 'q') st.q = changed.value.trim();
    var sec = g('section').filter(function (i) { return i.checked; })[0]; if (sec) st.section = sec.value;
    var cat = g('category').filter(function (i) { return i.checked; })[0]; if (cat) st.category = cat.value;
    st.brands = g('brand').filter(function (i) { return i.checked; }).map(function (i) { return i.value; });
    st.sizes = g('size').filter(function (i) { return i.checked; }).map(function (i) { return i.value; });
    var nw = g('new')[0]; if (nw) st.isNew = nw.checked;
  }

  function titles() {
    var eyebrow = st.section === 'all' ? K.catalog : SEC[st.section];
    var t = K.all;
    if (st.category) t = L.catTitle(st.category);
    if (st.isNew) t = st.category ? L.catTitle(st.category) : K.newIn;
    if (st.brands.length === 1) { eyebrow = st.category ? L.catTitle(st.category) : eyebrow; t = st.brands[0]; }
    if (st.q) { eyebrow = K.search; t = '«' + st.q + '»'; }
    if (st.fav) { eyebrow = K.catalog; t = K.favorites; }
    L.$('#c-eyebrow').textContent = eyebrow;
    var single = st.brands.length === 1 && !st.q && !st.fav;
    if (single) L.$('#c-title').innerHTML = L.brandMark(st.brands[0]);
    else L.$('#c-title').textContent = t;
    document.title = t + ' — ' + S.name;
  }

  function plural(n) {
    var a = n % 10, b = n % 100;
    return n + ' ' + (a === 1 && b !== 11 ? 'вещь' : (a >= 2 && a <= 4 && (b < 10 || b >= 20)) ? 'вещи' : 'вещей');
  }

  function render(skipFilters) {
    var list = all.filter(function (p) { return match(p); });
    if (st.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
    else if (st.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
    else list.sort(function (a, b) { return (b.isNew - a.isNew); });

    titles();
    L.$('#c-count').textContent = plural(list.length);
    var active = st.brands.length + st.sizes.length + (st.category ? 1 : 0) + (st.q ? 1 : 0) + (st.isNew ? 1 : 0);
    L.$('#f-active').textContent = active ? '· ' + active : '';

    var sizes = '(max-width: 900px) 50vw, (max-width: 1180px) 33vw, 25vw';
    if (list.length) {
      L.$('#grid').innerHTML = list.map(function (p) { return L.card(p, { sizes: sizes }); }).join('');
    } else {
      var brand = st.brands.length === 1 ? st.brands[0] : '';
      L.$('#grid').innerHTML = st.fav
        ? '<div class="empty"><h2 class="display h-m">' + K.favEmptyTitle + '</h2><p class="lead">' + K.favEmptyText + '</p><a class="link" href="catalog.html">' + K.favEmptyLink + '</a></div>'
        : '<div class="empty"><h2 class="display h-m">' + (brand ? K.emptyBrandTitle.replace('{brand}', L.esc(brand)) : K.emptyTitle) + '</h2><p class="lead">' + K.emptyText + '</p><div style="max-width:320px;margin:0 auto"><button class="btn btn--dark" id="empty-order">' + K.emptyButton + '</button></div><p style="margin-top:26px"><button class="freset" data-reset>' + K.reset + '</button></p></div>';
      var eo = L.$('#empty-order');
      if (eo) eo.addEventListener('click', function () {
        L.openOrder({ title: window.CONTENT.form.requestTitle, context: 'Запрос под заказ' + (brand ? ': ' + brand : ''), comment: brand ? brand + ', модель: ' : (st.q || '') });
      });
    }
    if (!skipFilters) {
      L.$('#filters').innerHTML = filtersHTML();
      L.$('#filters-m').innerHTML = filtersHTML();
    }
    L.$('#f-apply').textContent = K.show + ' ' + plural(list.length);
    syncURL();
  }

  function onChange(e) {
    var root = e.currentTarget;
    readFrom(root, e.target);
    render(e.target.name === 'q');
    if (e.target.name === 'q') { // обновить фильтры, не сбивая курсор
      var other = root.id === 'filters' ? '#filters-m' : '#filters';
      L.$(other).innerHTML = filtersHTML();
    }
  }
  ['#filters', '#filters-m'].forEach(function (id) {
    var el = L.$(id);
    el.addEventListener('change', function (e) { if (e.target.name !== 'q') onChange(e); });
    el.addEventListener('input', function (e) { if (e.target.name === 'q') onChange(e); });
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-reset]')) {
      st.category = ''; st.brands = []; st.sizes = []; st.q = ''; st.isNew = false;
      if (st.fav) st.fav = false;
      render();
    }
  });
  L.$('#sort').value = st.sort;
  L.$('#sort').addEventListener('change', function () { st.sort = this.value; render(true); });
  L.$('#f-open').addEventListener('click', function () { L.open(L.$('#f-drawer')); });
  document.addEventListener('favs:change', function () { if (st.fav) render(); });

  L.products().then(function (p) { all = p; render(); });
})();
