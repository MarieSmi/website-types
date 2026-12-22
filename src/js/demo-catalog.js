/* Общие данные и разметка каталога без точек продаж: конструктор и миниатюры шаблонов. */
(function () {
  'use strict';
  const demoMenuImages = 'site/demo/menu/';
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
      title: 'Каталог', categories: [['Готовые блюда', 'site/demo/dish-2.jpg'], ['Десерты', 'site/demo/dish-4.jpg'], ['Напитки', 'site/demo/dish-5.jpg']],
      items: [
        ['Паста с овощами', 'Паста, свежие овощи и зелень', '420', 'site/demo/dish-2.jpg'],
        ['Салат с лососем', 'Свежие овощи, лосось и зелень', '560', 'site/demo/salad.jpg'],
        ['Лосось со спаржей', 'Запечённый лосось и спаржа', '790', 'site/demo/salmon-asparagus.jpg'],
        ['Панна-котта', 'Сливочный десерт с ягодами', '240', 'site/demo/dish-4.jpg'],
        ['Капкейк', 'Ванильный крем и клубника', '190', 'site/demo/dish-6.jpg'],
        ['Лимонад', 'Цитрус и мята', '180', 'site/demo/dish-5.jpg'],
      ],
    },
    services: {
      title: 'Каталог услуг', categories: [['Уход и массаж', 'site/services/1.jpg'], ['Волосы', 'site/services/2.jpg'], ['Маникюр', 'site/services/3.jpg']],
      items: [
        ['Расслабляющий массаж', '60 мин · массаж всего тела', '3 000'],
        ['Стрижка', '45 мин · консультация и укладка', '1 800'],
        ['Маникюр с покрытием', '90 мин · уход за руками', '2 300'],
        ['Массаж горячими камнями', '75 мин · глубокое расслабление', '4 500'],
        ['Увлажняющий уход', '60 мин · очищение и маска', '3 200'],
        ['СПА-ритуал', '90 мин · комплексный уход', '5 900'],
      ].map((item, index) => [...item, 'site/services/' + (index + 1) + '.jpg']),
    },
    hotel: {
      title: 'Номера', categories: [['На двоих', 'site/rooms/1.jpg'], ['Для семьи', 'site/rooms/4.jpg'], ['Апартаменты', 'site/rooms/6.jpg']],
      items: [
        ['Стандартный двухместный', '2 гостя · 18 м²', '3 900'],
        ['Улучшенный номер', '2 гостя · 24 м²', '5 500'],
        ['Делюкс с видом', '3 гостя · 32 м²', '7 900'],
        ['Семейный люкс', '4 гостя · 56 м²', '12 900'],
        ['Просторный полулюкс', '2 гостя · 38 м²', '8 500'],
        ['Апартаменты с кухней', '4 гостя · 64 м²', '15 000'],
      ].map((item, index) => [...item, 'site/rooms/' + (index + 1) + '.jpg']),
    },
  };
  function catalogMarkup(component, assets, catalog) {
    const { title, categories, items } = catalog;
    return '<div class="catalog-example">' +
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
  function demoCatalogMarkup(component, assets = 'assets/img/') {
    return catalogMarkup(component, assets, demoCatalogs[component]);
  }
  // Ассортимент подключённых точек. Демонстрационные позиции шаблона сюда не входят.
  const pointCatalogRows = {
    hotel: [['Стандарт', '2 гостя', '18 м²', '4 900'], ['Комфорт', '2 гостя', '24 м²', '6 200'], ['Делюкс', '3 гостя', '32 м²', '8 400'], ['Люкс', '4 гостя', '56 м²', '14 900'], ['Полулюкс', '2 гостя', '38 м²', '9 800'], ['Апартаменты', '4 гостя', '64 м²', '16 500']],
    services: [['Массаж', 'Классический', '60 мин', '3 500'], ['Стрижка и укладка', 'Любая длина', '45 мин', '2 200'], ['Маникюр', 'С покрытием', '90 мин', '2 000'], ['Стоун-терапия', 'Горячие камни', '75 мин', '4 200'], ['Уход за лицом', 'Маска и массаж', '60 мин', '3 800'], ['СПА-программа', 'Для двоих', '120 мин', '6 500']],
  };
  const pointCatalogs = {
    restaurant: {
      title: 'Меню',
      categories: [['Основное меню', 'site/catalog/cat-1.png'], ['Авторская кухня', 'site/catalog/cat-2.png'], ['Кейтеринг', 'site/catalog/cat-3.png']],
      items: [
        ['Пепперони', 'Пряные колбаски пепперони, моцарелла и томатный соус', '650', 'site/catalog/pepperoni.png'],
        ['Севиче из тунца', 'Лосось, тунец и дорадо подаются с песто', '1 350', 'site/catalog/tuna.png'],
        ['Севиче из лангустинов', 'Лосось, тунец и дорадо подаются с песто', '540', 'site/catalog/langoustine.png'],
        ['Тунец с песто', 'Нежный тунец, зелёный песто и свежие травы', '1 390', 'site/catalog/tuna.png'],
        ['Лангустины от шефа', 'Лангустины с авторским соусом и микрозеленью', '890', 'site/catalog/langoustine.png'],
        ['Пицца «Мили»', 'Пепперони, моцарелла и фирменный томатный соус', '790', 'site/catalog/pepperoni.png'],
      ],
    },
    hotel: { title: 'Номера', categories: [['Стандарт и комфорт', 'site/rooms/2.jpg'], ['Люкс и полулюкс', 'site/rooms/5.jpg'], ['Апартаменты', 'site/rooms/6.jpg']] },
    services: { title: 'Каталог услуг', categories: [['Массаж', 'site/services/4.jpg'], ['Стрижка и укладка', 'site/services/2.jpg'], ['Уход за лицом', 'site/services/5.jpg']] },
  };
  for (const [component, rows] of Object.entries(pointCatalogRows)) {
    const directory = component === 'services' ? 'services' : 'rooms';
    pointCatalogs[component].items = rows.map(([name, detail, size, price], index) => [name, `${detail} · ${size}`, price, `site/${directory}/${index + 1}.jpg`]);
  }
  function pointCatalogMarkup(component, assets = 'assets/img/', site) {
    if (component === 'delivery') return deliveryCatalogMarkup(assets);
    let catalog = pointCatalogs[component];
    if (component === 'restaurant' && site?.layout === 'menu') {
      catalog = { title: 'Меню', categories: site.cats, items: site.items };
    } else if (component === 'restaurant' && site?.layout === 'dark') {
      const items = site.items.map(([name, price, photo]) => [name, '', price.replace(/\s*₽$/, ''), [].concat(photo)[0]]);
      catalog = { title: 'Меню', categories: [['Роллы', items[0][3]], ['Сеты', items[1][3]], ['Горячее', items[2][3]]], items };
    }
    return catalogMarkup(component, assets, catalog);
  }
  window.pointCatalogRows = pointCatalogRows;
  window.pointCatalogMarkup = pointCatalogMarkup;
  function deliveryCatalogMarkup(assets = 'assets/img/') {
    const items = [
      ['pepperoni', 'Пепперони', '30 см · 520 г', '650'],
      ['tuna', 'Севиче из тунца', '180 г', '1 350'],
      ['langoustine', 'Севиче из лангустинов', '200 г', '1 650'],
      ['pepperoni-bg', 'Пицца дня', '30 см · 480 г', '590'],
    ];
    return '<div class="pgw-chips"><span class="is-on">Все</span><span>Пицца</span><span>Закуски</span><span>Горячее</span></div>' +
      '<div class="pgw-grid">' + items.map(([img, name, meta, price]) =>
        `<div class="pgw-tile"><img src="${assets}site/catalog/${img}.png" alt=""><b>${name}</b><span class="pgw-muted">${meta}</span><div class="pgw-tile__foot"><span class="pgw-price">${price} ₽</span><span class="pgw-btn pgw-btn--s">В корзину</span></div></div>`
      ).join('') + '</div>';
  }
  window.deliveryCatalogMarkup = deliveryCatalogMarkup;
  // Одинаковая смена ассортимента и цен по основной точке во всех каталогах.
  const originalGroups = new WeakMap();
  function renderCatalogPoint(root, pointIndex = 0) {
    for (const group of root.querySelectorAll('.site-cards, .pgw-grid, .mk-cat__grid')) {
      if (!originalGroups.has(group)) {
        originalGroups.set(group, [...group.children].map(card => {
          const price = card.querySelector('.site-card__buy, .pgw-price, .mk-cat__buy b')?.firstChild;
          return { card, price, text: price?.textContent };
        }));
      }
      const cards = originalGroups.get(group);
      if (!cards.length) continue;
      const shift = pointIndex % cards.length;
      for (const { card, price, text } of [...cards.slice(shift), ...cards.slice(0, shift)]) {
        if (price && text) {
          price.textContent = !pointIndex ? text : text.replace(/\d[\d \u00a0\u202f]*\d|\d/, value =>
            (Number(value.replace(/\s/g, '')) + pointIndex * 50).toLocaleString('ru-RU'));
        }
        group.append(card);
      }
    }
  }
  function pointCatalogIndex(name, siteName) {
    const normalize = value => String(value || '').replace(/[«»“”"]/g, '');
    if (!name || normalize(name) === normalize(siteName) || name === 'Ресторан “Мили”') return 0;
    if (name === 'Ресторан “Мили” на Угличской') return 1;
    return 2 + [...name].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 14, 0);
  }
  window.pointCatalogIndex = pointCatalogIndex;
  const connectedPreviewLayouts = new WeakMap();
  function renderPreviewCatalog(root, component, hasPoints, assets, site, pointIndex = 0) {
    if (!root) return;
    const mode = hasPoints ? 'point' : 'demo';
    const customDelivery = root.dataset.catalogLayout === 'delivery';
    if (customDelivery && root.dataset.catalogMode === 'point' && !connectedPreviewLayouts.has(root)) {
      connectedPreviewLayouts.set(root, root.innerHTML);
    }
    if (root.dataset.catalogMode !== mode) {
      root.innerHTML = hasPoints
        ? (connectedPreviewLayouts.get(root) ?? pointCatalogMarkup(component, assets, site))
        : demoCatalogMarkup(component, assets);
      if (customDelivery) {
        root.classList.toggle('mk-cat__body', hasPoints);
        root.classList.toggle('mk-catalog', !hasPoints);
      }
      root.dataset.catalogMode = mode;
      delete root.dataset.catalogPointIndex;
    }
    if (hasPoints && root.dataset.catalogPointIndex !== String(pointIndex)) {
      renderCatalogPoint(root, pointIndex);
      root.dataset.catalogPointIndex = String(pointIndex);
    }
  }
  window.renderPreviewCatalog = renderPreviewCatalog;
  window.renderCatalogPoint = renderCatalogPoint;
  window.demoCatalogMarkup = demoCatalogMarkup;
})();
