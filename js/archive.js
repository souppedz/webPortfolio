(() => {
  const folders = [...document.querySelectorAll(".archive-folder")];
  if (!folders.length) return;

  function setOpen(folder, open) {
    folder.classList.toggle("is-open", open);
    folder
      .querySelector(".archive-tab")
      .setAttribute("aria-expanded", String(open));
    folder.querySelector(".archive-tab__mark").textContent = open ? "−" : "+";
    folder.querySelector(".archive-panel").inert = !open;
  }

  let contactVisible = false;

  // Open the next file as its tab enters the reading area, closing the old one.
  const observer = new IntersectionObserver(
    (entries) => {
      if (contactVisible) return;
      const entering = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (entering.length) {
        const active = entering[0].target.closest(".archive-folder");
        folders.forEach((folder) => setOpen(folder, folder === active));
      }
    },
    { rootMargin: "0px 0px -35% 0px", threshold: 0.15 },
  );

  const contact = document.getElementById("contact");
  let scrollFrame = 0;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        const last = folders[folders.length - 1];
        if (
          contactVisible &&
          contact &&
          contact.getBoundingClientRect().top > innerHeight * 0.65
        ) {
          contactVisible = false;
        }
        if (
          last.classList.contains("is-open") &&
          last.getBoundingClientRect().bottom < innerHeight * 0.7
        ) {
          contactVisible = true;
          folders.forEach((folder) => setOpen(folder, false));
        }
      });
    },
    { passive: true },
  );

  folders.forEach((folder) => {
    const button = folder.querySelector(".archive-tab");
    button.addEventListener("click", () => {
      setOpen(folder, !folder.classList.contains("is-open"));
    });
    observer.observe(button);
  });
})();
