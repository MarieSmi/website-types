function mountDeliveryCardCommands(canvas, getSite) {
  const frame = document.createElement("iframe");
  frame.className = "delivery-card-commands";
  frame.title = "Команды карточки сайта";
  frame.hidden = true;
  canvas.append(frame);

  let commandHost;
  let pendingCommand;
  let activeTrigger;
  let activeSite;
  let showCopyNotice;
  let notice;
  let latestCopy;
  let inertBackground = [];

  function showFrame(mode) {
    frame.dataset.mode = mode;
    frame.hidden = false;
  }

  function closeFrame() {
    if (frame.hidden) return;
    const restoreFocus = frame.dataset.mode !== "notice" || document.activeElement === frame;
    frame.hidden = true;
    for (const element of inertBackground) element.inert = false;
    inertBackground = [];
    if (restoreFocus) activeTrigger?.focus({ preventScroll: true });
  }

  async function copySiteLink(site) {
    try {
      await navigator.clipboard.writeText(new URL("/", "https://" + site.link).href);
      return true;
    } catch {
      return false;
    }
  }

  function openCommand(trigger, site, copy) {
    const command = trigger.getAttribute("aria-label");
    const inside = frame.contentWindow;
    activeTrigger = trigger;
    activeSite = site.link;
    if (copy) {
      copy.then((copied) => {
        if (latestCopy === copy && activeSite === getSite()?.link) showCopyNotice(copied);
      });
      return;
    }

    showFrame("panel");
    inertBackground = [...canvas.children].filter((element) => element !== frame && !element.inert);
    for (const element of inertBackground) element.inert = true;
    if (command === "Настроить") inside.openCardSettings(commandHost, trigger);
    else inside.openSeoPanel(commandHost, { name: site.title }, trigger);
  }

  frame.addEventListener("load", () => {
    const inside = frame.contentWindow;
    const doc = inside.document;
    const stage = doc.getElementById("stage");
    const informers = stage.querySelector(".toolbar .informers").cloneNode(true);
    stage.replaceChildren();
    doc.body.style.background = "transparent";
    stage.style.background = "transparent";

    commandHost = doc.createElement("div");
    commandHost.id = "site-card";
    commandHost.className = "delivery-command-host";
    commandHost.style.cssText = "inset:0;width:100%;background:transparent;box-shadow:none";
    commandHost.append(informers);
    stage.append(commandHost);

    showCopyNotice = inside.mountCopyNotice(commandHost);
    notice = commandHost.querySelector(".rp-copy-notice");

    // Let Inside create the toolbar as usual and hide its source with CSS only.
    const style = doc.createElement("style");
    style.textContent = ".delivery-command-host > .informers { display: none; }";
    doc.head.append(style);

    new MutationObserver(() => {
      if (commandHost.querySelector(".card-command")) return;
      if (notice.hidden || activeSite !== getSite()?.link) closeFrame();
      else showFrame("notice");
    }).observe(commandHost, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });

    if (pendingCommand) {
      const { trigger, site, copy } = pendingCommand;
      pendingCommand = null;
      if (getSite() === site) openCommand(trigger, site, copy);
    }
  });

  function prepare() {
    if (!frame.hasAttribute("src")) frame.src = "../inside-registry/index.html";
  }

  canvas.addEventListener("click", (event) => {
    const trigger = event.target.closest(".screen[data-sitebar] .rail__btn");
    const site = getSite();
    if (site?.comp !== "delivery" || !trigger ||
        !["Настроить", "Аналитика", "Ссылка"].includes(trigger.getAttribute("aria-label"))) return;
    // Write during the original click in the focused document, even while the notice is loading.
    const copy = trigger.getAttribute("aria-label") === "Ссылка" ? copySiteLink(site) : null;
    if (copy) latestCopy = copy;
    if (commandHost) openCommand(trigger, site, copy);
    else {
      pendingCommand = { trigger, site, copy };
      prepare();
    }
  });

  return (site) => {
    if (activeSite && activeSite !== site?.link) {
      commandHost.querySelector(".card-command .panel-close")?.click();
      notice.hidden = true;
      activeTrigger = null;
      activeSite = null;
      latestCopy = null;
      closeFrame();
    }
    if (site?.comp === "delivery") prepare();
  };
}
