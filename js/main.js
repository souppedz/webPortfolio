(() => {
  const navbar = document.getElementById("navbar");
  const links = [...document.querySelectorAll(".navbar__link")];
  const sections = links.map((link) =>
    document.querySelector(link.getAttribute("href")),
  );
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

  let ticking = false;
  function updateNavigation() {
    navbar.classList.toggle("navbar--scrolled", window.scrollY > 40);
    const line = window.innerHeight * 0.4;
    let active = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line) active = i;
    });
    links.forEach((link, i) => {
      if (i === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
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
