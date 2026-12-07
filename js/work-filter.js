/*
 * Work page: industry tabs (All, Healthcare, Retail, ...) mirroring hgsinteractive.com/work.
 * Each tab shows its project count; clicking one shows only that industry's cards.
 * Hidden cards also drop data-wcard so the stacking animation in work.js skips them.
 */
(() => {
  const bar = document.querySelector('[data-wtabs]');
  if (!bar) return;
  const buttons = [...bar.querySelectorAll('[data-wcat]')];
  const cards = [...document.querySelectorAll('[data-wcard][data-cat]')];
  const kicker = document.querySelector('[data-wkick]');
  const section = bar.closest('section');

  function style(b, on) {
    b.style.background = on ? '#0b1626' : 'transparent';
    b.style.color = on ? '#BFDC04' : '#0b1626';
    b.style.borderColor = on ? '#0b1626' : 'rgba(11,22,38,.25)';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function pick(cat) {
    let shown = 0;
    buttons.forEach(b => style(b, b.dataset.wcat === cat));
    cards.forEach(c => {
      const show = cat === 'All' || c.dataset.cat === cat;
      c.style.display = show ? '' : 'none';
      if (show) { c.setAttribute('data-wcard', '1'); shown++; } else c.removeAttribute('data-wcard');
    });
    if (kicker) kicker.textContent = cat === 'All' ? 'ALL PROJECTS' : `${cat.toUpperCase()} · ${String(shown).padStart(2, '0')} PROJECT${shown === 1 ? '' : 'S'}`;
    if (section && section.getBoundingClientRect().top < 0) section.scrollIntoView({ behavior: 'smooth' });
  }

  buttons.forEach(b => b.addEventListener('click', () => pick(b.dataset.wcat)));
})();
