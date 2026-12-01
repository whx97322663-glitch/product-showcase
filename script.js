/* ============================================================
   AERIN · 驭风 X1 — interactions
   preloader · cursor · glow · reveal · sticky story ·
   stat counter · macro zoom · flow field · header
   ============================================================ */
(() => {
  "use strict";
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- preloader ---------- */
  const preloader = $("#preloader");
  if (!reduced && matchMedia("(min-width: 769px)").matches && !location.hash) {
    const preBar = $("#pre-bar");
    preloader.hidden = false;
    preBar.style.transition = "width .55s ease-out";
    requestAnimationFrame(() => { preBar.style.width = "100%"; });
    setTimeout(() => {
      preloader.classList.add("done");
      setTimeout(() => preloader.remove(), 1200);
    }, 650);
  }

  const mobileNav = $(".mobile-nav");
  mobileNav.addEventListener("click", event => {
    if (event.target.closest("a")) mobileNav.open = false;
  });
  mobileNav.addEventListener("keydown", event => {
    if (event.key === "Escape" && mobileNav.open) {
      mobileNav.open = false;
      mobileNav.querySelector("summary").focus();
    }
  });

  /* ---------- header shrink ---------- */
  const header = $("#site-header");
  const onScroll = () => header.classList.toggle("scrolled", scrollY > 24);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- smooth anchors with header offset ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const t = document.querySelector(id);
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    history.pushState(null, "", id);
  }));

  /* ---------- scroll reveal (.reveal, .line-mask, .manifesto-line, spec li) ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); revealIO.unobserve(en.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal, .line-mask, .manifesto-line, .spec-list li").forEach(el =>
    reduced ? el.classList.add("in") : revealIO.observe(el));

  /* ---------- custom cursor (dot + lerped ring) ---------- */
  if (!reduced && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    const dot = $("#cursor"), ring = $("#cursor-ring");
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener("mousemove", e => {
      x = e.clientX; y = e.clientY;
      dot.style.opacity = ring.style.opacity = 1;
      dot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    }, { passive: true });
    document.addEventListener("mouseleave", () => { dot.style.opacity = ring.style.opacity = 0; });
    (function tick() {
      rx += (x - rx) * .18; ry += (y - ry) * .18;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(tick);
    })();
    $$("a, button, .spec-list li, .behind-item, .video-media").forEach(el => {
      el.addEventListener("mouseenter", () => document.body.classList.add("has-hover"));
      el.addEventListener("mouseleave", () => document.body.classList.remove("has-hover"));
    });
  } else {
    $("#cursor")?.remove(); $("#cursor-ring")?.remove();
  }

  /* ---------- mouse glow (rAF lerp) ---------- */
  const glow = $("#glow");
  if (!reduced && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    glow.classList.add("on");
    let gx = innerWidth / 2, gy = innerHeight / 3, rx = gx, ry = gy;
    addEventListener("mousemove", e => { gx = e.clientX; gy = e.clientY; }, { passive: true });
    (function tick() {
      rx += (gx - rx) * .07; ry += (gy - ry) * .07;
      glow.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(tick);
    })();
  } else { glow.remove(); }

  /* ---------- hero image tilt ---------- */
  const heroArt = $(".hero-art");
  const heroCard = $(".hero-art .hero-card");
  const tiltMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function resetHeroTilt() {
    heroArt.classList.remove("is-tilting");
    heroCard.style.removeProperty("--tilt-x");
    heroCard.style.removeProperty("--tilt-y");
  }

  function syncHeroTilt() {
    heroArt.classList.toggle("tilt-enabled", !tiltMotion.matches);
    resetHeroTilt();
  }

  function tiltHero(event) {
    if (tiltMotion.matches || !event.isPrimary) return;
    if (event.pointerType !== "mouse" && !event.buttons) return;
    // Measure the stationary wrapper so rotation never changes the hit area.
    const { left, top, width, height } = heroArt.getBoundingClientRect();
    const x = clamp01((event.clientX - left) / width) * 2 - 1;
    const y = clamp01((event.clientY - top) / height) * 2 - 1;
    heroCard.style.setProperty("--tilt-x", -y * 8 + "deg");
    heroCard.style.setProperty("--tilt-y", x * 8 + "deg");
    heroArt.classList.add("is-tilting");
  }

  if (heroCard) {
    for (const event of ["pointerenter", "pointermove", "pointerdown"]) {
      heroArt.addEventListener(event, tiltHero, { passive: true });
    }
    for (const event of ["pointerleave", "pointercancel", "lostpointercapture"]) {
      heroArt.addEventListener(event, resetHeroTilt);
    }
    heroArt.addEventListener("pointerup", event => {
      if (event.pointerType !== "mouse") resetHeroTilt();
    });
    addEventListener("blur", resetHeroTilt);
    tiltMotion.addEventListener("change", syncHeroTilt);
    syncHeroTilt();
  }

  /* ---------- sticky story: view switch + stat counter ---------- */
  const story = $(".story");
  const frame = $("#story-frame");
  const views = $$(".story-view");
  const numEl = $("#story-num");

  function clamp01(v){ return Math.max(0, Math.min(1, v)); }

  function storyTick() {
    if (!story) return;
    const r = story.getBoundingClientRect();
    const total = r.height - innerHeight;
    const prog = total > 0 ? clamp01(-r.top / total) : 0;
    const idx = Math.min(views.length - 1, Math.floor(prog * 3));

    // subtle parallax drift on the frame
    if (frame) {
      const scale = 1 + Math.sin(prog * Math.PI) * 0.04;
      frame.style.transform = `scale(${scale})`;
    }
    // switch active product view per chapter
    views.forEach((v, i) => v.classList.toggle("active", i === idx));
    const label = String(idx + 1).padStart(2, "0");
    if (numEl && numEl.textContent !== label) numEl.textContent = label;
  }

  /* stat counter (fire once when a .chapter-stats enters view; supports decimals) */
  const counterIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      counterIO.unobserve(en.target);
      $$(".stat-num", en.target).forEach(dt => {
        const raw = dt.dataset.count;
        const target = parseFloat(raw);
        if (Number.isNaN(target)) return;
        const dec = (raw.split(".")[1] || "").length;   // decimal places
        const fmt = v => dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-US");
        if (reduced) { dt.textContent = fmt(target); return; }
        const dur = 1200, t0 = performance.now();
        (function anim(now) {
          const k = clamp01((now - t0) / dur);
          const eased = 1 - Math.pow(1 - k, 3);
          dt.textContent = fmt(target * eased);
          if (k < 1) requestAnimationFrame(anim);
        })(t0);
      });
    });
  }, { threshold: 0.5 });
  $$(".chapter-stats").forEach(g => counterIO.observe(g));

  /* ---------- macro: scroll-driven view switch ---------- */
  const macro = $(".macro");
  const macroPanel = $(".macro-panel");
  const mViews = $$(".macro-view");
  const mNotes = $$(".macro-note");
  let activeMacro = 0;

  function setMacro(index) {
    if (activeMacro === index) return;
    activeMacro = index;
    mViews.forEach((view, i) => {
      view.classList.toggle("active", i === index);
      view.setAttribute("aria-hidden", String(i !== index));
    });
    mNotes.forEach((note, i) => note.setAttribute("aria-pressed", String(i === index)));
  }

  function macroScrollRange() {
    return {
      start: scrollY + macro.getBoundingClientRect().top - header.offsetHeight,
      distance: macro.offsetHeight - macroPanel.offsetHeight,
    };
  }

  function macroTick() {
    const { start, distance } = macroScrollRange();
    if (distance <= 0) return;
    const progress = clamp01((scrollY - start) / distance);
    setMacro(Math.min(mViews.length - 1, Math.floor(progress * mViews.length)));
  }

  mNotes.forEach((note, index) => note.addEventListener("click", () => {
    setMacro(index);
    const { start, distance } = macroScrollRange();
    if (distance > 0) scrollTo({ top: start + distance * (index + .5) / mNotes.length, behavior: "instant" });
  }));

  /* ---------- unified rAF loop for scroll-driven work ---------- */
  let ticking = false;
  function onScrollFrame() {
    storyTick();
    macroTick();
    flowField.scrollNudge();
    ticking = false;
  }
  function requestScrollFrame() {
    if (!ticking) { ticking = true; requestAnimationFrame(onScrollFrame); }
  }
  addEventListener("scroll", requestScrollFrame, { passive: true });
  addEventListener("resize", requestScrollFrame, { passive: true });
  if (reduced) { storyTick(); macroTick(); }

  /* ---------- flow field (canvas particles, mouse-disturbed) ---------- */
  const flowField = (function makeFlow() {
    const canvas = $("#flow-canvas");
    const ctx = canvas.getContext("2d");
    let W, H, dpr, particles = [], running = false, raf = null;
    let mouse = { x: -9999, y: -9999, px: -9999, py: -9999 };
    const N = () => Math.min(160, Math.floor(W * H / 14000));

    function resize() {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    }
    function initParticles() {
      particles = Array.from({ length: N() }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        life: Math.random() * 120
      }));
    }
    function angleAt(x, y) {
      // layered sine flow → organic swirls
      return (Math.sin(x * 0.0028) + Math.cos(y * 0.0032) + Math.sin((x + y) * 0.0014)) * 1.1;
    }
    function step() {
      // fade-out trail: translucent dark paint instead of a hard clear
      ctx.fillStyle = "rgba(10,10,15,0.16)";
      ctx.fillRect(0, 0, W, H);

      // mouse influence
      const mActive = mouse.x >= 0 && mouse.x < W && mouse.y >= 0 && mouse.y < H;
      if (mActive && mouse.x !== mouse.px) {
        // gentle vortex around cursor
        for (const pt of particles) {
          const dx = pt.x - mouse.x, dy = pt.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 140 * 140) {
            const f = (1 - Math.sqrt(d2) / 140) * 1.6;
            pt.x += -dy * f * 0.14;
            pt.y += dx * f * 0.14;
          }
        }
      }
      mouse.px = mouse.x; mouse.py = mouse.y;

      for (const pt of particles) {
        const a = angleAt(pt.x, pt.y);
        const sp = 1.4;
        const nx = pt.x + Math.cos(a) * sp;
        const ny = pt.y + Math.sin(a) * sp;
        // trail segment
        ctx.strokeStyle = "rgba(217,160,102,0.34)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        pt.x = nx; pt.y = ny;
        if (--pt.life <= 0 || pt.x < -10 || pt.x > W + 10 || pt.y < -10 || pt.y > H + 10) {
          pt.x = Math.random() * W; pt.y = Math.random() * H; pt.life = 90 + Math.random() * 120;
        }
      }
      raf = requestAnimationFrame(step);
    }
    function start() {
      if (running || reduced) return;
      running = true; resize(); step();
    }
    function stop() {
      running = false; cancelAnimationFrame(raf);
    }
    if (canvas) {
      canvas.addEventListener("mousemove", e => {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      }, { passive: true });
      canvas.addEventListener("mouseleave", () => { mouse.x = mouse.y = -9999; mouse.px = -9999; });
      addEventListener("resize", () => { if (running) resize(); }, { passive: true });
      new IntersectionObserver(en => {
        en.forEach(i => i.isIntersecting ? start() : stop());
      }, { threshold: 0.25 }).observe(canvas);
    }
    return { scrollNudge(){} };
  })();

  /* ---------- behind: five-view switching ---------- */
  const viewer = $("#viewer");
  if (viewer) {
    const img = viewer.querySelector(".behind-media img");
    const tabs = $$(".vtab", viewer);
    tabs.forEach(tab => tab.addEventListener("click", () => {
      const src = tab.dataset.view, label = tab.dataset.label || "";
      tabs.forEach(t => { t.classList.toggle("active", t === tab); t.setAttribute("aria-selected", String(t === tab)); });
      img.classList.add("switching");
      const swap = () => {
        img.src = src; img.alt = label;
        img.onload = () => img.classList.remove("switching");
        // safety: also clear on error
        img.onerror = () => img.classList.remove("switching");
      };
      swap();
    }));
  }

  // initial frame
  requestScrollFrame();
})();
