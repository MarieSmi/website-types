/* Редактор домена — состояния компонента DomainSetupForm (Figma DRIJUUCPNarHomYAJ5eMqn, 14:1683).
   Адрес от Saby: имя в зоне .saby.ws или путь после префикса компонента.
   saby:   Default → ввод → Pending («Проверка домена…») → Filled (свободен) / NotFree (занят); недопустимые
           символы — FormatError; «Подключить» с пустым полем — NotFilled; из Filled — Connecting → Connected.
   custom: Default / Filled по вводу; «Подключить»: пусто — NotFilled, без зоны — FormatError,
           иначе Connecting → WaitingDNS; «Проверить» — Connecting → Connected. «Изменить» — назад к Filled.
   Общий для «Параметров сайта» конструктора и вкладки «Данные» реестра (registry/index.html подключает ../domain.js).
   В реестре экран перевставляется через innerHTML, поэтому состояние живёт у элемента (WeakMap), события — на document.
   Фокус скрипт не трогает: поле остаётся тем же узлом, меняются только классы, кнопки и подсказка. */
(function(){
  'use strict';
  var TAKEN = ['tensor', 'saby', 'shop', 'test', 'admin'];
  var ZONE = '.saby.ws';
  var PREFIXES = {
    restaurant: 'sabyget.ru/menu/',
    delivery: 'sabyget.ru/delivery/',
    services: 'sabyget.ru/services/',
    hotel: 'sabyget.ru/hotel/'
  };
  var WAIT = 800;                                          // демо-задержка проверки и подключения, мс
  var states = new WeakMap();

  function st(el){
    var s = states.get(el);
    if (!s){ s = { type: 'saby', state: 'Default', value: '', prefix: '', timer: 0 }; states.set(el, s); }
    return s;
  }
  var link = '<span class="dom__link">инструкции</span>';
  function btn(kind, text, act){
    var dis = kind === 'off' || kind === 'ghost';
    return '<button class="dom__btn dom__btn--' + kind + '" type="button"' + (act && !dis ? ' data-dom-act="' + act + '"' : '') + (dis ? ' disabled' : '') + '>' + text + '</button>';
  }
  function spin(){
    var h = '';
    for (var i = 0; i < 12; i++) h += '<i style="transform:rotate(' + (i * 30) + 'deg);opacity:' + ((i + 1) / 12).toFixed(2) + '"></i>';
    return '<div class="dom__btn dom__btn--primary" aria-label="Подождите"><span class="dom__spin">' + h + '</span></div>';
  }

  /* Кнопки и подсказка по состоянию — как в вариантах макета */
  function hasFixedPrefix(s){
    return s.prefix && !s.ownDomain;
  }

  function fullAddress(s, value){
    if (hasFixedPrefix(s)) return s.prefix + value;
    return s.type === 'saby' ? value + ZONE : value;
  }

  function view(s){
    var prefixed = hasFixedPrefix(s);
    var other = s.type === 'saby' || prefixed ? 'Свой домен' : 'Домен от Saby';
    var empty = prefixed ? 'Введите имя сайта — например, ' + s.prefix + 'mysite' : 'Введите домен — адрес примет вид домен' + ZONE;
    var format = 'Используйте латинские буквы, цифры, дефис и подчёркивание';
    if (s.type === 'saby') switch (s.state){
      case 'NotFilled':   return { b: btn('primary', 'Подключить', 'connect') + btn('pale', other, 'type'), t: empty, c: 'danger' };
      case 'FormatError': return { b: btn('off', 'Подключить') + btn('pale', other, 'type'), t: format, c: 'danger' };
      case 'Pending':     return { b: spin() + btn('off', other), t: 'Проверка домена…' };
      case 'NotFree':     return { b: btn('off', 'Подключить') + btn('pale', other, 'type'), t: 'Этот домен уже занят', c: 'danger' };
      case 'Filled':      return { b: btn('primary', 'Подключить', 'connect') + btn('pale', other, 'type'), t: 'Домен ' + fullAddress(s, s.value) + ' доступен', c: 'success' };
      case 'Connecting':  return { b: spin() + btn('ghost', other), t: 'Подключение домена…' };
      case 'Connected':   return { b: btn('pale', 'Изменить', 'edit') + btn('label', other, 'type'), t: 'Домен подключён' };
      default:            return { b: btn('primary', 'Подключить', 'connect') + btn('pale', other, 'type'), t: 'Подключите домен на ' + (prefixed ? 'sabyget.ru' : ZONE.slice(1)) + ' или настройте свой по ' + link };
    }
    switch (s.state){
      case 'NotFilled':   return { b: btn('primary', 'Подключить', 'connect') + btn('pale', other, 'type'), t: prefixed ? empty : 'Введите домен — например, tensor.ru', c: 'danger' };
      case 'FormatError': return { b: btn('primary', 'Подключить', 'connect') + btn('pale', other, 'type'), t: prefixed ? format : 'Укажите полный адрес — например, tensor.ru', c: 'danger' };
      case 'Connecting':  return { b: spin() + btn('off', 'Изменить'), t: 'Проверка DNS-записей…' };
      case 'WaitingDNS':  return { b: btn('primary', 'Проверить', 'check') + btn('pale', 'Изменить', 'edit'), t: 'Выполните настройки по ' + link + '. Обновление DNS — до 48 часов' };
      case 'Connected':   return { b: btn('pale', 'Изменить', 'edit'), t: 'Домен подключён' };
      default:            return { b: btn('primary', 'Подключить', 'connect') + btn('pale', other, 'type'), t: 'Подключите свой домен по ' + link };
    }
  }

  function render(el){
    var s = st(el), v = view(s);
    var input = el.querySelector('.dom__text'), zone = el.querySelector('.dom__zone');
    var locked = ['Connecting', 'WaitingDNS', 'Connected'].indexOf(s.state) > -1;
    var saby = s.type === 'saby';
    el.classList.toggle('dom--saby', saby);
    el.classList.toggle('dom--bold', locked);
    el.classList.toggle('dom--success', s.state === 'Connected');
    el.classList.toggle('dom--warning', !saby && (s.state === 'Connecting' || s.state === 'WaitingDNS'));
    var prefixed = hasFixedPrefix(s);
    input.placeholder = prefixed ? '' : saby ? 'mycompany' : 'mydomain.ru';
    input.readOnly = locked;
    var connected = s.state === 'Connected';
    var shown = connected ? fullAddress(s, s.value) : s.value;
    if (input.value !== shown) input.value = shown;
    zone.classList.toggle('dom__zone--prefix', Boolean(prefixed));
    zone.textContent = prefixed ? s.prefix : ZONE;
    zone.hidden = connected || !(saby || prefixed);
    input.setAttribute('aria-label', prefixed && !connected ? 'Адрес сайта после ' + s.prefix : 'Адрес сайта');
    el.querySelector('.dom__btns').innerHTML = v.b;
    var status = el.querySelector('.dom__status');
    status.className = 'dom__status' + (v.c ? ' dom__status--' + v.c : '');
    status.innerHTML = v.t;
  }

  function later(el, fn){
    var s = st(el);
    clearTimeout(s.timer);
    s.timer = setTimeout(function(){ if (document.contains(el)){ fn(s); renderChange(el); } }, WAIT);
  }
  function renderChange(el){
    render(el);
    el.dispatchEvent(new CustomEvent('domain:change', { bubbles: true }));
  }
  function set(el, state){ st(el).state = state; renderChange(el); }

  function check(el){
    var s = st(el);
    clearTimeout(s.timer);
    if (s.type === 'custom'){ set(el, s.value ? 'Filled' : 'Default'); return; }
    if (!s.value){ set(el, 'Default'); return; }
    if (!/^[a-z0-9_-]+$/i.test(s.value)){ set(el, 'FormatError'); return; }
    set(el, 'Pending');
    later(el, function(s){ s.state = TAKEN.indexOf(s.value.toLowerCase()) > -1 ? 'NotFree' : 'Filled'; });
  }

  document.addEventListener('input', function(e){
    var input = e.target.closest && e.target.closest('[data-domain] .dom__text');
    if (!input || input.readOnly) return;
    var el = input.closest('[data-domain]'), s = st(el);
    s.value = input.value.trim();
    s.auto = false; // адрес ввёл человек — больше не подставляем
    check(el);
  });

  /* Адрес нового сайта (с нуля или из шаблона) — случайный, не из названия сайта или шаблона:
     три слога «согласная + гласная», как vobara. Один на страницу: пока адрес не правили руками, он не меняется
     и возвращается при переключении на «Домен от Saby». Подставляется в состоянии по умолчанию, без проверки.
     Занятые имена пропускаем. */
  var rand = '';
  function randName(){
    var c = 'bvgdzklmnprstf', v = 'aeiou', s = '';
    for (var i = 0; i < 3; i++) s += c[Math.floor(Math.random() * c.length)] + v[Math.floor(Math.random() * v.length)];
    return s;
  }
  function suggestion(){
    while (!rand || TAKEN.indexOf(rand) > -1) rand = randName();
    return rand;
  }
  function fromAddress(address, component, unpublished){
    var legacySuffix = /(?:\.saby\.(?:ru|ws)|\.example)$/i.exec(address);
    var prefix = Object.values(PREFIXES).find(function(value){ return address.startsWith(value); }) ||
      (legacySuffix && PREFIXES[component]) || '';
    var value = prefix && address.startsWith(prefix) ? address.slice(prefix.length)
      : legacySuffix ? address.slice(0, -legacySuffix[0].length) : address;
    return {
      prefix: prefix, type: prefix || !legacySuffix ? 'custom' : 'saby',
      ownDomain: !prefix && !legacySuffix, value: value, state: unpublished ? 'Default' : 'Connected'
    };
  }

  function applyState(el, value){
    var s = st(el);
    clearTimeout(s.timer);
    Object.assign(s, { prefix: '', ownDomain: false }, value, { auto: false });
    render(el);
  }

  function connected(el){
    var value = fromAddress(el.dataset.siteAddress, el.dataset.siteComponent, 'siteOff' in el.dataset);
    /* data-site-state — домен, как его оставили в «Параметрах сайта» конструктора (JSON { type, value, state }):
       карточка реестра после выхода из конструктора показывает то же. Незавершённые проверки — назад в Filled */
    if (el.dataset.siteState) try {
      var d = JSON.parse(el.dataset.siteState);
      value = { ...value, ...d };
      value.state = ['Pending', 'Connecting'].indexOf(d.state) > -1 ? (value.value ? 'Filled' : 'Default') : d.state || 'Default';
    } catch (err) {}
    applyState(el, value);
  }
  // состояние редактора для передачи в реестр (../app.js: выход из конструктора на карточку сайта)
  window.domainState = function(el){
    if (el.dataset.siteAddress && !states.has(el)) connected(el);
    var s = st(el);
    return { type: s.type, value: s.value, state: s.state, prefix: s.prefix, ownDomain: s.ownDomain === true };
  };
  window.domainSetState = applyState;
  window.domainFromAddress = fromAddress;
  window.domainAddress = fullAddress;
  window.domainReset = function(el, component){
    applyState(el, { type: 'saby', value: suggestion(), state: 'Default', prefix: PREFIXES[component] || '' });
  };
  function suggest(){
    document.querySelectorAll('[data-domain][data-site-address]').forEach(function(el){
      if (!states.has(el)) connected(el);
    });
    var v = suggestion();
    if (!v) return;
    document.querySelectorAll('[data-domain]').forEach(function(el){
      if (el.dataset.siteAddress) return;
      var fresh = !states.has(el), s = st(el);
      if (fresh) s.auto = !el.querySelector('.dom__text').value;
      if (!s.auto || s.type !== 'saby' || s.state !== 'Default' || s.value === v) return;
      s.value = v;
      render(el);
    });
  }
  // В реестре экраны перевставляются через innerHTML — новый редактор ловим наблюдателем
  function watch(){
    suggest();
    new MutationObserver(suggest).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();

  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-domain] [data-dom-act]');
    if (!b) return;
    var el = b.closest('[data-domain]'), s = st(el), act = b.dataset.domAct;
    clearTimeout(s.timer);
    if (act === 'type'){
      var useOwnDomain = s.type === 'saby' || hasFixedPrefix(s);
      s.type = useOwnDomain ? 'custom' : 'saby';
      s.ownDomain = useOwnDomain;
      s.auto = s.type === 'saby'; // «Домен от Saby» — снова адрес из названия сайта, свой домен — пустое поле
      s.value = s.auto ? suggestion() : '';
      set(el, 'Default');
    } else if (act === 'edit'){
      set(el, 'Filled');
    } else if (act === 'check'){
      set(el, 'Connecting');
      later(el, function(s){ s.state = 'Connected'; });
    } else if (act === 'connect'){
      if (!s.value){ set(el, 'NotFilled'); return; }
      if (s.type === 'custom'){
        var pattern = hasFixedPrefix(s) ? /^[a-z0-9_-]+$/i : /^[a-zа-яё0-9-]+(\.[a-zа-яё0-9-]+)+$/i;
        if (!pattern.test(s.value)){ set(el, 'FormatError'); return; }
      }
      set(el, 'Connecting');
      later(el, function(s){ s.state = s.type === 'saby' ? 'Connected' : 'WaitingDNS'; });
    }
  });
})();
