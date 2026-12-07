// Page behaviour for: index.html
(() => {
class Component extends DCLogic {
  componentDidMount() {
    const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    {
      const hdr = q('[data-header]'), nav = hdr && hdr.querySelector('nav');
      if (nav && !q('[data-mnav]')) {
        const el = (t, css, html) => { const e = document.createElement(t); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; };
        const btn = el('button', 'display:none;width:44px;height:44px;border:0;border-radius:50%;background:#BFDC04;color:#0b1626;align-items:center;justify-content:center;flex-direction:column;gap:5px;padding:0;flex:none');
        btn.setAttribute('aria-label', 'Open menu'); btn.setAttribute('aria-expanded', 'false');
        const bars = [0, 1, 2].map(() => { const b = el('span', 'display:block;width:18px;height:2px;border-radius:2px;background:currentColor;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .2s'); btn.appendChild(b); return b; });
        hdr.appendChild(btn);
        const pan = el('div', 'position:fixed;inset:0;z-index:49;background:#0b1626;color:#f2f0eb;padding:100px 24px 40px;overflow-y:auto;display:flex;flex-direction:column;gap:40px;transform:translateY(-100%);visibility:hidden;transition:transform .6s cubic-bezier(.7,0,.2,1),visibility .6s;font-family:inherit');
        pan.setAttribute('data-mnav', '1');
        const list = el('div', 'display:grid;border-top:1px solid rgba(242,240,235,.12)'); pan.appendChild(list);
        const rows = [];
        [...nav.children].forEach(c => {
          const row = el('div', 'border-bottom:1px solid rgba(242,240,235,.12);opacity:0;transform:translateY(24px);transition:opacity .5s,transform .6s cubic-bezier(.2,.8,.2,1)'); rows.push(row);
          const top = c.matches('[data-dd]') ? c.querySelector('a') : c, lab = (top.childNodes[0] && top.childNodes[0].textContent || top.textContent).trim();
          const head = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:12px');
          const a = el('a', 'display:block;padding:18px 0;font-weight:800;font-size:30px;letter-spacing:-0.03em;line-height:1;color:inherit', lab); a.href = top.getAttribute('href'); head.appendChild(a); row.appendChild(head);
          if (c.matches('[data-dd]')) {
            const tg = el('button', 'width:44px;height:44px;border:1px solid rgba(242,240,235,.25);border-radius:50%;background:transparent;color:inherit;display:flex;align-items:center;justify-content:center;flex:none;padding:0', '<svg width="14" height="14" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" style="transition:transform .3s"><path d="M2 3.5l3 3 3-3"></path></svg>');
            tg.setAttribute('aria-label', 'Expand ' + lab); head.appendChild(tg);
            const sub = el('div', 'overflow:hidden;height:0;transition:height .45s cubic-bezier(.2,.8,.2,1)'), inner = el('div', 'display:grid;gap:2px;padding:0 0 18px');
            c.querySelectorAll('[data-ddmenu] a').forEach(s => { const sp = s.querySelector('span'), x = el('a', 'display:block;padding:10px 0;font-size:18px;font-weight:600;color:' + (s.style.color ? '#BFDC04' : 'rgba(242,240,235,.8)'), (sp ? sp.textContent : s.textContent).trim()); x.href = s.getAttribute('href'); inner.appendChild(x); });
            sub.appendChild(inner); row.appendChild(sub);
            tg.addEventListener('click', () => { const o = sub.style.height === '0px' || !sub.style.height || sub.style.height === '0'; sub.style.height = o ? inner.scrollHeight + 'px' : '0px'; tg.firstChild.style.transform = o ? 'rotate(180deg)' : 'none'; tg.style.background = o ? '#BFDC04' : 'transparent'; tg.style.color = o ? '#0b1626' : 'inherit'; tg.style.borderColor = o ? '#BFDC04' : 'rgba(242,240,235,.25)'; });
          }
          list.appendChild(row);
        });
        const foot = el('div', 'display:grid;gap:16px;margin-top:auto', '<a href="mailto:hello@hgsinteractive.com" style="font-weight:700;font-size:20px;color:#BFDC04">hello@hgsinteractive.com</a><span style="font-family:\'JetBrains Mono\',monospace;font-size:12px;letter-spacing:.06em;opacity:.6">NYC · CHICAGO · AUSTIN · LONDON · MUMBAI</span>');
        pan.appendChild(foot); document.body.appendChild(pan);
        const setOpen = o => { window.__mnOpen = o; btn.setAttribute('aria-expanded', o ? 'true' : 'false'); btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); pan.style.transform = o ? 'none' : 'translateY(-100%)'; pan.style.visibility = o ? 'visible' : 'hidden'; document.documentElement.style.overflow = o ? 'hidden' : ''; bars[0].style.transform = o ? 'translateY(7px) rotate(45deg)' : 'none'; bars[1].style.opacity = o ? 0 : 1; bars[2].style.transform = o ? 'translateY(-7px) rotate(-45deg)' : 'none'; rows.forEach((r, i) => { r.style.transitionDelay = o ? (.25 + i * .06) + 's' : '0s'; r.style.opacity = o ? 1 : 0; r.style.transform = o ? 'none' : 'translateY(24px)'; }); };
        btn.addEventListener('click', () => setOpen(!window.__mnOpen));
        pan.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
        const mq = matchMedia('(max-width: 900px)'), fit = () => { nav.style.display = mq.matches ? 'none' : 'flex'; btn.style.display = mq.matches ? 'flex' : 'none'; if (!mq.matches && window.__mnOpen) setOpen(false); };
        fit(); mq.addEventListener('change', fit);
        this.mnCleanup = () => { mq.removeEventListener('change', fit); pan.remove(); btn.remove(); document.documentElement.style.overflow = ''; window.__mnOpen = false; };
      }
    }
    {
      const h = q('[data-lens]'), fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (h && fine && !reduce) {
        const wrap = document.createElement('div'); wrap.setAttribute('aria-hidden', 'true');
        wrap.style.cssText = 'position:absolute;inset:0;pointer-events:none;clip-path:circle(0px at 50% 50%);z-index:2';
        const inner = document.createElement('div'); inner.style.cssText = 'position:absolute;inset:0;transform:scale(1.7);transform-origin:50% 50%';
        const orig = [...h.children];
        orig.forEach(c => { const k = c.cloneNode(true); k.querySelectorAll('[data-line]').forEach(l => { l.removeAttribute('data-line'); l.style.transform = 'none'; l.style.transition = 'none'; }); inner.appendChild(k); });
        wrap.appendChild(inner);
        const ring = document.createElement('div'); ring.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;border-radius:50%;pointer-events:none;z-index:3;box-shadow:0 0 0 1.5px rgba(191,220,4,.9),0 20px 60px rgba(0,0,0,.35);opacity:0';
        h.appendChild(wrap); h.appendChild(ring);
        let mx = 0, my = 0, x = 0, y = 0, r = 0, tr = 0, raf, on = false;
        const R0 = () => Math.max(70, Math.min(140, h.getBoundingClientRect().height * .22));
        const mv = e => { const b = h.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; if (!on) { x = mx; y = my; } on = true; tr = R0(); };
        const lv = () => { on = false; tr = 0; };
        const loop = () => { x += (mx - x) * .2; y += (my - y) * .2; r += (tr - r) * .14; const rr = Math.max(0, r);
          wrap.style.clipPath = 'circle(' + rr.toFixed(1) + 'px at ' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px)';
          inner.style.transformOrigin = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
          { const m = rr > .5 ? 'radial-gradient(circle ' + rr.toFixed(1) + 'px at ' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px, transparent 99%, #000 100%)' : 'none'; orig.forEach(c => { const b = c.offsetTop, l = c.offsetLeft; const mm = rr > .5 ? 'radial-gradient(circle ' + rr.toFixed(1) + 'px at ' + (x - l).toFixed(1) + 'px ' + (y - b).toFixed(1) + 'px, transparent 99%, #000 100%)' : 'none'; c.style.maskImage = c.style.webkitMaskImage = mm; }); }
          ring.style.width = ring.style.height = (rr * 2).toFixed(1) + 'px'; ring.style.transform = 'translate(' + (x - rr).toFixed(1) + 'px,' + (y - rr).toFixed(1) + 'px)'; ring.style.opacity = rr > 2 ? 1 : 0;
          raf = requestAnimationFrame(loop); };
        h.addEventListener('mousemove', mv); h.addEventListener('mouseleave', lv); loop();
        this.lensCleanup = () => { cancelAnimationFrame(raf); wrap.remove(); ring.remove(); orig.forEach(c => c.style.maskImage = c.style.webkitMaskImage = ''); };
      }
    }
    {
      const cv = q('[data-sphere]');
      if (cv) {
        const ctx = cv.getContext('2d'), N = innerWidth < 700 ? 1400 : 2600, pts = [];
        for (let i = 0; i < N; i++) { const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, sh = .82 + Math.pow(Math.random(), 3) * .2 + (Math.random() < .18 ? -Math.random() * .5 : 0), q2 = Math.sqrt(1 - u * u); pts.push([q2 * Math.cos(t) * sh, u * sh, q2 * Math.sin(t) * sh, Math.random() * 1.3 + .4, Math.random() < .25 ? 1 : 0, Math.random() * 6.28]); }
        let W = 0, H = 0, dpr = 1; const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }; size(); addEventListener('resize', size);
        let ax = 0, ay = 0, vx = .0005, vy = .0014, tvx = vx, tvy = vy, raf;
        const mv = e => { const r = cv.getBoundingClientRect(); if (e.clientY > r.bottom) return; const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5; tvy = dx * .005 + (dx >= 0 ? .0007 : -.0007); tvx = -dy * .0045; };
        addEventListener('mousemove', mv);
        const draw = now => {
          vx += (tvx - vx) * .03; vy += (tvy - vy) * .03; if (!reduce) { ax += vx; ay += vy; }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
          const rad = Math.min(W, H) * .46, cx3 = W / 2, cy3 = H / 2, sx = Math.sin(ax), cxa = Math.cos(ax), sy = Math.sin(ay), cya = Math.cos(ay), tw = now / 600;
          for (const p of pts) { let [x, y, z, sz, w, ph] = p; const x1 = x * cya + z * sy, z1 = -x * sy + z * cya, y1 = y * cxa - z1 * sx, z2 = y * sx + z1 * cxa, pr = 2.4 / (2.4 + z2), d = (1 - z2) / 2;
            const a = (.08 + d * .32) * (.75 + .25 * Math.sin(tw + ph));
            ctx.fillStyle = w ? 'rgba(245,250,230,' + a.toFixed(3) + ')' : 'rgba(218,236,140,' + a.toFixed(3) + ')';
            const r2 = sz * pr * (.6 + d * .6); ctx.beginPath(); ctx.arc(cx3 + x1 * rad * pr, cy3 + y1 * rad * pr, r2, 0, 6.283); ctx.fill(); }
          raf = requestAnimationFrame(draw); };
        raf = requestAnimationFrame(draw);
        this.sphereCleanup = () => { cancelAnimationFrame(raf); removeEventListener('mousemove', mv); removeEventListener('resize', size); };
      }
    }
    const loader = q('[data-loader]'), ltxt = q('[data-loadtxt]');
    const intro = () => { window.HGSFluid && window.HGSFluid.burst(); qa('[data-line]').forEach(e => e.style.transform = 'translateY(0)'); qa('[data-fadein]').forEach(e => e.style.opacity = 1); };
    if (this.props.loader === false || reduce) { loader.style.display = 'none'; intro(); }
    else {
      const ps = qa('[data-lpath]');
      ps.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
      ltxt.getBoundingClientRect();
      requestAnimationFrame(() => {
        ltxt.style.transform = 'scale(1)';
        ps.forEach((p, i) => { p.style.transitionDelay = (i * 0.09) + 's, ' + (1.1 + i * 0.05) + 's'; p.style.strokeDashoffset = 0; p.style.fillOpacity = 1; });
      });
      this.t1 = setTimeout(() => { ltxt.style.transform = 'scale(.85)'; ltxt.style.opacity = 0; loader.style.transform = 'translateY(-100%)'; setTimeout(intro, 350); }, 2500);
    }
    const startVid = () => { const vs = qa('[data-herovid]'); if (!vs.length) return false; vs.forEach(v => { v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); if (v.paused) { const pr = v.play(); pr && pr.catch(() => {}); } if (!v.dataset.bound) { v.dataset.bound = 1; ['loadeddata', 'canplay'].forEach(e => v.addEventListener(e, () => { if (v.paused) v.play().catch(() => {}); })); v.addEventListener('ended', () => { v.currentTime = 0; v.play().catch(() => {}); }); } }); return true; };
    let vt = 0; const vtry = () => { if (!startVid() && vt++ < 40) this.vtimer = setTimeout(vtry, 100); }; vtry();
    this.vkick = () => startVid(); addEventListener('pointerdown', this.vkick, { once: true });
    const p = q('[data-split]');
    if (p && !p.dataset.done) {
      p.dataset.done = 1;
      const words = p.textContent.trim().split(/\s+/);
      p.textContent = '';
      words.forEach(w => { const s = document.createElement('span'); s.textContent = w + ' '; s.style.opacity = .15; s.style.transition = 'opacity .25s'; p.appendChild(s); });
    }
    this.io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.style.opacity = 1; e.target.style.transform = 'none'; this.io.unobserve(e.target); } }), { threshold: .15 });
    qa('[data-reveal]').forEach(e => this.io.observe(e));
    qa('[data-dd]').forEach(w => { const mn = w.querySelector('[data-ddmenu]'), cr = w.querySelector('[data-ddcaret]'); const set = o => { mn.style.opacity = o ? 1 : 0; mn.style.visibility = o ? 'visible' : 'hidden'; mn.style.transform = o ? 'none' : 'translateY(-6px)'; cr.style.transform = o ? 'rotate(180deg)' : 'none'; }; w.addEventListener('mouseenter', () => set(1)); w.addEventListener('mouseleave', () => set(0)); w.addEventListener('focusin', () => set(1)); w.addEventListener('focusout', e => { if (!w.contains(e.relatedTarget)) set(0); }); });
    const header = q('[data-header]'), reel = q('[data-reel]'), box = q('[data-reelbox]'), hs = q('[data-hscroll]'), track = q('[data-track]'), bar = q('[data-hbar]'), cnt = q('[data-hcount]'), words = p ? [...p.children] : [];
    let lastY = 0, cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    const dot = q('[data-cursor-dot]'), label = q('[data-cursor-label]');
    const hover = matchMedia('(hover:hover)').matches;
    if (!hover) dot.style.display = 'none';
    const clamp = v => Math.max(0, Math.min(1, v));
    const trail = hover && !reduce ? Array.from({ length: 18 }, (_, i) => { const s = 24 - i * 1, e = document.createElement('div'); e.setAttribute('data-trail', '1'); e.style.cssText = 'position:fixed;left:0;top:0;z-index:89;pointer-events:none;border-radius:50%;width:' + s + 'px;height:' + s + 'px;margin:' + (-s / 2) + 'px 0 0 ' + (-s / 2) + 'px;border:1.5px solid #BFDC04;opacity:0;will-change:transform,opacity'; document.body.appendChild(e); return { e, x: cx, y: cy }; }) : [];
    this.trailCleanup = () => trail.forEach(t => t.e.remove());
    const tick = () => {
      const y = scrollY;
      header.style.transform = !window.__mnOpen && y > lastY && y > 120 ? 'translateY(-100%)' : 'none'; lastY = y;
      { const sc = y > 40 || window.__mnOpen; header.style.background = sc ? 'rgba(11,22,38,.85)' : 'rgba(11,22,38,0)'; header.style.backdropFilter = header.style.webkitBackdropFilter = sc ? 'blur(12px)' : 'none'; }
      let r, k, e;
      if (reel && box) { r = reel.getBoundingClientRect(); k = clamp(-r.top / (r.height - innerHeight) * 1.4); e = 1 - k;
      box.style.clipPath = `inset(${18 * e}% ${22 * e}% ${18 * e}% ${22 * e}% round ${10 * e}px)`; }
      if (p) { const pr = p.getBoundingClientRect(), wp = clamp((innerHeight * .85 - pr.top) / (pr.height + innerHeight * .3)); const n = Math.floor(wp * words.length); words.forEach((w, i) => w.style.opacity = i < n ? 1 : .15); }
      if (hs && track) { r = hs.getBoundingClientRect(); k = clamp(-r.top / (r.height - innerHeight));
      track.style.transform = `translateX(${-k * Math.max(0, track.scrollWidth - innerWidth)}px)`;
      bar.style.width = k * 100 + '%';
      const total = track.children.length; cnt.textContent = String(Math.min(total, Math.floor(k * total) + 1)).padStart(2, '0') + ' / ' + String(total).padStart(2, '0'); }
      const cards = qa('[data-card]');
      cards.forEach((c, i) => {
        const img = c.querySelector('[data-cardimg]'), cr = c.getBoundingClientRect();
        const enter = clamp((innerHeight - cr.top) / innerHeight);
        if (img) img.style.transform = `scale(${1.15 - .15 * enter})`;
        const nx = cards[i + 1];
        if (!nx) { c.style.transform = 'none'; c.style.filter = 'none'; return; }
        const nr = nx.getBoundingClientRect(), cover = clamp(1 - (nr.top - cr.top) / cr.height);
        c.style.transform = `scale(${1 - cover * .08})`;
        c.style.filter = `brightness(${1 - cover * .45})`;
      });
      const deal = q('[data-deal]'), dbox = q('[data-dealbox]');
      if (deal && dbox) {
        const dr = deal.getBoundingClientRect(), dk = clamp(-dr.top / (dr.height - innerHeight));
        const bw = dbox.clientWidth, bh = dbox.clientHeight, cards = qa('[data-dcard]');
        const w = Math.min(Math.max(280, bw * .36), 640, bh * .92), hh = w * .92, g = w * .22;
        const total = cards.length * (w + g), travel = total - g + bw * .1;
        const jit = [[-9, 30], [5, -20], [-4, 10], [11, -30], [-7, 20], [6, -10], [-10, 25], [4, -15]];
        cards.forEach((c, i) => {
          const cxp = bw * .62 + i * (w + g) - dk * travel;
          const p = (cxp - bw / 2) / (bw / 2);
          const r = jit[i % 8][0] + p * 10, y = jit[i % 8][1] + p * p * 50 + Math.sin(dk * 6 + i) * 12;
          c.style.width = w + 'px'; c.style.height = hh + 'px'; c.style.left = cxp + 'px';
          c.style.transform = `translate(-50%, calc(-50% + ${y}px)) rotate(${r}deg)`;
          c.style.zIndex = 10 + i;
        });
      }
      { const hv = q('[data-homehero]'); if (hv && y < innerHeight * 1.2) { const k2 = clamp(y / innerHeight); hv.style.translate = '0 ' + (y * .45).toFixed(1) + 'px'; hv.style.scale = String((1.03 + k2 * .12).toFixed(4)); [...hv.parentElement.children].forEach(c => { if (c !== hv && c.style.zIndex === '1') { c.style.translate = '0 ' + (y * .2).toFixed(1) + 'px'; } }); } }
      qa('[data-bg]').forEach(el => { const u = el.dataset.bg; if (u && u.indexOf('{') < 0 && el.dataset.set !== u) { el.dataset.set = u; el.style.backgroundImage = `url("${u}")`; } });
      cx += (tx - cx) * .18; cy += (ty - cy) * .18;
      dot.style.transform = `translate(${cx}px,${cy}px)`;
      { let px = cx, py = cy; trail.forEach((t, i) => { t.x += (px - t.x) * .36; t.y += (py - t.y) * .36; const d = Math.hypot(tx - t.x, ty - t.y); t.e.style.transform = 'translate(' + t.x.toFixed(1) + 'px,' + t.y.toFixed(1) + 'px)'; t.e.style.opacity = (Math.min(1, d / 40) * (1 - i / trail.length) * .8).toFixed(3); px = t.x; py = t.y; }); }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
    this.onMove = ev => {
      tx = ev.clientX; ty = ev.clientY;
      const t = ev.target.closest && ev.target.closest('[data-cursor]'), a = ev.target.closest && ev.target.closest('a,button');
      const sz = t ? 88 : a ? 44 : 14;
      dot.style.width = dot.style.height = sz + 'px'; dot.style.margin = -sz / 2 + 'px 0 0 ' + -sz / 2 + 'px';
      label.textContent = t ? t.dataset.cursor : ''; label.style.opacity = t ? 1 : 0;
      const m = q('[data-magnet]');
      if (m) { const b = m.getBoundingClientRect(), dx = ev.clientX - (b.left + b.width / 2), dy = ev.clientY - (b.top + b.height / 2); m.style.transform = Math.hypot(dx, dy) < b.width ? `translate(${dx * .3}px,${dy * .3}px)` : 'none'; }
    };
    addEventListener('mousemove', this.onMove);
  }
  componentWillUnmount() { this.sphereCleanup && this.sphereCleanup(); this.lensCleanup && this.lensCleanup(); this.trailCleanup && this.trailCleanup(); this.mnCleanup && this.mnCleanup(); clearTimeout(this.vtimer); removeEventListener('pointerdown', this.vkick); cancelAnimationFrame(this.raf); clearTimeout(this.t1); this.io && this.io.disconnect(); removeEventListener('mousemove', this.onMove); }
  renderVals() {
    return {
      accent: this.props.accent ?? '#BFDC04',
      work: [
        { client: 'Presbyterian', title: 'A Unified Digital Experience For Better Care Access', tag: 'Oct 2025', img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/10/case-study-Presbyterian-img1.jpg', url: 'https://www.hgsinteractive.com/portfolio/a-unified-digital-experience-for-better-care-access/' },
        { client: 'Banfield', title: 'Optimising Wellness: Evangelising Banfield’s Customer-Focused Website Experience', tag: 'Oct 2025', img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/10/case-studybanfield-img1.jpg', url: 'https://www.hgsinteractive.com/portfolio/optimising-wellness-evangelising-banfields-customer-focused-website-experience/' },
        { client: 'Fortune 10 Retailer', title: 'Social As A Growth Channel: A Fortune 10 Retailer’s Listening-Led Operation', tag: 'Sep 2025', img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/09/case-study-walmart-img1.jpg', url: 'https://www.hgsinteractive.com/portfolio/social-as-a-growth-channel-a-fortune-10-retailers-listening-led-operation/' },
        { client: 'Fortune 100 Retailer', title: 'Propelling A Membership-Based Retail Giant To New Heights Of Brand Love & Engagement', tag: 'Sep 2025', img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/08/case-study-retail-img1.jpg', url: 'https://www.hgsinteractive.com/portfolio/fortune-100-retail-brand/' },
        { client: 'F&B Giant', title: 'Transformed F&B Giant’s Digital Presence And Brand Perception', tag: 'Sep 2025', img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/08/case-study-qsr-img3.jpg', url: 'https://www.hgsinteractive.com/portfolio/fb-giants/' }
      ],
      solutions: [
        { n: '01', kicker: 'PERFORMANCE MARKETING', img: 'assets/solution-alchemy-02.jpg', url: 'Alchemy.dc.html', name: 'Alchemy', desc: 'Self-optimizing bidding, budget allocation and creative tuned continuously to incremental margin. Trained on 3B+ performance data points.', tags: ['Product design', 'Engineering', 'Design systems'], shot: 'product imagery', bg: '#f2f0eb', fg: '#0b1626', top: 'calc(12vh + 0px)' },
        { n: '02', kicker: 'SEARCH VISIBILITY', img: 'assets/solution-visibleai-02.webp', url: 'VisibleAI.dc.html', name: 'VisibleAI', desc: 'Purpose-built SEO + GEO engine winning discoverability across classic search and AI answer engines like ChatGPT, Perplexity, Gemini and Google.', tags: ['Strategy', 'Identity', 'Motion'], shot: 'brand imagery', bg: this.props.accent ?? '#BFDC04', fg: '#0b1626', top: 'calc(12vh + 16px)' },
        { n: '03', kicker: 'SOCIAL ENGAGEMENT', img: 'assets/solution-evosense.webp', url: 'Evosense.dc.html', name: 'Evosense', desc: 'Next-gen social AI that reads audience signals live and adapts community response and brand engagement across 200+ languages.', tags: ['Headless', 'CRO', 'Loyalty'], shot: 'commerce imagery', bg: '#d9d4ca', fg: '#0b1626', top: 'calc(12vh + 32px)' },
        { n: '04', kicker: 'CREATIVE ASSET GENERATION', img: 'assets/solution-studioai.webp', url: 'StudioAI.dc.html', name: 'StudioAI', desc: 'Generative creative produced and versioned at scale, under expert direction and brand governance. Brief to launch in seconds.', tags: ['AI features', 'Analytics', 'Personalisation'], shot: 'data / AI imagery', bg: '#13233a', fg: '#f2f0eb', top: 'calc(12vh + 48px)' }
      ],
      caps: [
        ['Marketing Strategy', 'Transforming vision into actionable plans rooted in customer understanding.'],
        ['Insights & Measurement', 'Turning data into intelligence to inform every decision.'],
        ['Content & Creative', 'Designing experiences and stories that resonate with your audience.'],
        ['Experience Engineering', 'Building digital platforms that engage customers, partners and employees.'],
        ['Social Engagement', 'Driving conversations and protecting brand reputation across channels.'],
        ['Performance Marketing', 'Accelerating growth through data-driven marketing execution.'],
        ['Marketing Operations', 'Enabling seamless marketing execution and measurement at scale.'],
        ['Commerce', 'Creating and optimizing digital commerce ecosystems across channels.']
      ].map(([name, desc], i) => ({ name, desc, url: ['Marketing Strategy','Data Insights','Creative Content','Digital Experiences','Social Engagement','Performance Marketing','Marketing Operations','Commerce'][i] + '.dc.html', n: String(i + 1).padStart(2, '0'), img: `assets/cap-${i + 1}.png` })),
      services: [
        { n: '01', name: 'Strategy', desc: 'Research, positioning and product vision.' },
        { n: '02', name: 'Brand', desc: 'Identity systems that flex across every touchpoint.' },
        { n: '03', name: 'Product', desc: 'Web and mobile experiences, designed and built.' },
        { n: '04', name: 'Growth', desc: 'Data, content and optimisation after launch.' }
      ],
      clients: (() => { const L = [['NewYork-Presbyterian','newyork-logo-1'],['Banfield Pet Hospital','banfield-logo'],['Aramark','aramark-logo-n'],['Gulf','gulf-oil-logo-n'],['Dunkin’','dunkin-logo'],['Sika','sika-logo-n'],['Berger Paints','berger-logo-n'],['Ashok Leyland','ashok-leyland-logo-n'],['Switch','switch-logo-n'],['Mahindra Accelo','mahindra-accelo-logo-n']].map(([name, f]) => ({ name, img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/09/' + f + '.png' })); return L.concat(L); })(),
      news: [
        { kind: 'Social Engagement', date: 'Jan 2026', title: 'Why Social is Now Retail’s Biggest Growth Engine', img: 'https://www.hgsinteractive.com/wp-content/uploads/2026/01/why-social-thumb.jpg', url: 'https://www.hgsinteractive.com/why-social-is-now-retails-biggest-growth-engine/' },
        { kind: 'Performance Marketing', date: 'Jan 2026', title: 'Top Social Media Trends Businesses Cannot Ignore in 2026', img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/09/enterprise-social-trend-thumb.jpg', url: 'https://www.hgsinteractive.com/top-10-social-media-trends-enterprises-must-harness-in-2026/' },
        { kind: 'Strategy', date: 'Jan 2026', title: 'Uncovering Business Insights on Social Through Deep Listening', img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/09/uncovering-business-thumb-1.jpg', url: 'https://www.hgsinteractive.com/uncovering-business-insights-on-social-through-deep-listening/' }
      ]
    };
  }
}

DC.mount(Component);
})();
