/* ==========================================================================
   НАСТРОЙКИ МАГАЗИНА — всё, что обычно меняют, собрано здесь.
   После правки просто сохраните файл и обновите страницу.
   ========================================================================== */
window.SITE = {
  name: 'LUX MSK',                         // название магазина (логотип, заголовки)
  tagline: 'Новые вещи домов моды',        // подпись для поисковиков

  contacts: {
    phone: '+7 (495) 000-00-00',           // как показывать на сайте — ЗАМЕНИТЬ на настоящий
    phoneRaw: '+74950000000',              // для ссылки «позвонить»
    telegram: 'luxmsk',                    // username в Telegram без @
    whatsapp: '74950000000',               // номер для WhatsApp, только цифры
    email: 'hello@luxmsk.ru',
    address: 'Москва, [адрес]',
    hours: '[Часы работы]'
  },
  // Все тексты сайта — в content.js. Здесь только контакты, цвета и списки.

  // Цвета сайта. Меняются здесь — и сразу везде.
  colors: {
    white:    '#FFFFFF',  // основной фон
    ivory:    '#F6F4F1',  // фон под фото товаров
    powder:   '#EDE6DD',  // пудровые блоки (форма «под заказ»)
    line:     '#E4DFD8',  // тонкие линии
    stone:    '#5E5852',  // второстепенный текст
    graphite: '#1A1918',  // основной текст, кнопки
    copper:   '#9A6B5A'   // акцент — одна-две ссылки на странице («Под заказ»)
  },

  // Бренды для блока «Дома моды» и фильтров.
  // logo: путь к официальному файлу логотипа (SVG/PNG) от заказчика,
  // например 'assets/brands/chanel.svg'. Пока пусто — показывается название.
  brands: [
    { name: 'Chanel',             logo: '' },
    { name: 'Hermès',             logo: '' },
    { name: 'Dior',               logo: '' },
    { name: 'Louis Vuitton',      logo: '' },
    { name: 'Saint Laurent',      logo: '' },
    { name: 'Bottega Veneta',     logo: '' },
    { name: 'Loro Piana',         logo: '' },
    { name: 'Brunello Cucinelli', logo: '' },
    { name: 'Prada',              logo: '' },
    { name: 'Gucci',              logo: '' },
    { name: 'Celine',             logo: '' },
    { name: 'Miu Miu',            logo: '' },
    { name: 'Kiton',              logo: '' },
    { name: 'Zegna',              logo: '' },
    { name: 'Santoni',            logo: '' },
    { name: 'Gianvito Rossi',     logo: '' }
  ],

  categories: [
    { id: 'bags',        title: 'Сумки' },
    { id: 'shoes',       title: 'Обувь' },
    { id: 'clothing',    title: 'Одежда' },
    { id: 'accessories', title: 'Аксессуары' }
  ],

  // Куда отправляется заявка (PHP-скрипт на хостинге, отправляет в Telegram-бота)
  orderEndpoint: 'send.php',

  // Демо-режим формы: true — заявка никуда не отправляется, просто показывается «Заявка отправлена».
  // Когда сайт будет на хостинге с PHP и настроен Telegram-бот (config.php) — поставьте false.
  demoForm: true
};

/* Контакты из settings.json — их можно менять в админке (не трогать) */
(function () {
  try {
    var x = new XMLHttpRequest();
    x.open('GET', 'settings.json?t=' + Date.now(), false);
    x.send();
    if (x.status === 200) {
      var j = JSON.parse(x.responseText), c = window.SITE.contacts;
      for (var k in (j.contacts || {})) if (j.contacts[k] !== '' && j.contacts[k] != null) c[k] = String(j.contacts[k]);
      if (j.contacts && j.contacts.phone && !j.contacts.phoneRaw) c.phoneRaw = '+' + String(j.contacts.phone).replace(/\D/g, '');
      window.SITE.topbar = j.topbar || '';
    }
  } catch (e) {}
})();

/* Применяем цвета к сайту (не трогать) */
(function () {
  var r = document.documentElement.style, c = window.SITE.colors;
  for (var k in c) r.setProperty('--' + k, c[k]);
})();
