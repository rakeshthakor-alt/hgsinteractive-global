/* ==========================================================================
   Hinduja National Power — motion & interaction
   GSAP + ScrollTrigger for choreography, Lenis for inertia scrolling.
   Motion has two modes. "full" is the complete experience. "calm" is chosen
   when the device asks for reduced motion (or the visitor picks it): reveals,
   counters, menu and page transitions still play, but scroll-hijacking,
   parallax, pinning, cursor effects and endless loops are dropped.
   Override with ?motion=full or ?motion=calm, or the switch in the menu/footer.
   ========================================================================== */
function hnpStart() {
  "use strict";

  const html = document.documentElement;
  const body = document.body;
  const PAGE = body.dataset.page;
  const OS_REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const local = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
  };
  const urlMotion = new URLSearchParams(location.search).get("motion");
  if (urlMotion === "full" || urlMotion === "calm") local.set("hnp-motion", urlMotion);
  const chosen = local.get("hnp-motion");
  const MOTION = chosen === "full" || chosen === "calm" ? chosen : OS_REDUCE ? "calm" : "full";
  const REDUCED = MOTION === "calm"; // drops heavy movement only
  const AUTO_CALM = REDUCED && !chosen;
  const FINE = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const DESKTOP = () => window.matchMedia("(min-width: 821px)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";

  html.classList.add(REDUCED ? "calm" : "full-motion");
  html.dataset.motion = MOTION;
  console.info(`[HNP] motion: ${MOTION}${AUTO_CALM ? " (device asks for reduced motion)" : chosen ? " (chosen by visitor)" : ""}; GSAP ${hasGSAP ? "loaded" : "missing"}`);
  if (!hasGSAP) { html.classList.remove("js"); console.warn("[HNP] Animation library did not load: check that the js/vendor folder sits next to the pages."); return; }

  const { gsap } = window;
  gsap.registerPlugin(window.ScrollTrigger);
  const ST = window.ScrollTrigger;

  // House easing: long, decelerating tails; nothing snaps.
  gsap.defaults({ ease: "expo.out", duration: 1.2 });
  const EASE_IO = "power4.inOut";

  // Storage can be unavailable (private modes, sandboxed frames): never let it stop the page
  const store = {
    get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } },
  };
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const lerp = (a, b, n) => a + (b - a) * n;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ------------------------------------------------------------------------
     Smooth scroll
     ------------------------------------------------------------------------ */
  let lenis = null;
  if (!REDUCED && typeof window.Lenis !== "undefined") {
    lenis = new window.Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    lenis.on("scroll", ST.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target) => (lenis ? lenis.scrollTo(target, { offset: 0, duration: 1.6 }) : (typeof target === "number" ? window.scrollTo(0, target) : target.scrollIntoView()));

  /* ------------------------------------------------------------------------
     Text splitting — walks text nodes so nested <span class="serif"> survive
     ------------------------------------------------------------------------ */
  function split(el, mode) {
    if (el.dataset.splitDone) return el;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "word";
            if (mode === "chars") {
              Array.from(part).forEach((ch) => {
                const c = document.createElement("span");
                c.className = "char";
                c.textContent = ch;
                w.appendChild(c);
              });
            } else {
              w.textContent = part;
            }
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && !child.classList.contains("word")) {
          walk(child);
        }
      });
    };
    walk(el);
    el.dataset.splitDone = "1";
    if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    $$(".word, .char", el).forEach((n) => n.setAttribute("aria-hidden", "true"));
    return el;
  }

  /* ------------------------------------------------------------------------
     Page transitions — ember then ink curtain, persisted across navigation
     ------------------------------------------------------------------------ */
  const curtain = $(".curtain");
  const curtainPanels = curtain ? $$("i", curtain) : [];
  const curtainLabel = curtain ? $(".curtain-label", curtain) : null;
  if (curtainPanels.length) gsap.set(curtainPanels, { y: 0, yPercent: html.classList.contains("is-arriving") ? 0 : 100 });

  function leave(href, label) {
    if (!curtain) { window.location.href = href; return; }
    if (lenis) lenis.stop();
    store.set("hnp-arrive", "1");
    if (curtainLabel) curtainLabel.textContent = label || "";
    gsap.timeline({ onComplete: () => { window.location.href = href; } })
      .set(curtainPanels, { yPercent: 100 })
      .to(curtainPanels[0], { yPercent: 0, duration: 0.7, ease: EASE_IO })
      .to(curtainPanels[1], { yPercent: 0, duration: 0.7, ease: EASE_IO }, 0.12)
      .fromTo(curtainLabel, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6 }, 0.45);
  }

  function arrive() {
    if (!curtain) return Promise.resolve();
    const arriving = html.classList.contains("is-arriving");
    html.classList.remove("is-arriving");
    if (!arriving) {
      gsap.set(curtainPanels, { yPercent: 100 });
      return Promise.resolve();
    }
    gsap.set(curtainPanels, { yPercent: 0 });
    return new Promise((resolve) => {
      gsap.timeline({ onComplete: resolve })
        .to(curtainPanels[1], { yPercent: -100, duration: 0.9, ease: EASE_IO })
        .to(curtainPanels[0], { yPercent: -100, duration: 0.9, ease: EASE_IO }, 0.1)
        .set(curtainPanels, { yPercent: 100 });
      setTimeout(resolve, 450); // let the page start animating while the curtain clears
    });
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const href = a.getAttribute("href");
    if (href.startsWith("#")) {
      const t = $(href);
      if (t) { e.preventDefault(); closeMenu(); scrollTo(t); }
      return;
    }
    if (a.target === "_blank" || a.hasAttribute("download") || /^(mailto|tel):/.test(href)) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    e.preventDefault();
    leave(url.href, a.dataset.label || (a.textContent || "").trim().split("\n")[0]);
  });

  // Back/forward cache: never return to a page frozen behind the curtain.
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) { gsap.set(curtainPanels, { yPercent: 100 }); if (lenis) lenis.start(); }
  });

  /* ------------------------------------------------------------------------
     Menu
     ------------------------------------------------------------------------ */
  const menu = $(".menu");
  const menuBtn = $(".menu-btn");
  let menuOpen = false;
  let menuTl = null;

  function buildMenuTl() {
    const links = $$(".menu-link .t span", menu);
    const extras = $$(".menu-link .n, .menu-link .sub, .menu-aside > *", menu);
    const r = menuBtn.getBoundingClientRect();
    const origin = `${r.left + r.width - 15}px ${r.top + r.height / 2}px`;
    return gsap.timeline({ paused: true })
      .set(menu, { visibility: "visible" })
      .fromTo(menu, { clipPath: `circle(0% at ${origin})` }, { clipPath: `circle(150% at ${origin})`, duration: 1.1, ease: "power3.inOut" })
      .fromTo(links, { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 1 }, 0.35)
      .fromTo(extras, { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.03, duration: 0.8 }, 0.55);
  }

  function openMenu() {
    if (menuOpen || !menu) return;
    menuOpen = true;
    html.classList.add("is-menu-open");
    menuBtn.setAttribute("aria-expanded", "true");
    menu.removeAttribute("inert");
    if (lenis) lenis.stop();
    menuTl = buildMenuTl(); menuTl.timeScale(1).play(0);
    setTimeout(() => { const f = $(".menu-link", menu); if (f) f.focus({ preventScroll: true }); }, 400);
  }
  function closeMenu() {
    if (!menuOpen || !menu) return;
    menuOpen = false;
    html.classList.remove("is-menu-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menu.setAttribute("inert", "");
    if (lenis) lenis.start();
    if (!menuTl) { gsap.set(menu, { visibility: "hidden" }); return; }
    menuTl.timeScale(1.6).reverse();
    menuBtn.focus({ preventScroll: true });
  }
  if (menuBtn && menu) {
    menu.setAttribute("inert", "");
    menuBtn.addEventListener("click", () => (menuOpen ? closeMenu() : openMenu()));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
      if (e.key === "Tab" && menuOpen) {
        const items = [menuBtn, ...$$("a, button", menu)];
        const i = items.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
        else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Cursor — instant dot, lagging ring with contextual label
     ------------------------------------------------------------------------ */
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, active: false };
  window.addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });

  if (FINE && !REDUCED) {
    html.classList.add("has-cursor");
    const ring = document.createElement("div");
    ring.className = "cursor is-hidden";
    ring.innerHTML = '<span class="cursor-label"></span>';
    const dot = document.createElement("div");
    dot.className = "cursor-dot is-hidden";
    body.append(ring, dot);
    const label = $(".cursor-label", ring);
    const setRx = gsap.quickSetter(ring, "x", "px"), setRy = gsap.quickSetter(ring, "y", "px");
    const setDx = gsap.quickSetter(dot, "x", "px"), setDy = gsap.quickSetter(dot, "y", "px");
    let rx = pointer.x, ry = pointer.y;
    gsap.ticker.add(() => {
      rx = lerp(rx, pointer.x, 0.16); ry = lerp(ry, pointer.y, 0.16);
      setRx(rx); setRy(ry); setDx(pointer.x); setDy(pointer.y);
    });
    window.addEventListener("pointermove", () => { ring.classList.remove("is-hidden"); dot.classList.remove("is-hidden"); }, { once: true });
    document.addEventListener("mouseleave", () => { ring.classList.add("is-hidden"); dot.classList.add("is-hidden"); });
    document.addEventListener("mouseenter", () => { ring.classList.remove("is-hidden"); dot.classList.remove("is-hidden"); });
    document.addEventListener("pointerover", (e) => {
      const lab = e.target.closest("[data-cursor]");
      const hov = e.target.closest("a, button, label, [role=button], .hotspot");
      ring.classList.toggle("is-label", !!lab);
      ring.classList.toggle("is-hover", !lab && !!hov);
      label.textContent = lab ? lab.dataset.cursor : "";
      dot.classList.toggle("is-hidden", !!lab);
    });
  }

  /* Magnetic elements pull gently toward the pointer, then spring home */
  if (FINE && !REDUCED) {
    $$("[data-magnetic]").forEach((el) => {
      const strength = parseFloat(el.dataset.magnetic) || 0.3;
      const xTo = gsap.quickTo(el, "x", { duration: 0.9, ease: "elastic.out(1, 0.45)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.9, ease: "elastic.out(1, 0.45)" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * strength);
        yTo((e.clientY - (r.top + r.height / 2)) * strength);
      });
      el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
    });
  }

  /* ------------------------------------------------------------------------
     Generic scroll reveals
     ------------------------------------------------------------------------ */
  function initReveals() {
    // Masked headline lines
    $$("[data-lines]").forEach((el) => {
      if (el.closest("[data-intro]")) return; // handled by intro timelines
      const lines = $$(".line-inner", el);
      gsap.fromTo(lines, { yPercent: 115, rotate: 2 }, {
        yPercent: 0, rotate: 0, duration: 1.4, stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
    });
    // Fade-ups, batched so siblings stagger together
    ST.batch("[data-reveal]", {
      start: "top 90%",
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, stagger: 0.09 }),
    });
    // Photos: a curtain wipes up while the image settles from a slight zoom
    $$("[data-img-reveal]").forEach((fig) => {
      const im = $("img", fig);
      gsap.timeline({ scrollTrigger: { trigger: fig, start: "top 88%" } })
        .fromTo(fig, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" })
        .fromTo(im, { scale: 1.3 }, { scale: 1, duration: 2, ease: "expo.out" }, 0.1);
    });
    // Full-bleed bands: the photo eases back as the band crosses the screen
    $$("[data-img-zoom]").forEach((fig) => {
      const im = $("img", fig);
      if (REDUCED) { gsap.fromTo(im, { scale: 1.15 }, { scale: 1, duration: 2.2, ease: "power3.out", scrollTrigger: { trigger: fig, start: "top 80%" } }); return; }
      gsap.fromTo(im, { scale: 1.3, yPercent: -6 }, { scale: 1, yPercent: 6, ease: "none", scrollTrigger: { trigger: fig.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // Parallax (full motion only)
    if (!REDUCED) $$("[data-parallax]").forEach((el) => {
      const s = parseFloat(el.dataset.parallax) || 0.2;
      gsap.fromTo(el, { yPercent: -s * 50 }, {
        yPercent: s * 50, ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      });
    });
    // Counters
    $$("[data-count]").forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const plain = el.hasAttribute("data-plain");
      const fmt = (v) => (plain ? String(Math.round(v)) : Math.round(v).toLocaleString("en-IN"));
      const o = { v: 0 };
      el.textContent = fmt(0);
      gsap.to(o, {
        v: end, duration: 2.2, ease: "power3.out",
        onUpdate: () => (el.textContent = fmt(o.v)),
        scrollTrigger: { trigger: el, start: "top 85%" },
      });
    });
    // Rules that draw themselves
    $$("[data-draw]").forEach((path) => {
      const len = path.getTotalLength ? path.getTotalLength() : 1000;
      gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, {
        strokeDashoffset: 0, duration: 2.4, ease: "power2.inOut",
        scrollTrigger: { trigger: path.closest("svg"), start: "top 80%" },
      });
    });
  }

  /* ------------------------------------------------------------------------
     Live Visakhapatnam clock
     ------------------------------------------------------------------------ */
  function initClocks() {
    const els = $$("[data-clock]");
    if (!els.length) return;
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => els.forEach((el) => (el.firstChild.nodeValue = fmt.format(new Date())));
    els.forEach((el) => { if (!el.firstChild || el.firstChild.nodeType !== 3) el.prepend(document.createTextNode("")); });
    tick();
    setInterval(tick, 15000);
  }

  /* ------------------------------------------------------------------------
     Waveform canvas — the 50 Hz grid as a living texture
     ------------------------------------------------------------------------ */
  function waveCanvas(canvas, opts = {}) {
    const ctx = canvas.getContext("2d");
    const lines = opts.lines || 16;
    let w = 0, h = 0, dpr = 1, visible = true, t = 0;
    const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999 };
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      mouse.sx = lerp(mouse.sx, mouse.x, 0.08);
      mouse.sy = lerp(mouse.sy, mouse.y, 0.08);
      const band = h * 0.62, top = h * 0.2;
      for (let i = 0; i < lines; i++) {
        const y0 = top + (band / (lines - 1)) * i;
        const hot = i === Math.floor(lines * 0.62);
        ctx.beginPath();
        ctx.lineWidth = hot ? 1.6 : 1;
        ctx.strokeStyle = hot ? "rgba(255,74,28,0.95)" : `rgba(236,232,223,${0.06 + (i / lines) * 0.1})`;
        for (let x = 0; x <= w; x += 6) {
          const dx = x - mouse.sx, dy = y0 - mouse.sy;
          const near = Math.exp(-(dx * dx + dy * dy) / (2 * 180 * 180));
          const amp = 6 + i * 0.9 + near * 46;
          const y = y0
            + Math.sin(x * 0.006 + t * 1.1 + i * 0.42) * amp
            + Math.sin(x * 0.017 - t * 0.7 + i) * (amp * 0.25);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    function loop() { if (visible) { t += 0.012; draw(); } }
    size();
    window.addEventListener("resize", size);
    canvas.parentElement.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener("pointerleave", () => { mouse.x = -9999; mouse.y = -9999; });
    if (REDUCED) { draw(); return; }
    new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(canvas);
    gsap.ticker.add(loop);
  }

  /* ========================================================================
     HOME
     ======================================================================== */
  function home() {
    const canvas = $(".hero-canvas");
    if (canvas) waveCanvas(canvas, { lines: 18 });

    // Intro choreography (after loader / curtain)
    const intro = () => {
      const tl = gsap.timeline();
      tl.fromTo(".hero-title .line-inner", { yPercent: 115, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 1.6, stagger: 0.1 })
        .fromTo(".hero-title .serif", { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 1.2 }, 0.6)
        .fromTo(".hero-meta > *, .hero-base > *", { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.07, duration: 1 }, 0.5)
        .fromTo(canvas, { opacity: 0 }, { opacity: 0.55, duration: 2.4, ease: "power2.out" }, 0.2)
        .fromTo(".hero-photo img", { scale: 1.18, opacity: 0 }, { scale: 1, opacity: 1, duration: 3, ease: "power3.out" }, 0);
      const mw = $("[data-hero-mw]");
      if (mw) { const o = { v: 0 }; tl.to(o, { v: 1040, duration: 2.2, ease: "power3.out", onUpdate: () => (mw.textContent = Math.round(o.v).toLocaleString("en-IN")) }, 0.6); }
    };
    gsap.set(".hero-title .line-inner", { yPercent: 115 });

    // Loader: first visit in a session only
    const loader = $(".loader");
    const seen = store.get("hnp-loaded");
    if (loader && !seen && !html.classList.contains("is-arriving")) {
      store.set("hnp-loaded", "1");
      if (lenis) lenis.stop();
      const num = $(".loader-num", loader);
      const o = { v: 0 };
      gsap.timeline({ onComplete: () => { loader.remove(); if (lenis) lenis.start(); } })
        .to(o, { v: 1040, duration: 2.1, ease: "power2.inOut", onUpdate: () => (num.textContent = String(Math.round(o.v)).padStart(4, "0")) })
        .to(".loader-bar i", { scaleX: 1, duration: 2.1, ease: "power2.inOut" }, 0)
        .to(loader, { yPercent: -100, duration: 1.1, ease: EASE_IO }, "+=0.15")
        .add(intro, "-=0.6");
    } else {
      if (loader) loader.remove();
      arrive().then(intro);
    }

    if (!REDUCED) gsap.to(".hero-photo img", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    // Ticker — endless, accelerates with scroll velocity, reverses on scroll up
    const track = $(".ticker-track");
    if (track && !REDUCED) {
      track.innerHTML += track.innerHTML;
      const half = () => track.scrollWidth / 2;
      let x = 0, dir = -1, boost = 0;
      if (lenis) lenis.on("scroll", (e) => { boost = clamp(Math.abs(e.velocity) * 0.25, 0, 12); dir = e.direction === -1 ? 1 : -1; });
      gsap.ticker.add(() => {
        boost = lerp(boost, 0, 0.05);
        x += (0.6 + boost) * dir;
        const hw = half();
        if (x <= -hw) x += hw;
        if (x > 0) x -= hw;
        gsap.set(track, { x });
      });
    }

    // Manifesto — words light up as you read
    const man = $(".manifesto-text");
    if (man) {
      split(man, "words");
      {
        gsap.to($$(".word", man), {
          opacity: 1, stagger: 0.1, ease: "none",
          scrollTrigger: { trigger: man, start: "top 78%", end: "bottom 45%", scrub: 0.6 },
        });
      }
    }

    // Journey — pinned horizontal track with a live wire drawn across stages
    const pin = $(".journey-pin");
    const jTrack = $(".journey-track");
    if (pin && jTrack) {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 821px)", () => {
        if (REDUCED) return;
        const wire = $(".journey-wire path");
        const svg = $(".journey-wire");
        const buildWire = () => {
          const W = jTrack.scrollWidth, H = jTrack.offsetHeight;
          svg.setAttribute("width", W); svg.setAttribute("height", H);
          svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
          // A cable sagging between pylons — one catenary per stage
          const stages = $$(".stage", jTrack);
          let d = `M 0 ${H * 0.16}`;
          stages.forEach((s) => {
            const x1 = s.offsetLeft + s.offsetWidth;
            const x0 = s.offsetLeft;
            d += ` Q ${(x0 + x1) / 2} ${H * 0.3} ${x1} ${H * 0.16}`;
          });
          wire.setAttribute("d", d);
          const len = wire.getTotalLength();
          wire.style.strokeDasharray = len;
          wire.style.strokeDashoffset = len;
          return len;
        };
        let len = buildWire();
        const dist = () => Math.max(0, jTrack.scrollWidth - window.innerWidth);
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pin, pin: true, start: "top top", end: () => "+=" + dist(), scrub: 0.8,
            invalidateOnRefresh: true,
            onRefresh: () => { len = buildWire(); },
            onUpdate: (self) => {
              wire.style.strokeDashoffset = len * (1 - self.progress);
              gsap.set(".journey-progress .bar i", { scaleX: self.progress });
              const n = $(".journey-progress .cur");
              if (n) n.textContent = String(Math.min(5, Math.floor(self.progress * 5.6) + 1)).padStart(2, "0");
            },
          },
        });
        tl.to(jTrack, { x: () => -dist(), ease: "none" });
        // Inner parallax for each stage's art & ghost numeral
        $$(".stage", jTrack).forEach((s) => {
          const art = $(".stage-art", s), ghost = $(".stage-ghost", s);
          if (art) gsap.fromTo(art, { x: 140 }, { x: -60, ease: "none", scrollTrigger: { trigger: s, containerAnimation: tl, start: "left right", end: "right left", scrub: true } });
          if (ghost) gsap.fromTo(ghost, { x: 200 }, { x: -200, ease: "none", scrollTrigger: { trigger: s, containerAnimation: tl, start: "left right", end: "right left", scrub: true } });
          const title = $(".stage-title", s);
          if (title) gsap.fromTo(title, { opacity: 0.15 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: s, containerAnimation: tl, start: "left 80%", end: "left 30%", scrub: true } });
        });
        return () => { jTrack.style.transform = ""; };
      });
    }

    // Commitments — accordion + cursor-following preview
    const items = $$(".commit");
    const float = $(".commit-float");
    items.forEach((item) => {
      const btn = $(".commit-btn", item);
      const bodyEl = $(".commit-body", item);
      btn.addEventListener("click", () => {
        const open = !item.classList.contains("is-open");
        items.forEach((o) => {
          if (o !== item && o.classList.contains("is-open")) {
            o.classList.remove("is-open");
            $(".commit-btn", o).setAttribute("aria-expanded", "false");
            gsap.to($(".commit-body", o), { height: 0, duration: 0.8, ease: EASE_IO });
          }
        });
        item.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
        gsap.to(bodyEl, { height: open ? "auto" : 0, duration: 0.9, ease: EASE_IO, onComplete: () => ST.refresh() });
      });
    });
    if (float && FINE && !REDUCED) {
      const arts = $$("template[data-art]");
      const xTo = gsap.quickTo(float, "x", { duration: 0.7, ease: "power3" });
      const yTo = gsap.quickTo(float, "y", { duration: 0.7, ease: "power3" });
      let lastX = 0;
      const list = $(".commit-list");
      list.addEventListener("pointermove", (e) => {
        xTo(e.clientX); yTo(e.clientY);
        gsap.to(float, { rotate: clamp((e.clientX - lastX) * 0.6, -12, 12), duration: 0.6 });
        lastX = e.clientX;
      });
      items.forEach((item, i) => {
        $(".commit-btn", item).addEventListener("pointerenter", () => {
          if (arts[i]) float.innerHTML = arts[i].innerHTML;
          gsap.to(float, { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.6)" });
        });
      });
      list.addEventListener("pointerleave", () => gsap.to(float, { opacity: 0, scale: 0.7, duration: 0.5 }));
    }
  }

  /* ========================================================================
     PROJECT
     ======================================================================== */
  const PARTS = [
    { id: "jetty", img: "ship-harbour", t: "Seawater intake & outfall", d: "The plant sits on the Bay of Bengal. Seawater is drawn in to condense steam after it leaves the turbines and is returned to the sea after cooling, under monitored temperature limits." },
    { id: "yard", img: "plant-raikheda", t: "Coal handling & stockyard", d: "Coal arrives, is unloaded, stacked and blended in the stockyard before conveyors carry it to the crushers and bunkers that feed each boiler." },
    { id: "boiler", img: "plant-barh", t: "Boilers", d: "Two boilers, one for each 520 MW unit, burn pulverised coal to raise high-pressure steam. This is where the plant's energy is released." },
    { id: "turbine", img: "turbine-hall", t: "Turbine hall", d: "Steam spins the turbine-generator sets. Each set turns heat into rotation, and rotation into electricity at grid frequency." },
    { id: "stack", img: "plant-dusk", t: "Chimney & emissions control", d: "Flue gas passes through electrostatic precipitators that capture fly ash before it reaches the chimney. Emissions are monitored continuously." },
    { id: "switch", img: "transformers", t: "Switchyard", d: "Generator output is stepped up to transmission voltage and dispatched to the state grid, supplying the distribution companies of Andhra Pradesh and Telangana." },
    { id: "ash", img: "pumps", t: "Ash handling", d: "Fly ash and bottom ash are collected and stored, with ash put to use in cement, bricks and construction wherever possible." },
  ];

  function project() {
    arrive().then(() => {
      gsap.fromTo(".p-hero-title .line-inner", { yPercent: 115 }, { yPercent: 0, duration: 1.6, stagger: 0.1 });
      gsap.fromTo(".p-hero-title .label, .p-hero-title .serif, .p-hero-data > div", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08, delay: 0.4 });
      gsap.fromTo(".p-photo img", { scale: 1.2 }, { scale: 1, duration: 2.8, ease: "power3.out" });
    });
    gsap.set(".p-hero-title .line-inner", { yPercent: 115 });

    // On narrow screens keep the chimney and boiler house in frame rather than the sea
    if (!DESKTOP()) $$(".p-layer svg").forEach((svg) => svg.setAttribute("preserveAspectRatio", "xMinYMax slice"));

    // Layered landscape — each depth plane moves at its own rate
    if (!REDUCED) {
      $$(".p-layer").forEach((layer) => {
        const depth = parseFloat(layer.dataset.depth) || 0;
        gsap.to(layer, { yPercent: depth * -30, scale: 1 + depth * 0.08, ease: "none", scrollTrigger: { trigger: ".p-hero", start: "top top", end: "bottom bottom", scrub: true } });
      });
      gsap.to(".p-hero-title h1", { yPercent: -40, opacity: 0.0, ease: "none", scrollTrigger: { trigger: ".p-hero", start: "top top", end: "60% top", scrub: true } });

    }

    // Plant explorer
    const stage = $(".explorer-stage");
    if (stage) {
      const ix = $(".explorer-panel .ix"), t = $(".explorer-panel h3"), d = $(".explorer-panel p.desc");
      const ph = $(".explorer-photo img");
      PARTS.forEach((p) => { const pre = new Image(); pre.src = `assets/img/${p.img}-900.webp`; }); // warm the cache
      const listBtns = $$(".explorer-list button");
      let cur = -1;
      const show = (i) => {
        i = (i + PARTS.length) % PARTS.length;
        if (i === cur) return;
        cur = i;
        const p = PARTS[i];
        stage.classList.add("has-active");
        $$(".part", stage).forEach((el) => el.classList.toggle("is-active", el.dataset.part === p.id));
        $$(".hotspot", stage).forEach((el) => { const a = el.dataset.part === p.id; el.classList.toggle("is-active", a); el.setAttribute("aria-pressed", String(a)); });
        listBtns.forEach((b, j) => b.classList.toggle("is-active", j === i));
        const swap = () => {
          ix.textContent = String(i + 1).padStart(2, "0"); t.textContent = p.t; d.textContent = p.d;
          if (ph) { ph.src = `assets/img/${p.img}-900.webp`; ph.alt = p.t; }
        };

        gsap.timeline()
          .to([ix, t, d], { opacity: 0, y: -16, duration: 0.3, ease: "power2.in", stagger: 0.03 })
          .to(ph, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.45, ease: "power3.in" }, 0)
          .add(swap)
          .fromTo(ph, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.15 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1, ease: "expo.out" })
          .fromTo([ix, t, d], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06 }, "<0.1");
      };
      $$(".hotspot", stage).forEach((h) => {
        const i = PARTS.findIndex((p) => p.id === h.dataset.part);
        h.addEventListener("click", () => show(i));
        h.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(i); } });
        if (FINE) h.addEventListener("pointerenter", () => show(i));
      });
      listBtns.forEach((b, i) => b.addEventListener("click", () => show(i)));
      $(".explorer-prev").addEventListener("click", () => show(cur - 1));
      $(".explorer-next").addEventListener("click", () => show(cur + 1));
      show(2);
    }

    // Timeline + gallery — drag with inertia, plus native horizontal scroll
    $$(".drag-rail").forEach(dragRail);
    const rail = $(".timeline-rail");
    if (rail) dragRail(rail);
    if (rail) {
      {
        gsap.fromTo($$(".milestone", rail), { opacity: 0, x: 80 }, { opacity: 1, x: 0, stagger: 0.1, duration: 1.2, scrollTrigger: { trigger: rail, start: "top 80%" } });
      }
    }

    // Responsibility gauge
    const gauge = $(".resp-meter .arc");
    if (gauge) {
      const len = gauge.getTotalLength();
      gsap.fromTo(gauge, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".resp", start: "top 60%", end: "bottom 80%", scrub: true } });
      const needle = $(".resp-meter .needle");
      const a = { v: -90 };
      gsap.to(a, { v: 90, ease: "none", onUpdate: () => needle.setAttribute("transform", `rotate(${a.v} 120 120)`), scrollTrigger: { trigger: ".resp", start: "top 60%", end: "bottom 80%", scrub: true } });
    }
  }

  function dragRail(rail) {
    let down = false, sx = 0, sl = 0, v = 0, lx = 0, raf;
    rail.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; sx = e.clientX; sl = rail.scrollLeft; lx = e.clientX; v = 0; rail.classList.add("is-drag"); cancelAnimationFrame(raf); });
    window.addEventListener("pointermove", (e) => { if (!down) return; rail.scrollLeft = sl - (e.clientX - sx); v = e.clientX - lx; lx = e.clientX; });
    window.addEventListener("pointerup", () => {
      if (!down) return; down = false; rail.classList.remove("is-drag");
      const glide = () => { v *= 0.94; rail.scrollLeft -= v; if (Math.abs(v) > 0.4) raf = requestAnimationFrame(glide); };
      glide();
    });
    rail.addEventListener("dragstart", (e) => e.preventDefault());
  }

  /* ========================================================================
     INVESTORS
     ======================================================================== */
  function investors() {
    arrive().then(() => {
      gsap.fromTo(".i-hero h1 .line-inner", { yPercent: 115 }, { yPercent: 0, duration: 1.6, stagger: 0.1 });
      gsap.fromTo(".i-hero-photo", { clipPath: "polygon(100% 0, 100% 0, 100% 100%, 100% 100%)" }, { clipPath: "polygon(18% 0, 100% 0, 100% 100%, 0% 100%)", duration: 1.8, ease: "expo.inOut" });
      gsap.fromTo(".i-hero-photo img", { scale: 1.25 }, { scale: 1, duration: 2.6, ease: "power3.out" });
      gsap.fromTo(".i-hero-top > *, .i-hero-base > *", { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.08, duration: 1.1, delay: 0.5 });
      $$(".ledger path").forEach((p, i) => {
        const len = p.getTotalLength();
        gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 3, ease: "power2.inOut", delay: 0.2 + i * 0.12 });
      });
    });
    gsap.set(".i-hero h1 .line-inner", { yPercent: 115 });
    if (!REDUCED) {
      gsap.to(".ledger svg", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".i-hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".i-hero h1", { yPercent: -20, ease: "none", scrollTrigger: { trigger: ".i-hero", start: "top top", end: "bottom top", scrub: true } });
    }

    // Statement — words light up
    const q = $(".statement blockquote");
    if (q) {
      split(q, "words");
      gsap.fromTo($$(".word", q), { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: q, start: "top 80%", end: "bottom 50%", scrub: 0.6 } });
    }

    // Document library — filter + search
    const docs = $$(".doc");
    const filters = $$(".docs-filters button");
    const search = $(".docs-search input");
    const empty = $(".docs-empty");
    let cat = "all";
    filters.forEach((b) => {
      const c = b.dataset.filter;
      const n = c === "all" ? docs.length : docs.filter((d) => d.dataset.cat === c).length;
      const sup = document.createElement("sup"); sup.textContent = n; b.appendChild(sup);
    });
    const apply = () => {
      const q2 = (search && search.value.trim().toLowerCase()) || "";
      const shown = [];
      docs.forEach((d) => {
        const ok = (cat === "all" || d.dataset.cat === cat) && (!q2 || d.textContent.toLowerCase().includes(q2));
        d.classList.toggle("is-hidden", !ok);
        if (ok) shown.push(d);
      });
      if (empty) empty.style.display = shown.length ? "none" : "block";
      gsap.fromTo(shown, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.035, overwrite: true });
      ST.refresh();
    };
    filters.forEach((b) => b.addEventListener("click", () => {
      cat = b.dataset.filter;
      filters.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      apply();
    }));
    if (search) search.addEventListener("input", apply);

    // Governance tiles
    const tiles = $$(".gov-tile");
    const openTile = (t) => tiles.forEach((o) => { const a = o === t; o.classList.toggle("is-open", a); o.setAttribute("aria-expanded", String(a)); });
    tiles.forEach((t) => {
      t.addEventListener("click", () => openTile(t));
      t.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openTile(t); } });
      if (FINE) t.addEventListener("pointerenter", () => { if (DESKTOP()) openTile(t); });
    });
  }

  /* ========================================================================
     CONTACT
     ======================================================================== */
  function contact() {
    const h1 = $(".c-left h1");
    const big = $(".c-left h1 .big");
    if (big) split(big, "chars");
    arrive().then(() => {
      gsap.fromTo(".c-photo img", { scale: 1.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.6, ease: "power3.out" });
      gsap.fromTo($$(".char", h1), { yPercent: 110, rotate: 8 }, { yPercent: 0, rotate: 0, duration: 1.4, stagger: 0.035 });
      gsap.fromTo(".c-left .serif, .c-left .clock-row > *, .c-right .form-head, .c-right .field, .c-right .topics, .c-right .form-foot", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.06, delay: 0.3 });
    });

    // Letters lean away from the pointer, like filings near a magnet
    if (big && FINE && !REDUCED) {
      const chars = $$(".char", big);
      const left = $(".c-left");
      let rects = [];
      const measure = () => (rects = chars.map((c) => { const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }));
      left.addEventListener("pointerenter", measure);
      window.addEventListener("resize", measure);
      left.addEventListener("pointermove", (e) => {
        if (!rects.length) measure();
        chars.forEach((c, i) => {
          const dx = e.clientX - rects[i].x, dy = e.clientY - rects[i].y;
          const dist = Math.hypot(dx, dy);
          const f = Math.max(0, 1 - dist / 320);
          c.style.transform = `translate(${-dx * f * 0.12}px, ${-dy * f * 0.18}px) rotate(${dx * f * 0.03}deg)`;
          c.style.color = f > 0.55 ? "var(--ember)" : "";
        });
      });
      left.addEventListener("pointerleave", () => chars.forEach((c) => { c.style.transform = ""; c.style.color = ""; }));
    }

    // Routing links pre-select the matching topic before scrolling to the form
    $$("[data-topic]").forEach((a) => a.addEventListener("click", () => {
      const r = $(`input[name="topic"][value="${a.dataset.topic}"]`);
      if (r) r.checked = true;
    }));

    // Form — validate on blur, celebrate on success (no backend wired yet)
    const form = $(".contact-form");
    if (form) {
      const fields = $$(".field", form);
      const check = (f) => {
        const input = $("input, textarea", f);
        let ok = input.checkValidity();
        f.classList.toggle("is-error", !ok);
        input.setAttribute("aria-invalid", String(!ok));
        return ok;
      };
      fields.forEach((f) => {
        const input = $("input, textarea", f);
        input.addEventListener("blur", () => { if (input.value) check(f); });
        input.addEventListener("input", () => f.classList.contains("is-error") && check(f));
      });
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const bad = fields.filter((f) => !check(f));
        if (bad.length) {
          $("input, textarea", bad[0]).focus();
          gsap.fromTo(bad, { x: -8 }, { x: 0, duration: 0.7, ease: "elastic.out(1, 0.3)" });
          return;
        }
        const wrap = form.closest(".form-wrap");
        const done = () => { wrap.classList.add("is-sent"); const s = $(".form-success", wrap); s.setAttribute("tabindex", "-1"); s.focus(); };

        gsap.to($(".form-body", wrap), { opacity: 0, y: -30, duration: 0.6, ease: "power3.in", onComplete: () => {
          done();
          gsap.fromTo(".form-success > *", { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.1, duration: 1.2 });
        } });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Motion switch + notice
     ------------------------------------------------------------------------ */
  function initMotionSwitch() {
    const setMode = (m) => { local.set("hnp-motion", m); location.reload(); };
    $$("[data-motion-toggle]").forEach((b) => {
      const label = $("[data-motion-label]", b);
      if (label) label.textContent = REDUCED ? "Calm" : "Full";
      b.setAttribute("aria-pressed", String(!REDUCED));
      b.addEventListener("click", () => setMode(REDUCED ? "full" : "calm"));
    });
    if (AUTO_CALM && !store.get("hnp-notice")) {
      store.set("hnp-notice", "1");
      const n = document.createElement("div");
      n.className = "motion-notice";
      n.setAttribute("role", "status");
      n.innerHTML = '<p>Your device asks for reduced motion, so animations are simplified.</p><button type="button" data-act="full">Turn on full motion</button><button type="button" data-act="close" aria-label="Dismiss">×</button>';
      body.appendChild(n);
      gsap.fromTo(n, { yPercent: 120 }, { yPercent: 0, duration: 0.9, delay: 1.2 });
      n.addEventListener("click", (e) => {
        const act = e.target.closest("button")?.dataset.act;
        if (act === "full") setMode("full");
        if (act === "close") gsap.to(n, { yPercent: 140, duration: 0.6, ease: "power3.in", onComplete: () => n.remove() });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  const yearEl = $("[data-year]");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  initClocks();
  initMotionSwitch();
  initReveals();
  ({ home, project, investors, contact })[PAGE]?.();

  // Re-measure once fonts settle so pinned sections use final metrics
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ST.refresh());
  window.addEventListener("load", () => ST.refresh());
}

/* If the bundled libraries are missing (e.g. pages copied without js/vendor),
   fetch the same versions from a public CDN before starting. */
(function boot() {
  if (window.gsap && window.ScrollTrigger) { hnpStart(); return; }
  const CDN = [
    ["gsap", "https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"],
    ["ScrollTrigger", "https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"],
    ["Lenis", "https://cdn.jsdelivr.net/npm/lenis@1.3.32/dist/lenis.min.js"],
  ];
  const load = (i) => {
    if (i >= CDN.length) { hnpStart(); return; }
    const [name, src] = CDN[i];
    if (window[name]) { load(i + 1); return; }
    const sc = document.createElement("script");
    sc.src = src;
    sc.onload = sc.onerror = () => load(i + 1);
    document.head.appendChild(sc);
  };
  console.warn("[HNP] Bundled animation libraries not found; loading them from CDN.");
  load(0);
})();
