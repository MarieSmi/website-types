function mountConfirmationDialog(layer, onClose, { danger = false, details = "" } = {}) {
  const titleId = layer.id + "-msg";
  const detailsId = layer.id + "-details";
  layer.innerHTML = `
    <div class="dlg${danger ? " dlg--danger" : ""}" role="dialog" aria-modal="true" aria-labelledby="${titleId}"
      ${details ? `aria-describedby="${detailsId}"` : ""}>
      <div class="dlg__head"><span class="dlg__marker"></span></div>
      <div class="dlg__content">
        <p class="dlg__message" id="${titleId}"></p>
        ${details ? `<p class="dlg__details" id="${detailsId}"></p>` : ""}
      </div>
      <div class="dlg__footer">
        <button class="dlg__btn dlg__btn--primary" type="button" data-confirmation-answer="yes">Да</button>
        <button class="dlg__btn" type="button" data-confirmation-answer="no">Нет</button>
      </div>
    </div>`;
  const title = layer.querySelector(".dlg__message");
  if (details) layer.querySelector(".dlg__details").textContent = details;

  function open(message) {
    if (!layer.hidden) return;
    title.textContent = message;
    layer.hidden = false;
  }

  function close(confirmed = false) {
    if (layer.hidden) return;
    layer.hidden = true;
    onClose(confirmed);
  }

  layer.addEventListener("click", (event) => {
    const answer = event.target.closest("[data-confirmation-answer]");
    if (answer) close(answer.dataset.confirmationAnswer === "yes");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.defaultPrevented && !layer.hidden) {
      event.preventDefault();
      close();
    }
  });

  return { open, close };
}

function publicationConfirmationMessage(published) {
  return published ? "Снять сайт с публикации?" : "Опубликовать сайт?";
}

function mountPublicationConfirmation(layer, onClose, { standalone = false } = {}) {
  let nextPublished;
  const dialog = mountConfirmationDialog(layer, (confirmed) => onClose(confirmed ? nextPublished : null), {
    danger: standalone,
    details: standalone ? "После этого пользователи не смогут\nувидеть ваш сайт" : "",
  });
  return {
    open(published) {
      if (!layer.hidden) return;
      nextPublished = !published;
      dialog.open(standalone ? "Вы действительно хотите\nснять сайт с публикации?" : publicationConfirmationMessage(published));
    },
    close: dialog.close,
  };
}
