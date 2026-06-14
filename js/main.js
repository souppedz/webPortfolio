(function () {
  const DESIGN_WIDTH = 1280;

  const canvas = document.getElementById('canvas');
  const wrapper = document.querySelector('.canvas-wrapper');

  function updateScale() {
    const viewportWidth = window.innerWidth;
    const scale = viewportWidth / DESIGN_WIDTH;

    document.documentElement.style.setProperty('--scale', scale);

    const scaledHeight = canvas.scrollHeight * scale;
    wrapper.style.height = scaledHeight + 'px';
  }

  // Run on load and whenever the window resizes (debounced)
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(updateScale, 100);
  });

  window.addEventListener('load', updateScale);
  updateScale();

  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('navbar--scrolled');
    } else {
      navbar.classList.remove('navbar--scrolled');
    }
  });

  const revealTargets = document.querySelectorAll(
    '.carousel, .about__heading, .about__text, .about__socials, ' +
    '.stack__tools, .stack__tin, .projects__heading, .project-card, .footer'
  );

  revealTargets.forEach((el) => el.classList.add('reveal'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealTargets.forEach((el) => observer.observe(el));

  document.querySelectorAll('.navbar__link').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
})();
