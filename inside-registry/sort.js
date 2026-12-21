// Sorting options and direction behavior from IrinaKratyuk/sites-admin (6429f91).
const sortMenu = document.getElementById("sort-menu");
const sortButton = document.querySelector(".sort-trigger");
const sortOptions = [
  ["order", "По порядку", "EB66"],
  ["visitors", "По посещаемости", "E632"],
  ["responses", "По количеству откликов", "EA66"],
  ["date", "По дате посещения", "E6C4"],
];
const sortMonths = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
let sortField = "order";
let sortDirection = 1;

function sortValue(site, field) {
  if (field !== "date") return Number(String(site[field] || 0).replace(/\s/g, "")) || 0;
  const [day, month] = (site.date || "").trim().split(/\s+/);
  return site.date ? (sortMonths.indexOf(month) + 1) * 32 + Number(day) : 0;
}

function sortRegistrySites(visible) {
  if (sortField === "order") return;
  visible.sort((a, b) => sortDirection * (sortValue(a, sortField) - sortValue(b, sortField) || a.id - b.id));
}

const directionArrow = `<span class="sort-arrow" aria-hidden="true">${iconHtml("EA66", "icon24")}</span>`;
sortMenu.querySelector(".ui-menu__list").innerHTML = sortOptions.map(([field, label, glyph]) => `
  <li class="ui-menu__item sort-option">
    <label class="ui-menu__choice">
      <input type="radio" name="registry-sort" class="ui-menu__radio" value="${field}">
      <span class="ui-menu__radio-marker" aria-hidden="true"></span>
      <span class="ui-menu__choice-icon" data-sort-symbol="${field}">${iconHtml(glyph, "icon24")}</span>
      <span class="ui-menu__choice-text">${label}</span>
    </label>
    ${field === "order" ? "" : `<button type="button" class="btn btn--ghost btn--style-label btn--size-l btn--icon sort-direction" data-direction="${field}">${directionArrow}</button>`}
  </li>
`).join("");

function sortDirectionLabel(direction) {
  return direction === -1 ? "по убыванию" : "по возрастанию";
}

function syncSortMenu() {
  const responsesOption = sortOptions.find(([field]) => field === "responses");
  responsesOption[1] = registrySection === "showcase" ? "По количеству заказов" : "По количеству откликов";
  sortMenu.querySelector('input[value="responses"]').closest(".ui-menu__choice").querySelector(".ui-menu__choice-text").textContent = responsesOption[1];
  const [, label, glyph] = sortOptions.find(([field]) => field === sortField);
  sortButton.innerHTML = `<span class="sort-symbol" data-sort-symbol="${sortField}">${iconHtml(glyph, "icon24")}</span>${sortField === "order" ? "" : directionArrow}`;
  sortButton.classList.toggle("is-descending", sortDirection === -1);
  const detail = sortField === "order" ? label : `${label}, ${sortDirectionLabel(sortDirection)}`;
  sortButton.title = `Сортировать: ${detail}`;
  sortMenu.querySelector(`input[value="${sortField}"]`).checked = true;
  for (const [field, optionLabel] of sortOptions.slice(1)) {
    const button = sortMenu.querySelector(`[data-direction="${field}"]`);
    const direction = field === sortField ? sortDirection : 1;
    button.classList.toggle("is-descending", direction === -1);
    button.setAttribute("aria-label", `${optionLabel}: ${sortDirectionLabel(direction)}`);
  }
}

sortMenu.addEventListener("beforetoggle", (event) => {
  if (event.newState === "open" && filterOpen) closeFilter();
});
sortMenu.addEventListener("click", (event) => {
  const choice = event.target.closest(".ui-menu__radio, [data-direction]");
  if (!choice) return;
  const directionField = choice.dataset.direction;
  const field = directionField || choice.value;
  sortDirection = directionField ? (sortField === field ? -sortDirection : -1) : 1;
  sortField = field;
  syncSortMenu();
  render();
});
syncSortMenu();
