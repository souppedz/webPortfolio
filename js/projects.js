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
  function visual(project, lazy = false) {
    if (project.image)
      return `<img ${lazy ? 'loading="lazy" ' : ""}decoding="async" src="${escape(project.image)}" alt="${escape(project.alt)}" draggable="false" width="800" height="520" />`;
    return `<div class="sabi-preview" role="img" aria-label="${escape(project.alt)}"><div class="sabi-preview__header"><b>SABI<span>HOUSE</span></b><span>Resident overview</span></div><div class="sabi-preview__tiles"><div><span>Occupancy</span><i></i></div><div><span>Availability</span><i></i></div><div><span>Data sync</span><i></i></div></div><div class="sabi-preview__chart"><span>Occupancy overview</span><div>${[40, 62, 48, 78, 64, 92, 82, 100].map((h) => `<i style="--bar:${h}%"></i>`).join("")}</div></div><span class="sabi-preview__caption">Interface concept</span></div>`;
  }
  const reel = document.getElementById("projectReel");
  if (reel) {
    const reelProjects = projects.filter(
      (project) => project.group === "informatics",
    );
    reel.innerHTML = reelProjects
      .map(
        (p) =>
          `<article class="project-ticket project-ticket--${p.shape}" role="listitem" data-project="${p.id}" style="--ticket-tilt:${p.tilt}deg"><div class="ticket__paper"><div class="ticket__serial">field notes /<span>${p.number}</span></div><a class="ticket__photo" href="${href(p)}" aria-label="Learn more about ${escape(p.title)}">${visual(p, true)}</a><div class="ticket__body"><h3>${escape(p.title)}</h3><p class="ticket__description">${escape(p.description)}</p><a class="ticket__learn" href="${href(p)}">Learn more<span class="ticket__learn-mark ui-icon ui-add" aria-hidden="true"></span></a></div></div></article>`,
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
  if (!detail) return;
  const id = new URLSearchParams(location.search).get("project");
  const p = projects.find(project => project.id === id);
  if (!p) {
    detail.innerHTML = '<h1>Project not found.</h1>';
    return;
  }
  document.title = `${p.title} | Zahrah Nur Azizah 2026 Portfolio`;
  if (p.group === "other-work") {
    document.getElementById("projectBack").href = "index.html#other-work";
  }
  const tools = {
    "Figma": "figma.svg", "Google Workspace": "google.svg",
    "Apps Script": "script.png", "Java": "java.svg", "Swing / AWT": "java.svg",
    "JavaFX": "java.svg", "Gradle": "gradle.svg", "SQLite": "sqlite.svg",
    "Maven": "maven.svg", "ESP8266": "espressif.svg", "TCS3200": "sensor.svg",
    "MQTT": "mqtt.svg", "ThingsBoard": "tb.svg", "HTML": "html5.svg",
    "CSS": "css3.svg", "JS": "javascript.svg",
  };
  const stack = p.stack.flatMap(tool => tool === "HTML / CSS / JS" ? tool.split(" / ") : tool);
  const panels = [
    ["Description", `<p>${escape(p.summary)}</p><p>${escape(p.challenge)}</p>
      <dl><dt>My role</dt><dd>${escape(p.role)}</dd>
      <dt>Deliverables</dt><dd>${p.deliverables.map(escape).join(" &middot; ")}</dd></dl>`],
    ["Tech Stack", `<ul class="case-tools">${stack.map(tool => `<li>
      ${tools[tool] ? `<img src="assets/icons/${tools[tool]}" alt="" width="36" height="36">` : ""}
      ${escape(tool === "JS" ? "JavaScript" : tool)}</li>`).join("")}</ul>`],
    ["Process", `${p.repository ? `<a class="case-repo" href="${escape(p.repository)}" target="_blank" rel="noopener">View repository <span class="ui-icon ui-external" aria-hidden="true"></span></a>` : ""}
      ${p.approach.map(step => `<p>${escape(step)}</p>`).join("")}
      <dl><dt>Reflections</dt><dd class="case-reflection">${escape(p.reflection || "SERUUU")}</dd></dl>`],
  ];
  const photos = p.gallery?.length ? p.gallery : [{src:p.image, alt:p.alt}];
  detail.innerHTML = `
    <div class="case-run">
      <div class="case-pin">
      <h1>${escape(p.title)}</h1>
      <div class="case-files">
        ${panels.map(([title, body], i) => `<section class="case-file" aria-labelledby="tab-${i}">
          <h2><button id="tab-${i}" aria-controls="sheet-${i}">${title}</button></h2>
          <div class="case-clip"><div class="case-copy" id="sheet-${i}">${body}</div></div>
        </section>`).join("")}
        <div class="case-sleeve" aria-hidden="true"></div>
      </div>
      </div>
    </div>
    <div class="case-album">
      <section class="case-gallery" aria-label="Project photos">
        <div class="case-track">${photos.map((photo,i) => `
          <figure class="case-print" aria-label="${i+1} of ${photos.length}">
            ${photo.src ? `<img src="${escape(photo.src)}" alt="${escape(photo.alt)}" loading="lazy" decoding="async" draggable="false">` : visual(p)}
          </figure>`).join("")}</div>
        ${photos.length > 1 ? `<div class="case-controls">
          <button aria-label="Previous photo"><span class="ui-icon ui-back" aria-hidden="true"></span></button><output></output><button aria-label="Next photo"><span class="ui-icon ui-next" aria-hidden="true"></span></button>
        </div>` : ""}
      </section>
    </div>`;
  initFiles(detail);
  if (photos.length > 1) initAlbum(detail);

  function initFiles(root) {
    const run = root.querySelector(".case-run");
    const files = root.querySelector(".case-files");
    const sleeve = files.querySelector(".case-sleeve");
    const sheets = [...files.querySelectorAll(".case-file")];
    const buttons = sheets.map(sheet => sheet.querySelector("button"));
    const copies = sheets.map(sheet => sheet.querySelector(".case-copy"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const clamp = x => Math.max(0, Math.min(1, x));
    let width, step, top, tab, folded, frame, previous, lastTime, current;
    let position = 0, velocity = 0;

    function paint(time) {
      frame = 0;
      if (folded) return;
      const target = 3 * clamp((top - run.getBoundingClientRect().top) / (3 * step));
      // Damped spring with small integration steps for uneven frame rates.
      if (time === undefined) {
        position = target;
        velocity = 0;
      } else {
        const dt = Math.min(32, time - lastTime) / 4000;
        for (let i = 0; i < 4; i++) {
          velocity += ((target - position) * 480 - velocity * 32) * dt;
          position += velocity * dt;
        }
        if (Math.abs(target - position) + Math.abs(velocity) > 0.001) {
          frame = requestAnimationFrame(paint);
        } else {
          position = target;
          velocity = 0;
        }
      }
      lastTime = time ?? performance.now();
      if (previous === position) return;
      previous = position;
      // Leave a reading interval around every whole step.
      const [open, description, tech] = sheets.map((_, i) => {
        const x = clamp((position - i - 0.05) / 0.79);
        return x * x * (3 - 2 * x);
      });
      const edge = width - 3.3 * tab;
      const spread = width <= 900 ? 0 : (1 - open) * Math.max(0, edge - width * 0.54);
      const move = (node, distance) => {
        node.style.transform = "translate3d(" + (-distance) + "px,0,0)";
      };
      move(sleeve, edge * open + spread);
      move(sheets[0], spread + edge * description);
      move(sheets[1], spread * 0.55 + edge * tech);
      const active = tech > 0.5 ? 2 : description > 0.5 ? 1 : open > 0.5 ? 0 : -1;
      sheets.forEach((sheet, i) => {
        const reveal = [open, description, tech][i];
        copies[i].style.opacity = clamp(reveal * 5);
        if (active !== current) {
          copies[i].inert = active !== i;
          buttons[i].setAttribute("aria-expanded", String(i === active));
        }
      });
      current = active;
    }
    function measure() {
      cancelAnimationFrame(frame);
      run.classList.remove("is-linear");
      width = files.clientWidth;
      tab = parseFloat(getComputedStyle(buttons[0]).width);
      top = width <= 900 ? 84 : 96;
      const available = innerHeight - top - root.querySelector("h1").offsetHeight - 12;
      const height = Math.max(...copies.map(copy => copy.scrollHeight),
        Math.min(Math.max(460, width * 0.4875), 700, available));
      folded = reduced.matches || height > available || available < 340;
      files.style.height = height + "px";
      step = Math.round(innerHeight * 0.78);
      run.style.setProperty("--pin", top + "px");
      run.style.setProperty("--travel", folded ? "0px" : step * 3 + "px");
      run.classList.toggle("is-linear", folded);
      previous = current = undefined;
      if (folded) copies.forEach((copy,i) => {
        copy.inert = false;
        buttons[i].setAttribute("aria-expanded", "true");
      });
      paint();
    }
    buttons.forEach((button,i) => button.addEventListener("click", () => {
      if (folded) return sheets[i].scrollIntoView({block:"start"});
      scrollBy({top:run.getBoundingClientRect().top - top + step * (i+1), behavior:"smooth"});
    }));
    document.fonts.ready.then(measure);
    reduced.addEventListener("change",measure);
    addEventListener("resize", () => {
      if (files.clientWidth !== width || !matchMedia("(pointer: coarse)").matches) measure();
    });
    addEventListener("scroll", () => {
      if (!frame && !folded) frame = requestAnimationFrame(paint);
    }, {passive:true});
    measure();
  }

  function initAlbum(root) {
    const album = root.querySelector(".case-album");
    const gallery = album.querySelector(".case-gallery");
    const track = gallery.querySelector(".case-track");
    const prints = [...track.children];
    const [prev, next] = gallery.querySelectorAll("button");
    const counter = gallery.querySelector("output");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    gallery.tabIndex = 0;
    const last = prints.length - 1;
    let pin, travel, step, index = 0, frame = 0, start, previous;
    const clamp = x => Math.max(0, Math.min(last, x));
    function show(at) {
      if (at === previous) return;
      previous = at;
      index = Math.round(at);
      track.style.transform = `translate3d(${-step * at}px,0,0)`;
      prints.forEach((print,i) => {
        const distance = Math.min(1, Math.abs(i - at));
        print.style.transform = `scale(${1 - distance * 0.2})`;
      });
      const label = `${index + 1} / ${prints.length}`;
      if (counter.value !== label) counter.value = label;
      prev.disabled = index === 0;
      next.disabled = index === last;
    }
    function paint() {
      frame = 0;
      if (travel) show(clamp((pin - album.getBoundingClientRect().top) / travel * last));
    }
    function layout() {
      previous = undefined;
      step = prints[1].offsetLeft - prints[0].offsetLeft;
      pin = Math.max(80, (innerHeight - gallery.offsetHeight) / 2);
      travel = reduced.matches || gallery.offsetHeight + pin > innerHeight ? 0 : last * innerHeight * 0.58;
      album.style.setProperty("--travel", travel + "px");
      album.style.setProperty("--pin", pin + "px");
      if (travel) paint();
      else show(index);
    }
    function go(to) {
      to = clamp(to);
      if (!travel) return show(to);
      scrollBy({top:album.getBoundingClientRect().top - pin + travel * to / last, behavior:"smooth"});
    }
    prev.onclick = () => go(index - 1);
    next.onclick = () => go(index + 1);
    gallery.addEventListener("keydown", e => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        go(index + (e.key === "ArrowRight" ? 1 : -1));
      }
    });
    gallery.addEventListener("pointerdown", e => {
      if (e.target.closest("button")) return;
      start = e.clientX;
      gallery.setPointerCapture(e.pointerId);
    });
    gallery.addEventListener("pointerup", e => {
      if (!gallery.hasPointerCapture(e.pointerId)) return;
      if (Math.abs(e.clientX - start) > 30) go(index + Math.sign(start - e.clientX));
    });
    addEventListener("resize",layout);
    reduced.addEventListener("change",layout);
    addEventListener("scroll", () => {
      if (travel && !frame) frame = requestAnimationFrame(paint);
    }, {passive:true});
    layout();
  }
})();
