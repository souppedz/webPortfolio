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

  // Reveal each folder once. Collapsing one above the reader shifts the footer.
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      setOpen(entry.target.closest(".archive-folder"), true);
    }
  }, { threshold: 0.1 });

  folders.forEach((folder) => {
    const button = folder.querySelector(".archive-tab");
    button.addEventListener("click", () => {
      observer.unobserve(button);
      setOpen(folder, !folder.classList.contains("is-open"));
    });
    observer.observe(button);
  });
})();
