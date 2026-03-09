// ══════════════════════════════════════════
//  THEME ENGINE
// ══════════════════════════════════════════

const html       = document.documentElement;
const toggleBtn  = document.getElementById('themeToggle');
const themeLabel = document.getElementById('themeLabel');

function getPreferredTheme() {
  const saved = localStorage.getItem('lumina-theme');
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme, animate = false) {
  if (!animate) {
    html.style.transition = 'none';
    requestAnimationFrame(() => { html.style.transition = ''; });
  }
  html.setAttribute('data-theme', theme);
  localStorage.setItem('lumina-theme', theme);

  themeLabel.style.transform = 'translateY(-6px)';
  themeLabel.style.opacity   = '0';
  setTimeout(() => {
    themeLabel.textContent     = theme === 'dark' ? 'Dark Mode' : 'Light Mode';
    themeLabel.style.transform = 'translateY(0)';
    themeLabel.style.opacity   = '1';
  }, 180);
  toggleBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
}

function createRipple(btn) {
  const old = btn.querySelector('.ripple-burst');
  if (old) old.remove();
  if (!document.getElementById('ripple-kf')) {
    const s = document.createElement('style');
    s.id = 'ripple-kf';
    s.textContent = `
      @keyframes rippleBurst { to { transform:scale(2.5); opacity:0; } }
      .ripple-burst {
        position:absolute; inset:0; border-radius:50%;
        background:radial-gradient(circle,rgba(255,255,255,0.35) 0%,transparent 70%);
        transform:scale(0); animation:rippleBurst 0.5s ease-out forwards;
        pointer-events:none; z-index:10;
      }`;
    document.head.appendChild(s);
  }
  const r = document.createElement('span');
  r.className = 'ripple-burst';
  btn.appendChild(r);
  r.addEventListener('animationend', () => r.remove());
}

toggleBtn.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  createRipple(toggleBtn);
  applyTheme(next, true);
});

toggleBtn.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleBtn.click(); }
});

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  if (!localStorage.getItem('lumina-theme')) applyTheme(e.matches ? 'dark' : 'light', true);
});

applyTheme(getPreferredTheme(), false);

// ══════════════════════════════════════════
//  TOAST
// ══════════════════════════════════════════

let toastTimer;
function showToast(msg = 'Copied!') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
}

// ══════════════════════════════════════════
//  PAGE NAVIGATION
// ══════════════════════════════════════════

const allPages = ['main','explore','tokens','colorlab','togglelab','section'];

function showPage(name) {
  allPages.forEach(p => {
    const el = document.getElementById('page-' + p);
    if (!el) return;
    if (p === name) {
      el.classList.remove('page-hidden');
      el.classList.remove('page-enter');
      void el.offsetWidth;
      el.classList.add('page-enter');
      window.scrollTo({ top:0, behavior:'smooth' });
    } else {
      el.classList.add('page-hidden');
      el.classList.remove('page-enter');
    }
  });
}

function showMain()    { showPage('main'); }
function showExplore() { showPage('explore'); }
function showTokenLab()  { buildTokenLab();  showPage('tokens'); }
function showColorLab()  { buildColorLab();  showPage('colorlab'); }
function showToggleLab() { buildToggleLab(); showPage('togglelab'); }

// ══════════════════════════════════════════
//  SECTION DATA
// ══════════════════════════════════════════

const sectionData = {
  work: {
    title:'Our Work', backFn:'showMain',
    body:'A portfolio of interfaces, systems, and experiments built at the intersection of craft and code. Every project is an opportunity to push the boundaries of what digital design can express.',
    tags:['Branding','Web Design','Motion','App UI','Design Systems','Prototyping'],
  },
  about: {
    title:'About Lumina', backFn:'showMain',
    body:'Lumina is a design-forward studio obsessed with the space between static and alive. We believe interfaces should feel like living things — responsive, expressive, and deeply human.',
    tags:['Studio','Philosophy','Team','Process','Open Source'],
  },
  lab: {
    title:'The Lab', backFn:'showMain',
    body:'Experiments that never ship. Components that almost made it. Ideas that pushed too far. The Lab is where constraints get ignored and aesthetics run free.',
    tags:['Experiments','Prototypes','Open Source','Demos','Concepts'],
  },
  typography: {
    title:'Typography', backFn:'showMain',
    body:'Type is the voice of design. We curate and create typographic systems that carry meaning beyond the words themselves. From tight editorial displays to airy reading experiences — every choice deliberate.',
    tags:['Display Fonts','Body Type','Pairing','Scale','Variable Fonts','Motion Type'],
  },
  color: {
    title:'Color Systems', backFn:'showMain',
    body:'Color is mood, context, and culture compressed into a single choice. Our color systems adapt to theme, time, and user preference — built on semantic tokens that stay coherent across every state.',
    tags:['Palettes','Tokens','Dark Mode','Accessibility','Brand Color','Adaptive UI'],
  },
  motion: {
    title:'Kinetic Typography', backFn:'showExplore',
    body:'Letters that dance, words that pulse. Our motion-first type system is built for the next generation of the web. Every animation is intentional, every transition purposeful.',
    tags:['Animation','CSS Keyframes','Variable Fonts','Scroll Motion','Stagger','Easing'],
  },
  layout: {
    title:'Layout Architecture', backFn:'showExplore',
    body:'Spatial systems designed for density, breathing room, and visual rhythm. Six layout patterns that cover everything from editorial grids to dashboard density.',
    tags:['CSS Grid','Flexbox','Responsive','Breakpoints','Density','Rhythm'],
  },
};

function showSection(key) {
  const data = sectionData[key];
  if (!data) return;

  const backEl = document.getElementById('sectionBack');
  if (backEl) {
    backEl.textContent = '← Back';
    backEl.onclick = () => { window[data.backFn](); return false; };
  }

  document.getElementById('section-content').innerHTML = `
    <h2>${data.title}</h2>
    <p>${data.body}</p>
    <div class="tag-row">${data.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
  `;
  showPage('section');
}

// ══════════════════════════════════════════
//  TOKEN LAB
// ══════════════════════════════════════════

const tokens = {
  colorTokens: [
    { name:'--color-bg',      value:'var(--bg)',       swatch:true, swatchVar:'--bg' },
    { name:'--color-card',    value:'var(--bg-card)',  swatch:true, swatchVar:'--bg-card' },
    { name:'--color-accent',  value:'#f0a060',         swatch:true, swatchVar:'--accent' },
    { name:'--color-accent-2',value:'#c8622a',         swatch:true, swatchVar:'--accent-2' },
    { name:'--color-text-1',  value:'var(--text-1)',   swatch:true, swatchVar:'--text-1' },
    { name:'--color-text-2',  value:'var(--text-2)',   swatch:true, swatchVar:'--text-2' },
  ],
  spaceTokens: [
    { name:'--space-xs',  value:'4px',  bar:4  },
    { name:'--space-sm',  value:'8px',  bar:8  },
    { name:'--space-md',  value:'16px', bar:16 },
    { name:'--space-lg',  value:'24px', bar:24 },
    { name:'--space-xl',  value:'32px', bar:32 },
    { name:'--space-2xl', value:'48px', bar:48 },
  ],
  typeTokens: [
    { name:'--font-display', value:'Syne' },
    { name:'--font-body',    value:'DM Sans' },
    { name:'--text-xs',      value:'0.7rem' },
    { name:'--text-sm',      value:'0.85rem' },
    { name:'--text-md',      value:'1rem' },
    { name:'--text-lg',      value:'1.25rem' },
    { name:'--text-xl',      value:'2rem' },
    { name:'--text-2xl',     value:'3rem' },
  ],
  motionTokens: [
    { name:'--ease-smooth', value:'cubic-bezier(0.4,0,0.2,1)' },
    { name:'--ease-spring', value:'cubic-bezier(0.34,1.56,0.64,1)' },
    { name:'--ease-in',     value:'cubic-bezier(0.4,0,1,1)' },
    { name:'--ease-out',    value:'cubic-bezier(0,0,0.2,1)' },
    { name:'--dur-fast',    value:'150ms' },
    { name:'--dur-base',    value:'300ms' },
    { name:'--dur-slow',    value:'550ms' },
  ],
};

function buildTokenLab() {
  Object.entries(tokens).forEach(([gridId, list]) => {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    grid.innerHTML = '';
    list.forEach((tk, i) => {
      const card = document.createElement('div');
      card.className = 'token-card';
      card.style.animationDelay = (i * 0.05) + 's';

      let inner = '';
      if (tk.swatch) {
        inner += `<div class="token-swatch" style="background:var(${tk.swatchVar})"></div>`;
      } else if (tk.bar !== undefined) {
        inner += `<div class="token-bar" style="width:${Math.min(tk.bar * 3, 100)}%"></div>`;
      } else {
        inner += `<div style="font-family:'${tk.value.includes('Syne') || tk.value.includes('DM') ? tk.value : 'DM Sans'}',sans-serif;font-size:${tk.value.includes('rem') ? tk.value : '1rem'};margin-bottom:12px;color:var(--text-1)">Aa</div>`;
      }

      inner += `
        <div class="token-name">${tk.name}</div>
        <div class="token-value">${tk.value}</div>
        <div class="token-copy-hint">Click to copy</div>
      `;
      card.innerHTML = inner;
      card.addEventListener('click', () => {
        navigator.clipboard.writeText(tk.name + ': ' + tk.value + ';').catch(() => {});
        showToast('Copied ' + tk.name);
      });
      grid.appendChild(card);
    });
  });
}

// ══════════════════════════════════════════
//  COLOR LAB
// ══════════════════════════════════════════

const palettes = [
  {
    name:'Ember',
    desc:'Warm terracotta with amber highs. Earthy, tactile, human.',
    colors:['#2d1a0e','#7a3520','#c8622a','#f0a060','#f5d4b0','#faf0e6'],
  },
  {
    name:'Midnight',
    desc:'Deep navy to electric blue. Cool, focused, digital.',
    colors:['#0a0e1a','#1a2440','#2a4080','#4a7fd4','#90b8f0','#e0ecff'],
  },
  {
    name:'Forest',
    desc:'Mossy greens with golden accents. Organic, grounded, calm.',
    colors:['#0d1a0e','#1a3820','#2a6030','#4a9a50','#90c880','#e0f4d8'],
  },
  {
    name:'Dusk',
    desc:'Purple dusk fading to rose gold. Twilight, romantic, expressive.',
    colors:['#1a0d1a','#3a1840','#703080','#b060c0','#e090c0','#fce0f0'],
  },
  {
    name:'Slate',
    desc:'Neutral grays anchored by crisp white. Editorial, minimal, precise.',
    colors:['#0e0e0e','#1e1e1e','#3e3e3e','#6e6e6e','#b0b0b0','#f5f5f5'],
  },
  {
    name:'Citrus',
    desc:'Zesty lime and orange punch. Energetic, playful, bold.',
    colors:['#1a1a00','#3a3a00','#808000','#c0b000','#e8d000','#fffff0'],
  },
];

let activePalette = null;

function buildColorLab() {
  const container = document.getElementById('colorLabContent');
  container.innerHTML = '';

  const grid = document.createElement('div');
  grid.className = 'color-lab-grid';

  palettes.forEach((pal, i) => {
    const card = document.createElement('div');
    card.className = 'palette-card';
    card.style.animationDelay = (i * 0.06) + 's';
    card.id = 'pal-' + i;

    const swatchRow = pal.colors.map(c => `<span style="background:${c}"></span>`).join('');
    card.innerHTML = `
      <div class="palette-swatches">${swatchRow}</div>
      <div class="palette-name">${pal.name}</div>
      <div class="palette-desc">${pal.desc}</div>
    `;
    card.addEventListener('click', () => showPaletteDetail(i, card));
    grid.appendChild(card);
  });

  const detail = document.createElement('div');
  detail.id = 'paletteDetail';
  detail.style.display = 'none';

  container.appendChild(grid);
  container.appendChild(detail);
}

function showPaletteDetail(idx, cardEl) {
  // toggle active card
  document.querySelectorAll('.palette-card').forEach(c => c.classList.remove('active'));
  cardEl.classList.add('active');

  const pal = palettes[idx];
  const detail = document.getElementById('paletteDetail');
  detail.style.display = 'block';
  detail.className = 'color-detail';

  const swatches = pal.colors.map((c,j) => `
    <div style="display:flex;flex-direction:column;align-items:center;gap:20px">
      <div class="big-swatch" style="background:${c}" title="Click to copy ${c}" onclick="navigator.clipboard.writeText('${c}').catch(()=>{});showToast('Copied ${c}')">
        <span>${c}</span>
      </div>
    </div>
  `).join('');

  detail.innerHTML = `
    <h3>${pal.name} Palette</h3>
    <p style="font-size:0.88rem;color:var(--text-2);line-height:1.6;transition:color var(--transition-speed)">${pal.desc}</p>
    <div class="color-detail-swatches">${swatches}</div>
    <div style="margin-top:24px;padding-top:20px;border-top:1px solid var(--border)">
      <div style="font-size:0.75rem;letter-spacing:0.15em;text-transform:uppercase;color:var(--text-3);margin-bottom:12px">Preview as accent</div>
      <button class="btn-primary" onclick="previewAccent('${pal.colors[2]}','${pal.colors[3]}')">Apply to UI</button>
      <button class="btn-primary" style="margin-left:10px;background:var(--bg-card-2);color:var(--text-1);box-shadow:none" onclick="resetAccent()">Reset</button>
    </div>
  `;

  detail.scrollIntoView({ behavior:'smooth', block:'nearest' });
}

function previewAccent(accent1, accent2) {
  html.style.setProperty('--accent', accent1);
  html.style.setProperty('--accent-2', accent2);
  html.style.setProperty('--glow', accent1 + '44');
  showToast('Accent applied!');
}

function resetAccent() {
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.style.setProperty('--accent', isDark ? '#f0a060' : '#c8622a');
  html.style.setProperty('--accent-2', isDark ? '#c8622a' : '#e8a87c');
  html.style.setProperty('--glow', isDark ? 'rgba(240,160,96,0.2)' : 'rgba(200,98,42,0.18)');
  showToast('Reset to default');
}

// ══════════════════════════════════════════
//  TOGGLE LAB
// ══════════════════════════════════════════

const toggleVariants = [
  {
    label:'Basic',
    name:'Standard Toggle',
    desc:'The foundation. Clean, minimal, universally understood.',
    render(state, toggle) {
      const btn = document.createElement('button');
      btn.className = 'tv-standard' + (state ? ' on' : '');
      btn.setAttribute('aria-label','Standard toggle');
      btn.addEventListener('click', () => toggle(!state));
      return btn;
    }
  },
  {
    label:'Gradient',
    name:'Pill Toggle',
    desc:'A wider pill with a gradient fill. Soft, modern, inviting.',
    render(state, toggle) {
      const btn = document.createElement('button');
      btn.className = 'tv-pill' + (state ? ' on' : '');
      btn.setAttribute('aria-label','Pill toggle');
      btn.addEventListener('click', () => toggle(!state));
      return btn;
    }
  },
  {
    label:'Sharp',
    name:'Square Toggle',
    desc:'Rounded corners replaced with angular precision. Structured, technical.',
    render(state, toggle) {
      const btn = document.createElement('button');
      btn.className = 'tv-square' + (state ? ' on' : '');
      btn.setAttribute('aria-label','Square toggle');
      btn.addEventListener('click', () => toggle(!state));
      return btn;
    }
  },
  {
    label:'Expressive',
    name:'Icon Toggle',
    desc:'Sun and moon inside the thumb. Context-rich and memorable.',
    render(state, toggle) {
      const btn = document.createElement('button');
      btn.className = 'tv-icon' + (state ? ' on' : '');
      btn.setAttribute('aria-label','Icon toggle');
      const thumb = document.createElement('div');
      thumb.className = 'tv-icon-thumb';
      thumb.textContent = state ? '🌙' : '☀️';
      btn.appendChild(thumb);
      btn.addEventListener('click', () => toggle(!state));
      return btn;
    }
  },
  {
    label:'Ambient',
    name:'Glow Toggle',
    desc:'A dark toggle that radiates light when active. Cinematic.',
    render(state, toggle) {
      const btn = document.createElement('button');
      btn.className = 'tv-glow' + (state ? ' on' : '');
      btn.setAttribute('aria-label','Glow toggle');
      btn.addEventListener('click', () => toggle(!state));
      return btn;
    }
  },
];

function buildToggleLab() {
  const container = document.getElementById('toggleLabContent');
  container.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'toggle-lab-grid';

  const states = new Map();

  toggleVariants.forEach((variant, i) => {
    states.set(i, false);

    const card = document.createElement('div');
    card.className = 'toggle-variant-card';
    card.style.animationDelay = (i * 0.08) + 's';

    const meta = document.createElement('div');
    meta.innerHTML = `
      <div class="tvc-label">${variant.label}</div>
      <div class="tvc-name">${variant.name}</div>
      <div class="tvc-desc">${variant.desc}</div>
    `;
    card.appendChild(meta);

    const wrap = document.createElement('div');
    wrap.className = 'tv-wrap';

    const offLabel  = document.createElement('div');
    offLabel.className = 'tv-state';
    offLabel.textContent = 'Off';

    const onLabel = document.createElement('div');
    onLabel.className = 'tv-state';
    onLabel.textContent = '';

    function toggle(newState) {
      states.set(i, newState);
      onLabel.textContent = newState ? 'On' : '';
      offLabel.textContent = newState ? '' : 'Off';
      // Rebuild the toggle button
      const old = wrap.querySelector('button, .tv-icon, .tv-glow');
      if (old) old.remove();
      const newBtn = variant.render(newState, toggle);
      wrap.insertBefore(newBtn, onLabel);
    }

    const initBtn = variant.render(false, toggle);

    wrap.appendChild(offLabel);
    wrap.appendChild(initBtn);
    wrap.appendChild(onLabel);
    card.appendChild(wrap);
    grid.appendChild(card);
  });

  container.appendChild(grid);
}