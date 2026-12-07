/*
 * Home hero background: WebGL fluid simulation (stable-fluids solver, after
 * Jos Stam's method as popularised by WebGL-Fluid-Simulation).
 *
 * Renders into <canvas data-fluid>. Ink follows the visitor's pointer over the
 * hero; when nobody is steering, an automatic cursor orbits the centre.
 * Exposes window.HGSFluid.burst() so the page intro can fire the load burst
 * once the loader has cleared (it also fires on its own as a fallback).
 */
(() => {
  const canvas = document.querySelector('[data-fluid]');
  if (!canvas) return;

  const config = {
    SIM_RESOLUTION: 200,
    DYE_RESOLUTION: 512,
    DENSITY_DISSIPATION: 0.958,
    VELOCITY_DISSIPATION: 0.96,
    PRESSURE_DISSIPATION: 0.8,
    PRESSURE_ITERATIONS: 20,
    CURL: 42,
    SPLAT_RADIUS: 0.22,
    SPLAT_FORCE: 6000,
    SHADING: true,
    COLORFUL: true,
    COLOR_UPDATE_SPEED: 10,
    BLOOM: false,
    BACK_COLOR: { r: 4, g: 5, b: 12 },
    // load burst: one big radial burst from the centre
    BURST_CORE_RADIUS: 5,   // × SPLAT_RADIUS for the central bloom
    BURST_CORE_INTENSITY: 9,// navy cloud at the centre, behind the headline
    BURST_RING_SPLATS: 10,  // lime splats fired outward together, forming one burst
    BURST_RING_RADIUS: 1.8, // × SPLAT_RADIUS for each ring splat
    BURST_RING_OFFSET: 0.16,// uv distance of the ring from the centre
    BURST_FORCE: 2600,
    BURST_INTENSITY: 3.2,   // dye multiplier for the lime ring (kept moderate so white text stays readable)
    // pointer trail (real mouse and the auto-cursor)
    TRAIL_RADIUS_SCALE: 2.4,
    TRAIL_FORCE_SCALE: 1.4,
    // auto-cursor
    ORBIT_RADIUS: 300,
    ORBIT_SPEED: 0.026,   // rad / frame
    ORBIT_START_DELAY: 700,
    USER_IDLE_RESUME: 2500, // ms after the last real pointer move before the orbit resumes
    // ink colours (brand navy + lime)
    INK_COLORS: ['#041a3a', '#bfdc04'],
    // Per-ink strength. The navy is barely lighter than the background, so it needs
    // more dye to read; the hue is unchanged.
    INK_GAIN: [1.8, 1],
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const host = canvas.parentElement;

  // ---------- context ----------
  const ctxParams = { alpha: false, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false };
  let gl = canvas.getContext('webgl2', ctxParams);
  const isWebGL2 = !!gl;
  if (!gl) gl = canvas.getContext('webgl', ctxParams) || canvas.getContext('experimental-webgl', ctxParams);
  if (!gl) { canvas.style.display = 'none'; return; }

  let halfFloatType, supportLinearFiltering;
  if (isWebGL2) {
    gl.getExtension('EXT_color_buffer_float');
    halfFloatType = gl.HALF_FLOAT;
    supportLinearFiltering = true;
  } else {
    const hf = gl.getExtension('OES_texture_half_float');
    if (!hf) { canvas.style.display = 'none'; return; }
    halfFloatType = hf.HALF_FLOAT_OES;
    supportLinearFiltering = !!gl.getExtension('OES_texture_half_float_linear');
  }
  gl.clearColor(0, 0, 0, 1);

  function renderable(internalFormat, format, type) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.deleteFramebuffer(fbo); gl.deleteTexture(tex);
    return ok;
  }
  function format(internalFormat, fmt) {
    if (renderable(internalFormat, fmt, halfFloatType)) return { internalFormat, format: fmt };
    if (!isWebGL2) return null;
    if (internalFormat === gl.R16F) return format(gl.RG16F, gl.RG);
    if (internalFormat === gl.RG16F) return format(gl.RGBA16F, gl.RGBA);
    return null;
  }
  const fmtRGBA = isWebGL2 ? format(gl.RGBA16F, gl.RGBA) : format(gl.RGBA, gl.RGBA);
  const fmtRG = isWebGL2 ? format(gl.RG16F, gl.RG) : fmtRGBA;
  const fmtR = isWebGL2 ? format(gl.R16F, gl.RED) : fmtRGBA;
  if (!fmtRGBA || !fmtRG || !fmtR) { canvas.style.display = 'none'; return; }

  // ---------- shaders ----------
  const baseVS = `precision highp float;
attribute vec2 aPosition;
varying vec2 vUv, vL, vR, vT, vB;
uniform vec2 texelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0); vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y); vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;
  const head = `precision highp float; precision highp sampler2D;
varying vec2 vUv, vL, vR, vT, vB;
`;
  const FS = {
    clear: `uniform sampler2D uTexture; uniform float value;
void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`,
    splat: `uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
void main () {
  vec2 p = vUv - point; p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + splat, 1.0);
}`,
    advection: `uniform sampler2D uVelocity, uSource; uniform vec2 texelSize, dyeTexelSize; uniform float dt, dissipation;
vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
  vec2 st = uv / tsize - 0.5; vec2 iuv = floor(st); vec2 fuv = fract(st);
  vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
  vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
  vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
  vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
  return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
}
void main () {
#ifdef MANUAL_FILTERING
  vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
  vec4 result = bilerp(uSource, coord, dyeTexelSize);
#else
  vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
  vec4 result = texture2D(uSource, coord);
#endif
  // dissipation is a decay rate (per second), so fading is frame-rate independent
  gl_FragColor = vec4(result.rgb / (1.0 + dissipation * dt), 1.0);
}`,
    divergence: `uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).x, R = texture2D(uVelocity, vR).x;
  float T = texture2D(uVelocity, vT).y, B = texture2D(uVelocity, vB).y;
  vec2 C = texture2D(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x; if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y; if (vB.y < 0.0) B = -C.y;
  gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,
    curl: `uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).y, R = texture2D(uVelocity, vR).y;
  float T = texture2D(uVelocity, vT).x, B = texture2D(uVelocity, vB).x;
  gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,
    vorticity: `uniform sampler2D uVelocity, uCurl; uniform float curl, dt;
void main () {
  float L = texture2D(uCurl, vL).x, R = texture2D(uCurl, vR).x;
  float T = texture2D(uCurl, vT).x, B = texture2D(uCurl, vB).x, C = texture2D(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001; force *= curl * C; force.y *= -1.0;
  vec2 vel = texture2D(uVelocity, vUv).xy + force * dt;
  gl_FragColor = vec4(clamp(vel, -1000.0, 1000.0), 0.0, 1.0);
}`,
    pressure: `uniform sampler2D uPressure, uDivergence;
void main () {
  float L = texture2D(uPressure, vL).x, R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x, B = texture2D(uPressure, vB).x;
  float div = texture2D(uDivergence, vUv).x;
  gl_FragColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
}`,
    gradient: `uniform sampler2D uPressure, uVelocity;
void main () {
  float L = texture2D(uPressure, vL).x, R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x, B = texture2D(uPressure, vB).x;
  vec2 vel = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
  gl_FragColor = vec4(vel, 0.0, 1.0);
}`,
    display: `uniform sampler2D uTexture; uniform vec2 texelSize; uniform vec3 backColor;
void main () {
  vec3 c = texture2D(uTexture, vUv).rgb;
#ifdef SHADING
  vec3 lc = texture2D(uTexture, vL).rgb, rc = texture2D(uTexture, vR).rgb;
  vec3 tc = texture2D(uTexture, vT).rgb, bc = texture2D(uTexture, vB).rgb;
  vec3 n = normalize(vec3(length(rc) - length(lc), length(tc) - length(bc), length(texelSize)));
  c *= clamp(dot(n, vec3(0.0, 0.0, 1.0)) + 0.7, 0.7, 1.0);
#endif
  // keep the hue when ink piles up: scale down instead of clipping towards white
  float m = max(c.r, max(c.g, c.b));
  if (m > 1.0) c /= m;
  float a = clamp(m, 0.0, 1.0);
  gl_FragColor = vec4(c + backColor * (1.0 - a), 1.0);
}`,
  };

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const vs = compile(gl.VERTEX_SHADER, baseVS);
  function program(fsBody, defines = []) {
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, defines.map(d => '#define ' + d + '\n').join('') + head + fsBody));
    gl.bindAttribLocation(p, 0, 'aPosition');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    return { bind: () => gl.useProgram(p), u };
  }
  let P;
  try {
    P = {
      clear: program(FS.clear),
      splat: program(FS.splat),
      advection: program(FS.advection, supportLinearFiltering ? [] : ['MANUAL_FILTERING']),
      divergence: program(FS.divergence),
      curl: program(FS.curl),
      vorticity: program(FS.vorticity),
      pressure: program(FS.pressure),
      gradient: program(FS.gradient),
      display: program(FS.display, config.SHADING ? ['SHADING'] : []),
    };
  } catch (err) { console.warn('Fluid hero disabled:', err); canvas.style.display = 'none'; return; }

  // full-screen quad
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);
  function blit(target) {
    if (target) { gl.viewport(0, 0, target.width, target.height); gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo); }
    else { gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  // ---------- framebuffers ----------
  function fbo(w, h, f, filter) {
    gl.activeTexture(gl.TEXTURE0);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, f.internalFormat, w, h, 0, f.format, halfFloatType, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
    return { texture, fbo: fb, width: w, height: h, tx: 1 / w, ty: 1 / h,
      attach(id) { gl.activeTexture(gl.TEXTURE0 + id); gl.bindTexture(gl.TEXTURE_2D, texture); return id; },
      dispose() { gl.deleteTexture(texture); gl.deleteFramebuffer(fb); } };
  }
  function doubleFbo(w, h, f, filter) {
    let a = fbo(w, h, f, filter), b = fbo(w, h, f, filter);
    return { width: w, height: h, tx: 1 / w, ty: 1 / h,
      get read() { return a; }, get write() { return b; },
      swap() { const t = a; a = b; b = t; },
      dispose() { a.dispose(); b.dispose(); } };
  }
  function resolution(res) {
    let aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
    if (aspect < 1) aspect = 1 / aspect;
    const lo = Math.round(res), hi = Math.round(res * aspect);
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? { w: hi, h: lo } : { w: lo, h: hi };
  }
  let dye, velocity, divergence, curl, pressure;
  function initFramebuffers() {
    [dye, velocity, divergence, curl, pressure].forEach(f => f && f.dispose());
    const sim = resolution(config.SIM_RESOLUTION), dr = resolution(config.DYE_RESOLUTION);
    const filter = supportLinearFiltering ? gl.LINEAR : gl.NEAREST;
    gl.disable(gl.BLEND);
    dye = doubleFbo(dr.w, dr.h, fmtRGBA, filter);
    velocity = doubleFbo(sim.w, sim.h, fmtRG, filter);
    divergence = fbo(sim.w, sim.h, fmtR, gl.NEAREST);
    curl = fbo(sim.w, sim.h, fmtR, gl.NEAREST);
    pressure = doubleFbo(sim.w, sim.h, fmtR, gl.NEAREST);
  }

  function resizeCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr)), h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width === w && canvas.height === h) return false;
    canvas.width = w; canvas.height = h;
    return true;
  }
  resizeCanvas();
  initFramebuffers();

  // ---------- simulation ----------
  function step(dt) {
    gl.disable(gl.BLEND);
    let p = P.curl; p.bind();
    gl.uniform2f(p.u.texelSize, velocity.tx, velocity.ty);
    gl.uniform1i(p.u.uVelocity, velocity.read.attach(0));
    blit(curl);

    p = P.vorticity; p.bind();
    gl.uniform2f(p.u.texelSize, velocity.tx, velocity.ty);
    gl.uniform1i(p.u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(p.u.uCurl, curl.attach(1));
    gl.uniform1f(p.u.curl, config.CURL);
    gl.uniform1f(p.u.dt, dt);
    blit(velocity.write); velocity.swap();

    p = P.divergence; p.bind();
    gl.uniform2f(p.u.texelSize, velocity.tx, velocity.ty);
    gl.uniform1i(p.u.uVelocity, velocity.read.attach(0));
    blit(divergence);

    p = P.clear; p.bind();
    gl.uniform1i(p.u.uTexture, pressure.read.attach(0));
    gl.uniform1f(p.u.value, config.PRESSURE_DISSIPATION);
    blit(pressure.write); pressure.swap();

    p = P.pressure; p.bind();
    gl.uniform2f(p.u.texelSize, velocity.tx, velocity.ty);
    gl.uniform1i(p.u.uDivergence, divergence.attach(0));
    for (let i = 0; i < config.PRESSURE_ITERATIONS; i++) {
      gl.uniform1i(p.u.uPressure, pressure.read.attach(1));
      blit(pressure.write); pressure.swap();
    }

    p = P.gradient; p.bind();
    gl.uniform2f(p.u.texelSize, velocity.tx, velocity.ty);
    gl.uniform1i(p.u.uPressure, pressure.read.attach(0));
    gl.uniform1i(p.u.uVelocity, velocity.read.attach(1));
    blit(velocity.write); velocity.swap();

    p = P.advection; p.bind();
    gl.uniform2f(p.u.texelSize, velocity.tx, velocity.ty);
    if (!supportLinearFiltering) gl.uniform2f(p.u.dyeTexelSize, velocity.tx, velocity.ty);
    const vId = velocity.read.attach(0);
    gl.uniform1i(p.u.uVelocity, vId);
    gl.uniform1i(p.u.uSource, vId);
    gl.uniform1f(p.u.dt, dt);
    gl.uniform1f(p.u.dissipation, config.VELOCITY_DISSIPATION);
    blit(velocity.write); velocity.swap();

    if (!supportLinearFiltering) gl.uniform2f(p.u.dyeTexelSize, dye.tx, dye.ty);
    gl.uniform1i(p.u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(p.u.uSource, dye.read.attach(1));
    gl.uniform1f(p.u.dissipation, config.DENSITY_DISSIPATION);
    blit(dye.write); dye.swap();
  }
  function render() {
    const p = P.display; p.bind();
    gl.uniform2f(p.u.texelSize, dye.tx, dye.ty);
    gl.uniform3f(p.u.backColor, config.BACK_COLOR.r / 255, config.BACK_COLOR.g / 255, config.BACK_COLOR.b / 255);
    gl.uniform1i(p.u.uTexture, dye.read.attach(0));
    blit(null);
  }

  // ---------- splats ----------
  const aspect = () => canvas.width / canvas.height;
  function splat(x, y, dx, dy, color, radiusScale = 1) {
    let p = P.splat; p.bind();
    let r = config.SPLAT_RADIUS * radiusScale / 100; if (aspect() > 1) r *= aspect();
    gl.uniform1i(p.u.uTarget, velocity.read.attach(0));
    gl.uniform1f(p.u.aspectRatio, aspect());
    gl.uniform2f(p.u.point, x, y);
    gl.uniform3f(p.u.color, dx, dy, 0);
    gl.uniform1f(p.u.radius, r);
    blit(velocity.write); velocity.swap();
    gl.uniform1i(p.u.uTarget, dye.read.attach(0));
    gl.uniform3f(p.u.color, color.r, color.g, color.b);
    blit(dye.write); dye.swap();
  }
  const INKS = config.INK_COLORS.map((hex, i) => {
    const n = parseInt(hex.slice(1), 16), k = (config.INK_GAIN && config.INK_GAIN[i]) || 1;
    return { r: (n >> 16 & 255) / 255 * k, g: (n >> 8 & 255) / 255 * k, b: (n & 255) / 255 * k };
  });
  let inkIndex = 0;
  // Alternate between the brand inks; 0.15 keeps a single trail splat from blowing out.
  function inkColor(i) {
    const c = INKS[i == null ? (inkIndex = (inkIndex + 1) % INKS.length) : i % INKS.length];
    return { r: c.r * 0.15, g: c.g * 0.15, b: c.b * 0.15 };
  }
  const boost = (c, k) => ({ r: c.r * k, g: c.g * k, b: c.b * k });
  // One big burst: a navy cloud at the centre with a ring of lime splats fired outward
  // through it at the same moment. Additive ink would blend overlapping navy and lime into
  // mint, so each colour gets its own role.
  function bigBurst() {
    const cx = 0.5, cy = 0.5, n = config.BURST_RING_SPLATS, a = aspect();
    splat(cx, cy, 0, 0, boost(inkColor(0), config.BURST_CORE_INTENSITY), config.BURST_CORE_RADIUS);
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2, ux = Math.cos(t), uy = Math.sin(t);
      const ox = config.BURST_RING_OFFSET * ux / (a > 1 ? a : 1), oy = config.BURST_RING_OFFSET * uy * (a < 1 ? a : 1);
      splat(cx + ox, cy + oy, ux * config.BURST_FORCE, uy * config.BURST_FORCE,
        boost(inkColor(1), config.BURST_INTENSITY), config.BURST_RING_RADIUS);
    }
  }

  // ---------- pointers ----------
  // A pointer works in CSS pixels relative to the canvas; splats use UV space.
  function makePointer() { return { x: 0, y: 0, px: 0, py: 0, down: false, moved: false, color: inkColor() }; }
  const user = makePointer(), auto = makePointer();
  function movePointer(ptr, cssX, cssY) {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    const x = cssX / w, y = 1 - cssY / h;
    if (!ptr.down) { ptr.px = x; ptr.py = y; ptr.x = x; ptr.y = y; ptr.down = true; return; }
    ptr.px = ptr.x; ptr.py = ptr.y; ptr.x = x; ptr.y = y;
    ptr.moved = Math.abs(ptr.x - ptr.px) > 0 || Math.abs(ptr.y - ptr.py) > 0;
  }
  function applyPointer(ptr) {
    if (!ptr.moved) return;
    ptr.moved = false;
    let dx = ptr.x - ptr.px, dy = ptr.y - ptr.py;
    const a = aspect(); if (a < 1) dx *= a; if (a > 1) dy /= a;
    const f = config.SPLAT_FORCE * config.TRAIL_FORCE_SCALE;
    splat(ptr.x, ptr.y, dx * f, dy * f, ptr.color, config.TRAIL_RADIUS_SCALE);
  }

  let lastUser = -Infinity;
  const onMove = (cx, cy) => {
    const r = canvas.getBoundingClientRect();
    if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return;
    // map through any CSS scale applied by the parallax effect
    movePointer(user, (cx - r.left) * canvas.clientWidth / r.width, (cy - r.top) * canvas.clientHeight / r.height);
    lastUser = performance.now();
    auto.down = false; // the orbit restarts cleanly from wherever it is when it resumes
  };
  host.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
  host.addEventListener('mouseleave', () => { user.down = false; });
  host.addEventListener('touchmove', e => { const t = e.touches[0]; if (t) onMove(t.clientX, t.clientY); }, { passive: true });
  host.addEventListener('touchend', () => { user.down = false; }, { passive: true });

  // ---------- load burst ----------
  let burstDone = false, burstAt = 0;
  function burst() {
    if (burstDone) return;
    burstDone = true; burstAt = performance.now();
    bigBurst();
  }
  window.HGSFluid = { burst, config };
  setTimeout(burst, 3200); // fallback if the page intro never calls burst()

  // ---------- loop ----------
  let visible = true, last = performance.now(), angle = 0, colorTimer = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(canvas);

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.016666);
    last = now;
    if (!visible || document.hidden) return;
    if (resizeCanvas()) initFramebuffers();

    if (config.COLORFUL) {
      colorTimer += dt * config.COLOR_UPDATE_SPEED;
      if (colorTimer >= 1) { colorTimer %= 1; user.color = inkColor(); auto.color = inkColor(); }
    }

    // automatic cursor: orbit the centre while nobody is steering
    const idle = now - lastUser > config.USER_IDLE_RESUME;
    if (!reduce && burstDone && now - burstAt > config.ORBIT_START_DELAY && idle) {
      angle += config.ORBIT_SPEED;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const fit = Math.min(1, (Math.min(w, h) * 0.42) / config.ORBIT_RADIUS); // keep the orbit on small screens
      const r = config.ORBIT_RADIUS * fit * (0.72 + 0.28 * Math.sin(angle * 0.37));
      movePointer(auto, w / 2 + Math.cos(angle) * r, h / 2 + Math.sin(angle) * r);
      applyPointer(auto);
    }
    applyPointer(user);

    step(dt);
    render();
  }
  requestAnimationFrame(frame);
})();
