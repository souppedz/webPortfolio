(() => {
  const navbar = document.querySelector(".navbar");
  const pill = navbar.querySelector(".navbar__pill");
  const links = [...pill.querySelectorAll(".navbar__link")];
  const homeLink = navbar.querySelector('.navbar__link--home');
  const fish = homeLink.querySelector('.fish');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let bounce;
  homeLink.addEventListener('click', () => {
    // Keep native anchor navigation, including keyboard activation and URL history.
    bounce?.cancel();
    if (reducedMotion.matches) return;
    bounce = fish.animate(
      [
        { transform: 'translateY(0) scale(1, 1)', offset: 0 },
        { transform: 'translateY(2px) scale(1.12, 0.82)', offset: 0.16 },
        { transform: 'translateY(-8px) scale(0.96, 1.08)', offset: 0.42 },
        { transform: 'translateY(1px) scale(1.04, 0.94)', offset: 0.68 },
        { transform: 'translateY(-3px) scale(1, 1)', offset: 0.84 },
        { transform: 'translateY(0) scale(1, 1)', offset: 1 },
      ],
      { duration: 580, easing: 'ease-in-out' },
    );
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) bounce?.cancel();
  });

  // A single underline follows the text links, including on project pages.
  let current = pill.querySelector("[aria-current]");
  let hovered = null;
  function moveLine() {
    const focused = pill.querySelector(".navbar__link:focus-visible");
    const target = focused || hovered || current;
    const visible = target && target !== homeLink;
    pill.style.setProperty("--line-visible", visible ? "1" : "0");
    if (!visible) return;
    const box = target.getBoundingClientRect();
    pill.style.setProperty("--line-x", (box.left - pill.getBoundingClientRect().left) + "px");
    pill.style.setProperty("--line-width", box.width + "px");
    pill.setAttribute("data-line-ready", "");
  }

  for (const link of links) {
    link.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      hovered = link;
      moveLine();
    });
    link.addEventListener("focus", moveLine);
  }
  pill.addEventListener("pointerleave", () => {
    hovered = null;
    moveLine();
  });
  pill.addEventListener("focusout", () => requestAnimationFrame(moveLine));
  const sizeObserver = new ResizeObserver(moveLine);
  links.forEach(link => sizeObserver.observe(link));
  sizeObserver.observe(pill);
  moveLine();

  // Detail pages have a fixed current link and no local section targets.
  if (links.some(link => link.pathname !== location.pathname)) return;
  // Start loading the tin while the visitor is still in About Me.
  const tin = document.getElementById("stackLogosContainer");
  const scripts = document.getElementById("physicsScripts");
  if (tin && scripts) {
    const preload = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      preload.disconnect();
      for (const file of scripts.content.querySelectorAll("script")) {
        const script = document.createElement("script");
        script.async = false; // Download concurrently, execute in dependency order.
        script.src = file.getAttribute("src");
        document.body.append(script);
      }
      scripts.remove();
    }, { rootMargin: "720px" });
    preload.observe(tin);
  }

  const sections = links.map(link => document.querySelector(link.hash));
  let ticking = false;
  function updateNavigation() {
    navbar.classList.toggle("navbar--scrolled", window.scrollY > 40);
    const line = window.innerHeight * 0.4;
    let active = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line) active = i;
    });
    if (current === links[active]) {
      ticking = false;
      return;
    }
    current = links[active];
    hovered = null;
    links.forEach((link, i) => {
      if (i === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    moveLine();
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(updateNavigation);
        ticking = true;
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", updateNavigation);
  updateNavigation();
})();
