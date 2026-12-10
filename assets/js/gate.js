/* Пароль на демо-версию. Чтобы сменить пароль — заменить хэш ниже (SHA-256 от нового пароля). */
(function () {
  var HASH = '95ffc57e44ad255455340f3bade81979251b1bf41f1d403d146628568f0dc55e';
  var KEY = 'lm_demo_access';
  try { if (localStorage.getItem(KEY) === HASH) return; } catch (e) {}
  var root = document.documentElement;
  root.style.visibility = 'hidden';
  function sha(s) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }
  function build() {
    var w = document.createElement('div');
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-label', 'Вход в демо-версию');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483647;visibility:visible;background:#F6F4F1;display:flex;align-items:center;justify-content:center;padding:24px;font-family:"Golos Text","Helvetica Neue",Arial,sans-serif;color:#1d1c1a';
    w.innerHTML =
      '<form style="width:100%;max-width:340px;text-align:center" autocomplete="off">' +
        '<div style="font-family:var(--serif,Georgia),serif;font-size:44px;letter-spacing:.07em;line-height:1;margin-bottom:28px">LUX MSK</div>' +
        '<p style="margin:0 0 28px;font-size:15px;line-height:1.55;color:#5b5751">Демо-версия сайта.<br>Вход по паролю от разработчика.</p>' +
        '<label for="lm-pw" style="position:absolute;left:-9999px">Пароль</label>' +
        '<input id="lm-pw" type="password" placeholder="Пароль" style="width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #1d1c1a;background:transparent;padding:10px 2px;font:inherit;font-size:17px;text-align:center;outline-offset:6px">' +
        '<p id="lm-err" style="min-height:22px;margin:10px 0 18px;font-size:13px;color:#8a3b2e" aria-live="polite"></p>' +
        '<button type="submit" style="width:100%;border:0;background:#1d1c1a;color:#fff;padding:16px;font:inherit;font-size:13px;letter-spacing:.14em;text-transform:uppercase;cursor:pointer">Войти</button>' +
      '</form>';
    document.body.appendChild(w);
    var f = w.querySelector('form'), i = w.querySelector('input'), e = w.querySelector('#lm-err');
    i.focus();
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      sha(i.value.trim()).then(function (h) {
        if (h === HASH) {
          try { localStorage.setItem(KEY, HASH); } catch (x) {}
          w.remove(); root.style.visibility = '';
        } else { e.textContent = 'Неверный пароль'; i.select(); }
      });
    });
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
