// Filter panel and pickers from IrinaKratyuk/sites-admin (6429f91).
const emptyFilters = () => ({
  templates: [],
  companies: [],
  verified: null,
  published: null,
  siteType: null,
  network: null,
  externalDomain: null,
});
const filterFlags = [
  ["verified", "Проверенные", "Непроверенные"],
  ["published", "Опубликованные", "Неопубликованные"],
];
const positiveFlags = [
  ["network", "Сетевые"],
  ["externalDomain", "С внешними доменами"],
];
const siteTypeLabels = {
  restaurant: "Электронное меню",
  delivery: "Сайты доставки",
  services: "Сайты услуг",
  hotel: "Отели",
};
function visiblePositiveFlags(showcase) {
  return positiveFlags.filter(([field]) => showcase || field === "externalDomain");
}
function visibleFilters({ siteType, network, ...common }) {
  return registrySection === "showcase"
    ? { ...common, siteType, network }
    : common;
}
function selectedConditions(value) {
  const conditions = filterFlags
    .filter(([field]) => value[field] !== null)
    .map(([field, yes, no]) => ({ field, label: value[field] ? yes : no }));
  if (registrySection === "showcase") {
    if (value.siteType)
      conditions.push({ field: "siteType", label: siteTypeLabels[value.siteType] });
  }
  for (const [field, label] of visiblePositiveFlags(registrySection === "showcase"))
    if (value[field]) conditions.push({ field, label });
  return conditions;
}
const copyFilters = (value) => ({
  ...value,
  templates: [...value.templates],
  companies: [...value.companies],
});
let filters = emptyFilters(),
  draft = copyFilters(filters),
  filterOpen = false,
  templateDraft = null;
function drawFilterChips() {
  let chips = document.getElementById("filter-chips");
  if (!chips) {
    chips = document.createElement("div");
    chips.id = "filter-chips";
    chips.setAttribute("aria-label", "Применённые фильтры");
    filterButton.before(chips);
  }
  const labels = [
    ...filters.templates.map(templateLabel),
    ...filters.companies,
    ...selectedConditions(filters).map(({ label }) => label),
  ];
  chips.innerHTML = labels.length ? `
    <div class="filter-chip">
      <button type="button" class="filter-chip-label" data-edit-filter>${esc(labels.join(", "))}</button>
      <button type="button" class="filter-chip-clear" data-clear-filters aria-label="Сбросить применённые фильтры">${iconHtml("E66C")}</button>
    </div>`.trim() : "";
}
document.addEventListener("click", (event) => {
  if (event.target.closest("[data-clear-filters]")) {
    filters = { ...filters, ...visibleFilters(emptyFilters()) };
    render();
    if (filterOpen) {
      draft = copyFilters(filters);
      drawFilter();
    }
    filterButton.focus();
    return;
  }
  if (event.target.closest("[data-edit-filter]") && !filterOpen)
    filterButton.click();
});
let companyDraft = null,
  companyCurrent = null;
function closeFilter() {
  filterValuesObserver.disconnect();
  closeCompanies();
  closeTemplates();
  draft = copyFilters(filters);
  document.getElementById("filter-panel")?.remove();
  filterOpen = false;
  filterButton.setAttribute("aria-expanded", "false");
}
function filterField(field, title, placeholder) {
  const values = draft[field];
  const label = field === "templates" ? templateLabel : (value) => value;
  const entries = values
    .slice(0, 2)
    .map(
      (value) =>
        '<span class="lookup-entry"><span class="lookup-value" title="' +
        esc(label(value)) +
        '">' +
        esc(label(value)) +
        '</span><button class="lookup-remove" data-remove-lookup="' +
        field +
        '" data-value="' +
        esc(value) +
        '" aria-label="Убрать ' +
        esc(label(value)) +
        '">' +
        iconHtml("E66C") +
        "</button></span>",
    )
    .join("");
  return (
    '<div class="lookup-field" data-lookup="' +
    field +
    '"><label for="filter-' +
    field +
    '">' +
    title +
    '</label><div class="lookup-line" data-value-count="' +
    values.length +
    '">' +
    entries +
    (values.length > 1
      ? '<button class="lookup-count" data-open-picker="' +
        field +
        '" aria-label="Выбрано: ' +
        values.length +
        '">(' +
        values.length +
        ")</button>"
      : "") +
    '<input id="filter-' +
    field +
    '" data-lookup-input="' +
    field +
    '" type="text" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="suggestions-' +
    field +
    '" placeholder="' +
    placeholder +
    '"' +
    (values.length ? " hidden disabled" : "") +
    ">" +
    (values.length > 1
      ? '<button class="lookup-clear" data-clear-lookup="' +
        field +
        '" aria-label="' +
        (field === "templates" ? "Очистить шаблоны" : "Очистить организации") +
        '">' +
        iconHtml("E66C") +
        "</button>"
      : "") +
    '<button class="lookup-picker" data-open-picker="' +
    field +
    '" aria-label="' +
    (field === "templates" ? "Выбрать шаблоны" : "Выбрать организации") +
    '"><img src="assets/filter-field-picker.svg" width="16" height="16" alt=""></button></div><div id="suggestions-' +
    field +
    '" class="lookup-suggestions" aria-label="Подсказки: ' +
    title +
    '" hidden></div></div>'
  );
}
function layoutFilterValues() {
  document.querySelectorAll("#filter-panel .lookup-line").forEach((line) => {
    const entries = [...line.querySelectorAll(".lookup-entry")],
      count = line.querySelector(".lookup-count");
    if (entries.length < 2) return;
    entries[1].hidden = false;
    count.hidden = false;
    const naturalWidth = entries.reduce(
      (width, entry) =>
        width + entry.querySelector(".lookup-value").scrollWidth + 16,
      0,
    );
    const countWidth = count.offsetWidth + 8,
      clearWidth = 16,
      pickerWidth = 20;
    const inputWidth = line.matches(":focus-within") ? 60 : 0;
    const fits =
      naturalWidth +
        6 +
        clearWidth +
        pickerWidth +
        inputWidth +
        (Number(line.dataset.valueCount) > 2 ? countWidth : 0) <=
      line.clientWidth;
    entries[1].hidden = !fits;
    count.hidden = fits && Number(line.dataset.valueCount) === 2;
  });
}
const filterValuesObserver = new ResizeObserver(layoutFilterValues);
document.fonts.ready.then(layoutFilterValues);
function availableConditions(showcase) {
  const flags = filterFlags
    .filter(([field]) => draft[field] === null)
    .map(([field, label]) => `<span><button data-flag="${field}" data-value="true" aria-pressed="false">${label}</button><b aria-hidden="true"></b><button data-flag="${field}" data-value="false" aria-pressed="false">Нет</button></span>`)
    .join("");
  const chip = (label, attributes) => `<button type="button" class="chips chips--add chips--add-filter" title="${label}" ${attributes}><span class="chips__caption">${label}</span></button>`;
  const right = visiblePositiveFlags(showcase).filter(([field]) => !draft[field]).map(([field, label]) =>
    chip(label, `data-flag="${field}" data-value="true"`)
  ).join("");
  if (!showcase) return flags + right;
  const types = draft.siteType ? "" : `
    ${chip("Сайты", 'id="site-type-trigger" popovertarget="site-type-menu"')}
    <div id="site-type-menu" class="ui-menu" popover role="group" aria-label="Типы сайтов">
      <ul class="ui-menu__list">
        ${Object.entries(siteTypeLabels).map(([type, label]) =>
          `<li><label class="ui-menu__item ui-menu__choice">
            <input type="radio" class="ui-menu__radio" name="site-type" value="${type}">
            <span class="ui-menu__radio-marker" aria-hidden="true"></span>
            <span class="ui-menu__choice-text">${label}</span>
          </label></li>`
        ).join("")}
      </ul>
      <button type="button" class="close-button close-button--external ui-menu__external-close" popovertarget="site-type-menu" popovertargetaction="hide" aria-label="Закрыть меню типов сайтов"></button>
    </div>`;
  if (!flags && !types && !right) return "";
  return `<div class="filter-options-column">${types}${flags}</div><div class="filter-options-column">${right}</div>`;
}

function drawFilter() {
  let panel = document.getElementById("filter-panel");
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "filter-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Фильтр сайтов");
    panel.addEventListener("focusin", layoutFilterValues);
    panel.addEventListener("focusout", () =>
      requestAnimationFrame(layoutFilterValues),
    );
    stage.append(panel);
  }
  const showcase = registrySection === "showcase";
  panel.classList.toggle("filter-panel--showcase", showcase);
  const selectedFlags = selectedConditions(draft).map(({ field, label }) => {
    const caption = showcase
      ? `<span>${label}</span>`
      : `<button class="filter-condition-label">${label}</button>`;
    return `<div class="filter-selected-condition">${caption}<button class="filter-condition-remove" data-remove-flag="${field}" aria-label="Убрать условие ${label}">${iconHtml("E66C")}</button></div>`;
  }).join("");
  const available = availableConditions(showcase);
  const current = JSON.stringify(visibleFilters(draft));
  const dirty =
    current !== JSON.stringify(visibleFilters(emptyFilters())) ||
    current !== JSON.stringify(visibleFilters(filters));
  panel.innerHTML =
    '<div class="filter-main"><div class="filter-title"><img src="assets/6d0b9.svg" width="14" height="14" alt=""><span>ФИЛЬТР</span><div class="filter-actions" ' +
    (!dirty ? "hidden" : "") +
    '><button id="filter-reset">Сбросить</button><button id="filter-apply" aria-label="Применить фильтр">' +
    iconHtml("E75E") +
    "</button></div>" +
    panelCloseButton("filter-close", "Закрыть фильтр") +
    '</div><div class="filter-fields">' +
    filterField("templates", "Шаблон", "Выберите шаблон") +
    filterField("companies", "Организация", "Выберите организацию") +
    selectedFlags +
    '</div></div><div class="filter-extra" ' +
    (!available ? "hidden" : "") +
    '><div>МОЖНО ОТОБРАТЬ</div><div class="filter-flags">' +
    available +
    "</div></div>";
  filterValuesObserver.disconnect();
  panel
    .querySelectorAll(".lookup-line")
    .forEach((line) => filterValuesObserver.observe(line));
  layoutFilterValues();
}
const extraCompanies = [
  "Вскрытие тары, Ярославль, ООО",
  "Звезда Общепита, ООО",
  "+КАТЮША PLUS+",
  "СПК, АО",
  "Шоколадка, ООО",
];
function lookupValues(field) {
  return field === "templates"
    ? templateCatalog.map(templateValue)
    : [
        ...new Set([
          ...sites.map((s) => s.company).filter(Boolean),
          ...extraCompanies,
        ]),
      ];
}
function hideSuggestions() {
  document
    .querySelectorAll(".lookup-suggestions")
    .forEach((list) => (list.hidden = true));
  document
    .querySelectorAll("[data-lookup-input]")
    .forEach((input) => input.setAttribute("aria-expanded", "false"));
}
function searchLookup(input, showAll = false) {
  const field = input.dataset.lookupInput,
    query = input.value.trim().toLocaleLowerCase("ru");
  const label = field === "templates" ? templateLabel : (value) => value;
  hideSuggestions();
  const list = document.getElementById("suggestions-" + field);
  if (!query && !showAll) return;
  const values = lookupValues(field).filter(
    (value) =>
      !draft[field].includes(value) &&
      (value.toLocaleLowerCase("ru").includes(query) || label(value).toLocaleLowerCase("ru").includes(query)),
  );
  list.innerHTML =
    '<button type="button" class="lookup-suggestions-close" data-close-suggestions aria-label="Закрыть подсказки"><img src="assets/navigation-menu-close.svg" width="12" height="12" alt=""></button><div class="lookup-suggestions-options" role="listbox">' +
    values
      .slice(0, 4)
      .map(
        (value) =>
          '<button type="button" role="option" aria-selected="false" data-lookup-option="' +
          field +
          '" data-value="' +
          esc(value) +
          '">' +
          esc(label(value)) +
          "</button>",
      )
      .join("") +
    '</div><div class="lookup-suggestions-footer"><button type="button" data-open-picker="' +
    field +
    '">Показать все</button></div>';
  list.hidden = !values.length;
  input.setAttribute("aria-expanded", String(values.length > 0));
}
function selectLookup(field, value) {
  if (!draft[field].includes(value)) draft[field].push(value);
  drawFilter();
  document.querySelector(`.lookup-picker[data-open-picker="${field}"]`).focus();
}
filterButton.setAttribute("aria-haspopup", "dialog");
filterButton.addEventListener("click", () => {
  if (filterOpen) {
    closeFilter();
    return;
  }
  sortMenu.hidePopover();
  draft = copyFilters(filters);
  filterOpen = true;
  filterButton.setAttribute("aria-expanded", "true");
  drawFilter();
});
document.addEventListener("input", (event) => {
  if (event.target.matches("[data-lookup-input]")) searchLookup(event.target);
});
document.addEventListener("change", (event) => {
  const type = event.target.closest("#site-type-menu .ui-menu__radio:checked");
  if (!type) return;
  draft.siteType = type.value;
  drawFilter();
  document.querySelector('[data-remove-flag="siteType"]').focus();
});
document.addEventListener("keydown", (event) => {
  const input = event.target.closest("[data-lookup-input]");
  if (!input) return;
  const list = document.getElementById(
      "suggestions-" + input.dataset.lookupInput,
    ),
    options = [...list.querySelectorAll('[role="option"]')];
  if (event.key === "Escape" && !list.hidden) {
    event.preventDefault();
    event.stopImmediatePropagation();
    hideSuggestions();
    return;
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    if (list.hidden) {
      searchLookup(input, true);
      return;
    }
    const current = options.findIndex(
        (option) => option.getAttribute("aria-selected") === "true",
      ),
      next =
        (current + (event.key === "ArrowDown" ? 1 : -1) + options.length) %
        options.length;
    options.forEach((option, index) =>
      option.setAttribute("aria-selected", String(index === next)),
    );
    options[next]?.scrollIntoView({ block: "nearest" });
  } else if (event.key === "Enter") {
    event.preventDefault();
    const selected =
      options.find(
        (option) => option.getAttribute("aria-selected") === "true",
      ) || options[0];
    if (!list.hidden && selected)
      selectLookup(input.dataset.lookupInput, selected.dataset.value);
  }
});
document.addEventListener("click", (event) => {
  const wasInsideFilter = Boolean(
    event.target.closest("#filter-panel, #template-panel, #company-panel, [data-edit-filter]"),
  );
  if (event.target.closest("[data-close-suggestions]")) {
    hideSuggestions();
    return;
  }
  const option = event.target.closest("[data-lookup-option]");
  if (option) {
    selectLookup(option.dataset.lookupOption, option.dataset.value);
    return;
  }
  const remove = event.target.closest("[data-remove-lookup]");
  if (remove) {
    const field = remove.dataset.removeLookup;
    draft[field] = draft[field].filter(
      (value) => value !== remove.dataset.value,
    );
    drawFilter();
    return;
  }
  const clear = event.target.closest("[data-clear-lookup]");
  if (clear) {
    draft[clear.dataset.clearLookup] = [];
    drawFilter();
    return;
  }
  const picker = event.target.closest("[data-open-picker]");
  if (picker) {
    hideSuggestions();
    if (picker.dataset.openPicker === "templates") openTemplates();
    else openCompanies();
    return;
  }
  const line = event.target.closest(".lookup-line");
  if (line && !event.target.closest("button,input"))
    line.querySelector("input:enabled")?.focus();
  if (!event.target.closest(".lookup-field")) hideSuggestions();
  if (event.target.closest("#filter-close")) closeFilter();
  if (event.target.closest("#filter-reset")) {
    draft = { ...draft, ...visibleFilters(emptyFilters()) };
    drawFilter();
  }
  if (event.target.closest("#filter-apply")) {
    filters = copyFilters(draft);
    render();
    closeFilter();
    filterButton.focus();
  }
  const removeFlag = event.target.closest("[data-remove-flag]");
  if (removeFlag) {
    const field = removeFlag.dataset.removeFlag;
    draft[field] = null;
    drawFilter();
    if (registrySection === "showcase")
      document.querySelector(field === "siteType" ? "#site-type-trigger" : `[data-flag="${field}"]`)?.focus();
    return;
  }
  const flag = event.target.closest("[data-flag]");
  if (flag) {
    const field = flag.dataset.flag,
      value = flag.dataset.value === "true";
    draft[field] = draft[field] === value ? null : value;
    drawFilter();
    if (registrySection === "showcase")
      document.querySelector(`[data-remove-flag="${field}"]`)?.focus();
  }
  if (
    filterOpen &&
    !wasInsideFilter &&
    !event.target.closest('[aria-label="Фильтр"]')
  )
    closeFilter();
});
function closeCompanies() {
  document.getElementById("company-panel")?.remove();
  companyDraft = null;
  document.getElementById("filter-panel")?.removeAttribute("hidden");
}
function openCompanies() {
  companyDraft = [...draft.companies];
  let companySaveVisible = companyDraft.length > 0;
  document.getElementById("filter-panel").hidden = true;
  const panel = document.createElement("section");
  panel.id = "company-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Выбор организаций");
  panel.innerHTML =
    '<div class="template-main"><div class="template-header"><h2>Все заведения</h2><button id="company-save" ' +
    (!companyDraft.length ? "hidden" : "") +
    '>Выбрать</button></div><div class="company-surface"><div class="company-search-row"><input id="company-search" type="search" placeholder="Найти по названию, ИНН" aria-label="Найти организацию"></div><div class="company-list">' +
    lookupValues("companies")
      .map((company) => {
        const site = sites.find((s) => s.company === company);
        return (
          '<label class="company-option" data-current="' +
          (companyCurrent === company) +
          '"><span class="checkbox checkbox--outlined"><input class="checkbox__input" type="checkbox" value="' +
          esc(company) +
          '" ' +
          (companyDraft.includes(company) ? "checked" : "") +
          '><span class="checkbox__box" aria-hidden="true"></span></span><span class="company-option-text"><span class="company-option-line"><span class="company-option-name">' +
          esc(site?.name || company) +
          '</span><span class="company-option-address">' +
          esc(site?.address || "") +
          '</span></span><span class="company-option-details">' +
          esc(company) +
          (site?.inn ? "　" + esc(site.inn) : "") +
          "</span></span></label>"
        );
      })
      .join("") +
    '</div></div></div><aside class="template-tools">' +
    panelCloseButton("company-close", "Закрыть выбор организаций") +
    '<div class="template-informers">' +
    document.querySelector(".informers").innerHTML +
    "</div></aside>";
  stage.append(panel);
  enhanceSearchFields(panel);
  panel.querySelector("#company-search").addEventListener("input", (event) => {
    const query = event.target.value.trim().toLocaleLowerCase("ru");
    panel
      .querySelectorAll(".company-option")
      .forEach(
        (row) =>
          (row.hidden = !row.textContent
            .toLocaleLowerCase("ru")
            .includes(query)),
      );
  });
  panel.addEventListener("click", (event) => {
    const row = event.target.closest(".company-option");
    if (row) {
      panel
        .querySelectorAll(".company-option[data-current]")
        .forEach((item) => item.removeAttribute("data-current"));
      companyCurrent = row.querySelector("input").value;
      row.dataset.current = "true";
    }
  });
  panel.addEventListener("change", (event) => {
    if (event.target.matches(".company-option input")) {
      const value = event.target.value;
      companyDraft = event.target.checked
        ? [...new Set([...companyDraft, value])]
        : companyDraft.filter((company) => company !== value);
      companySaveVisible ||= companyDraft.length > 0;
      panel.querySelector("#company-save").hidden = !companySaveVisible;
    }
  });
  panel.addEventListener("click", (event) => {
    event.stopPropagation();
    if (event.target.closest("#company-save")) {
      draft.companies = [...companyDraft];
      closeCompanies();
      drawFilter();
    } else if (event.target.closest("#company-close")) closeCompanies();
  });
}
const templateCatalog = window.TemplateCatalog;
const templateValue = (template) => template.filterValue ?? template.name;
const templateLabel = (value) => templateCatalog.find((template) => templateValue(template) === value)?.name ?? value;
function closeTemplates() {
  document.getElementById("template-panel")?.remove();
  templateDraft = null;
  document.getElementById("filter-panel")?.removeAttribute("hidden");
}
function openTemplates() {
  templateDraft = [...draft.templates];
  document.getElementById("filter-panel").hidden = true;
  const panel = document.createElement("section");
  panel.id = "template-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Выбор шаблонов");
  panel.innerHTML =
    '<div class="template-main"><div class="template-header"><h2>Шаблоны</h2><input id="template-search" type="search" placeholder="Найти" aria-label="Найти шаблон"><button id="template-save" aria-label="Сохранить выбор шаблонов">' +
    iconHtml("E75E", "icon24") +
    '</button></div><div id="template-selection" hidden><label class="checkbox checkbox--filled"><input id="template-all" class="checkbox__input" type="checkbox" aria-label="Выбрать все шаблоны"><span class="checkbox__box" aria-hidden="true"></span></label><span id="template-count"></span><button id="template-clear" aria-label="Снять выделение шаблонов">' +
    iconHtml("E66C") +
    '</button></div><div class="template-grid">' +
    templateCatalog
      .map((template) => {
        const name = esc(template.name);
        const crop = template.crop ? ` style="object-fit:fill; ${template.crop}"` : "";
        return `<label class="tpl-cat template-tile checkbox checkbox--outlined" style="--tpl-c:${template.color}" data-template-name="${name}">
          <span class="tpl-cat__title">${name}</span>
          <span class="tpl-cat__img"><img src="../assets/img/templates/${template.img}" alt=""${crop}></span>
          <input class="checkbox__input" type="checkbox" data-template="${esc(templateValue(template))}" aria-label="${name}">
          <span class="checkbox__box" aria-hidden="true"></span>
        </label>`;
      })
      .join("") +
    '</div></div><aside class="template-tools">' +
    panelCloseButton("template-close", "Закрыть выбор шаблонов") +
    '<button id="template-multi" aria-label="Множественный выбор шаблонов">' +
    iconHtml("E644", "icon24") +
    '</button><div class="template-informers">' +
    document.querySelector(".informers").innerHTML +
    "</div></aside>";
  stage.append(panel);
  enhanceSearchFields(panel);
  syncTemplates();
  panel.querySelector("#template-search").addEventListener("input", (event) => {
    const query = event.target.value.trim().toLocaleLowerCase("ru");
    panel
      .querySelectorAll("[data-template-name]")
      .forEach(
        (tile) =>
          (tile.hidden = !tile.dataset.templateName
            .toLocaleLowerCase("ru")
            .includes(query)),
      );
  });
  panel.addEventListener("change", (event) => {
    if (event.target.matches("[data-template]")) {
      const value = event.target.dataset.template;
      templateDraft = event.target.checked
        ? [...new Set([...templateDraft, value])]
        : templateDraft.filter((t) => t !== value);
    }
    if (event.target.id === "template-all")
      templateDraft = event.target.checked
        ? templateCatalog.map(templateValue)
        : [];
    syncTemplates();
  });
  panel.addEventListener("click", (event) => {
    event.stopPropagation();
    if (event.target.closest("#template-save")) {
      draft.templates = [...templateDraft];
      closeTemplates();
      drawFilter();
    } else if (event.target.closest("#template-close")) closeTemplates();
    else if (event.target.closest("#template-clear")) {
      templateDraft = [];
      syncTemplates();
    } else if (event.target.closest("#template-multi")) {
      panel.querySelector("#template-selection").hidden = false;
    }
  });
}
function syncTemplates() {
  const panel = document.getElementById("template-panel");
  panel
    .querySelectorAll("[data-template]")
    .forEach(
      (input) =>
        (input.checked = templateDraft.includes(input.dataset.template)),
    );
  const bar = panel.querySelector("#template-selection");
  bar.hidden = !templateDraft.length;
  bar.querySelector("#template-count").textContent = "Отмечено " + templateDraft.length;
  const all = panel.querySelector("#template-all");
  all.checked = templateCatalog.every((t) => templateDraft.includes(templateValue(t)));
  all.indeterminate = templateDraft.length > 0 && !all.checked;
}
function panelCloseButton(id, label) {
  if (id === "filter-close")
    return `<button type="button" id="${id}" class="close-button close-button--link-button" aria-label="${label}"></button>`;
  return (
    '<button id="' +
    id +
    '" class="panel-close panel-close--sliding" aria-label="' +
    label +
    '">' +
    ["default", "hover", "active"]
      .map(
        (state) =>
          '<img class="panel-close__' +
          state +
          '" src="assets/panel-close-' +
          state +
          '.svg" width="28" height="28" alt="">',
      )
      .join("") +
    "</button>"
  );
}
function syncSearchField(input) {
  const wrapper = input?.closest(".search-control");
  if (!wrapper) return;
  const filled = input.value.length > 0;
  wrapper.classList.toggle("is-filled", filled);
  wrapper
    .querySelectorAll("[data-search-action]")
    .forEach((button) => (button.hidden = !filled));
}
function enhanceSearchFields(root = document) {
  root.querySelectorAll('input[type="search"]').forEach((input) => {
    if (input.closest(".search-control")) return;
    let wrapper = input.closest(".registry-search");
    if (!wrapper) {
      wrapper = document.createElement("div");
      input.before(wrapper);
      wrapper.append(input);
    }
    wrapper.classList.add("search-control", "input");
    input.classList.add("input__control");
    const body = document.createElement("span");
    body.className = "input__body";
    const field = document.createElement("span");
    field.className = "input__field";
    input.before(body);
    body.append(field);
    field.append(input);
    // Reuse the registry controls; dynamic selectors receive the same controls.
    wrapper.querySelectorAll("button").forEach((button) => button.remove());
    wrapper.insertAdjacentHTML(
      "beforeend",
      '<button type="button" data-search-action="clear" aria-label="Очистить поиск"' +
        (input.id === "search" ? ' id="search-clear"' : "") +
        " hidden>" +
        iconHtml("E66C") +
        '</button><button type="button" data-search-action="submit" aria-label="Поиск"' +
        (input.id === "search" ? ' id="search-submit"' : "") +
        " hidden>" +
        iconHtml("E662") +
        "</button>",
    );
    input.autocomplete = "off";
    input.spellcheck = false;
    input.addEventListener("input", () => syncSearchField(input));
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });
    wrapper.addEventListener("mousedown", (event) => {
      if (event.target.closest("[data-search-action]")) event.preventDefault();
    });
    wrapper.addEventListener("click", (event) => {
      const button = event.target.closest("[data-search-action]");
      if (!button) return;
      if (button.dataset.searchAction === "clear") input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
    });
    syncSearchField(input);
  });
}
enhanceSearchFields();
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !filterOpen) return;
  if (document.querySelector("#site-type-menu:popover-open")) return;
  if (document.getElementById("template-panel")) closeTemplates();
  else if (document.getElementById("company-panel")) closeCompanies();
  else {
    closeFilter();
    filterButton.focus();
  }
});
render();
