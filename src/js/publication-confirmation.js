function mountConfirmationDialog(layer, onClose) {
  const titleId = layer.id + "-msg";
  const detailsId = layer.id + "-details";
  layer.innerHTML = `
    <div class="dlg" role="dialog" aria-modal="true" aria-labelledby="${titleId}">
      <div class="dlg__head"><span class="dlg__marker"></span></div>
      <div class="dlg__content">
        <p class="dlg__message" id="${titleId}"></p>
        <p class="dlg__details" id="${detailsId}" hidden></p>
      </div>
      <div class="dlg__footer">
        <button class="dlg__btn dlg__btn--primary" type="button" data-confirmation-answer="yes">Да</button>
        <button class="dlg__btn" type="button" data-confirmation-answer="no">Нет</button>
      </div>
    </div>`;
  const popup = layer.querySelector(".dlg");
  const title = popup.querySelector(".dlg__message");
  const description = popup.querySelector(".dlg__details");

  function open(message, { danger = false, details = "" } = {}) {
    if (!layer.hidden) return;
    title.textContent = message;
    description.textContent = details;
    description.hidden = !details;
    popup.classList.toggle("dlg--danger", danger);
    if (details) popup.setAttribute("aria-describedby", detailsId);
    else popup.removeAttribute("aria-describedby");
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

function mountPublicationConfirmation(layer, onClose) {
  let nextPublished;
  const dialog = mountConfirmationDialog(layer, (confirmed) => onClose(confirmed ? nextPublished : null));
  return {
    open(published, { showWarning = false } = {}) {
      if (!layer.hidden) return;
      nextPublished = !published;
      if (showWarning) {
        dialog.open("Вы действительно хотите\nснять сайт с публикации?", {
          danger: true,
          details: "После этого пользователи не смогут\nувидеть ваш сайт",
        });
      } else {
        dialog.open(publicationConfirmationMessage(published));
      }
    },
    close: dialog.close,
  };
}
