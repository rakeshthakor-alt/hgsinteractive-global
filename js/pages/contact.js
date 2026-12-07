// Page behaviour for: contact.html
(() => {
class Component extends DCLogic {
  state = { now: Date.now(), act: 0, cat: 'All', view: 'list', hov: null, f: { name: '', email: '', company: '', phone: '', msg: '' }, picks: [], sent: false, err: '', narrow: matchMedia('(max-width: 900px)').matches };
  componentDidMount() {
    this.pmq = matchMedia('(max-width: 900px)'); this.onPmq = () => this.setState({ narrow: this.pmq.matches }); this.pmq.addEventListener('change', this.onPmq);
    this.onPscroll = () => { const w = document.querySelector('[data-pwrap]'); if (!w || this.state.narrow) return; const rc = w.getBoundingClientRect(), k = Math.max(0, Math.min(.999, -rc.top / Math.max(1, rc.height - innerHeight))), a = Math.floor(k * 3); if (a !== this.state.act) this.setState({ act: a }); }; addEventListener('scroll', this.onPscroll, { passive: true });
    this.onLead = () => { const vh = innerHeight, sp = [-70, 50, -40, 80], cl = v => Math.max(0, Math.min(1, v)); document.querySelectorAll('[data-lead]').forEach((c, i) => { const rc = c.getBoundingClientRect(), col = i % 4, p = cl((vh - rc.top) / (vh + rc.height)), e = cl((vh * .98 - rc.top) / (vh * .4)), ez = 1 - Math.pow(1 - e, 3), mid = rc.top + rc.height * .35, f = 1 - cl(Math.abs(mid - vh / 2) / (vh * .32)); c.style.opacity = (.1 + .9 * ez).toFixed(3); c.style.transform = 'translateY(' + ((1 - ez) * 90 + (p - .5) * sp[col]).toFixed(1) + 'px) scale(' + (.86 + .14 * ez).toFixed(3) + ')'; const im = c.querySelector('[data-leadimg]'), rg = c.querySelector('[data-leadring]'); if (im) { im.style.filter = 'grayscale(' + (1 - f).toFixed(2) + ')'; im.style.transform = 'scale(' + (1 + f * .08).toFixed(3) + ')'; } if (rg) rg.style.boxShadow = '0 0 0 ' + (f * 6).toFixed(1) + 'px #BFDC04, 0 0 0 ' + (f * 14).toFixed(1) + 'px rgba(191,220,4,.15)'; }); };
    addEventListener('scroll', this.onLead, { passive: true });
    { let mx = innerWidth / 2, my = innerHeight / 2, px = mx, py = my; this.pvMove = e => { mx = e.clientX; my = e.clientY; }; addEventListener('mousemove', this.pvMove);
      const loop = () => { const el = document.querySelector('[data-preview]'); if (el) { const dx = mx - px; px += dx * .14; py += (my - py) * .14; el.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px) rotate(' + Math.max(-12, Math.min(12, dx * .08)).toFixed(2) + 'deg) scale(' + (this.state.hov ? 1 : .6) + ')'; }
        { { const cs = [...document.querySelectorAll('[data-wcard]')]; cs.forEach((c, i) => { const nx = cs[i + 1]; const dm = c.querySelector('[data-wdim]'); if (!nx) { c.style.transform = 'none'; if (dm) dm.style.opacity = 0; return; } const n2 = cs[i + 2], cr = c.getBoundingClientRect(); c.style.visibility = n2 && n2.getBoundingClientRect().top <= cr.top + 2 ? 'hidden' : 'visible'; const nr = nx.getBoundingClientRect(), cov = Math.max(0, Math.min(1, 1 - (nr.top - cr.top) / cr.height)); c.style.transform = 'scale(' + (1 - cov * .07).toFixed(4) + ')'; if (dm) dm.style.opacity = (cov * .6).toFixed(3); }); }
        document.querySelectorAll('[data-wimg]').forEach(im => { if (im.parentElement.style.visibility === 'hidden') return; const b = im.parentElement.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; const q = Math.max(0, Math.min(1, (innerHeight - b.top) / (innerHeight + b.height))); im.style.transform = 'translateY(' + ((q - .5) * 16).toFixed(1) + '%) scale(1.2)'; }); }
        { const off = scrollY > innerHeight * 1.1; if (off !== this._hoff) { this._hoff = off; document.querySelectorAll('[data-hcol]').forEach(c => { c.style.animationPlayState = off ? 'paused' : 'running'; c.parentElement.parentElement.style.visibility = off ? 'hidden' : 'visible'; }); } }
        this.pvRaf = requestAnimationFrame(loop); }; this.pvRaf = requestAnimationFrame(loop); } addEventListener('resize', this.onLead); setTimeout(this.onLead, 50);
    this.clock = setInterval(() => this.setState({ now: Date.now() }), 30000);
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
    const loader = q('[data-loader]'), ltxt = q('[data-loadtxt]');
    const intro = () => { qa('[data-heroimg]').forEach(e => e.style.transform = 'scale(1)'); qa('[data-line]').forEach(e => e.style.transform = 'translateY(0)'); qa('[data-fadein]').forEach(e => e.style.opacity = 1); };
    if (true) { intro(); }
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
    this.io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.style.opacity = 1; e.target.style.transform = 'none'; this.io.unobserve(e.target); e.target.querySelectorAll('[data-draw]').forEach(p => p.style.strokeDashoffset = 0); e.target.querySelectorAll('[data-iconwrap]').forEach(s => s.style.transform = 'none'); e.target.querySelectorAll('[data-count]').forEach(c => { const to = +c.dataset.count, t0 = performance.now(); const st = now => { const k = Math.min(1, (now - t0) / 1400); const dv = to * (1 - Math.pow(1 - k, 3)); c.textContent = to % 1 ? dv.toFixed(1) : Math.round(dv).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }); } }), { threshold: .15 });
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
      { const zs = qa('[data-zoom]'); if (zs.length) { const gr = zs[0].parentElement.getBoundingClientRect(), vh = innerHeight; zs.forEach((c, i) => { const p = clamp((vh * .95 - gr.top - i * vh * .14) / (vh * .45)), ez = 1 - Math.pow(1 - p, 3); c.style.transition = 'none'; c.style.transform = 'none'; c.style.translate = '0 ' + ((1 - ez) * vh * .4).toFixed(1) + 'px'; c.style.opacity = (.15 + .85 * ez).toFixed(3); }); } }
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
        c.style.transform = 'none';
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
      const wf = q('[data-wf]');
      if (wf) {
        const wl = q('[data-wfleft]'), two = wl.parentElement.getBoundingClientRect().width > wl.getBoundingClientRect().width * 1.5; wl.style.position = two ? 'sticky' : 'static';
        const cols = qa('[data-wfcol]'), split = cols.length > 1 && cols[1].getBoundingClientRect().left > cols[0].getBoundingClientRect().left + 10;
        const wr = wf.getBoundingClientRect(), pk = clamp((innerHeight - wr.top) / (wr.height + innerHeight));
        cols.forEach((c, i) => { c.style.transform = split ? 'translateY(' + ((i ? 1 : -1) * (pk - .5) * -innerHeight * .22 + (i ? innerHeight * .12 : 0)).toFixed(1) + 'px)' : 'none'; });
        const its = qa('[data-wfi]'), mid = innerHeight * .6; let act = 0;
        its.forEach(it => { const t = it.getBoundingClientRect().top; if (!it.dataset.in && t < innerHeight * .9) { it.dataset.in = 1; it.style.opacity = 1; it.style.transform = 'none'; } });
        const order = [...its].sort((x, y) => x.getBoundingClientRect().top - y.getBoundingClientRect().top);
        its.forEach(it => { const t = it.getBoundingClientRect().top, b = it.getBoundingClientRect().bottom, on = t < mid && b > innerHeight * .2, c = it.querySelector('[data-wfc]'); if (t < mid) act = Math.max(act, order.indexOf(it) + 1); it.style.boxShadow = on ? '0 20px 60px rgba(0,0,0,.35)' : 'none'; c.style.borderColor = on ? '#0b1626' : 'rgba(11,22,38,.25)'; c.style.color = on ? '#BFDC04' : '#0b1626'; c.style.background = on ? '#0b1626' : 'transparent'; });
        q('[data-wfn]').textContent = String(Math.max(1, act)).padStart(2, '0'); q('[data-wfbar]').style.width = Math.max(1, act) / its.length * 100 + '%';
      }
      { const hi = q('[data-heroimg]'); if (hi) { const hs2 = hi.parentElement, vh = innerHeight, k2 = clamp(y / vh), amb = reduce ? 0 : Math.sin(performance.now() / 4000) * .025; if (y < vh * 1.2) { hi.style.translate = '0 ' + (y * .45).toFixed(1) + 'px'; hi.style.scale = String((1 + k2 * .14 + .03 + amb).toFixed(4)); [...hs2.children].forEach(c => { if (c !== hi && c.style.zIndex === '1') { c.style.translate = '0 ' + (y * .18).toFixed(1) + 'px'; c.style.opacity = c.dataset.fadein && c.style.opacity === '0' ? '0' : String((1 - k2 * 1.1).toFixed(3)); } }); } } }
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
  componentWillUnmount() { this.trailCleanup && this.trailCleanup(); this.mnCleanup && this.mnCleanup(); clearTimeout(this.vtimer); clearInterval(this.clock); this.pmq && this.pmq.removeEventListener('change', this.onPmq); removeEventListener('scroll', this.onPscroll); removeEventListener('scroll', this.onLead); removeEventListener('mousemove', this.pvMove); cancelAnimationFrame(this.pvRaf); removeEventListener('resize', this.onLead); removeEventListener('pointerdown', this.vkick); cancelAnimationFrame(this.raf); clearTimeout(this.t1); this.io && this.io.disconnect(); removeEventListener('mousemove', this.onMove); }
  renderVals() {
    return {
      accent: this.props.accent ?? '#BFDC04',
      ...(() => { const st = this.state, F = st.f, mk = k => e => { const v = e.target.value; this.setState(p => ({ f: { ...p.f, [k]: v }, err: '' })); };
        const opts = ['Digital Marketing','Social Engagement','Marketing Ops','Alchemy','VisibleAI','Evosense','StudioAI'];
        return { f: F, set_name: mk('name'), set_email: mk('email'), set_company: mk('company'), set_phone: mk('phone'), set_msg: mk('msg'), notSent: !st.sent, sent: st.sent, firstName: (F.name || 'there').split(' ')[0],
          note: st.err || 'By submitting, you agree to our privacy policy. We never share your details.', errColor: st.err ? '#ff8a7a' : 'inherit',
          interests: opts.map(name => { const on = st.picks.includes(name); return { name, on: () => this.setState(p => ({ picks: on ? p.picks.filter(x => x !== name) : [...p.picks, name] })), bg: on ? '#BFDC04' : 'transparent', fg: on ? '#0b1626' : '#f2f0eb', bd: on ? '#BFDC04' : 'rgba(242,240,235,.25)' }; }),
          submit: e => { e.preventDefault(); if (!F.name.trim() || !/^\S+@\S+\.\S+$/.test(F.email) || !F.msg.trim()) { this.setState({ err: 'Please add your name, a valid work email and a short message.' }); return; } this.setState({ sent: true }); },
          reset: () => this.setState({ sent: false, f: { name: '', email: '', company: '', phone: '', msg: '' }, picks: [] }),
          channels: [{ k: 'NEW BUSINESS', v: 'hello@hgsinteractive.com', href: 'mailto:hello@hgsinteractive.com' }, { k: 'CAREERS', v: 'Join our team', href: 'https://www.joinhgs.com/' }, { k: 'HGS GLOBAL', v: 'hgs.com', href: 'https://hgs.com/contact-us/' }],
          cities: ['New York', 'Chicago', 'Austin', 'London', 'Mumbai', 'Bengaluru'] }; })(),
      ...(() => { const W = [{"client":"Presbyterian","title":"A Unified Digital Experience For Better Care Access","short":"A unified digital experience for better care access.","date":"Oct 2025","cat":"Digital Experience","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/10/case-study-Presbyterian-img1.jpg","url":"https://www.hgsinteractive.com/portfolio/a-unified-digital-experience-for-better-care-access/"},{"client":"Banfield","title":"Optimising Wellness: Evangelising Banfield’s Customer-Focused Website Experience","short":"A customer-focused website experience that puts pet wellness first.","date":"Oct 2025","cat":"Digital Experience","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/10/case-studybanfield-img1.jpg","url":"https://www.hgsinteractive.com/portfolio/optimising-wellness-evangelising-banfields-customer-focused-website-experience/"},{"client":"Fortune 10 Retailer","title":"Social As A Growth Channel: A Fortune 10 Retailer’s Listening-Led Operation","short":"Turning social into a growth channel with a listening-led operation.","date":"Sep 2025","cat":"Social","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/09/case-study-walmart-img1.jpg","url":"https://www.hgsinteractive.com/portfolio/social-as-a-growth-channel-a-fortune-10-retailers-listening-led-operation/"},{"client":"Fortune 100 Retailer","title":"Propelling A Fortune 100 Membership-Based Retail Giant To New Heights Of Brand Love & Engagement","short":"New heights of brand love and engagement for a membership-based retail giant.","date":"Sep 2025","cat":"Social","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/08/case-study-retail-img1.jpg","url":"https://www.hgsinteractive.com/portfolio/fortune-100-retail-brand/"},{"client":"F&B Giant","title":"Transformed F&B Giant’s Digital Presence And Brand Perception","short":"Transforming digital presence and brand perception.","date":"Sep 2025","cat":"Creative","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/08/case-study-qsr-img3.jpg","url":"https://www.hgsinteractive.com/portfolio/fb-giants/"},{"client":"Gulf Oil","title":"Fueling A Seamless Global Web Presence For Gulf Oil","short":"Fueling a seamless global web presence.","date":"Sep 2025","cat":"Digital Experience","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/08/case-study-oil-img1.jpg","url":"https://www.hgsinteractive.com/portfolio/gulf-oil/"},{"client":"F&B Brand","title":"Empowering F&B Social Media With Automation","short":"Empowering social media with automation.","date":"Sep 2025","cat":"Social","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/09/case-study-starbucks-img1.jpg","url":"https://www.hgsinteractive.com/portfolio/empowering-fb-social-media-with-automation/"},{"client":"Automobile Giant","title":"Drove Brand Transformation For An Automobile Giant","short":"Driving a bold brand transformation.","date":"Sep 2025","cat":"Creative","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/08/service-case-study-automobile-4.jpg","url":"https://www.hgsinteractive.com/portfolio/automobile-giant/"},{"client":"Health Tech Leader","title":"Health Tech’s Engagement Evolution With AI-Infused Empathy","short":"Evolving engagement with AI-infused empathy.","date":"Sep 2025","cat":"Social","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/09/case-study-philips-img1.jpg","url":"https://www.hgsinteractive.com/portfolio/health-techs-engagement-evolution-with-ai-infused-empathy/"},{"client":"OTT Giant","title":"OTT Giant’s Social Media Triumph Powered By AI Innovation","short":"A social media triumph powered by AI innovation.","date":"Sep 2025","cat":"Social","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/09/case-study-jiohotstar-img1.jpg","url":"https://www.hgsinteractive.com/portfolio/ott-giants-social-media-triumph-powered-by-ai-innovation/"},{"client":"Berger Paints","title":"Celebrating 100 Years Of Berger Paints India With CGI Storytelling","short":"Celebrating 100 years with CGI storytelling.","date":"Sep 2025","cat":"Creative","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/09/case-study-berger-img1.jpg","url":"https://www.hgsinteractive.com/portfolio/celebrating-100-years-of-berger-paints-india-with-cgi-storytelling/"},{"client":"AutoEVmart","title":"How AutoEVmart Charged Up Leads and Cut CPL","short":"Charging up leads while cutting cost per lead.","date":"Aug 2025","cat":"Performance","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/08/aramark-banner-thumb.webp","url":"https://www.hgsinteractive.com/portfolio/autoevmart/"},{"client":"Berger Paints","title":"Berger Paints India Celebrates 10 Years of Priyo Pujo with a Digital-First Milestone","short":"Ten years of Priyo Pujo, marked with a digital-first milestone.","date":"Aug 2025","cat":"Creative","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/08/case-study-bergerpriyo-pujo-img1.jpg","url":"https://www.hgsinteractive.com/portfolio/berger-priyo-pujo/"},{"client":"Aramark","title":"Driving Engagement And ROI For Aramark Refreshments","short":"Driving engagement and ROI for Aramark Refreshments.","date":"Aug 2025","cat":"Performance","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/08/service-case-study-fb-img1.jpg","url":"https://www.hgsinteractive.com/portfolio/driving-engagement-and-roi-for-aramark-refreshments/"},{"client":"Gro","title":"Gro’s Journey to Trusted Tech in Logistics","short":"A journey to trusted tech in logistics.","date":"Aug 2025","cat":"Digital Experience","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/08/service-case-study-gro-img8.jpg","url":"https://www.hgsinteractive.com/portfolio/gro-digital-2/"},{"client":"OTT Leader","title":"Powered Up Customer Service With A CRM For An OTT Leader","short":"Powering up customer service with CRM.","date":"Aug 2025","cat":"Operations","img":"https://www.hgsinteractive.com/wp-content/uploads/2025/08/service-case-study-OTT-img1.jpg","url":"https://www.hgsinteractive.com/portfolio/powered-up-customer-service-with-a-crm-for-an-ott-leader/"}], st = this.state, cats = ['All', 'Digital Experience', 'Social', 'Creative', 'Performance', 'Operations'];
        const list = (st.cat === 'All' ? W : W.filter(w => w.cat === st.cat)).map((w, i) => ({ ...w, n: String(i + 1).padStart(2, '0'), enter: () => this.setState({ hov: w.img }) }));
        const rot = (k, o) => [...W.slice(o), ...W.slice(0, o)].filter((_, i) => i % 5 === k).concat([...W.slice(o), ...W.slice(0, o)].filter((_, i) => i % 5 === k));
        return { feat: W[0], colA: rot(0, 0).concat(rot(0, 0)), colB: rot(1, 3).concat(rot(1, 3)), colC: rot(2, 6).concat(rot(2, 6)), colD: rot(3, 9).concat(rot(3, 9)), colE: rot(4, 12).concat(rot(4, 12)),
          shown: list, isList: st.view === 'list', isGrid: st.view === 'grid', leave: () => this.setState({ hov: null }), pvOp: st.hov && st.view === 'list' ? 1 : 0, pvImg: st.hov || W[0].img,
          wgtc: st.narrow ? (matchMedia('(max-width: 600px)').matches ? '1fr' : 'repeat(2,minmax(0,1fr))') : 'repeat(3,minmax(0,1fr))', gridCols: (() => { const n = st.narrow ? (matchMedia('(max-width: 600px)').matches ? 1 : 2) : 3; return Array.from({ length: n }, (_, c) => ({ pt: n === 1 ? '0px' : ['0px', 'clamp(0px,10vw,180px)', 'clamp(0px,4vw,70px)'][c], items: list.filter((_, i) => i % n === c) })); })(), _gc: [0, 1, 2].map(c => ({ pt: ['0px', 'clamp(0px,10vw,180px)', 'clamp(0px,4vw,70px)'][c], items: list.filter((_, i) => i % 3 === c) })),
          views: [['list', 'List'], ['grid', 'Grid']].map(([k, label]) => ({ label, on: () => this.setState({ view: k, hov: null }), bg: st.view === k ? '#BFDC04' : 'transparent', fg: st.view === k ? '#0b1626' : '#f2f0eb' })),
          cats: cats.map(name => { const on = st.cat === name; return { name, count: String(name === 'All' ? W.length : W.filter(w => w.cat === name).length).padStart(2, '0'), on: () => this.setState({ cat: name }), bg: on ? '#0b1626' : 'transparent', fg: on ? '#BFDC04' : '#0b1626', bd: on ? '#0b1626' : 'rgba(11,22,38,.25)' }; }) }; })(),
      pillars: [
        { k: 'PURPOSE', w: 'Purpose', d: 'Make digital experiences more human, intelligent, and impactful.' },
        { k: 'VISION', w: 'Vision', d: 'Shape a world where every digital interaction is intuitive, adaptive, and meaningful.' },
        { k: 'APPROACH', w: 'Approach', d: 'Combine human insight, AI intelligence, and engineering excellence.' }
      ].map((p, i) => { const on = (this.state.act ?? 0) === i, st = this.state.narrow; return { ...p, n: '0' + (i + 1), on: () => this.state.act !== i && this.setState({ act: i }), flex: st ? '1 1 auto' : (on ? '2.4 1 0' : '1 1 0'), bg: on ? '#BFDC04' : '#11263f', fg: on ? '#0b1626' : '#f2f0eb', dot: on ? '#0b1626' : '#BFDC04', op: on || st ? 1 : 0, ty: on || st ? 0 : 24, rot: on ? 45 : 0, mh: on || st ? '240px' : '0px', gap: on || st ? 20 : 0, fs: on || st ? 'clamp(40px,4.4vw,76px)' : 'clamp(28px,2.6vw,44px)' }; }),
      pdir: this.state.narrow ? 'column' : 'row', pwrapH: this.state.narrow ? 'auto' : '280vh', pinnerH: this.state.narrow ? 'auto' : '100vh', pstick: this.state.narrow ? 'static' : 'sticky',
      stats: [
        { v: 50, s: '+', l: 'Years of operational heritage' },
        { v: 18, s: 'K', l: 'Employees worldwide' },
        { v: 30, s: '', l: 'Delivery centers in 10 countries' },
        { v: 1071, s: '', l: 'BPM, HRO and F&A clients' },
        { v: 750, s: '+', l: 'Digital transformation consultants' },
        { v: 55, s: '+', l: 'Technology partners' },
        { v: 4.5, s: 'B', l: 'Annual voice minutes' },
        { v: 325, s: 'M', l: 'Annual chat sessions' }
      ],
      platforms: [
        { name: 'Alchemy', kicker: 'PERFORMANCE MARKETING', img: 'assets/solution-alchemy-02.jpg', url: 'Alchemy.dc.html', desc: 'Self-optimizing bidding, budgets and creative tuned continuously to incremental margin.' },
        { name: 'VisibleAI', kicker: 'SEARCH VISIBILITY', img: 'assets/solution-visibleai-02.webp', url: 'VisibleAI.dc.html', desc: 'SEO and GEO engine winning discoverability across search and AI answer engines.' },
        { name: 'Evosense', kicker: 'SOCIAL ENGAGEMENT', img: 'assets/solution-evosense.webp', url: 'Evosense.dc.html', desc: 'Social AI that reads audience signals live and adapts engagement in 200+ languages.' },
        { name: 'StudioAI', kicker: 'CREATIVE GENERATION', img: 'assets/solution-studioai.webp', url: 'StudioAI.dc.html', desc: 'Generative creative produced at scale under expert direction and brand governance.' }
      ],
      offices: (() => { const f = tz => new Date(this.state.now).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }); const P = (lon, lat) => ({ x: +((lon + 180) / 360 * 100).toFixed(2), y: +((78 - lat) / 136 * 100).toFixed(2) }); const L = { r: 'left:20px;top:-62px', l: 'right:20px;top:-62px', rd: 'left:20px;top:4px', ld: 'right:20px;top:4px' }; return [
        { city: 'New York', region: 'NORTH AMERICA', tag: 'NA', role: 'Client strategy, Americas', tz: 'America/New_York', ...P(-74, 40.7), lp: 'r' },
        { city: 'Chicago', region: 'NORTH AMERICA', tag: 'NA', role: 'Performance and data', tz: 'America/Chicago', ...P(-87.6, 41.9), lp: 'l' },
        { city: 'Austin', region: 'NORTH AMERICA', tag: 'NA', role: 'Experience engineering', tz: 'America/Chicago', ...P(-97.7, 30.3), lp: 'ld' },
        { city: 'London', region: 'EUROPE', tag: 'EMEA', role: 'EMEA client partnerships', tz: 'Europe/London', ...P(-0.1, 51.5), lp: 'r' },
        { city: 'Mumbai', region: 'ASIA PACIFIC', tag: 'APAC', role: 'Creative and content studio', tz: 'Asia/Kolkata', ...P(72.9, 19.1), lp: 'l' },
        { city: 'Bengaluru', region: 'ASIA PACIFIC', tag: 'HQ', role: 'Global headquarters and AI engineering', tz: 'Asia/Kolkata', ...P(77.6, 13), lp: 'rd' }
      ].map((o, i) => ({ ...o, time: f(o.tz), lpos: L[o.lp], delay: (i * .4).toFixed(1), z: 10 + i })); })(),
      arcs: (() => { const pt = (lon, lat) => [(lon + 180) / 360 * 2000, (78 - lat) / 136 * 756]; const hq = pt(77.6, 13); return [[-74, 40.7], [-87.6, 41.9], [-97.7, 30.3], [-0.1, 51.5], [72.9, 19.1]].map(([lo, la]) => { const p = pt(lo, la), mx = (hq[0] + p[0]) / 2, my = (hq[1] + p[1]) / 2, d = Math.hypot(hq[0] - p[0], hq[1] - p[1]); return { d: 'M' + hq[0].toFixed(1) + ' ' + hq[1].toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + (my - d * .35).toFixed(1) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) }; }); })(),
      milestones: [
        { y: '1973', t: 'HGS is founded', d: 'The beginning of more than 50 years running customer experience programs for global enterprises.' },
        { y: 'Listed', t: 'Part of the Hinduja Group', d: 'Backed by a multi-billion-dollar global conglomerate and listed on India’s NSE and BSE.' },
        { y: '10+ yrs', t: 'AI in delivery', d: 'AI and machine learning have been part of how we deliver for over a decade.' },
        { y: '40%', t: 'Relationships that last', d: 'Client relationships of 10+ years contribute 40% of revenue.' },
        { y: '90 days', t: 'Realized AI', d: 'Right-sized AI solutions applied with precision and empathy, delivering measurable impact in 90 days or less.' },
        { y: '04', t: 'Proprietary AI platforms', d: 'Alchemy, VisibleAI, Evosense and StudioAI power intelligent marketing across every service.' }
      ],
      leaders: [{"name":"Sachin Karweer","role":"Business Head","img":"assets/leaders/sachin.jpg","w":"82%","ar":"1","pt":"clamp(0px,3vw,48px)"},{"name":"Sunil Bangera","role":"Head, UI UX & Tech","img":"assets/leaders/sunil.jpg","w":"100%","ar":"4/5","pt":"0"},{"name":"Trupthi Pillai","role":"Head, Social Listening","img":"assets/leaders/trupthi.jpg","w":"82%","ar":"1","pt":"clamp(0px,3vw,48px)"},{"name":"Santanu Das","role":"Head, Digital Strategy","img":"assets/leaders/santanu.jpg","w":"100%","ar":"4/5","pt":"0"},{"name":"Asavari Mate","role":"Head, Creative Services","img":"assets/leaders/asavari.jpg","w":"100%","ar":"4/5","pt":"0"},{"name":"Swathi Iyer","role":"Head, Brand & Creative Strategy","img":"assets/leaders/swathi.jpg","w":"82%","ar":"1","pt":"clamp(0px,3vw,48px)"},{"name":"Sagar Khavnekar","role":"Creative Director","img":"assets/leaders/sagar.jpg","w":"100%","ar":"4/5","pt":"0"},{"name":"Aritra Sikdar","role":"Digital Growth Lead","img":"assets/leaders/aritra.jpg","w":"82%","ar":"1","pt":"clamp(0px,3vw,48px)"}],
      work: [
        { client: 'Presbyterian', title: 'A Unified Digital Experience For Better Care Access', tag: 'Oct 2025', img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/10/case-study-Presbyterian-img1.jpg', url: 'https://www.hgsinteractive.com/portfolio/a-unified-digital-experience-for-better-care-access/' },
        { client: 'Banfield', title: 'Optimising Wellness: Evangelising Banfield’s Customer-Focused Website Experience', tag: 'Oct 2025', img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/10/case-studybanfield-img1.jpg', url: 'https://www.hgsinteractive.com/portfolio/optimising-wellness-evangelising-banfields-customer-focused-website-experience/' },
        { client: 'Fortune 10 Retailer', title: 'Social As A Growth Channel: A Fortune 10 Retailer’s Listening-Led Operation', tag: 'Sep 2025', img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/09/case-study-walmart-img1.jpg', url: 'https://www.hgsinteractive.com/portfolio/social-as-a-growth-channel-a-fortune-10-retailers-listening-led-operation/' },
        { client: 'Fortune 100 Retailer', title: 'Propelling A Membership-Based Retail Giant To New Heights Of Brand Love & Engagement', tag: 'Sep 2025', img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/08/case-study-retail-img1.jpg', url: 'https://www.hgsinteractive.com/portfolio/fortune-100-retail-brand/' },
        { client: 'F&B Giant', title: 'Transformed F&B Giant’s Digital Presence And Brand Perception', tag: 'Sep 2025', img: 'https://www.hgsinteractive.com/wp-content/uploads/2025/08/case-study-qsr-img3.jpg', url: 'https://www.hgsinteractive.com/portfolio/fb-giants/' }
      ],
      solutions: [
        { n: '01', kicker: 'PERFORMANCE MARKETING', img: 'assets/solution-alchemy-02.jpg', url: 'Alchemy.dc.html', name: 'Alchemy', desc: 'Self-optimizing bidding, budget allocation and creative tuned continuously to incremental margin. Trained on 3B+ performance data points.', tags: ['Product design', 'Engineering', 'Design systems'], shot: 'product imagery', bg: '#f2f0eb', fg: '#0b1626', top: 'calc(12vh + 0px)' },
        { n: '02', kicker: 'SEARCH VISIBILITY', img: 'assets/solution-visibleai-02.webp', url: '#', name: 'VisibleAI', desc: 'Purpose-built SEO + GEO engine winning discoverability across classic search and AI answer engines like ChatGPT, Perplexity, Gemini and Google.', tags: ['Strategy', 'Identity', 'Motion'], shot: 'brand imagery', bg: this.props.accent ?? '#BFDC04', fg: '#0b1626', top: 'calc(12vh + 16px)' },
        { n: '03', kicker: 'SOCIAL ENGAGEMENT', img: 'assets/solution-evosense.webp', url: '#', name: 'Evosense', desc: 'Next-gen social AI that reads audience signals live and adapts community response and brand engagement across 200+ languages.', tags: ['Headless', 'CRO', 'Loyalty'], shot: 'commerce imagery', bg: '#d9d4ca', fg: '#0b1626', top: 'calc(12vh + 32px)' },
        { n: '04', kicker: 'CREATIVE ASSET GENERATION', img: 'assets/solution-studioai.webp', url: '#', name: 'StudioAI', desc: 'Generative creative produced and versioned at scale, under expert direction and brand governance. Brief to launch in seconds.', tags: ['AI features', 'Analytics', 'Personalisation'], shot: 'data / AI imagery', bg: '#13233a', fg: '#f2f0eb', top: 'calc(12vh + 48px)' }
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
      ].map(([name, desc], i) => ({ name, desc, n: String(i + 1).padStart(2, '0'), url: ["Marketing Strategy.dc.html","Data Insights.dc.html","Creative Content.dc.html","Digital Experiences.dc.html","Social Engagement.dc.html","Performance Marketing.dc.html","Marketing Operations.dc.html","Commerce.dc.html"][i] })),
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
