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
const resultsColumn = document.getElementById("results-column");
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
      ${showcase ? siteStatusIcon("publication", "E9BC", site.published ? "Опубликован" : "Не опубликован") : ""}
    </span>
    <span class="metrics"><span>${esc(site.date)}</span><span>${esc(site.visitors)}</span><span>${esc(site.responses)}</span>
      ${showcase ? `<span class="site-category" title="${esc(site.category)}">${esc(site.category)}</span>` : ""}
    </span>
    <span class="site-row__commands" aria-hidden="true">
      ${showcase ? "" : `<span class="btn btn--ghost btn--style-label btn--icon">
        <span class="btn__icon">${icon(site.published ? "E62F" : "E631")}</span>
      </span>`}
      <span class="btn btn--ghost btn--style-danger btn--icon">
        <span class="btn__icon">${icon("E65C")}</span>
      </span>
    </span>
  </div>`;
}

function render() {
  const showcase = registrySection === "showcase";
  registryDetail.classList.toggle("detail--showcase", showcase);
  resultsColumn.textContent = showcase ? "Заказы" : "Отклики";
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
      (!showcase || (
        (!filters.siteType || site.siteType === filters.siteType) &&
        (!filters.network || site.network) &&
        (!filters.externalDomain || site.externalDomain)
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

function siteCardTools(site) {
  // Порядок команд и глифы из карточки sites-admin.
  const commands = [
    ["EAA9", "Настройки"],
    ["EB5E", "SEO-аналитика"],
    ["E6A7", "Ссылка"],
    ["EAB9", "Просмотр"],
    site.published ? ["E62F", "Снять с публикации"] : ["E631", "Опубликовать"],
  ];
  const verification = site.verified ? "Проверено" : "Не проверено";
  const commandButton = (label, content, className = "") =>
    `<button type="button" class="${className}" aria-label="${label}" title="${label}" aria-disabled="true" tabindex="-1">${content}</button>`;
  return '<div class="card-top-tools">' +
    panelCloseButton("card-close", "Закрыть карточку сайта") +
    commandButton(`Проверка дизайнером: ${verification}`, iconHtml("EB4D"),
      site.verified ? "verification-icon is-verified" : "verification-icon") +
    commands.map(([hex, label]) => commandButton(label, iconHtml(hex, "icon24"))).join("") +
    commandButton("Все команды", `<span class="more-dots">${iconHtml("EAB4", "icon24")}</span>`) +
    "</div>";
}

function closeSiteCard() {
  siteCard.remove();
  siteCard = null;
  for (const element of cardBackground) element.inert = false;
  cardBackground = [];
  (cardOrigin.isConnected ? cardOrigin : search).focus({ preventScroll: true });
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
  siteCard.innerHTML =
    '<iframe class="card-main" title="Карточка сайта"></iframe><aside class="card-tools">' +
    siteCardTools(site) +
    "</aside>";
  siteCard.querySelector(".card-tools").append(
    stage.querySelector(".toolbar > .informers").cloneNode(true),
  );
  const frame = siteCard.querySelector("iframe");
  frame.addEventListener("load", () => {
    frame.contentWindow.postMessage({ type: "inside:open-site", site }, location.origin);
  });
  frame.src = "../registry/index.html?embed=inside#/screen-2";
  const close = siteCard.querySelector("#card-close");
  close.addEventListener("click", closeSiteCard);
  stage.append(siteCard);
  siteCard.focus({ preventScroll: true });
}

rows.addEventListener("click", (event) => {
  const row = event.target.closest("[data-site-id]");
  if (row && !event.target.closest(".site-row__check, .site-row__commands")) openSiteCard(row);
});
