for (const carousel of document.querySelectorAll("[data-carousel]")) {
  const slides = [...carousel.querySelectorAll(".slide")];
  const stage = carousel.querySelector(".slide-stage");
  const thumbnails = [...carousel.querySelectorAll("[data-slide-to]")];
  const count = carousel.querySelector(".slide-count");
  let current = 0;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    const image = slides[current].querySelector("img");
    const ratio = slides[current].dataset.artworkRatio;

    if (ratio) stage.style.setProperty("--artwork-ratio", ratio);

    if (image.dataset.src) {
      image.src = image.dataset.src;
      delete image.dataset.src;
    }

    slides.forEach((slide, position) => { slide.hidden = position !== current; });
    thumbnails.forEach((button, position) => {
      button.setAttribute("aria-pressed", String(position === current));
    });
    count.textContent = `${current + 1} / ${slides.length}`;
  }

  for (const button of carousel.querySelectorAll("[data-slide-step]")) {
    button.addEventListener("click", () => showSlide(current + Number(button.dataset.slideStep)));
  }
  thumbnails.forEach((button, position) => {
    button.addEventListener("click", () => showSlide(position));
  });
}

const navigationMenus = [...document.querySelectorAll(".site-header details")];
for (const menu of navigationMenus) {
  menu.addEventListener("toggle", () => {
    if (!menu.open) return;
    for (const other of navigationMenus) {
      if (other !== menu) other.open = false;
    }
  });

  const group = menu.closest(".nav-group");
  if (!group) continue;
  let closeTimer;

  group.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    clearTimeout(closeTimer);
    menu.open = true;
  });
  group.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    closeTimer = setTimeout(() => {
      if (!menu.contains(document.activeElement)) menu.open = false;
    }, 160);
  });
  group.addEventListener("focusout", (event) => {
    if (!group.contains(event.relatedTarget) && !group.matches(":hover")) menu.open = false;
  });
}
document.addEventListener("click", (event) => {
  for (const menu of navigationMenus) {
    if (!menu.contains(event.target)) menu.open = false;
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const focusedMenu = navigationMenus.find((item) => item.open && item.contains(document.activeElement));
  const menu = focusedMenu ?? navigationMenus.find((item) => item.open && item.closest(".nav-group:hover"));
  if (!menu) return;
  menu.open = false;
  if (focusedMenu) menu.querySelector("summary").focus();
});

const galleryLinks = [...document.querySelectorAll("a.gallery-image")];
if (galleryLinks.length && typeof HTMLDialogElement !== "undefined") {
  const isArtworkGallery = document.querySelector(".artwork-gallery") !== null;
  const dialog = document.createElement("dialog");
  dialog.className = "image-dialog";
  if (isArtworkGallery) {
    dialog.classList.add("artwork-dialog");
    dialog.setAttribute("aria-labelledby", "artwork-dialog-title");
  } else {
    dialog.setAttribute("aria-label", "Enlarged gallery image");
  }
  const closeLabel = isArtworkGallery ? "Close artwork" : "Close";
  dialog.innerHTML = `
    <form method="dialog"><button autofocus aria-label="${closeLabel}">×</button></form>
    <figure><img alt=""><figcaption></figcaption></figure>
    <div>
      <button type="button" data-direction="-1" aria-label="Previous gallery image">‹</button>
      <output aria-live="polite"></output>
      <button type="button" data-direction="1" aria-label="Next gallery image">›</button>
    </div>`;
  document.body.append(dialog);

  const image = dialog.querySelector("img");
  const caption = dialog.querySelector("figcaption");
  if (isArtworkGallery) caption.tabIndex = 0;
  const counter = dialog.querySelector("output");
  const controls = dialog.querySelector("div");
  const fullSize = document.querySelector(".architecture-study") && document.createElement("a");
  if (fullSize) {
    fullSize.className = "image-full-size";
    fullSize.target = "_blank";
    fullSize.rel = "noopener";
    fullSize.textContent = "Open full-size image";
    dialog.append(fullSize);
  }
  let selected = 0;
  let group = [];
  let opener;

  function moveGallery(index) {
    selected = (index + group.length) % group.length;
    const link = group[selected];
    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    if (isArtworkGallery) {
      const artwork = link.closest(".artwork-card");
      const title = document.createElement("h2");
      title.id = "artwork-dialog-title";
      title.textContent = artwork.querySelector(".artwork-title").textContent;
      caption.replaceChildren(title, artwork.querySelector(".artwork-description").content.cloneNode(true));
      caption.scrollTop = 0;
      caption.parentElement.scrollTop = 0;
    } else {
      caption.textContent = image.alt;
    }
    counter.textContent = `${selected + 1} / ${group.length}`;
    if (fullSize) fullSize.href = link.href;
  }

  for (const link of galleryLinks) {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      const container = link.closest(".gallery, .art-strip, [data-carousel]");
      group = [...container.querySelectorAll("a.gallery-image")];
      controls.hidden = group.length < 2;
      moveGallery(group.indexOf(link));
      dialog.showModal();
    });
  }

  for (const button of controls.querySelectorAll("button")) {
    button.addEventListener("click", () => moveGallery(selected + Number(button.dataset.direction)));
  }
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") moveGallery(selected - 1);
    if (event.key === "ArrowRight") moveGallery(selected + 1);
  });
  dialog.addEventListener("close", () => opener?.focus());
}
