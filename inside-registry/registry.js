// Registry rows and search behavior from IrinaKratyuk/sites-admin (6429f91).
const entities = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => entities[char]);
const icon = (hex) => String.fromCodePoint(parseInt(hex, 16));
const iconHtml = (hex, size = "icon") =>
  `<i class="${size}" aria-hidden="true">${icon(hex)}</i>`;
const stage = document.getElementById("stage");
const rows = document.getElementById("rows");
const search = document.getElementById("search");
const filterButton = document.querySelector(".filter-trigger");
const regionList = document.getElementById("regions");
const registryDetail = document.querySelector(".detail");
const bulkToggle = document.getElementById("bulk-toggle");
const bulkActions = document.getElementById("bulk-actions");
let region = 0;

bulkToggle.addEventListener("click", () => {
  const active = bulkActions.hidden;
  bulkActions.hidden = !active;
  bulkToggle.setAttribute("aria-pressed", String(active));
  bulkToggle.textContent = icon(active ? "EB8E" : "E644");
});

for (const site of sites) {
  site.regionId ??= 1;
  site.published = !site.muted;
}

const nav = document.getElementById("navigation");
// Пункты меню разделов из sites-admin.
const sectionMenus = {
  constructor: { title: "Конструктор", items: ["Сайты", "Виджеты", "Секции", "Палитры", "Шрифты", "Шаблоны"] },
  showcase: { title: "Витрина", items: ["Сайты", "Заказы", "Сертификаты", "Бонусы"] },
};
let registrySection = "constructor";
let sectionMenu;
let menuTrigger;

function drawNavigation() {
  nav.innerHTML = navigation.map(({ name, icon: glyph }) => {
    const content = `${iconHtml(glyph)}<span class="caption">${esc(name)}</span>`;
    const section = Object.keys(sectionMenus).find((key) => sectionMenus[key].title === name);
    if (!section) return `<div class="nav-item">${content}</div>`;
    const active = section === registrySection;
    return `<button type="button" class="nav-item${active ? " group" : ""}" data-section="${section}" aria-haspopup="menu" aria-expanded="false">${content}</button>
      ${active ? '<div class="nav-item current" aria-current="page"><span class="caption">Сайты</span></div>' : ""}`;
  }).join("");
  updateNavigationFade();
}

function closeSectionMenu(restoreFocus = false) {
  if (!sectionMenu) return;
  sectionMenu.remove();
  sectionMenu = null;
  menuTrigger.setAttribute("aria-expanded", "false");
  if (restoreFocus) menuTrigger.focus();
}

function switchRegistrySection(section) {
  if (!Object.hasOwn(sectionMenus, section) || section === registrySection) return;
  const restoreFocus = sectionMenu?.contains(document.activeElement);
  closeSectionMenu();
  if (siteCard) closeSiteCard();
  if (filterOpen) closeFilter();
  registrySection = section;
  document.getElementById("results-column").textContent = section === "showcase" ? "Заказы" : "Отклики";
  syncSortMenu();
  drawNavigation();
  if (restoreFocus) nav.querySelector(`[data-section="${section}"]`).focus();
  registryDetail.scrollTop = 0;
  render();
}

nav.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-section]");
  if (!trigger) return;
  const sameMenu = sectionMenu && menuTrigger === trigger;
  closeSectionMenu();
  if (sameMenu) return;

  const { section } = trigger.dataset;
  const { title, items } = sectionMenus[section];
  const { icon } = navigation.find(({ name }) => name === title);
  menuTrigger = trigger;
  sectionMenu = createNavigationMenu({
    title,
    icon,
    items: items.map((label) => ({ id: label, label, disabled: label !== "Сайты" })),
    activeItem: section === registrySection ? "Сайты" : null,
    onClose: () => closeSectionMenu(true),
    onSelect: () => {
      switchRegistrySection(section);
      if (parent !== window) parent.postMessage({ type: "inside:select-section", section }, location.origin);
    },
  });
  stage.append(sectionMenu);
  const labelRange = document.createRange();
  labelRange.selectNodeContents(trigger.querySelector(".caption"));
  const triggerLabel = labelRange.getBoundingClientRect();
  labelRange.selectNodeContents(sectionMenu.querySelector(".navigation-menu__caption"));
  const menuLabel = labelRange.getBoundingClientRect();
  sectionMenu.style.left = `${sectionMenu.offsetLeft + triggerLabel.left - menuLabel.left}px`;
  sectionMenu.style.top = `${sectionMenu.offsetTop + triggerLabel.top - menuLabel.top}px`;
  trigger.setAttribute("aria-expanded", "true");
  const firstAction = sectionMenu.querySelector('[role="menuitem"]:not([aria-disabled="true"])');
  (firstAction ?? sectionMenu.querySelector(".navigation-menu__close")).focus();
});

document.addEventListener("click", (event) => {
  if (sectionMenu && !sectionMenu.contains(event.target) && !menuTrigger.contains(event.target)) {
    closeSectionMenu();
  }
});

window.addEventListener("message", (event) => {
  if (event.origin === location.origin && event.source === parent && event.data?.type === "inside:set-section") {
    switchRegistrySection(event.data.section);
  }
});

function updateNavigationFade() {
  for (const caption of nav.querySelectorAll(".caption")) {
    caption.classList.toggle("is-overflowing", caption.scrollWidth > caption.clientWidth);
  }
}

drawNavigation();
new ResizeObserver(updateNavigationFade).observe(nav);

regionList.innerHTML = regions
  .map(
    ({ name }, id) => `
  <button type="button" class="ml__item region${id ? "" : " all"}" data-region="${id}" aria-pressed="false">
    ${id ? '<span class="ml__arrow ml__arrow--fill" aria-hidden="true"></span>' : ""}
    <span class="ml__caption region-name">${esc(name)}</span>
    <span class="ml__counter"><span class="ml__count ml__count--secondary"></span></span>
  </button>
`,
  )
  .join("");

const emptyResult = document.createElement("div");
emptyResult.id = "empty-result";
emptyResult.setAttribute("role", "status");
emptyResult.innerHTML =
  '<div>Не найдено ни одной записи</div><img src="assets/bf295.svg" width="200" height="200" alt="">';
rows.after(emptyResult);

function highlightMatch(value, query) {
  const text = String(value ?? "");
  if (!query) return esc(text);

  const lower = text.toLocaleLowerCase("ru");
  let result = "";
  let start = 0;
  let index = lower.indexOf(query);
  while (index !== -1) {
    result +=
      esc(text.slice(start, index)) +
      "<mark>" +
      esc(text.slice(index, index + query.length)) +
      "</mark>";
    start = index + query.length;
    index = lower.indexOf(query, start);
  }
  return result + esc(text.slice(start));
}

const showcaseTypeIcons = {
  services: ["EB5F", "Сайт услуг"],
  hotel: ["E64E", "Сайт отеля"],
  restaurant: ["E93D", "Электронное меню"],
  delivery: ["E683", "Сайт доставки"],
};

function siteStatusIcon(kind, glyph, label) {
  return `<span class="site-status__${kind}" role="img" aria-label="${esc(label)}" title="${esc(label)}">${iconHtml(glyph)}</span>`;
}

function siteRow(site, query, showcase) {
  const highlight = (value) => highlightMatch(value, query);
  const type = showcase && showcaseTypeIcons[site.siteType];
  const verified = site.verified ? siteStatusIcon("verified", "EB4D", "Проверено дизайнером") : "";
  return `<div class="site-row" role="listitem" data-site-id="${site.id}">
    <span class="site-row__check checkbox checkbox--outlined" aria-hidden="true">
      <span class="checkbox__box"></span>
    </span>
    <span class="site-main"><span class="site-text">
      <span class="site-line">
        <button type="button" class="site-name btn btn--link ${site.published ? "btn--style-default" : "btn--style-label"}" aria-haspopup="dialog" title="${esc(site.name)}">${highlight(site.name)}</button>
        ${site.address ? `<span class="address">${highlight(site.address)}</span>` : ""}
      </span>
      ${site.company ? `<span class="company-line"><span class="company">${highlight(site.company)}</span><span class="inn">${highlight(site.inn)}</span></span>` : ""}
    </span></span>
    <span class="site-status">
      ${type ? siteStatusIcon("type", ...type) : ""}
      ${verified}
      ${site.externalDomain ? siteStatusIcon("external-domain", "E9BC", "Внешний домен развернут") : ""}
    </span>
    <span class="metrics"><span>${esc(site.date)}</span><span>${esc(site.visitors)}</span><span>${esc(site.responses)}</span>
      ${showcase ? `<span class="site-category" title="${esc(site.category)}">${esc(site.category)}</span>` : ""}
    </span>
    <span class="site-row__commands">
      <button type="button" class="btn btn--link btn--style-label btn--icon"
        data-row-action="publication" aria-haspopup="dialog" aria-label="${publicationCommandLabel(site.published)}" title="${publicationCommandLabel(site.published)}">
        <span class="btn__icon" aria-hidden="true">${icon(site.published ? "E62F" : "E631")}</span>
      </button>
      <button type="button" class="btn btn--link btn--style-danger btn--icon"
        data-row-action="delete" aria-haspopup="dialog" aria-label="Удалить сайт" title="Удалить сайт">
        <span class="btn__icon" aria-hidden="true">${icon("E65C")}</span>
      </button>
    </span>
  </div>`;
}

function render() {
  const showcase = registrySection === "showcase";
  registryDetail.classList.toggle("detail--showcase", showcase);
  const sectionSites = showcase ? sites.filter((site) => site.template) : sites;
  const regionCounts = new Map();
  for (const site of sectionSites) {
    regionCounts.set(site.regionId, (regionCounts.get(site.regionId) ?? 0) + 1);
  }
  for (const button of regionList.querySelectorAll("[data-region]")) {
    const id = Number(button.dataset.region);
    const active = id === region;
    button.classList.toggle("is-selected", active);
    button.setAttribute("aria-pressed", String(active));
    button.querySelector(".ml__count").textContent = id ? (regionCounts.get(id) ?? 0) : sectionSites.length;
  }
  const query = search.value.trim().toLocaleLowerCase("ru");
  const visible = sectionSites.filter(
    (site) =>
      (region === 0 || site.regionId === region) &&
      [site.name, site.address, site.company, site.inn]
        .join(" ")
        .toLocaleLowerCase("ru")
        .includes(query) &&
      (!filters.templates.length ||
        filters.templates.includes(site.template)) &&
      (!filters.companies.length ||
        filters.companies.includes(site.company || "")) &&
      (filters.verified === null ||
        Boolean(site.verified) === filters.verified) &&
      (filters.published === null || site.published === filters.published) &&
      (!filters.externalDomain || site.externalDomain) &&
      (!showcase || (
        (!filters.siteType || site.siteType === filters.siteType) &&
        (!filters.network || site.network)
      )),
  );
  sortRegistrySites(visible);
  rows.innerHTML = visible.map((site) => siteRow(site, query, showcase)).join("");
  emptyResult.hidden = visible.length > 0;
  registryDetail.classList.toggle("empty-registry", !visible.length);
  drawFilterChips();
}

search.addEventListener("input", () => {
  registryDetail.scrollTop = 0;
  render();
});
regionList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-region]");
  if (!button) return;
  region = Number(button.dataset.region);
  registryDetail.scrollTop = 0;
  render();
});
registryDetail.addEventListener("scroll", () => {
  registryDetail.classList.toggle("is-scrolled", registryDetail.scrollTop > 0);
});

let siteCard;
let cardOrigin;
let cardBackground = [];
let cardEvents;

function siteCardTools(site) {
  // Порядок команд и глифы из карточки sites-admin.
  const commandButton = (label, content, className = "") =>
    `<button type="button" class="${className}" aria-label="${label}" title="${label}" aria-disabled="true" tabindex="-1">${content}</button>`;
  return '<div class="card-top-tools">' +
    panelCloseButton("card-close", "Закрыть карточку сайта") +
    `<button type="button" class="verification-icon" data-card-verification popovertarget="card-verification-menu">${iconHtml("EB4D", "icon24")}</button>` +
    `<button type="button" data-card-settings aria-label="Настройки" title="Настройки" aria-haspopup="dialog">${iconHtml("EAA9", "icon24")}</button>` +
    `<button type="button" data-card-seo aria-label="SEO-аналитика" title="SEO-аналитика" aria-haspopup="dialog">${iconHtml("EB5E", "icon24")}</button>` +
    `<button type="button" data-card-link aria-label="Ссылка" title="Ссылка" disabled>${iconHtml("E6A7", "icon24")}</button>` +
    commandButton("Просмотр", iconHtml("EAB9", "icon24")) +
    '<button type="button" data-card-publication disabled></button>' +
    `<button type="button" aria-label="Все команды" title="Все команды" popovertarget="card-more-menu">
      <span class="more-dots">${iconHtml("EAB4", "icon24")}</span>
    </button>` +
    "</div>";
}

function updateCardRegistryRow(site) {
  render();
  cardOrigin = rows.querySelector(`[data-site-id="${site.id}"] .site-name`) || search;
}

function mountCardVerification(card, site) {
  const trigger = card.querySelector("[data-card-verification]");
  const menu = document.createElement("section");
  menu.id = "card-verification-menu";
  menu.className = "ui-menu card-anchored-menu card-verification-menu";
  menu.setAttribute("popover", "auto");
  menu.setAttribute("aria-label", "Проверка дизайнером");
  menu.innerHTML = `
    <button class="close-button close-button--external ui-menu__external-close" type="button"
      popovertarget="card-verification-menu" popovertargetaction="hide" aria-label="Закрыть меню проверки"></button>
    <ul class="ui-menu__list">
      <li><button class="ui-menu__item ui-menu__choice verification-icon is-verified" type="button" data-verified="true">
        ${iconHtml("EB4D", "icon24")}<span>Проверено</span>
      </button></li>
      <li><button class="ui-menu__item ui-menu__choice verification-icon" type="button" data-verified="false">
        ${iconHtml("EB4D", "icon24")}<span>Не проверено</span>
      </button></li>
    </ul>`;
  card.append(menu);

  const options = [...menu.querySelectorAll("[data-verified]")];
  function syncVerification() {
    const verified = Boolean(site.verified);
    const label = `Проверка дизайнером: ${verified ? "Проверено" : "Не проверено"}`;
    trigger.classList.toggle("is-verified", verified);
    trigger.setAttribute("aria-label", label);
    trigger.title = label;
    for (const option of options) {
      option.setAttribute("aria-pressed", String((option.dataset.verified === "true") === verified));
    }
  }

  for (const option of options) {
    option.addEventListener("click", () => {
      const verified = option.dataset.verified === "true";
      if (verified !== Boolean(site.verified)) {
        site.verified = verified;
        syncVerification();
        updateCardRegistryRow(site);
      }
      menu.hidePopover();
      trigger.focus({ preventScroll: true });
    });
  }
  syncVerification();
}

function mountCardMoreMenu(card, site) {
  const menu = document.createElement("section");
  menu.id = "card-more-menu";
  menu.className = "ui-menu card-anchored-menu card-more-menu";
  menu.setAttribute("popover", "auto");
  menu.setAttribute("aria-label", "Все команды");

  const menuItem = (label, glyph, className = "") => `
    <span class="ui-menu__item ui-menu__choice ${className}">
      ${iconHtml(glyph, "icon24")}<span class="ui-menu__choice-text">${label}</span>
    </span>`;

  menu.addEventListener("beforetoggle", (event) => {
    if (event.newState !== "open") return;
    const commands = [
      ["Настройки", "EAA9"],
      ["SEO-аналитика", "EB5E"],
      ["Ссылка", "E6A7"],
      ["Открыть сайт", "E9E2"],
      [publicationCommandLabel(site.published), site.published ? "E62F" : "E631"],
      ["Показать историю", "E67D"],
      ["Очистить кэш", "E663"],
      ["Удалить", "E65C", "card-more-delete"],
    ];
    menu.innerHTML = `
      <button class="close-button close-button--external ui-menu__external-close" type="button"
        popovertarget="card-more-menu" popovertargetaction="hide" aria-label="Закрыть меню команд"></button>
      <ul class="ui-menu__list">
        <li class="card-more-verification">
          <span class="ui-menu__item ui-menu__choice verification-icon${site.verified ? " is-verified" : ""}">
            ${iconHtml("EB4D", "icon24")}<span class="ui-menu__choice-text">Проверка карточки</span>
            <span class="arrow-button arrow-button--link card-more-chevron" aria-hidden="true"></span>
          </span>
          <section class="ui-menu card-more-status-menu" aria-label="Статусы проверки">
            <ul class="ui-menu__list">
              <li>${menuItem("Проверено", "EB4D", "verification-icon is-verified")}</li>
              <li>${menuItem("Не проверено", "EB4D", "verification-icon")}</li>
            </ul>
          </section>
        </li>
        ${commands.map((command) => `<li>${menuItem(...command)}</li>`).join("")}
      </ul>`;
  });
  card.append(menu);
}

function showCardCommandPanel(host, panel, trigger, closeId) {
  const background = [...host.children].filter((element) => !element.inert);
  for (const element of background) element.inert = true;
  panel.tabIndex = -1;
  host.append(panel);

  const closeButton = panel.querySelector(`#${closeId}`);
  const close = () => {
    panel.remove();
    for (const element of background) element.inert = false;
    trigger.focus({ preventScroll: true });
  };
  closeButton.addEventListener("click", close);
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.defaultPrevented) {
      event.stopPropagation();
      close();
    }
  });
  panel.focus({ preventScroll: true });
}

function openSeoPanel(card, site, trigger) {
  // Разметка и иллюстрация панели из IrinaKratyuk/sites-admin (6429f91).
  const panel = document.createElement("section");
  panel.className = "card-command card-seo";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "card-seo-title");
  panel.innerHTML = `
    <div class="command-main">
      <header class="template-header">
        <h2 id="card-seo-title">SEO-аналитика</h2>
        <button class="btn btn--outlined btn--style-primary btn--size-l" type="button">
          <span class="btn__caption">Запустить</span>
        </button>
      </header>
      <div class="seo-site"><span>${esc(site.name)}</span>
        <span class="seo-site-clear">${iconHtml("E66C", "icon24")}</span>
        <button class="lookup-picker" type="button" aria-label="Выбрать сайт" disabled>
          <img src="assets/filter-field-picker.svg" width="16" height="16" alt="">
        </button>
      </div>
      <div class="seo-content">
        <div class="seo-progress"><span>5 шагов</span><div></div></div>
        <ol class="seo-steps">
          <li>Безопасность сайта</li>
          <li>Индексация</li>
          <li>Мета-теги</li>
          <li>Анализ юзабилити и поведения пользователей</li>
          <li>Локальные факторы ранжирования</li>
        </ol>
        <div class="seo-hint">
          <p class="seo-explanation">Saby поможет определить  соответствие сайта и его страниц требованиям поисковых систем и покажет проблемы, влияющие на позиции в выдаче, быстродействии, полноте наполнения и адаптивности сайта.</p>
          <img src="../assets/img/seo-hint.svg" width="200" height="200" alt="">
        </div>
      </div>
    </div>
    <aside class="command-tools">${panelCloseButton("card-seo-close", "Закрыть SEO-аналитику")}</aside>`;

  const informers = card.querySelector(".informers").cloneNode(true);
  informers.inert = true;
  panel.querySelector(".command-tools").append(informers);
  showCardCommandPanel(card, panel, trigger, "card-seo-close");
}

function publicationCommandLabel(published) {
  return published ? "Снять с публикации" : "Опубликовать";
}

function renderPublicationButton(button, published) {
  const label = publicationCommandLabel(published);
  button.setAttribute("aria-label", label);
  button.title = label;
  button.setAttribute("aria-haspopup", "dialog");
  button.innerHTML = iconHtml(published ? "E62F" : "E631", "icon24");
}

function mountCopyNotice(host, trigger, getUrl) {
  const notice = document.createElement("div");
  notice.className = "rp-copy-notice";
  notice.hidden = true;
  notice.innerHTML = `
    <span class="icon24 rp-copy-notice__check" aria-hidden="true">${icon("E75E")}</span>
    <span class="rp-copy-notice__message" role="status"></span>
    <button class="rp-copy-notice__close" type="button" aria-label="Закрыть уведомление">
      <img src="../assets/img/close-tool.svg" width="28" height="28" alt="">
    </button>`;
  host.append(notice);
  const message = notice.querySelector(".rp-copy-notice__message");
  const check = notice.querySelector(".rp-copy-notice__check");
  const closeButton = notice.querySelector(".rp-copy-notice__close");
  const visibleDurationMs = 4000;
  let dismissTimer;
  function dismiss(restoreFocus) {
    clearTimeout(dismissTimer);
    notice.hidden = true;
    message.textContent = "";
    if (restoreFocus) trigger?.focus({ preventScroll: true });
  }
  function show(copied) {
    if (!notice.isConnected) return;
    clearTimeout(dismissTimer);
    notice.classList.toggle("is-error", !copied);
    check.hidden = !copied;
    notice.hidden = false;
    message.textContent = copied ? "Скопировано в буфер обмена" : "Не удалось скопировать";
    dismissTimer = setTimeout(() => dismiss(document.activeElement === closeButton), visibleDurationMs);
  }
  trigger?.addEventListener("click", async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(getUrl());
      copied = true;
    } catch {
      // Браузер может запретить запись в буфер обмена.
    }
    show(copied);
  });
  closeButton.addEventListener("click", () => dismiss(true));
  return show;
}

function closeSiteCard() {
  cardEvents.abort();
  siteCard.remove();
  siteCard = null;
  for (const element of cardBackground) element.inert = false;
  cardBackground = [];
  (cardOrigin.isConnected ? cardOrigin : search).focus({ preventScroll: true });
}

function mountShowcaseCard(card, site, stage) {
  const company = (site.company || site.name).replace(/,\s*$/, "");
  const tools = panelCloseButton("card-close", "Закрыть карточку сайта");
  const field = (label, value, placeholder = false, info = false) =>
    `<div class="showcase-field"><span class="showcase-field-label">${esc(label)}${info ? iconHtml("E64B", "icon showcase-field-info" + (info === "muted" ? " is-muted" : "")) : ""}</span><span class="showcase-field-value${placeholder ? " is-placeholder" : ""}">${esc(value)}</span></div>`;
  card.classList.add("showcase-card");
  card.innerHTML = `
    <div class="card-main showcase-main">
      <header class="showcase-heading"><strong>${esc(company)}</strong><div class="showcase-heading-actions" aria-hidden="true"><span>${iconHtml("E654")} Посетители</span><span>${iconHtml("E9FB")} Заказы</span></div></header>
      <div class="showcase-layout">
        <nav class="ml ml--nav showcase-master" aria-label="Разделы карточки">
          <button type="button" class="ml__item" aria-current="page" data-showcase-section="design"><span class="ml__caption">Оформление</span></button>
          <button type="button" class="ml__item" data-showcase-section="parameters"><span class="ml__caption">Параметры</span></button>
        </nav>
        <div class="showcase-screen showcase-design" data-showcase-screen="design">
          <div class="showcase-preview">
            <img class="showcase-preview-image" src="assets/showcase-design.png" alt="Предпросмотр оформления сайта" draggable="false">
            <span class="showcase-preview-name">${esc(site.name)}</span>
            <span class="showcase-preview-address">${esc(site.address || "")}</span>
            <span class="showcase-preview-caption">${esc(company)} (${esc(site.name)})</span>
            <span class="showcase-preview-about">О нас</span>
          </div>
        </div>
        <div class="showcase-screen showcase-parameters" data-showcase-screen="parameters" hidden>
          <h3>${esc(company)}${company === site.name ? "" : " (" + esc(site.name) + ")"}</h3>
          <h3>Интернет-адреса</h3>
          ${field("sabyget.ru/shop/", "site_" + site.id)}
          ${field("Внешний", site.externalDomain ? "site-" + site.id + ".example" : "", !site.externalDomain, true)}
          <h3>Доступ</h3>
          ${field("Яндекс", "Введите код подтверждения для Яндекс", true)}
          ${field("Google", "Введите код подтверждения для Google", true)}
          <h3>Аналитика</h3>
          ${field("Google Tag Manager", "Введите код из Google Tag Manager", true, "muted")}
          ${field("Яндекс.Метрика", "Введите номер счетчика", true, "muted")}
          ${field("VK Пиксель", "Введите ID пикселя VK", true, "muted")}
        </div>
      </div>
    </div>
    <aside class="card-tools"><div class="card-top-tools">${tools}
      <span class="showcase-tool" aria-hidden="true">${iconHtml("E660", "icon24")}</span>
      <span class="showcase-tool showcase-verification" aria-hidden="true">${iconHtml("EB4D", "icon24")}</span>
      <span class="showcase-tool more-dots" aria-hidden="true">${iconHtml("EAB4", "icon24")}</span>
    </div><div class="informers"><button disabled class="help" aria-label="Помощь"><img src="assets/cecd5.svg" width="12" height="16" alt=""></button></div></aside>`;
  const items = [...card.querySelectorAll("[data-showcase-section]")];
  const screens = [...card.querySelectorAll("[data-showcase-screen]")];
  for (const item of items) {
    item.addEventListener("click", () => {
      for (const entry of items) {
        if (entry === item) entry.setAttribute("aria-current", "page");
        else entry.removeAttribute("aria-current");
      }
      for (const screen of screens) screen.hidden = screen.dataset.showcaseScreen !== item.dataset.showcaseSection;
      card.classList.toggle("showcase-card--parameters", item.dataset.showcaseSection === "parameters");
    });
  }
  cardEvents = new AbortController();
  card.querySelector("#card-close").addEventListener("click", closeSiteCard);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSiteCard();
  }, { signal: cardEvents.signal });
  stage.append(card);
  card.focus({ preventScroll: true });
}

function openSiteCard(row) {
  const site = sites.find((item) => String(item.id) === row.dataset.siteId);
  if (!site || siteCard) return;
  closeFilter();
  const stage = document.getElementById("stage");
  cardOrigin = row.querySelector(".site-name");
  cardBackground = [...stage.children].filter((element) => !element.inert);
  for (const element of cardBackground) element.inert = true;
  siteCard = document.createElement("section");
  siteCard.id = "site-card";
  siteCard.tabIndex = -1;
  siteCard.setAttribute("role", "dialog");
  siteCard.setAttribute("aria-modal", "true");
  siteCard.setAttribute("aria-label", `Карточка сайта «${site.name}»`);
  if (registrySection === "showcase") {
    mountShowcaseCard(siteCard, site, stage);
    return;
  }
  siteCard.innerHTML =
    '<iframe class="card-main" title="Карточка сайта"></iframe><aside class="card-tools">' +
    siteCardTools(site) + '</aside>';
  siteCard.querySelector(".card-tools").append(
    stage.querySelector(".toolbar > .informers").cloneNode(true),
  );
  mountCardVerification(siteCard, site);
  mountCardMoreMenu(siteCard, site);
  const frame = siteCard.querySelector("iframe");
  const settings = siteCard.querySelector("[data-card-settings]");
  settings.addEventListener("click", () => openCardSettings(siteCard, settings));
  const seo = siteCard.querySelector("[data-card-seo]");
  seo.addEventListener("click", () => openSeoPanel(siteCard, site, seo));
  const publication = siteCard.querySelector("[data-card-publication]");
  const copyLink = siteCard.querySelector("[data-card-link]");
  let siteUrl;
  mountCopyNotice(siteCard, copyLink, () => siteUrl);
  renderPublicationButton(publication, site.published);
  cardEvents = new AbortController();
  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (event.data?.type === "inside:site-ready" && typeof event.data.url === "string") {
      siteUrl = event.data.url;
      copyLink.disabled = false;
      return;
    }
    if (event.data?.type !== "inside:publication-closed" || typeof event.data.published !== "boolean") return;
    if (site.published !== event.data.published) {
      site.published = event.data.published;
      renderPublicationButton(publication, site.published);
      updateCardRegistryRow(site);
    }
    publication.focus({ preventScroll: true });
  }, { signal: cardEvents.signal });
  publication.addEventListener("click", () => {
    frame.contentWindow.postMessage({ type: "inside:toggle-publication" }, location.origin);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.defaultPrevented) {
      frame.contentWindow.postMessage({ type: "inside:cancel-publication" }, location.origin);
    }
  }, { signal: cardEvents.signal });
  frame.addEventListener("load", () => {
    frame.contentWindow.postMessage({ type: "inside:open-site", site }, location.origin);
    publication.disabled = false;
  });
  frame.src = "../registry/index.html?embed=inside#/screen-2";
  const close = siteCard.querySelector("#card-close");
  close.addEventListener("click", closeSiteCard);
  stage.append(siteCard);
  siteCard.focus({ preventScroll: true });
}

const registryStage = document.getElementById("stage");
const rowConfirmationLayer = document.getElementById("row-confirmation");
let pendingRowAction;
const rowConfirmation = mountConfirmationDialog(rowConfirmationLayer, (confirmed) => {
  const { site, action, background } = pendingRowAction;
  pendingRowAction = null;
  for (const element of background) element.inert = false;
  if (confirmed) {
    if (action === "delete") sites.splice(sites.indexOf(site), 1);
    else site.published = !site.published;
    render();
  }
  const row = rows.querySelector(`[data-site-id="${site.id}"]`);
  const focusTarget = row?.querySelector(".site-name") || (action === "delete" ? rows : search);
  focusTarget.focus({ preventScroll: true });
});
mountCopyNotice(registryStage, registryStage.querySelector("[data-registry-link]"), () => location.href);

rows.addEventListener("click", (event) => {
  const row = event.target.closest("[data-site-id]");
  if (!row) return;
  const command = event.target.closest("[data-row-action]");
  if (command) {
    const site = sites.find((item) => String(item.id) === row.dataset.siteId);
    if (!site || pendingRowAction) return;
    const action = command.dataset.rowAction;
    const background = [...registryStage.children].filter((element) => element !== rowConfirmationLayer && !element.inert);
    pendingRowAction = { site, action, background };
    for (const element of background) element.inert = true;
    rowConfirmation.open(action === "delete"
      ? "Уверены, что хотите удалить\nсайт?"
      : publicationConfirmationMessage(site.published));
  } else if (!event.target.closest(".site-row__check, .site-row__commands")) {
    openSiteCard(row);
  }
});
