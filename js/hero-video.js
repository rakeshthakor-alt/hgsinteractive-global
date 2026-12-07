/*
 * Home hero: background video that reacts to the pointer.
 *  - parallax: the video drifts gently against the pointer
 *  - spotlight: the area around the cursor shows the video at full brightness,
 *    the rest stays slightly dimmed (also keeps the headline readable)
 *  - speed: fast pointer movement speeds playback up, then it eases back to normal
 * Respects prefers-reduced-motion (video plays, no interaction effects).
 */
(() => {
  // [data-herovideo] is the wrapper that moves (parallax); the <video> inside it plays.
  const video = document.querySelector('[data-herovideo]');
  if (!video) return;
  const media = video.tagName === 'VIDEO' ? video : video.querySelector('video');
  const host = video.parentElement;
  const light = host.querySelector('[data-herolight]');

  // Keep the black patch over the stock watermark. The video is cropped to fill
  // the hero (object-fit: cover), so the watermark's on-screen spot depends on the
  // screen shape; position the patch from the video's actual displayed size.
  const patch = video.querySelector('[data-wmpatch]');
  const WM = { x: 0.27, y: 0.545, w: 0.44, h: 0.21 }; // patch box around the watermark, as fractions of the video frame
  function placePatch() {
    if (!patch || !media) return;
    const ew = video.clientWidth, eh = video.clientHeight;
    const vw = media.videoWidth || 898, vh = media.videoHeight || 506;
    const s = Math.max(ew / vw, eh / vh), cw = vw * s, ch = vh * s;
    const ox = (ew - cw) / 2, oy = (eh - ch) / 2;
    patch.style.left = (ox + WM.x * cw).toFixed(1) + 'px';
    patch.style.top = (oy + WM.y * ch).toFixed(1) + 'px';
    patch.style.width = (WM.w * cw).toFixed(1) + 'px';
    patch.style.height = (WM.h * ch).toFixed(1) + 'px';
    patch.style.filter = 'blur(' + Math.max(8, cw * 0.012).toFixed(1) + 'px)';
  }
  placePatch();
  if (media) media.addEventListener('loadedmetadata', placePatch);
  addEventListener('resize', placePatch);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !media) return;

  const cfg = {
    SHIFT: 22,          // max parallax travel in px (the video is oversized by 4% each side to hide edges)
    EASE: 0.06,         // parallax smoothing
    LIGHT_EASE: 0.12,   // spotlight smoothing
    MAX_RATE: 2.2,      // fastest playback while the pointer moves quickly
    RATE_GAIN: 0.06,    // how much pointer speed adds to playback
    RATE_DECAY: 0.94,   // how fast the boost fades once the pointer slows
  };

  let tx = 0, ty = 0, x = 0, y = 0;     // parallax target / current (-1..1)
  let tlx = 50, tly = 50, lx = 50, ly = 50; // spotlight target / current (%)
  let boost = 0, rate = 1, lastX = null, lastY = null, lastT = 0;

  function onMove(cx, cy) {
    const r = host.getBoundingClientRect();
    const nx = Math.min(1, Math.max(0, (cx - r.left) / r.width));
    const ny = Math.min(1, Math.max(0, (cy - r.top) / r.height));
    tx = (0.5 - nx) * 2; ty = (0.5 - ny) * 2;
    tlx = nx * 100; tly = ny * 100;
    const now = performance.now();
    if (lastX != null) {
      const v = Math.hypot(cx - lastX, cy - lastY) / Math.max(8, now - lastT); // px per ms
      boost = Math.min(1, boost + v * cfg.RATE_GAIN);
    }
    lastX = cx; lastY = cy; lastT = now;
  }
  function onLeave() { tx = ty = 0; tlx = tly = 50; lastX = null; }

  host.addEventListener('pointermove', e => onMove(e.clientX, e.clientY));
  host.addEventListener('pointerleave', onLeave);

  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(host);

  function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    x += (tx - x) * cfg.EASE; y += (ty - y) * cfg.EASE;
    video.style.transform = `translate3d(${(x * cfg.SHIFT).toFixed(2)}px,${(y * cfg.SHIFT).toFixed(2)}px,0)`;

    if (light) {
      lx += (tlx - lx) * cfg.LIGHT_EASE; ly += (tly - ly) * cfg.LIGHT_EASE;
      light.style.background = `radial-gradient(circle at ${lx.toFixed(2)}% ${ly.toFixed(2)}%,rgba(4,5,12,0) 0,rgba(4,5,12,.12) 16vmax,rgba(4,5,12,.55) 46vmax)`;
    }

    boost *= cfg.RATE_DECAY;
    const target = 1 + boost * (cfg.MAX_RATE - 1);
    rate += (target - rate) * 0.1;
    if (Math.abs(media.playbackRate - rate) > 0.02) media.playbackRate = rate;
  }
  requestAnimationFrame(frame);
})();
