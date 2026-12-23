function mountCardCommands(toolbar, host, id, iconClass, buttonClass = '') {
  const commands = [
    ['preview', 'Предпросмотр', 'EAB9'],
    ['publication', 'Снять с публикации', 'E62F'],
    ['link', 'Скопировать ссылку', 'E6A7'],
    ['settings', 'Настройки', 'E61B'],
    ['seo', 'SEO-аналитика', 'EB5E'],
    ['cache', 'Очистить кеш', 'E663'],
  ];
  const icon = glyph => `<i class="${iconClass}" aria-hidden="true">&#x${glyph};</i>`;
  const menu = document.createElement('section');
  menu.id = id;
  menu.popover = 'auto';
  menu.className = 'ui-menu card-commands';
  menu.setAttribute('aria-label', 'Все команды');
  menu.innerHTML = `
    <button class="close-button close-button--external ui-menu__external-close" type="button"
      popovertarget="${id}" popovertargetaction="hide" aria-label="Закрыть меню команд"></button>
    <ul class="ui-menu__list"></ul>`;
  const list = menu.querySelector('ul');
  commands.forEach(([key, label, glyph], index) => {
    const row = document.createElement('li');
    row.innerHTML = `<button type="button" class="ui-menu__item ui-menu__choice">
      ${icon(glyph)}<span>${label}</span></button>`;
    list.append(row);
    const item = row.firstElementChild;
    if (index >= 4) {
      item.setAttribute('data-card-' + key, '');
      return;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = buttonClass;
    button.title = label;
    button.setAttribute('aria-label', label);
    button.setAttribute('data-card-' + key, '');
    button.innerHTML = icon(glyph);
    toolbar.append(button);
    if (key === 'publication' || key === 'link') button.disabled = !buttonClass;
    menu.addEventListener('beforetoggle', event => {
      if (event.newState !== 'open') return;
      row.hidden = button.hidden;
      item.disabled = button.disabled;
      item.innerHTML = button.innerHTML + '<span>' + button.title + '</span>';
    });
    item.addEventListener('click', () => button.click());
  });
  toolbar.insertAdjacentHTML('beforeend', `<button type="button" class="${buttonClass}" data-card-more
    title="Все команды" aria-label="Все команды" popovertarget="${id}">${icon('EAB4')}</button>`);
  menu.addEventListener('click', event => {
    if (event.target.closest('.ui-menu__item')) menu.hidePopover();
  }, true);
  host.append(menu);
}
