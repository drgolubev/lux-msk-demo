/* LUX MSK — общий код для всех страниц */
(function () {
  var S = window.SITE, C = S.contacts, T = window.CONTENT, N = T.nav, F = T.form, FT = T.footer;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>',
    heartH: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    burger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M3 8h18M3 16h18"/></svg>',
    tg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 4L3 11.2l6.3 2.3L18 7.5l-6.8 7.3 7 5.2z"/></svg>'
  };

  /* ---------- helpers ---------- */
  function price(n) { return n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function param(k) { return new URLSearchParams(location.search).get(k); }
  function catTitle(id) { var c = S.categories.filter(function (x) { return x.id === id; })[0]; return c ? c.title : ''; }
  function tgLink(text) { return 'https://t.me/' + C.telegram + (text ? '?text=' + encodeURIComponent(text) : ''); }

  /* Тексты из content.js: элемент с data-t="hero.title" получает CONTENT.hero.title */
  function t(path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, T); }
  function fillTexts(root) {
    $$('[data-t]', root).forEach(function (el) { var v = t(el.dataset.t); if (v != null) el.innerHTML = v; });
    $$('[data-t-ph]', root).forEach(function (el) { var v = t(el.dataset.tPh); if (v != null) el.placeholder = v; });
  }

  /* Название бренда: одним шрифтом сайта, как и везде */
  function brandSlug(name) { return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
  function brandMark(name) { return esc(name); }

  /* section (Женское / Мужское) remembered between pages */
  // только «women» / «men»: значение из ссылки попадает в разметку, поэтому чужое не принимаем
  function okSec(s) { return s && S.sections && Object.prototype.hasOwnProperty.call(S.sections, s) ? s : ''; }
  function secTitle(s) { return (N[s] || (S.sections[s] && S.sections[s].title) || ''); }
  function secCats(s) { var x = S.sections[s]; return x ? S.categories.filter(function (c) { return x.cats.indexOf(c.id) > -1; }).sort(function (a, b) { return x.cats.indexOf(a.id) - x.cats.indexOf(b.id); }) : S.categories; }
  var ADULT = { women: 1, men: 1 }; // для них есть своя главная страница; детское и дом открываются каталогом
  function section() { var s = okSec(param('section')); if (s) return s; try { s = okSec(localStorage.getItem('lr_section')); } catch (e) {} return s || 'women'; }
  function setSection(s) { if (okSec(s)) try { localStorage.setItem('lr_section', s); } catch (e) {} }

  /* ---------- favorites ---------- */
  function favs() { try { return JSON.parse(localStorage.getItem('lr_favs') || '[]'); } catch (e) { return []; } }
  function isFav(id) { return favs().indexOf(id) > -1; }
  function toggleFav(id) {
    var f = favs(), i = f.indexOf(id);
    if (i > -1) f.splice(i, 1); else f.push(id);
    localStorage.setItem('lr_favs', JSON.stringify(f));
    updateFavCount();
    $$('[data-fav="' + id + '"]').forEach(function (b) { b.classList.toggle('on', i === -1); b.setAttribute('aria-pressed', i === -1); });
    document.dispatchEvent(new CustomEvent('favs:change'));
    return i === -1;
  }
  function updateFavCount() { $$('.js-favcount').forEach(function (el) { var n = favs().length; el.textContent = n ? n : ''; }); }

  /* ---------- products ---------- */
  var _p;
  function products() {
    if (!_p) {
      _p = fetch('products.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
      _p.catch(loadFailed);
    }
    return _p;
  }
  // каталог не загрузился (нет сети и т.п.) — честно сказать и дать связаться, а не показывать пустую страницу
  function loadFailed() {
    if ($('.load-fail')) return;
    var m = document.createElement('div');
    m.className = 'load-fail';
    m.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:90;background:#1d1c1a;color:#fff;padding:14px 20px;font-size:14px;max-width:calc(100% - 32px);text-align:center';
    m.innerHTML = 'Не удалось загрузить каталог. <a href="" style="color:#fff;border-bottom:1px solid">Обновить страницу</a> или написать нам в <a href="' + tgLink() + '" target="_blank" rel="noopener" style="color:#fff;border-bottom:1px solid">Telegram</a>.';
    document.body.appendChild(m);
  }
  // фото товаров brand-msk лежат облегчёнными копиями: <имя>-600.webp (карточки) и <имя>-1200.webp (страница товара)
  var BM = /^(assets\/products\/bm\/.+)\.jpg$/i;
  function img(base, w) {
    base = /^https?:/i.test(base) ? base : String(base || '').replace(/^\/+/, '');
    var m = base.match(BM); if (m) return m[1] + (w <= 600 ? '-600' : '-1200') + '.webp';
    return /\.(jpe?g|png|webp|gif|avif)$/i.test(base) ? base : base + '-' + w + '.webp';
  }
  function srcset(base) {
    if (BM.test(String(base || '').replace(/^\/+/, ''))) return img(base, 600) + ' 600w, ' + img(base, 1200) + ' 1200w';
    var b = img(base, 600); return /-600\.webp$/.test(b) ? b + ' 600w, ' + img(base, 900) + ' 900w' : b;
  }

  function card(p, opts) {
    opts = opts || {};
    var sizes = opts.sizes || '(max-width: 900px) 50vw, 25vw';
    var alt = p.images[1];
    var url = 'product.html?id=' + encodeURIComponent(p.id);
    return '<article class="card">' +
      '<a class="card__ph" href="' + url + '" aria-label="' + esc(p.brand + ', ' + p.name) + '">' +
        '<span class="layer' + (alt ? '' : ' solo') + '"><img src="' + img(p.images[0], 600) + '" srcset="' + srcset(p.images[0]) + '" sizes="' + sizes + '" alt="' + esc(p.brand + ' — ' + p.name) + '" loading="lazy" decoding="async"></span>' +
        (alt ? '<span class="layer alt"><img src="' + img(alt, 600) + '" srcset="' + srcset(alt) + '" sizes="' + sizes + '" alt="" loading="lazy" decoding="async"></span>' : '') +
      '</a>' +
      '<button class="fav' + (isFav(p.id) ? ' on' : '') + '" data-fav="' + p.id + '" aria-label="В избранное" aria-pressed="' + isFav(p.id) + '">' + ICON.heart + '</button>' +
      '<a class="card__meta" href="' + url + '">' +
        '<span class="card__brand">' + esc(p.brand) + '</span>' +
        '<span class="card__name">' + esc(p.name) + '</span>' +
        '<span class="card__price">' + price(p.price) + '</span>' +
      '</a></article>';
  }

  /* ---------- header / footer ---------- */
  function logoHTML() { return S.logo ? '<img src="' + S.logo + '" alt="' + esc(S.name) + '">' : esc(S.name); }

  function navHTML(sec, page, cat) {
    return '<a href="catalog.html?section=' + sec + '&new=1"' + (param('new') ? ' class="on"' : '') + '>' + N.newIn + '</a>' +
      secCats(sec).map(function (c) { return '<a href="catalog.html?section=' + sec + '&category=' + c.id + '"' + (page === 'catalog' && cat === c.id ? ' class="on"' : '') + '>' + c.title + '</a>'; }).join('') +
      '<a href="home.html#brands">' + N.brands + '</a><a class="accent" href="home.html#concierge">' + N.toOrder + '</a>';
  }
  // страница товара: шапка должна показывать раздел самого товара, а не последний открытый
  function setChromeSection(sec) {
    if (!okSec(sec)) return;
    setSection(sec);
    $$('.tab[data-section]').forEach(function (t) { t.classList.toggle('on', t.dataset.section === sec); });
    var nv = navHTML(sec, document.body.dataset.page, param('category'));
    var a = $('.nav'); if (a) a.innerHTML = nv;
    var m = $('.mmenu__list'); if (m) m.innerHTML = nv + '<a href="catalog.html?fav=1">' + N.favorites + '</a>';
  }
  function renderChrome() {
    var sec = section();
    var page = document.body.dataset.page;
    if (page === 'home' && !ADULT[sec]) sec = 'women'; // главная — только женское / мужское
    var cat = param('category');
    var nav = navHTML(sec, page, cat);
    var noTab = page === 'start'; // на обложке раздел ещё не выбран
    var tabs = Object.keys(S.sections).map(function (s) { return '<a class="tab' + (sec === s && !noTab ? ' on' : '') + '" data-section="' + s + '" href="#">' + esc(secTitle(s)) + '</a>'; }).join('');

    var top = document.createElement('div');
    top.innerHTML =
      '<div class="topbar"><div class="wrap">' +
        '<span class="tb-l">' + esc(C.phone) + '</span>' +
        '<span class="tb-c">' + esc(S.topbar || T.topbar.delivery) + '</span>' +
        '<a class="tb-r" href="' + tgLink() + '" target="_blank" rel="noopener">Telegram</a>' +
      '</div></div>' +
      '<header class="header"><div class="wrap">' +
        '<div class="header__row">' +
          '<div class="header__l">' +
            '<button class="hbtn burger" aria-label="' + N.menu + '">' + ICON.burger + '</button>' +
            '<button class="hbtn js-search" aria-label="' + N.search + '">' + ICON.search + '<span class="lbl">' + N.search + '</span></button>' +
          '</div>' +
          '<a class="logo" href="index.html">' + logoHTML() + '</a>' +
          '<div class="header__r">' +
            '<a class="hbtn" href="catalog.html?fav=1" aria-label="' + N.favorites + '">' + ICON.heartH + '<span class="lbl">' + N.favorites + '</span><span class="count js-favcount"></span></a>' +
          '</div>' +
        '</div>' +
        '<div class="header__tabs">' + tabs + '</div>' +
      '</div><nav class="nav">' + nav + '</nav></header>' +
      '<div class="search" role="dialog" aria-label="' + N.search + '"><button class="x js-close" aria-label="' + N.close + '">' + ICON.close + '</button>' +
        '<form action="catalog.html"><input type="hidden" name="section" value="all"><input name="q" type="search" placeholder="' + N.searchPlaceholder + '" autocomplete="off" aria-label="' + N.search + '">' +
        '<div class="hint">' + ['Сумки', 'Кашемир', 'Loro Piana', 'Saint Laurent', 'Обувь'].map(function (h) { return '<a href="catalog.html?q=' + encodeURIComponent(h) + '">' + h + '</a>'; }).join('') + '</div></form></div>' +
      '<div class="mmenu" role="dialog" aria-label="' + N.menu + '"><button class="x js-close" style="top:14px" aria-label="' + N.close + '">' + ICON.close + '</button>' +
        '<a class="logo" href="index.html" style="align-self:flex-start;font-size:30px;padding-left:0">' + logoHTML() + '</a>' +
        '<div class="mmenu__tabs">' + tabs + '</div>' +
        '<nav class="mmenu__list">' + nav + '<a href="catalog.html?fav=1">' + N.favorites + '</a></nav>' +
        '<div class="mmenu__foot"><a href="tel:' + C.phoneRaw + '">' + esc(C.phone) + '</a><a href="' + tgLink() + '">Telegram</a><span>' + esc(C.hours) + '</span></div>' +
      '</div>';
    var frag = document.createDocumentFragment();
    while (top.firstChild) frag.appendChild(top.firstChild);
    document.body.insertBefore(frag, document.body.firstChild);

    var foot = document.createElement('footer');
    foot.className = 'footer';
    foot.innerHTML = '<div class="wrap"><div class="footer__top">' +
      '<div><a class="logo" href="index.html">' + logoHTML() + '</a><p class="footer__note">' + FT.note + '</p></div>' +
      '<div><h4>' + FT.catalog + '</h4><ul>' + S.categories.map(function (c) { return '<li><a href="catalog.html?category=' + c.id + '">' + c.title + '</a></li>'; }).join('') + '<li><a href="home.html#brands">' + N.brands + '</a></li></ul></div>' +
      '<div><h4>' + FT.buyers + '</h4><ul><li><a href="home.html#concierge">' + FT.toOrder + '</a></li><li><a href="home.html#contacts">' + FT.delivery + '</a></li><li><a href="catalog.html?fav=1">' + N.favorites + '</a></li></ul></div>' +
      '<div><h4>' + FT.contact + '</h4><ul><li><a href="tel:' + C.phoneRaw + '">' + esc(C.phone) + '</a></li><li><a href="' + tgLink() + '" target="_blank" rel="noopener">Telegram</a></li><li><a href="https://wa.me/' + C.whatsapp + '" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="mailto:' + C.email + '">' + esc(C.email) + '</a></li></ul></div>' +
      '</div><div class="footer__bot"><span>© ' + new Date().getFullYear() + ' ' + esc(S.name) + '</span><span>' + FT.city + '</span></div></div>';
    document.body.appendChild(foot);

    /* the shared drawer for orders */
    var d = document.createElement('div');
    d.innerHTML = '<div class="veil"></div><aside class="drawer" id="order" role="dialog" aria-label="' + F.orderTitle + '"><div class="drawer__head"><span class="caps">' + F.orderTitle + '</span><button class="x js-close" aria-label="' + N.close + '">' + ICON.close + '</button></div><div class="drawer__body"></div></aside>';
    while (d.firstChild) document.body.appendChild(d.firstChild);

    updateFavCount();
    setHeaderVar();
  }

  function setHeaderVar() {
    var h = $('.header'); if (!h) return;
    document.documentElement.style.setProperty('--header-h', h.offsetHeight + 'px');
  }

  /* ---------- overlays ---------- */
  function open(el) { el.classList.add('open'); document.body.classList.add('locked'); if (el.classList.contains('drawer')) $('.veil').classList.add('open'); }
  function closeAll() { $$('.search.open,.mmenu.open,.drawer.open,.veil.open,.zoom.open').forEach(function (e) { e.classList.remove('open'); }); document.body.classList.remove('locked'); }

  /* ---------- order form ---------- */
  function orderForm(o) {
    // o: {title, product, size, comment, context}
    var mini = o.product ? '<div class="mini"><div class="card__ph"><img class="main" src="' + img(o.product.images[0], 600) + '" alt=""></div><div><span class="card__brand">' + esc(o.product.brand) + '</span><span class="card__name">' + esc(o.product.name) + (o.size && o.size !== 'Один размер' ? ' · размер ' + esc(o.size) : '') + '</span><span class="card__price">' + price(o.product.price) + '</span></div></div>' : '';
    return '<form class="js-lead" novalidate>' +
      '<h2 class="display h-m" style="margin:0 0 30px">' + (o.title || F.orderTitle) + '</h2>' + mini +
      '<input type="hidden" name="context" value="' + esc(o.context || '') + '">' +
      (o.product ? '<input type="hidden" name="product_id" value="' + esc(o.product.id) + '"><input type="hidden" name="img" value="' + esc(img(o.product.images[0], 1200)) + '"><input type="hidden" name="price" value="' + esc(o.product.price) + '">' : '') +
      // ловушка для спам-ботов: человек это поле не видит и не заполняет
      '<label aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden">Сайт<input name="website" tabindex="-1" autocomplete="off"></label>' +
      (o.size ? '<input type="hidden" name="size" value="' + esc(o.size) + '">' : '') +
      '<label class="field"><span>' + F.name + '</span><input name="name" autocomplete="name" required></label>' +
      '<label class="field"><span>' + F.phone + '</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7" required></label>' +
      '<span class="field" style="margin-bottom:12px"><span>' + F.method + '</span></span>' +
      '<div class="choice">' + F.methods.map(function (m, i) { return '<label><input type="radio" name="method" value="' + m + '"' + (i === 0 ? ' checked' : '') + '><span>' + m + '</span></label>'; }).join('') + '</div>' +
      '<label class="field"><span>' + F.comment + '</span><textarea name="comment" rows="2">' + esc(o.comment || '') + '</textarea></label>' +
      '<button class="btn btn--dark" type="submit">' + F.orderButton + '</button>' +
      '<p class="legal">' + F.orderNote + '</p>' +
      '<div class="form-done"><h2 class="display h-m" style="margin:0 0 16px">' + F.doneTitle + '</h2><p class="lead">' + F.doneText + '</p></div>' +
      '</form>';
  }
  function openOrder(o) {
    var body = $('#order .drawer__body');
    body.innerHTML = orderForm(o);
    bindLeadForms(body);
    open($('#order'));
    setTimeout(function () { var f = $('input[name=name]', body); if (f && window.innerWidth > 900) f.focus(); }, 500);
  }

  function maskPhone(inp) {
    inp.addEventListener('input', function () {
      var d = inp.value.replace(/\D/g, '');
      if (!d) { inp.value = ''; return; }
      if (d[0] === '8') d = '7' + d.slice(1);
      if (d[0] !== '7') d = '7' + d;
      d = d.slice(0, 11);
      // разделитель ставим, только когда после него уже есть цифра, — иначе Backspace «застревает»
      var r = '+7';
      if (d.length > 1) r += ' (' + d.slice(1, 4);
      if (d.length > 4) r += ') ' + d.slice(4, 7);
      if (d.length > 7) r += '-' + d.slice(7, 9);
      if (d.length > 9) r += '-' + d.slice(9, 11);
      inp.value = r;
    });
  }

  function bindLeadForms(root) {
    $$('form.js-lead', root).forEach(function (f) {
      if (f.dataset.bound) return; f.dataset.bound = 1;
      var ph = $('input[name=phone]', f); if (ph) maskPhone(ph);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true;
        $$('[required]', f).forEach(function (i) {
          var bad = !i.value.trim() || (i.name === 'phone' && i.value.replace(/\D/g, '').length < 11);
          i.closest('.field').classList.toggle('err', bad); if (bad) ok = false;
        });
        if (!ok) return;
        var btn = $('button[type=submit]', f); btn.disabled = true;
        var data = {}; new FormData(f).forEach(function (v, k) { data[k] = v; });
        data.page = location.href;
        var done = function () { f.classList.add('sent'); };
        var fail = function () {
          btn.disabled = false;
          var n = $('.form-fail', f);
          if (!n) { n = document.createElement('p'); n.className = 'legal form-fail'; btn.insertAdjacentElement('afterend', n); }
          n.innerHTML = F.fail.replace('Telegram', '<a href="' + tgLink('Здравствуйте. ' + (data.context || '') + ' ' + (data.comment || '')) + '" style="border-bottom:1px solid">Telegram</a>') + ' ' + esc(C.phone) + '.';
        };
        if (S.demoForm) { done(); return; }
        var ctl = window.AbortController ? new AbortController() : null;
        if (ctl) setTimeout(function () { ctl.abort(); }, 20000);
        fetch(S.orderEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: ctl ? ctl.signal : undefined })
          .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
          .then(function (res) { if (res && res.ok === false) fail(); else done(); })
          .catch(fail);
      });
    });
  }

  /* ---------- events ---------- */
  function bind() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      var fav = t.closest('[data-fav]');
      if (fav) { e.preventDefault(); toggleFav(fav.dataset.fav); return; }
      var tab = t.closest('[data-section]');
      if (tab) {
        e.preventDefault(); setSection(tab.dataset.section);
        var u = new URL(location.href);
        var pg = document.body.dataset.page, ts = tab.dataset.section;
        if (pg === 'product' || (!ADULT[ts] && pg !== 'catalog')) u = new URL('catalog.html', location.href);
        else if (pg === 'start') u = new URL(S.homePage || 'home.html', location.href);
        if (pg === 'catalog') { u.searchParams.delete('category'); u.searchParams.delete('type'); u.searchParams.delete('size'); }
        u.searchParams.set('section', ts);
        location.href = u.toString().replace(/#$/, '');
        return;
      }
      if (t.closest('.js-search')) { open($('.search')); setTimeout(function () { $('.search input[name=q]').focus(); }, 100); return; }
      if (t.closest('.burger')) { open($('.mmenu')); return; }
      if (t.closest('.js-close') || t.classList.contains('veil') || t.classList.contains('zoom') || t.closest('.zoom')) { closeAll(); return; }
      if (t.closest('.mmenu a')) { closeAll(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
    window.addEventListener('resize', setHeaderVar);
    if (param('section')) setSection(param('section'));
  }


  /* ---------- движение: аккуратно и только если человек не отключил анимации ---------- */
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Шапка на главной: прозрачная поверх первого экрана, при прокрутке — белая
  function overHeader() {
    var pg = document.body.dataset.page; if (pg !== 'home' && pg !== 'start') return;
    document.body.classList.add('over');
    var h = $('.header');
    var upd = function () { h.classList.toggle('solid', window.scrollY > 24 || document.body.classList.contains('locked')); };
    upd(); window.addEventListener('scroll', upd, { passive: true });
  }

  // Фото и карточки плавно проявляются при прокрутке
  var io = ('IntersectionObserver' in window && !calm) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  function reveal(root) {
    $$('[data-rv]:not(.rv), .card:not(.rv)', root).forEach(function (el, i) {
      if (!io) return;
      el.classList.add('rv');
      if (el.classList.contains('card')) el.style.transitionDelay = (i % 4) * 0.08 + 's';
      io.observe(el);
    });
  }

  // Лёгкий параллакс на больших фото
  function parallax() {
    var els = $$('[data-parallax]'); if (!els.length || calm) return;
    var tick = false;
    var run = function () {
      tick = false;
      var vh = window.innerHeight;
      els.forEach(function (el) {
        var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / (vh + r.height); // от -0.5 до 0.5
        var img = el.querySelector('img'); if (img) img.style.transform = 'translate3d(0,' + (p * -14).toFixed(2) + '%,0) scale(1.16)';
      });
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
    window.addEventListener('resize', run); run();
  }

  renderChrome();
  fillTexts(document);
  bind();
  overHeader();
  parallax();
  bindLeadForms(document);

  window.LR = { $: $, $$: $$, price: price, esc: esc, param: param, products: products, card: card, img: img, srcset: srcset,
    isFav: isFav, favs: favs, toggleFav: toggleFav, section: section, secTitle: secTitle, secCats: secCats, setChromeSection: setChromeSection, catTitle: catTitle, tgLink: tgLink, openOrder: openOrder,
    bindLeadForms: bindLeadForms, reveal: reveal, t: t, fillTexts: fillTexts, brandMark: brandMark, brandSlug: brandSlug, open: open, closeAll: closeAll, ICON: ICON };
})();
