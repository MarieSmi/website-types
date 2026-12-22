/* Общие данные и разметка каталога без точек продаж: конструктор и миниатюры шаблонов. */
(function () {
  'use strict';
  const demoMenuImages = 'site/demo/menu/';
  function demoImage(component, number) {
    return 'site/demo/' + component + '/item-' + number + '.jpg';
  }
  const demoCatalogs = {
    restaurant: {
      title: 'Меню', categories: [['Основное меню', demoMenuImages + 'cat-1.png'], ['Авторская кухня', demoMenuImages + 'cat-2.png'], ['Кейтеринг', demoMenuImages + 'cat-3.png']],
      items: [
        ['Севиче из тунца', 'Тунец, редис и свежая зелень', '890'],
        ['Тунец с авокадо', 'Тунец, авокадо и цитрусовый соус', '1 090'],
        ['Тунец с овощным пюре', 'Обжаренный тунец и нежное пюре', '1 190'],
        ['Тунец в кунжуте', 'Тунец с перцем и рукколой', '1 250'],
        ['Тостады с тунцом', 'Хрустящие тостады с авокадо', '790'],
        ['Салат с тунцом', 'Тунец, руккола и апельсин', '950'],
      ].map((item, index) => [...item, demoMenuImages + 'item-' + (index + 1) + '.png']),
    },
    delivery: {
      title: 'Каталог', categories: [['Готовые блюда', demoImage('delivery', 1)], ['Десерты', demoImage('delivery', 5)], ['Напитки', demoImage('delivery', 6)]],
      items: [
        ['Паста с овощами', 'Паста, свежие овощи и зелень', '420'],
        ['Салат с лососем', 'Свежие овощи, лосось и зелень', '560'],
        ['Лосось со спаржей', 'Запечённый лосось и спаржа', '790'],
        ['Панна-котта', 'Сливочный десерт с ягодами', '240'],
        ['Капкейк', 'Ванильный крем и клубника', '190'],
        ['Лимонад', 'Цитрус и мята', '180'],
      ].map((item, index) => [...item, demoImage('delivery', index + 1)]),
    },
    services: {
      title: 'Каталог услуг', categories: [['Уход и массаж', demoImage('services', 1)], ['Волосы', demoImage('services', 2)], ['Маникюр', demoImage('services', 3)]],
      items: [
        ['Расслабляющий массаж', '60 мин · массаж всего тела', '3 000'],
        ['Стрижка', '45 мин · консультация и укладка', '1 800'],
        ['Маникюр с покрытием', '90 мин · уход за руками', '2 300'],
        ['Массаж горячими камнями', '75 мин · глубокое расслабление', '4 500'],
        ['Увлажняющий уход', '60 мин · очищение и маска', '3 200'],
        ['СПА-ритуал', '90 мин · комплексный уход', '5 900'],
      ].map((item, index) => [...item, demoImage('services', index + 1)]),
    },
    hotel: {
      title: 'Номера', categories: [['На двоих', demoImage('hotel', 1)], ['Для семьи', demoImage('hotel', 4)], ['Апартаменты', demoImage('hotel', 6)]],
      items: [
        ['Стандартный двухместный', '2 гостя · 18 м²', '3 900'],
        ['Улучшенный номер', '2 гостя · 24 м²', '5 500'],
        ['Делюкс с видом', '3 гостя · 32 м²', '7 900'],
        ['Семейный люкс', '4 гостя · 56 м²', '12 900'],
        ['Просторный полулюкс', '2 гостя · 38 м²', '8 500'],
        ['Апартаменты с кухней', '4 гостя · 64 м²', '15 000'],
      ].map((item, index) => [...item, demoImage('hotel', index + 1)]),
    },
  };
  function catalogMarkup(component, assets, catalog) {
    const { title, categories, items } = catalog;
    const placeholder = catalog === demoCatalogs[component] && component !== 'restaurant';
    return '<div class="catalog-example' + (placeholder ? ' catalog-example--placeholder' : '') + '">' +
      '<div class="catalog-example__title">' + title + '</div>' +
      '<div class="site-cats">' + categories.map(([name, img]) =>
        '<div class="site-cat"><img src="' + assets + img + '" alt=""><span class="site-cat__title">' + name + '</span></div>').join('') + '</div>' +
      '<div class="site-h1 site-h1--main">' + categories[0][0] + '</div>' +
      '<div class="site-cards">' + items.map(([name, description, price, img]) =>
        '<div class="site-card"><div class="site-card__img"><img class="site-card__cover" src="' + assets + img + '" alt=""></div>' +
        '<div class="site-card__name">' + name + '</div><div class="site-card__desc">' + description + '</div>' +
        '<div class="site-card__foot"><span class="site-card__buy">' + price + (component === 'hotel' ? ' / ночь' : '') + '<span class="ico24">&#xEAE9;</span></span></div></div>').join('') + '</div>' +
      '<div class="catalog-example__more">Смотреть ещё <span aria-hidden="true">→</span></div></div>';
  }
  // В доставке ресторанный демо-аккаунт использует ассортимент доставки.
  window.demoCatalogComponent = function (component, source) {
    return source === 'restaurant' && component === 'delivery' ? component : source || component;
  };
  function demoCatalogMarkup(component, assets = 'assets/img/') {
    return catalogMarkup(component, assets, demoCatalogs[component]);
  }
  // Ассортимент подключённых точек. Демонстрационные позиции шаблона сюда не входят.
  const pointCatalogRows = {
    hotel: [['Стандарт', '1 гость', '18 м²', '4 900'], ['Комфорт', '2 гостя', '24 м²', '6 200'], ['Делюкс', '3 гостя', '32 м²', '8 400'], ['Люкс', '4 гостя', '56 м²', '14 900'], ['Полулюкс', '2 гостя', '38 м²', '9 800'], ['Апартаменты', '4 гостя', '64 м²', '16 500']],
    services: [['Массаж', 'Классический', '60 мин', '3 500'], ['Стрижка и укладка', 'Любая длина', '45 мин', '2 200'], ['Маникюр', 'С покрытием', '90 мин', '2 000'], ['Стоун-терапия', 'Горячие камни', '75 мин', '4 200'], ['Уход за лицом', 'Маска и массаж', '60 мин', '3 800'], ['СПА-программа', 'Для двоих', '120 мин', '6 500']],
  };
  function photo(id) {
    return 'site/points/' + id + '.jpg';
  }
  const dishes = {
    pepperoni: ['Пепперони', 'Пряные колбаски, моцарелла и томатный соус', '650'],
    tuna: ['Тартар из тунца', 'Авокадо, кунжут и соус понзу', '1 350'],
    langoustine: ['Севиче из лангустинов', 'Грейпфрут, лайм и кинза', '540'],
    risotto: ['Грибное ризотто', 'Рис арборио, шампиньоны и пармезан', '790'],
    chicken: ['Цыплёнок с картофелем', 'Запечённый цыплёнок с розмарином', '820'],
    burrata: ['Буррата с томатами', 'Спелые томаты, базилик и оливковое масло', '690'],
    scallops: ['Гребешки на гриле', 'С кремом из цветной капусты', '1 290'],
    margherita: ['Маргарита', 'Моцарелла, томаты и базилик', '590'],
    cupcake: ['Клубничный кекс', 'Ванильный бисквит и сливочный крем', '210'],
    panna: ['Сливочный десерт с ягодами', 'Ежевика, малина и ягодный соус', '320'],
    espresso: ['Эспрессо', 'Двойная порция арабики', '150'],
    matcha: ['Матча-латте', 'На овсяном молоке', '280'],
    croissant: ['Круассан', 'Слоёное тесто на сливочном масле', '180'],
    lemonade: ['Домашний лимонад', 'Лимон, мята и лёд', '290'],
    duck: ['Утиная грудка', 'Картофельное пюре и ягодный соус', '990'],
    pasta: ['Тальятелле с грибами', 'Сливочный соус, пармезан и петрушка', '740'],
  };
  function foodItems(ids) {
    return ids.map(id => [...dishes[id], photo(id)]);
  }
  const food = foodItems(Object.keys(dishes));
  const pointCatalogs = {
    restaurant: {
      title: 'Меню',
      categories: [['Основное меню', 'site/catalog/cat-1.png'], ['Авторская кухня', 'site/catalog/cat-2.png'], ['Кейтеринг', 'site/catalog/cat-3.png']],
      items: food,
    },
    delivery: {
      categories: [['Пицца'], ['Закуски'], ['Горячее']],
      items: food,
    },
    hotel: {
      title: 'Номера',
      categories: [['Стандарт и комфорт', photo('double')], ['Люкс и полулюкс', photo('suite')], ['Апартаменты', photo('loft')]],
    },
    services: {
      title: 'Каталог услуг',
      categories: [['Массаж', photo('massage')], ['Стрижка и укладка', photo('haircut')], ['Уход за лицом', photo('mask')]],
    },
  };
  const photos = {
    hotel: ['single', 'double', 'twin', 'suite', 'balcony', 'loft', 'cabin', 'family'],
    services: ['massage', 'haircut', 'manicure', 'stones', 'mask', 'spa', 'styling', 'hands'],
  };
  const additionalRows = {
    hotel: [['Лесной домик', '2 гостя', '34 м²', '8 900'], ['Семейный номер', '4 гостя', '42 м²', '9 500']],
    services: [['Укладка феном', 'С мытьём головы', '40 мин', '1 600'], ['Уход за руками', 'Крем и массаж', '25 мин', '900']],
  };
  for (const [component, rows] of Object.entries(pointCatalogRows)) {
    pointCatalogs[component].items = [...rows, ...additionalRows[component]].map(([name, detail, size, price], index) =>
      [name, detail + ' · ' + size, price, photo(photos[component][index])]);
  }
  window.pointCatalogRows = pointCatalogRows;

  function baseCatalog(component, site) {
    const base = pointCatalogs[component];
    if (component === 'restaurant' && site?.layout === 'menu') {
      const ids = site.link === 'zerno-coffee.saby.ws'
        ? ['matcha', 'espresso', 'lemonade', 'croissant', 'panna', 'cupcake']
        : ['cupcake', 'panna', 'espresso', 'croissant', 'matcha', 'lemonade'];
      const items = foodItems(ids);
      return { title: 'Меню', categories: site.cats.map(([name], i) => [name, items[i][3]]), items };
    }
    if (component === 'restaurant' && site?.layout === 'dark') {
      return { title: 'Меню', categories: [['Закуски', photo('tuna')], ['Горячее', photo('scallops')], ['Напитки', photo('lemonade')]],
        items: foodItems(['tuna', 'langoustine', 'scallops', 'lemonade', 'duck', 'burrata']) };
    }
    if (component === 'delivery' && site?.layout === 'catalog') {
      return { categories: site.cats.map(name => [name]), items: foodItems(['pepperoni', 'pasta', 'duck', 'lemonade', 'chicken', 'margherita']) };
    }
    return base;
  }

  window.siteNavigationPage = function (page) {
    return !page.off && !page.product && !(page.roleName || page.name).startsWith('Карточка ');
  };

  const catalogPages = {
    restaurant: ['Меню'], delivery: ['Каталог'],
    services: ['Услуги', 'Каталог услуг'], hotel: ['Номера', 'Каталог'],
  };
  window.catalogPageComponent = function (component, name) {
    return catalogPages[component]?.includes(name) ? component : null;
  };
  window.catalogSample = function (samples, component, point) {
    return Object.values(samples || {}).find(site => site.comp === component && site.title === point?.name);
  };

  window.catalogPoint = function (site, component, point) {
    if (!point) return null;
    const price = window.CompCatalog.getPrice(site, component, '');
    return { name: point.name, price: price || point.price };
  };

  // В прототипе одна и та же пара «точка + прайс» всегда даёт одинаковую выборку.
  function resolveCatalog(component, point, site) {
    if (!point) return demoCatalogs[component];
    const name = point.name.trim();
    const price = point.price?.trim() || 'Меню A la carte';
    const ownSite = site?.comp === component && site.title === name ? site : null;
    const base = baseCatalog(component, ownSite);
    let items = base.items.slice();
    // У двух филиалов «Мили» разные витрины даже при одинаковом прайсе.
    const uglich = name === 'Ресторан “Мили” на Угличской';
    if (uglich && items.length >= 12) items = items.slice(6);
    if (!(ownSite || name === 'Ресторан “Мили”') || price !== 'Меню A la carte') {
      let seed = 0;
      for (const char of name + '|' + price) seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0;
      for (let i = items.length - 1; i > 0; i--) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const index = Math.floor((seed / 4294967296) * (i + 1));
        [items[i], items[index]] = [items[index], items[i]];
      }
    }
    if (uglich && base.items.length === 8) {
      const firstRow = base.items.slice(0, 3);
      items = [...items.filter(item => !firstRow.includes(item)), ...items.filter(item => firstRow.includes(item))];
    }
    return { ...base, items: items.slice(0, 6) };
  }

  function siteCatalogMarkup(component, point, assets = 'assets/img/', site) {
    const catalog = resolveCatalog(component, point, site);
    if (component === 'delivery' && point) return deliveryCatalogMarkup(assets, catalog);
    return catalogMarkup(component, assets, catalog);
  }
  window.siteCatalogMarkup = siteCatalogMarkup;
  function deliveryCatalogMarkup(assets = 'assets/img/', catalog = resolveCatalog('delivery', { name: 'Ресторан “Мили”' })) {
    return '<div class="pgw-chips"><span class="is-on">Все</span>' +
      catalog.categories.map(([name]) => '<span>' + name + '</span>').join('') + '</div>' +
      '<div class="pgw-grid">' + catalog.items.map(([name, meta, price, img]) =>
        '<div class="pgw-tile"><img src="' + assets + img + '" alt=""><b>' + name + '</b><span class="pgw-muted">' + meta +
        '</span><div class="pgw-tile__foot"><span class="pgw-price">' + price + ' ₽</span><span class="pgw-btn pgw-btn--s">В корзину</span></div></div>'
      ).join('') + '</div>';
  }
  window.deliveryCatalogMarkup = deliveryCatalogMarkup;
  function renderPreviewCatalog(root, component, point, assets, site) {
    if (!root) return;
    const key = JSON.stringify([component, point?.name, point?.price, site?.link]);
    if (root.dataset.catalogKey === key) return;
    if (root.dataset.catalogLayout === 'delivery') {
      root.classList.toggle('mk-cat__body', !!point);
      root.classList.toggle('mk-catalog', !point);
      if (point) {
        const catalog = resolveCatalog(component, point, site);
        root.innerHTML = (root.ownerDocument.defaultView || window).deliveryPreviewBody(site, catalog);
      } else {
        root.innerHTML = demoCatalogMarkup(component, assets);
      }
    } else {
      root.innerHTML = siteCatalogMarkup(component, point, assets, site);
    }
    root.dataset.catalogKey = key;
    root.dataset.catalogMode = point ? 'point' : 'demo';
  }
  window.renderPreviewCatalog = renderPreviewCatalog;
  window.demoCatalogMarkup = demoCatalogMarkup;
})();
