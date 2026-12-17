// Demo content and integration cards from IrinaKratyuk/sites-admin (6429f91).
const siteIntegrations = [
  ['metrika','Яндекс Метрика и Директ','Объединяет данные поведения пользователей на сайте и расходы на рекламу. Позволяет автоматически собирать статистику по заданным сайтам и рекламным кампаниям для сквозной аналитики'],
  ['webmaster','Яндекс Вебмастер','Сервис поможет провести оптимизацию сайта для поисковых систем'],
  ['topvisor','Топвизор','Инструментальный сервис для аналитики сайта в поисковиках и нейросетях']
];

const siteAccessPeople=[
['Александр','Ал','#dcd0e9','Полный с настройками'],
['Анисья','Ан','#c4e0e2','Полный доступ'],
['Диман','Ди','#e7c2d0','Полный доступ'],
['Иван','Ив','#d8dac2','Полный с настройками'],
['Легион','','','Полный доступ','Техподдержка','access-legion.png'],
['Пригл','Пр','#dcd0e9','Просмотр'],
['Сосиска','','','Полный доступ','Верховный друид','access-sosiska.png'],
['Тимур Фларидович','Ти','#dcd0e9','Полный доступ'],
['. Человек','','','Полный доступ','Художник','access-person.png'],
['689 689','','','Полный доступ','Заклинатель туалета','access-689.png'],
['Abramovs Viktor','Ab','#dcd0e9','Полный с настройками'],
['assembly fix','As','#c4e0e2','Полный доступ'],
['asssaas','As','#c4e0e2','Полный доступ'],
['auto sil84','Au','#d8dac2','Полный доступ'],
['bas cust-basic-account','Ba','#dcd0e9','Полный доступ'],
['Bell Mary','Be','#d8dac2','Полный доступ','Подмышка Горькая']
];
const accessDepartments=[['Администрация',3],['Отдел продаж',7],['Отдел маркетинга',4],['Служба поддержки',6],['Бухгалтерия',3],['Отдел разработки',5],['Отдел кадров',2],['Отдел закупок',4],['Юридический отдел',2],['Отдел логистики',5],['Региональный офис',4],['Проектный офис',3],['Отдел аналитики',2],['Учебный центр',3],['Отдел качества',2],['Склад',4],['Сервисный центр',3],['Отдел сопровождения',5],['Управление персоналом',2]];
const accessRoles=[['Администратор сайта','Полный с настройками'],['Редактор сайта','Просмотр и изменение'],['Контент-менеджер','Просмотр и изменение'],['Маркетолог','Просмотр и изменение'],['Руководитель отдела','Полный с настройками'],['Аналитик','Просмотр'],['Специалист поддержки','Просмотр и изменение'],['Менеджер по продажам','Просмотр'],['Дизайнер','Просмотр и изменение'],['Разработчик','Полный с настройками'],['Администратор системы','Полный с настройками'],['Директор','Просмотр и изменение'],['Бухгалтер','Просмотр'],['Специалист по рекламе','Просмотр и изменение'],['Аудитор','Просмотр'],['Наблюдатель','Просмотр']];

function cardSettingsIntegrations() {
  return `<ul class="settings-integrations">${siteIntegrations.map(([key, title, description]) => {
    const disabled = key === "topvisor";
    return `<li class="integration-card${disabled ? " is-disabled" : ""}" ${disabled ? 'aria-disabled="true"' : 'tabindex="0"'}>
      <img src="assets/integration-${key}.png" width="52" height="52" alt="">
      <div><h3>${esc(title)}</h3><p>${esc(description)}</p></div>
    </li>`;
  }).join("")}</ul>`;
}

function cardSettingsSearch(label) {
  return `<label class="input"><span class="input__body"><span class="input__field">
    <input class="input__control" type="search" placeholder="Найти" aria-label="${label}">
  </span></span></label>`;
}

function cardSettingsIconButton(iconCode, label, attributes = "") {
  return `<button class="btn btn--ghost btn--style-secondary btn--size-l btn--icon" type="button" aria-label="${label}" ${attributes}>
    <span class="btn__icon" aria-hidden="true">${iconHtml(iconCode, "icon24")}</span>
  </button>`;
}

function settingsAccessCheckbox(label, value) {
  return `<label class="checkbox checkbox--outlined settings-access-check">
    <input class="checkbox__input" type="checkbox" aria-label="${esc(label)}" data-access-check="${value}">
    <span class="checkbox__box" aria-hidden="true"></span>
  </label>`;
}

function mountSettingsAccess(content) {
  const categories = [
    { label: "Сотрудники", records: siteAccessPeople },
    { label: "Отделы", records: accessDepartments },
    { label: "Роли", records: accessRoles },
  ];
  content.innerHTML = `<section class="settings-surface" aria-labelledby="settings-access-title">
    <div class="settings-access-heading">
      <h3 id="settings-access-title">Кто имеет доступ</h3>
      <div class="tabs tabs--no-border tabs--style-unaccented" role="tablist" aria-label="Категории доступа">
        ${categories.map(({label}, index) => `<button type="button" class="tabs__item" role="tab"
          id="settings-access-tab-${index}" aria-controls="settings-access-rows" aria-selected="${index === 0}"
          tabindex="${index === 0 ? 0 : -1}" data-access-category="${index}">
          <span class="tabs__caption" data-caption="${label}">${label}</span>
        </button>`).join("")}
      </div>
    </div>
    <div class="settings-search">
      ${cardSettingsSearch("Найти запись доступа")}
      ${cardSettingsIconButton("E644", "Множественный выбор записей", 'data-access-multi aria-pressed="false"')}
      <button class="btn btn--ghost btn--style-secondary btn--size-m" type="button" disabled><span class="btn__caption">Разрешено</span></button>
      ${cardSettingsIconButton("E94C", "Фильтр доступа", "disabled")}
    </div>
    <div class="settings-access-actions" hidden>
      ${settingsAccessCheckbox("Отметить все записи", "all")}
      <button type="button" class="btn btn--link btn--style-label btn--size-m" data-access-marks popovertarget="settings-access-marks">
        <span class="btn__caption">Отметить</span>
      </button>
      <div class="ui-menu" id="settings-access-marks" popover>
        <ul class="ui-menu__list">
          <li><button type="button" class="ui-menu__item" data-mark-action="all">Отметить все</button></li>
          <li><button type="button" class="ui-menu__item" data-mark-action="clear">Снять</button></li>
          <li><button type="button" class="ui-menu__item" data-mark-action="invert">Инвертировать</button></li>
          <li><button type="button" class="ui-menu__item" data-mark-action="only">Отобрать отмеченные</button></li>
        </ul>
      </div>
      <button type="button" class="btn btn--link btn--style-default btn--size-m" disabled><span class="btn__caption">Выгрузить</span></button>
      <button type="button" class="btn btn--link btn--style-default btn--size-m" data-access-reset disabled hidden>
        <span class="btn__caption">Сбросить индивидуальные настройки</span>
      </button>
      ${cardSettingsIconButton("E66C", "Закрыть множественный выбор", "data-access-multi-close")}
    </div>
    <div class="settings-access-rows" id="settings-access-rows" role="tabpanel"></div>
  </section>`;

  const surface = content.firstElementChild;
  const tabs = [...surface.querySelectorAll("[data-access-category]")];
  const search = surface.querySelector("input[type=search]");
  const multiButton = surface.querySelector("[data-access-multi]");
  const actions = surface.querySelector(".settings-access-actions");
  const markMenu = surface.querySelector("#settings-access-marks");
  const list = surface.querySelector(".settings-access-rows");
  const marks = new Set();
  let category = 0;
  let multi = false;
  let onlyMarked = false;

  function visibleRecords() {
    const query = search.value.trim().toLocaleLowerCase("ru");
    return categories[category].records
      .map((record, index) => ({record, index}))
      .filter(({record, index}) => record[0].toLocaleLowerCase("ru").includes(query) && (!onlyMarked || marks.has(index)));
  }

  function updateMarks() {
    const visible = visibleRecords();
    const allCheck = actions.querySelector("input");
    const count = visible.filter(({index}) => marks.has(index)).length;
    allCheck.checked = visible.length > 0 && count === visible.length;
    allCheck.indeterminate = count > 0 && !allCheck.checked;
    actions.querySelector(".btn__caption").textContent = marks.size ? `Отмечено ${marks.size}` : "Отметить";
    actions.querySelector("[data-access-reset]").hidden = marks.size === 0;
    for (const check of list.querySelectorAll("[data-access-check]")) {
      check.checked = marks.has(Number(check.dataset.accessCheck));
    }
  }

  function renderAccess() {
    multiButton.setAttribute("aria-pressed", String(multi));
    multiButton.querySelector(".btn__icon").innerHTML = iconHtml(multi ? "EB8E" : "E644", "icon24");
    actions.hidden = !multi;
    list.classList.toggle("is-multi", multi);
    list.setAttribute("aria-labelledby", tabs[category].id);
    const rows = visibleRecords().map(({record, index}) => {
      const [name, detail, color, permission, subtitle, photo] = record;
      const avatar = photo
        ? `<img class="settings-access-avatar" src="assets/${photo}" width="40" height="40" alt="">`
        : `<span class="settings-access-avatar" style="background:${color}">${esc(detail)}</span>`;
      return `<li class="settings-access-row">
        ${settingsAccessCheckbox(`Отметить ${name}`, index)}
        ${category === 0 ? avatar : ""}
        <span class="settings-access-name">${esc(name)}${subtitle ? `<small>${esc(subtitle)}</small>` : ""}</span>
        <span>${esc(category === 0 ? permission : detail)}</span>
      </li>`;
    }).join("");
    list.innerHTML = rows ? `<ul>${rows}</ul>` : '<p class="settings-empty">Ничего не найдено</p>';
    updateMarks();
  }

  function setCategory(index) {
    category = index;
    for (const [tabIndex, tab] of tabs.entries()) {
      tab.setAttribute("aria-selected", String(tabIndex === category));
      tab.tabIndex = tabIndex === category ? 0 : -1;
    }
    search.value = "";
    multi = false;
    onlyMarked = false;
    marks.clear();
    renderAccess();
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener("click", () => setCategory(index));
    tab.addEventListener("keydown", (event) => {
      const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const nextIndex = (next + tabs.length) % tabs.length;
      setCategory(nextIndex);
      tabs[nextIndex].focus();
    });
  }

  function setMulti(enabled) {
    multi = enabled;
    if (!multi) {
      onlyMarked = false;
      marks.clear();
    }
    renderAccess();
  }

  multiButton.addEventListener("click", () => setMulti(!multi));
  actions.querySelector("[data-access-multi-close]").addEventListener("click", () => {
    setMulti(false);
    multiButton.focus();
  });
  search.addEventListener("input", renderAccess);
  surface.addEventListener("change", (event) => {
    const value = event.target.dataset.accessCheck;
    if (value === undefined) return;
    const indexes = value === "all" ? visibleRecords().map(({index}) => index) : [Number(value)];
    for (const index of indexes) {
      if (event.target.checked) marks.add(index);
      else marks.delete(index);
    }
    if (!multi) {
      setMulti(true);
      list.querySelector(`[data-access-check="${value}"]`)?.focus();
    } else if (onlyMarked) renderAccess();
    else updateMarks();
  });
  markMenu.addEventListener("click", (event) => {
    const action = event.target.closest("[data-mark-action]")?.dataset.markAction;
    if (!action) return;
    if (action === "clear") {
      marks.clear();
      onlyMarked = false;
    } else if (action === "only") {
      onlyMarked = true;
    } else {
      for (const {index} of visibleRecords()) {
        if (action === "invert" && marks.has(index)) marks.delete(index);
        else marks.add(index);
      }
    }
    markMenu.hidePopover();
    renderAccess();
  });
  markMenu.addEventListener("keydown", (event) => {
    if (event.key === "Escape") event.stopPropagation();
  });
  renderAccess();
}

function openCardSettings(card, trigger) {
  const panel = document.createElement("section");
  panel.className = "card-command card-settings";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "card-settings-title");
  panel.innerHTML = `<div class="command-main">
    <header class="template-header"><h2 id="card-settings-title">Настройки</h2></header>
    <div class="settings-layout">
      <div class="settings-content">${cardSettingsIntegrations()}</div>
      <nav class="ml settings-sections" aria-label="Разделы настроек">
        <button type="button" class="ml__item" data-settings-section="integrations" aria-current="page"><span class="ml__caption">Интеграции</span></button>
        <button type="button" class="ml__item" data-settings-section="access" disabled><span class="ml__caption">Кто имеет доступ</span></button>
      </nav>
    </div>
  </div>
  <aside class="command-tools">
    ${panelCloseButton("card-settings-close", "Закрыть настройки")}
    ${cardSettingsIconButton("E67D", "История изменений")}
  </aside>`;

  const tools = panel.querySelector(".command-tools");
  const informers = card.querySelector(".informers").cloneNode(true);
  informers.inert = true;
  tools.append(informers);
  const content = panel.querySelector(".settings-content");
  const buttons = [...panel.querySelectorAll("[data-settings-section]")];
  for (const button of buttons) {
    button.addEventListener("click", () => {
      if (button.hasAttribute("aria-current")) return;
      for (const item of buttons) item.removeAttribute("aria-current");
      button.setAttribute("aria-current", "page");
      if (button.dataset.settingsSection === "access") mountSettingsAccess(content);
      else content.innerHTML = cardSettingsIntegrations();
    });
  }
  showCardCommandPanel(card, panel, trigger, "card-settings-close");
}
