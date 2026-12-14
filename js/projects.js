(() => {
  const projects = window.PORTFOLIO_PROJECTS;
  if (!projects) return;
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  const href = (project) =>
    `project.html?project=${encodeURIComponent(project.id)}`;
  function visual(project) {
    if (project.image)
      return `<img src="${escape(project.image)}" alt="${escape(project.alt)}" draggable="false" width="800" height="520" />`;
    return `<div class="sabi-preview" role="img" aria-label="${escape(project.alt)}"><div class="sabi-preview__header"><b>SABI<span>HOUSE</span></b><span>Resident overview</span></div><div class="sabi-preview__tiles"><div><span>Occupancy</span><i></i></div><div><span>Availability</span><i></i></div><div><span>Data sync</span><i></i></div></div><div class="sabi-preview__chart"><span>Occupancy overview</span><div>${[40, 62, 48, 78, 64, 92, 82, 100].map((h) => `<i style="--bar:${h}%"></i>`).join("")}</div></div><span class="sabi-preview__caption">Interface concept</span></div>`;
  }
  function stackMarkup(project) {
    if (!project.stack.length)
      return '<p class="stack-pending">Tech stack to be added</p>';
    return `<ul class="ticket__stack" aria-label="Tech stack">${project.stack.map((tool) => `<li>${escape(tool)}</li>`).join("")}</ul>`;
  }
  const reel = document.getElementById("projectReel");
  if (reel) {
    const reelProjects = projects.filter(
      (project) => project.group === "informatics",
    );
    reel.innerHTML = reelProjects
      .map(
        (p) =>
          `<article class="project-ticket project-ticket--${p.shape}" role="listitem" data-project="${p.id}" style="--ticket-tilt:${p.tilt}deg"><div class="ticket__paper"><div class="ticket__serial">field notes /<span>${p.number}</span></div><div class="ticket__meta"><span>${escape(p.category)}</span><span>${p.year || "Selected work"}</span></div><a class="ticket__photo" href="${href(p)}" aria-label="Learn more about ${escape(p.title)}">${visual(p)}</a><div class="ticket__body"><h3>${escape(p.title)}</h3><p class="ticket__description">${escape(p.description)}</p><div class="ticket__tech"><h4>Tech stack</h4>${stackMarkup(p)}</div><a class="ticket__learn" href="${href(p)}">Learn more<span class="ticket__learn-mark" aria-hidden="true">+</span></a></div></div></article>`,
      )
      .join("");
    const previous = document.getElementById("previousProject"),
      next = document.getElementById("nextProject");
    const cards = [...reel.children];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      previous.disabled = reel.scrollLeft <= 3;
      next.disabled =
        reel.scrollLeft + reel.clientWidth >= reel.scrollWidth - 3;
    }
    function advance(direction) {
      const step =
        cards[0].offsetWidth + parseFloat(getComputedStyle(reel).gap);
      reel.scrollBy({
        left: direction * step,
        behavior: motion.matches ? "instant" : "smooth",
      });
    }
    previous.addEventListener("click", () => advance(-1));
    next.addEventListener("click", () => advance(1));
    reel.addEventListener("keydown", (event) => {
      if (event.target !== reel) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        advance(event.key === "ArrowRight" ? 1 : -1);
      }
    });
    let drag = null,
      suppressClick = false;
    reel.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      drag = {
        id: event.pointerId,
        x: event.clientX,
        start: reel.scrollLeft,
        moved: false,
      };
    });
    reel.addEventListener("pointermove", (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      const delta = event.clientX - drag.x;
      if (!drag.moved && Math.abs(delta) > 7) {
        drag.moved = true;
        reel.setPointerCapture(event.pointerId);
        reel.classList.add("is-dragging");
      }
      if (drag.moved) {
        event.preventDefault();
        reel.scrollLeft = drag.start - delta;
      }
    });
    function endDrag(event) {
      if (!drag || drag.id !== event.pointerId) return;
      suppressClick = drag.moved;
      drag = null;
      reel.classList.remove("is-dragging");
      setTimeout(() => {
        suppressClick = false;
      }, 180);
    }
    reel.addEventListener("pointerup", endDrag);
    reel.addEventListener("pointercancel", endDrag);
    reel.addEventListener("lostpointercapture", endDrag);
    reel.addEventListener(
      "click",
      (event) => {
        if (suppressClick) {
          event.preventDefault();
          event.stopPropagation();
          suppressClick = false;
        }
      },
      { capture: true },
    );
    reel.addEventListener("dragstart", (event) => event.preventDefault());
    reel.addEventListener("scroll", () => requestAnimationFrame(update), {
      passive: true,
    });
    new ResizeObserver(update).observe(reel);
    reel.querySelectorAll("a").forEach((link) =>
      link.addEventListener("click", () => {
        if (!suppressClick)
          sessionStorage.setItem(
            "portfolio-project-scroll",
            String(reel.scrollLeft),
          );
      }),
    );
    const saved = Number(sessionStorage.getItem("portfolio-project-scroll"));
    if (saved) reel.scrollLeft = saved;
    update();
  }
  const detail = document.getElementById("projectDetail");
  if (detail) {
    const id = new URLSearchParams(location.search).get("project");
    const p = projects.find((project) => project.id === id);
    if (!p) {
      detail.innerHTML =
        '<div class="case-not-found"><h1>Project not found.</h1><a class="case-back" href="index.html#selected-work">Back to all projects</a></div>';
      return;
    }
    document.title = `${p.title} | Zahrah Nur Azizah 2026 Portfolio`;
    const related = projects.filter((project) => project.group === p.group);
    const i = related.indexOf(p),
      next = related[(i + 1) % related.length];
    detail.innerHTML = `<div class="case-breadcrumb"><a href="index.html#selected-work">All projects</a><span>Project ${p.number}</span></div><header class="case-header"><div><span class="case-kicker">${escape(p.category)}${p.year ? ` · ${p.year}` : ""}</span><h1>${escape(p.title)}</h1><p class="case-lead">${escape(p.summary)}</p><div class="case-header__links"><span class="case-preview-label">Case study preview</span>${p.repository ? `<a class="case-source" href="${escape(p.repository)}" target="_blank" rel="noopener">View repository</a>` : ""}</div></div><aside class="case-facts"><div><h2>Role</h2><p>${escape(p.role)}</p></div><div><h2>Tech stack</h2>${stackMarkup(p)}</div><div><h2>Deliverables</h2><ul>${p.deliverables.map((d) => `<li>${escape(d)}</li>`).join("")}</ul></div></aside></header><figure class="case-cover">${visual(p)}${!p.image ? "<figcaption>Dashboard layout concept for this case study.</figcaption>" : ""}</figure><div class="case-sections"><section><span class="case-section-number">01/</span><div><h2>The challenge</h2><p>${escape(p.challenge)}</p></div></section><section><span class="case-section-number">02/</span><div><h2>The approach</h2>${p.approach.length ? `<ul>${p.approach.map((step) => `<li>${escape(step)}</li>`).join("")}</ul>` : "<p>The full process and implementation details will be added to this case study.</p>"}</div></section><section class="case-next-chapter"><span class="case-section-number">03/</span><div><h2>A closer look, coming soon.</h2><p>This is a preview of the project story. Screens, process notes, and the final walkthrough will live here.</p></div></section></div><nav class="case-pagination" aria-label="Project navigation"><a class="case-back" href="index.html#selected-work">Back to all projects</a><a class="case-next" href="${href(next)}"><span>Next project</span><strong>${escape(next.title)}</strong></a></nav>`;
  }
})();
