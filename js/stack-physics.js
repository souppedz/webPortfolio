(function () {
  const container = document.getElementById('stackLogosContainer');
  const sourceIcons = document.querySelectorAll('.stack__icons .ti');
  if (!container || sourceIcons.length === 0) return;

  const CONFIG = {
    leftPct: 0.16,     
    topPct: 0.21,     
    widthPct: 0.33,    
    heightPct: 0.65,   
    rotationDeg: -22,  
    outline: false      
  };

  const TIN_SHIFT_PCT_X = 0.0; 
  const TIN_SHIFT_PCT_Y = 0.0; 
  const CONTAINER_EXTRA_RIGHT = 0.0; 
  const CONTAINER_EXTRA_DOWN = 0.0;

  const tinBase = document.querySelector('.stack__tin-base');
  let width = 341.25, height = 539;
  if (tinBase) {
    tinBase.appendChild(container);
    container.style.position = 'absolute';
    const finalLeftPct = Math.min(0.95, CONFIG.leftPct + TIN_SHIFT_PCT_X + CONTAINER_EXTRA_RIGHT);
    const finalTopPct = Math.min(0.95, CONFIG.topPct + Math.abs(TIN_SHIFT_PCT_Y) + CONTAINER_EXTRA_DOWN);
    container.style.left = (finalLeftPct * 100) + '%';
    container.style.top = (finalTopPct * 100) + '%';
    container.style.width = (CONFIG.widthPct * 100) + '%';
    container.style.height = (CONFIG.heightPct * 100) + '%';
    container.style.transform = `rotate(${CONFIG.rotationDeg}deg)`;
    container.style.transformOrigin = 'center center';
    container.style.pointerEvents = 'auto';
    container.style.background = 'transparent';
    if (CONFIG.outline) {
      container.style.border = '2px dashed rgba(255,255,255,0.9)';
      container.style.boxSizing = 'border-box';
    }
    const cb = tinBase.getBoundingClientRect();
    width = cb.width * CONFIG.widthPct;
    height = cb.height * CONFIG.heightPct;
  } else {
    // fallback to original design coords if tinBase missing
    const designLeft = 484.5;
    const designTop = 1676;
    const angle = 23.85; // degrees
    container.style.position = 'absolute';
    container.style.left = designLeft + 'px';
    container.style.top = designTop + 'px';
    container.style.width = width + 'px';
    container.style.height = height + 'px';
    container.style.transformOrigin = 'top left';
    container.style.transform = `rotate(${angle}deg)`;
    container.style.pointerEvents = 'auto';
    container.style.background = 'transparent';
    container.style.border = '2px dashed rgba(255,255,255,0.9)';
  }

  // Helper: convert screen (client) coordinates to container-local coordinates
  function clientToLocal(clientX, clientY, rect, rotationDeg, elemW, elemH) {
    // rect = container.getBoundingClientRect()
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const angle = (rotationDeg || 0) * Math.PI / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    // inverse rotation
    const xCenter = dx * cos + dy * sin;
    const yCenter = -dx * sin + dy * cos;
    const w = elemW || container.clientWidth || rect.width;
    const h = elemH || container.clientHeight || rect.height;
    const localX = xCenter + w / 2;
    const localY = yCenter + h / 2;
    return { x: localX, y: localY, cx, cy };
  }

  // Move each logo into the container and set up initial state
  const items = [];
  sourceIcons.forEach((img) => {
    // compute initial position relative to the container
    const clone = img.cloneNode(true);
    clone.classList.add('physics-item');
    clone.style.position = 'absolute';
    // If original had top/left in CSS, keep them; otherwise randomize
    const origTop = img.style.top || img.getAttribute('data-top') || '';
    const origLeft = img.style.left || img.getAttribute('data-left') || '';
    // fallback positions (use current container size if available)
    const curW = container.clientWidth || width;
    const curH = container.clientHeight || height;
    const left = origLeft ? origLeft : Math.random() * Math.max(1, (curW - 60));
    const top = origTop ? origTop : Math.random() * Math.max(1, (curH - 60));
    clone.style.left = typeof left === 'number' ? left + 'px' : left;
    clone.style.top = typeof top === 'number' ? top + 'px' : top;
    clone.style.transform = 'translate(0,0)';

    container.appendChild(clone);

    items.push({
      el: clone,
      x: parseFloat(clone.style.left) || 0,
      y: parseFloat(clone.style.top) || 0,
      vx: 0,
      vy: 0,
      w: clone.offsetWidth || 60,
      h: clone.offsetHeight || 60,
      dragging: false,
      lastPointers: [],
    });

    // enable pointer interactions
    clone.style.touchAction = 'none';

    clone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      clone.setPointerCapture(e.pointerId);
      const it = items.find(i => i.el === clone);
      it.dragging = true;
      it.vx = it.vy = 0;
      it.lastPointers = [{t: Date.now(), x: e.clientX, y: e.clientY}];
      // compute pointer position in container-local coordinates accounting for rotation
      const rect = container.getBoundingClientRect();
      const local = clientToLocal(e.clientX, e.clientY, rect, CONFIG.rotationDeg, container.clientWidth, container.clientHeight);
      it.offsetXLocal = local.x - it.x;
      it.offsetYLocal = local.y - it.y;
      // bring to front while dragging
      it.el.style.zIndex = 2000;
    });

    clone.addEventListener('pointermove', (e) => {
      const it = items.find(i => i.el === clone);
      if (!it.dragging) return;
      const rect = container.getBoundingClientRect();
      const local = clientToLocal(e.clientX, e.clientY, rect, CONFIG.rotationDeg, container.clientWidth, container.clientHeight);
      let nx = local.x - it.offsetXLocal;
      let ny = local.y - it.offsetYLocal;
      // clamp to actual container inner size
      const maxW = container.clientWidth || width;
      const maxH = container.clientHeight || height;
      nx = Math.max(0, Math.min(nx, maxW - it.w));
      ny = Math.max(0, Math.min(ny, maxH - it.h));
      it.x = nx; it.y = ny;
      it.lastPointers.push({t: Date.now(), x: e.clientX, y: e.clientY});
      if (it.lastPointers.length > 5) it.lastPointers.shift();
      it.el.style.left = it.x + 'px';
      it.el.style.top = it.y + 'px';
    });

    clone.addEventListener('pointerup', (e) => {
      clone.releasePointerCapture(e.pointerId);
      const it = items.find(i => i.el === clone);
      it.dragging = false;
      // compute velocity from lastPointers
      if (it.lastPointers.length >= 2) {
        const a = it.lastPointers[0];
        const b = it.lastPointers[it.lastPointers.length - 1];
        const dt = Math.max(1, b.t - a.t);
        it.vx = (b.x - a.x) / dt * 16; // scale to pixels/frame
        it.vy = (b.y - a.y) / dt * 16;
      }
      it.lastPointers = [];
      // restore stacking
      it.el.style.zIndex = 1000;
    });
    clone.addEventListener('pointercancel', () => {
      const it = items.find(i => i.el === clone);
      it.dragging = false;
      it.lastPointers = [];
    });
  });

  // Remove source icons to avoid duplicates
  const sourceWrapper = document.querySelector('.stack__icons');
  if (sourceWrapper) sourceWrapper.parentNode.removeChild(sourceWrapper);

  // Delegated pointer handling on the container for more reliable dragging
  let active = null;
  let activePointerId = null;

  container.addEventListener('pointerdown', (e) => {
    const target = e.target.closest('.physics-item');
    if (!target) return;
    e.preventDefault();
    activePointerId = e.pointerId;
    try { container.setPointerCapture(activePointerId); } catch (err) {}
    const it = items.find(i => i.el === target);
    if (!it) return;
    active = it;
    it.dragging = true;
    it.vx = it.vy = 0;
    it.lastPointers = [{ t: Date.now(), x: e.clientX, y: e.clientY }];
    const rect = container.getBoundingClientRect();
    const local = clientToLocal(e.clientX, e.clientY, rect, CONFIG.rotationDeg, container.clientWidth, container.clientHeight);
    it.offsetXLocal = local.x - it.x;
    it.offsetYLocal = local.y - it.y;
    it.el.style.zIndex = 2000;
  });

  container.addEventListener('pointermove', (e) => {
    if (!active || e.pointerId !== activePointerId) return;
    const rect = container.getBoundingClientRect();
    const local = clientToLocal(e.clientX, e.clientY, rect, CONFIG.rotationDeg, container.clientWidth, container.clientHeight);
    const maxW = container.clientWidth || width;
    const maxH = container.clientHeight || height;
    let nx = local.x - active.offsetXLocal;
    let ny = local.y - active.offsetYLocal;
    nx = Math.max(0, Math.min(nx, maxW - active.w));
    ny = Math.max(0, Math.min(ny, maxH - active.h));
    active.x = nx; active.y = ny;
    active.lastPointers.push({ t: Date.now(), x: e.clientX, y: e.clientY });
    if (active.lastPointers.length > 5) active.lastPointers.shift();
    active.el.style.left = active.x + 'px';
    active.el.style.top = active.y + 'px';
  });

  container.addEventListener('pointerup', (e) => {
    if (!active || e.pointerId !== activePointerId) return;
    try { container.releasePointerCapture(activePointerId); } catch (err) {}
    if (active.lastPointers.length >= 2) {
      const a = active.lastPointers[0];
      const b = active.lastPointers[active.lastPointers.length - 1];
      const dt = Math.max(1, b.t - a.t);
      active.vx = (b.x - a.x) / dt * 16;
      active.vy = (b.y - a.y) / dt * 16;
    }
    active.dragging = false;
    active.lastPointers = [];
    active.el.style.zIndex = 1000;
    active = null; activePointerId = null;
  });

  container.addEventListener('pointercancel', (e) => {
    if (!active || e.pointerId !== activePointerId) return;
    try { container.releasePointerCapture(activePointerId); } catch (err) {}
    active.dragging = false;
    active.lastPointers = [];
    active.el.style.zIndex = 1000;
    active = null; activePointerId = null;
  });

  // Physics params (tuned)
  const gravity = 0.35; // gentler gravity (pixels per frame^2)
  const bounce = 0.72;  // energy retained on collision
  const friction = 0.995; // air friction per frame
  const floorFriction = 0.85; // surface friction when touching bottom
  const maxSpeed = 60; // cap speed to avoid tunneling

  function step() {
    // update physics for each item
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      if (a.dragging) continue;
      a.vy += gravity;
      // apply air friction
      a.vx *= friction;
      a.vy *= friction;
      // integrate
      a.x += a.vx;
      a.y += a.vy;

      // clamp speeds
      a.vx = Math.max(-maxSpeed, Math.min(maxSpeed, a.vx));
      a.vy = Math.max(-maxSpeed, Math.min(maxSpeed, a.vy));

      // container bounds collision (with floor friction)
      const maxW = container.clientWidth || width;
      const maxH = container.clientHeight || height;
      if (a.x < 0) { a.x = 0; a.vx = -a.vx * bounce; }
      if (a.y < 0) { a.y = 0; a.vy = -a.vy * bounce; }
      if (a.x + a.w > maxW) { a.x = maxW - a.w; a.vx = -a.vx * bounce; }
      if (a.y + a.h > maxH) { a.y = maxH - a.h; a.vy = -a.vy * bounce; a.vx *= floorFriction; }
    }

    // simple pairwise collision (AABB) resolution
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const A = items[i], B = items[j];
        if (A.dragging || B.dragging) continue;
        if (A.x < B.x + B.w && A.x + A.w > B.x && A.y < B.y + B.h && A.y + A.h > B.y) {
          // overlap, compute minimal translation vector
          const overlapX = Math.min(A.x + A.w - B.x, B.x + B.w - A.x);
          const overlapY = Math.min(A.y + A.h - B.y, B.y + B.h - A.y);
          if (overlapX < overlapY) {
            const shift = overlapX / 2;
            if (A.x < B.x) { A.x -= shift; B.x += shift; }
            else { A.x += shift; B.x -= shift; }
            // elastic exchange of vx with slight energy loss
            const vxA = A.vx, vxB = B.vx;
            const newVxA = (vxA * (A.w - shift) + vxB * shift) / A.w;
            const newVxB = (vxB * (B.w - shift) + vxA * shift) / B.w;
            A.vx = newVxA * bounce; B.vx = newVxB * bounce;
          } else {
            const shift = overlapY / 2;
            if (A.y < B.y) { A.y -= shift; B.y += shift; }
            else { A.y += shift; B.y -= shift; }
            const vyA = A.vy, vyB = B.vy;
            const newVyA = (vyA * (A.h - shift) + vyB * shift) / A.h;
            const newVyB = (vyB * (B.h - shift) + vyA * shift) / B.h;
            A.vy = newVyA * bounce; B.vy = newVyB * bounce;
          }
        }
      }
    }

    // apply positions
    items.forEach(it => {
      it.el.style.left = it.x + 'px';
      it.el.style.top = it.y + 'px';
    });

    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
})();
