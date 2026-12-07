/*
 * HGS Interactive site runtime.
 *
 * Pages are pre-rendered static HTML. Each page script defines a `Component`
 * (the page's behaviour: animations, scroll effects, and for interactive pages
 * the data that drives filters, forms and clocks) and calls DC.mount(Component).
 *
 * On interactive pages the HTML carries a #dc-bindings JSON block listing every
 * attribute / text / visibility that depends on component state. setState()
 * recomputes renderVals() and patches only the values that changed since the
 * last render, so DOM changes made by the animation code are left alone.
 */
(() => {
  const IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*/;
  const NUMBER_RE = /^-?\d+(\.\d+)?$/;
  const PAGES = {"Home v2.dc.html":"index.html","About Us.dc.html":"about.html","Work.dc.html":"work.html","Contact.dc.html":"contact.html","AI Intelligence.dc.html":"index.html#solutions","Alchemy.dc.html":"digital-marketing/alchemy.html","VisibleAI.dc.html":"digital-marketing/visibleai.html","Evosense.dc.html":"social-engagement/evosense.html","StudioAI.dc.html":"marketing-ops/studioai.html","Marketing Strategy.dc.html":"digital-marketing.html","Data Insights.dc.html":"digital-marketing.html","Creative Content.dc.html":"marketing-ops.html","Digital Experiences.dc.html":"contact.html","Social Engagement.dc.html":"social-engagement.html","Performance Marketing.dc.html":"digital-marketing.html","Marketing Operations.dc.html":"marketing-ops.html","Commerce.dc.html":"contact.html"};

  // ---- expression resolution (same rules as the design templates) ----
  function resolve(vals, src) {
    const expr = String(src).trim();
    if (!expr) return undefined;
    if (expr[0] === '(' && expr[expr.length - 1] === ')' && wrapsWhole(expr)) return resolve(vals, expr.slice(1, -1));
    const eq = topLevelEquality(expr);
    if (eq) {
      const l = resolve(vals, expr.slice(0, eq.index)), r = resolve(vals, expr.slice(eq.index + eq.op.length));
      return eq.op === '===' ? l === r : eq.op === '!==' ? l !== r : eq.op === '==' ? l == r : l != r;
    }
    if (expr[0] === '!') return !resolve(vals, expr.slice(1));
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null') return null;
    if (expr === 'undefined') return undefined;
    if (NUMBER_RE.test(expr)) return Number(expr);
    if (expr.length >= 2 && (expr[0] === '"' || expr[0] === "'") && expr[expr.length - 1] === expr[0]) return expr.slice(1, -1);
    return resolvePath(vals, expr);
  }
  function wrapsWhole(expr) {
    let d = 0;
    for (let i = 0; i < expr.length - 1; i++) {
      if (expr[i] === '(') d++;
      else if (expr[i] === ')' && --d === 0) return false;
    }
    return true;
  }
  function topLevelEquality(expr) {
    let d = 0;
    for (let i = 0; i < expr.length; i++) {
      const c = expr[i];
      if (c === '[' || c === '(') d++;
      else if (c === ']' || c === ')') d--;
      else if (d === 0 && (c === '=' || c === '!') && expr[i + 1] === '=') {
        if (i > 0 && (expr[i - 1] === '=' || expr[i - 1] === '!')) continue;
        if (!expr.slice(0, i).trim()) continue;
        return { index: i, op: expr[i + 2] === '=' ? c + '==' : c + '=' };
      }
    }
    return null;
  }
  function resolvePath(vals, expr) {
    const head = expr.match(IDENT_RE);
    if (!head) return undefined;
    let cur = vals == null ? undefined : vals[head[0]], i = head[0].length;
    while (i < expr.length) {
      if (expr[i] === '.') {
        const m = expr.slice(i + 1).match(IDENT_RE) || expr.slice(i + 1).match(/^\d+/);
        if (!m) return undefined;
        cur = cur == null ? undefined : cur[m[0]];
        i += 1 + m[0].length;
      } else if (expr[i] === '[') {
        let d = 1, j = i + 1;
        while (j < expr.length && d > 0) { if (expr[j] === '[') d++; else if (expr[j] === ']' && --d === 0) break; j++; }
        if (d !== 0) return undefined;
        cur = cur == null ? undefined : cur[resolve(vals, expr.slice(i + 1, j))];
        i = j + 1;
      } else return undefined;
    }
    return cur;
  }
  function interp(raw, vals) {
    const whole = raw.match(/^\s*\{\{([\s\S]+?)\}\}\s*$/);
    if (whole) return resolve(vals, whole[1]);
    return raw.split(/\{\{([\s\S]+?)\}\}/g).map((s, i) => i & 1 ? resolve(vals, s) ?? '' : s).join('');
  }

  // Design files linked to each other as "Page Name.dc.html"; map them to site paths.
  function url(v) {
    if (typeof v !== 'string') return v;
    const m = v.match(/^([^#?]*\.dc\.html)(.*)$/);
    if (!m || !(m[1] in PAGES)) return v;
    return PAGES[m[1]] + (m[2] || '');
  }

  function styleObj(css) {
    const o = {};
    for (const decl of String(css || '').split(';')) {
      const i = decl.indexOf(':');
      if (i > 0) o[decl.slice(0, i).trim()] = decl.slice(i + 1).trim();
    }
    return o;
  }

  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(update, cb) {
      const patch = typeof update === 'function' ? update(this.state, this.props) : update;
      this.state = { ...this.state, ...(patch || {}) };
      this.__render && this.__render();
      cb && cb();
    }
    forceUpdate() { this.__render && this.__render(); }
    componentDidMount() {}
    componentWillUnmount() {}
    renderVals() { return {}; }
  }

  function readJSON(id) {
    const el = document.getElementById(id);
    return el ? JSON.parse(el.textContent) : null;
  }

  function mount(Component) {
    const props = readJSON('dc-props') || {};
    const logic = new Component(props);
    const data = readJSON('dc-bindings');
    if (data) hydrate(logic, props, data);
    logic.componentDidMount();
    addEventListener('pagehide', () => logic.componentWillUnmount());
  }

  function hydrate(logic, props, { chains, bindings }) {
    const nodes = new Map();
    for (const el of document.querySelectorAll('[data-dc]')) nodes.set(el.dataset.dc, el);
    let vals = {};

    // Scope for a binding: walk its loop chain from the page values down to the item.
    function scope(ci) {
      let s = vals, present = true;
      for (const [listExpr, as, i] of ci == null ? [] : chains[ci]) {
        const list = resolve(s, listExpr);
        const item = Array.isArray(list) ? list[i] : undefined;
        if (!Array.isArray(list) || i >= list.length) present = false;
        s = { ...s, [as]: item, $index: i };
      }
      return { s, present };
    }

    function setAttr(el, name, v) {
      if (name === 'value' && 'value' in el) { if (el.value !== String(v ?? '')) el.value = v ?? ''; return; }
      if (name === 'checked' && 'checked' in el) { el.checked = !!v; return; }
      if (v === false || v == null) el.removeAttribute(name);
      else el.setAttribute(name, v === true ? '' : url(String(v)));
    }

    function render() {
      vals = { ...props, ...logic.renderVals() };
      const off = new Map();
      for (const b of bindings) {
        const el = nodes.get(b.k);
        if (!el) continue;
        const { s, present } = scope(b.c);
        if (b.t === 'iter' || b.t === 'if') {
          const hide = b.t === 'iter' ? !present : !resolve(s, b.x);
          off.set(el, off.get(el) || hide);
          continue;
        }
        if (b.t === 'ev') continue;
        const v = b.t === 'text' ? resolve(s, b.x) : interp(b.x, s);
        if (b.t === 'style') {
          const next = styleObj(v), prev = styleObj(b.v);
          for (const p in prev) if (!(p in next)) el.style.removeProperty(p);
          for (const p in next) if (next[p] !== prev[p]) el.style.setProperty(p, next[p]);
        } else if (v === b.v) {
          continue;
        } else if (b.t === 'text') {
          el.textContent = v == null || typeof v === 'boolean' ? '' : String(v);
        } else {
          setAttr(el, b.n, v);
        }
        b.v = v;
      }
      off.forEach((hide, el) => hide ? el.setAttribute('data-dc-off', '') : el.removeAttribute('data-dc-off'));
    }

    for (const b of bindings) {
      if (b.t !== 'ev') continue;
      const el = nodes.get(b.k);
      el && el.addEventListener(b.n, e => {
        const fn = resolve(scope(b.c).s, b.x);
        if (typeof fn === 'function') fn(e);
      });
    }

    let queued = false;
    logic.__render = () => {
      if (queued) return;
      queued = true;
      queueMicrotask(() => { queued = false; render(); });
    };
    // First render syncs the pre-rendered HTML with this visitor's state
    // (screen width, current time) before the page logic starts.
    render();
  }

  window.DCLogic = DCLogic;
  window.DC = { mount, resolve, url };
})();
