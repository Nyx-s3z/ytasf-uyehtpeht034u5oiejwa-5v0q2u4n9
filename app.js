(() => {
  const cfg = window.EMNITY || { downloads: {}, links: {} };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Version
  $$('[data-version]').forEach(el => (el.textContent = cfg.version || '1.0.0'));
  $('#year').textContent = new Date().getFullYear();

  // OS detection
  const ua = navigator.userAgent || '';
  const plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
  let os = 'windows';
  if (/mac/i.test(plat) || /Mac OS X/.test(ua)) os = 'mac';
  else if (/linux/i.test(plat) && !/android/i.test(ua)) os = 'linux';
  os = 'windows'; // Windows-only for now
  const osName = { windows: 'Windows', mac: 'macOS', linux: 'Linux' };
  const isMobile = /android|iphone|ipad|ipod/i.test(ua);
  $$('[data-os-label]').forEach(el => (el.textContent = osName[os]));
  const card = $(`.platform[data-platform="${os}"]`);
  if (card) card.classList.add('is-detected');

  // Toast
  const toast = $('.toast');
  let tt;
  const showToast = msg => {
    toast.textContent = msg;
    toast.hidden = false;
    requestAnimationFrame(() => toast.classList.add('is-on'));
    clearTimeout(tt);
    tt = setTimeout(() => { toast.classList.remove('is-on'); setTimeout(() => (toast.hidden = true), 300); }, 3200);
  };

  // Downloads
  $$('[data-download]').forEach(a => {
    const key = a.dataset.download === 'auto' ? os : a.dataset.download;
    const url = (cfg.downloads || {})[key];
    if (url) { a.href = url; a.setAttribute('download', ''); }
    a.addEventListener('click', e => {
      if (isMobile && a.dataset.download === 'auto') {
        e.preventDefault();
        showToast('Emnity Client runs on Windows. Open this page on your PC to download.');
        return;
      }
      if (!url) {
        e.preventDefault();
        showToast(`The ${osName[key]} download is coming soon.`);
      }
    });
  });

  // Social links
  $$('[data-link]').forEach(a => {
    const url = (cfg.links || {})[a.dataset.link];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
    else a.addEventListener('click', e => { e.preventDefault(); showToast('Link coming soon.'); });
  });

  // Mobile menu
  const toggle = $('.nav__toggle');
  const menu = $('#mobile-menu');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    menu.hidden = open;
    document.body.classList.toggle('menu-open', !open);
  });
  $$('a', menu).forEach(a => a.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false'); menu.hidden = true; document.body.classList.remove('menu-open');
  }));

  // Nav background on scroll
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 20);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  // Mods
  const mods = [
    ['Keystrokes', 'pvp', 'Show your WASD, mouse and jump inputs on screen.'],
    ['CPS', 'pvp', 'Live clicks per second.'],
    ['Click Stats', 'pvp', 'Track your total clicks and click history.'],
    ['APM', 'pvp', 'Actions per minute while you play.'],
    ['Extra Keys', 'pvp', 'Display additional keys beyond WASD.'],
    ['Crosshair', 'pvp', 'Set a custom crosshair overlay.'],
    ['FPS', 'perf', 'Frames per second, always visible.'],
    ['Ping', 'perf', 'Your current connection latency.'],
    ['Ping Graph', 'perf', 'A live graph of your ping over time.'],
    ['CPU/RAM', 'perf', 'See your CPU and memory usage.'],
    ['GPU', 'perf', 'Monitor your graphics card usage.'],
    ['Network Speed', 'perf', 'Live upload and download speed.'],
    ['Battery', 'perf', 'Battery level for laptop players.'],
    ['Server Info', 'hud', 'Details about the server you\u2019re in.'],
    ['Playtime', 'hud', 'How long you\u2019ve been playing this session.'],
    ['Roblox Usage', 'hud', 'Track how much you play Roblox.'],
    ['Clock', 'hud', 'The current time, right on screen.'],
    ['Stopwatch', 'hud', 'Time runs, speedruns and challenges.'],
    ['Custom Text', 'qol', 'Put any text you want on your screen.'],
    ['Notes', 'qol', 'Keep quick notes without alt-tabbing.'],
    ['Media Player', 'qol', 'Control your music without leaving the game.'],
  ];
  const tagName = { pvp: 'Input', hud: 'Info', perf: 'System', qol: 'Utility' };
  const grid = $('#mods-grid');
  grid.innerHTML = mods.map(([n, t, d]) =>
    `<li class="mod" data-cat="${t}"><span class="mod__tag">${tagName[t]}</span><h3>${n}</h3><p>${d}</p></li>`).join('') +
    `<li class="mod mod--more" data-cat="all"><h3>+ more coming</h3><p>New features ship with every launcher update.</p></li>`;
  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.chip').forEach(c => { c.classList.remove('is-active'); c.setAttribute('aria-selected', 'false'); });
    chip.classList.add('is-active'); chip.setAttribute('aria-selected', 'true');
    const f = chip.dataset.filter;
    $$('.mod', grid).forEach(m => { m.hidden = !(f === 'all' || m.dataset.cat === f || m.dataset.cat === 'all'); });
  }));

  // Live overlay mockups
  const live = n => $(`[data-live="${n}"]`);
  const pts = Array.from({ length: 40 }, () => 30 + Math.random() * 8);
  const drawGraph = () => {
    const g = live('graph'); if (!g) return;
    g.setAttribute('points', pts.map((v, i) => `${(i / (pts.length - 1)) * 200},${60 - (v - 15) * 1.4}`).join(' '));
  };
  drawGraph();
  const rnd = (a, b) => Math.round(a + Math.random() * (b - a));
  const tick = () => {
    const ping = rnd(28, 44) + (Math.random() < .08 ? rnd(15, 30) : 0);
    pts.shift(); pts.push(ping); drawGraph();
    live('ping').textContent = ping;
    live('fps').textContent = rnd(138, 165);
    [['cpu', 30, 52], ['ram', 50, 58], ['gpu', 55, 74]].forEach(([k, a, b]) => { const v = rnd(a, b); live(k).style.width = v + '%'; live(k + '-t').textContent = v + '%'; });
    live('down').textContent = (44 + Math.random() * 8).toFixed(1);
    live('cps').textContent = rnd(9, 15);
    live('apm').textContent = rnd(130, 170);
    const d = new Date(); live('clock').textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };
  tick();
  const keys = $$('[data-key]');
  const pressKeys = () => {
    keys.forEach(k => k.classList.remove('is-on'));
    const combos = [['w'], ['w', 'lmb'], ['w', 'd'], ['a', 'lmb'], ['w', 'space'], ['s'], ['w', 'a', 'lmb'], ['d', 'rmb']];
    combos[rnd(0, combos.length - 1)].forEach(n => { const k = $(`[data-key="${n}"]`); if (k) k.classList.add('is-on'); });
  };
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(tick, 1000);
    setInterval(pressKeys, 260);
  } else pressKeys();

  // Reveal on scroll
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!rm && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  }
})();
