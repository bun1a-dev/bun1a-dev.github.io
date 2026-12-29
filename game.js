(() => {
  const PROJECTS = [['crdroid','crDroid'],['zapping','Zapping'],['tech','TECH-RS-Local'],['yogabook','Yoga Book experiments'],['beamng','beamng-shifting-leds'],['umbrel','p910nd for Umbrel'],['catt','catt-service']];
  const T = 16, ROWS = 9;                       // rows: 0 pads, 1-3 river, 4 bank, 5-7 road, 8 start
  const cv = document.getElementById('game'), g = cv.getContext('2d'), msg = document.getElementById('msg');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cols, pads, frog, done = new Set(), playing = !still, last = 0, splat = 0;

  const FROG = ['..g......g..','.gwg....gwg.','.gkgggggGkg.'.replace('G','g'),'..gggggggg..','g.gyggggyg.g','gg.gggggg.gg','.gggyggyggg.','...gggggg...','.gggyggyggg.','gg.gggggg.gg','g...g..g...g','............'];
  const COL = { g: '#b6f03c', w: '#fff', k: '#10240e', y: '#5d9a12' };
  // speed in tiles per second, length and gap in tiles
  const LANES = {
    1: { v: 1.1, len: 4, gap: 3, log: 1 }, 2: { v: -.8, len: 3, gap: 3, log: 1 }, 3: { v: .7, len: 5, gap: 3, log: 1 },
    5: { v: -2.2, len: 2, gap: 6, c: '#ff5a4e' }, 6: { v: 1.5, len: 3, gap: 6, c: '#e9e6dc' }, 7: { v: -1.3, len: 2, gap: 5, c: '#ffd84a' },
  };
  let t = 0;

  function spots(row) {                          // left edges of everything in a lane, wrapped
    const l = LANES[row], step = l.len + l.gap, n = Math.ceil((cols + l.len) / step) + 1, w = n * step, out = [];
    for (let i = 0; i < n; i++) out.push((((i * step + l.v * t) % w) + w) % w - l.len);
    return out;
  }
  function size() {
    const was = cols, w = cv.clientWidth;
    cols = Math.max(13, Math.min(31, Math.floor(w / 44)));
    if (cols % 2 === 0) cols--;
    if (cols === was) return;
    cv.width = cols * T; cv.height = ROWS * T;
    const gap = Math.floor((cols - 1) / 6), off = Math.floor((cols - 1 - gap * 6) / 2);
    pads = PROJECTS.map((_, i) => off + i * gap);
    reset(); draw();
  }
  function reset() { frog = { x: (cols - 1) / 2, y: 8, dir: 'up' }; }

  function px(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
  function drawFrog(x, y, dir) {
    for (let r = 0; r < 12; r++) for (let c = 0; c < 12; c++) {
      const k = COL[FROG[r][c]]; if (!k) continue;
      const [a, b] = dir === 'down' ? [c, 11 - r] : dir === 'left' ? [r, c] : dir === 'right' ? [11 - r, c] : [c, r];
      px(x + 2 + a, y + 2 + b, 1, 1, k);
    }
  }
  function pad(x, y) { px(x+2, y+1, 12, 14, '#3f9a3a'); px(x+1, y+3, 14, 10, '#3f9a3a'); px(x+7, y+1, 2, 6, '#2546a8'); px(x+4, y+10, 5, 1, '#5fbf4f'); }
  function draw() {
    const W = cv.width;
    px(0, 0, W, 4*T, '#2546a8'); px(0, 4*T, W, T, '#5fbf4f'); px(0, 5*T, W, 3*T, '#2c2b38'); px(0, 8*T, W, T, '#5fbf4f');
    for (let x = 0; x < W; x += 24) { for (let r = 0; r < 4; r++) px(x + r * 7, r * T + 9, 5, 1, '#3158c4'); px(x + 5, 4*T + 6, 2, 1, '#4fab42'); px(x + 14, 8*T + 10, 1, 2, '#4fab42'); px(x, 6*T, 10, 1, '#8c8a9c'); px(x, 7*T, 10, 1, '#8c8a9c'); }
    pads.forEach((p, i) => { pad(p*T, 0); if (done.has(i)) drawFrog(p*T, 0, 'down'); });
    for (const r in LANES) for (const s of spots(r)) {
      const l = LANES[r], x = s*T, y = r*T, w = l.len*T;
      if (l.log) { px(x, y+3, w, 10, '#8a5230'); px(x, y+3, w, 1, '#a5673f'); px(x+6, y+7, w-22, 1, '#6b3d22'); px(x+w-4, y+3, 4, 10, '#d9a56b'); px(x+w-3, y+6, 2, 4, '#b67d48'); }
      else {
        px(x+3, y+2, 5, 12, '#111'); px(x+w-8, y+2, 5, 12, '#111'); px(x+1, y+3, w-2, 10, l.c);
        const f = l.v > 0 ? x+w-2 : x+1; px(f, y+4, 1, 2, '#fff'); px(f, y+10, 1, 2, '#fff');
        if (l.len > 2) { px(x+w-14, y+3, 1, 10, '#9b988c'); px(x+w-9, y+4, 3, 8, '#27303f'); } else px(l.v > 0 ? x+w-14 : x+9, y+4, 5, 8, '#27303f');
      }
    }
    if (splat > 0) { const x = frog.x*T, y = frog.y*T; px(x+3,y+3,3,3,'#fff'); px(x+10,y+4,3,3,'#fff'); px(x+6,y+8,4,3,'#fff'); px(x+2,y+11,3,2,'#fff'); }
    else drawFrog(frog.x*T, frog.y*T, frog.dir);
  }
  function die(why) { splat = .7; msg.textContent = why; }

  // is something (car or log) under x in this lane, dt seconds from now
  function covered(row, x, dt = 0) {
    const l = LANES[row], m = x + .5, d = l.v * dt;
    return spots(row).some(s => l.log ? m > s + d && m < s + d + l.len : x + .8 > s + d && x + .2 < s + d + l.len);
  }
  function check() {
    const l = LANES[frog.y];
    if (!l) return;
    const on = covered(frog.y, frog.x);
    if (l.log && !on) die('Splash. Frogs swim in real life, not in this game.');
    if (!l.log && on) die('Flat. Try again.');
  }
  function hop(d) {
    if (splat > 0) return 'dead';
    playing = true; frog.dir = d;
    if (d === 'left') frog.x = Math.max(0, frog.x - 1);
    if (d === 'right') frog.x = Math.min(cols - 1, frog.x + 1);
    if (d === 'down') frog.y = Math.min(8, frog.y + 1);
    if (d === 'up') frog.y--;
    if (!LANES[frog.y]) frog.x = Math.round(frog.x);
    if (frog.y === 0) {
      const i = pads.findIndex(p => Math.abs(p - frog.x) <= 1);
      if (i < 0) { frog.x = Math.max(0, frog.x); die('Missed the lily pad.'); }
      else {
        done.add(i);
        const a = Object.assign(document.createElement('a'), { href: '#' + PROJECTS[i][0], textContent: PROJECTS[i][1] });
        msg.replaceChildren(done.size === 7 ? 'All seven. You win, last one was ' : 'You landed on ', a, '.');
        if (done.size === 7) done = new Set();
        reset(); draw();
        return 'pad';
      }
    } else check();
    draw();
    return splat > 0 ? 'dead' : 'ok';
  }
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (playing) {
      t += dt;
      if (splat > 0) { splat -= dt; if (splat <= 0) reset(); }
      else {
        const l = LANES[frog.y];
        if (l && l.log) { frog.x += l.v * dt; if (frog.x < -.5 || frog.x > cols - .5) die('Drifted off the map.'); }
        if (splat <= 0) check();
      }
      draw();
    }
    raf = visible ? requestAnimationFrame(tick) : 0;
  }
  // ---- the editor: code runs in a worker, so an endless loop can't hang the page ----
  function safe(d) {
    const x = frog.x + (d === 'right') - (d === 'left'), y = frog.y + (d === 'down') - (d === 'up');
    if (splat > 0 || x < 0 || x > cols - 1 || y > 8) return false;
    if (y === 0) return pads.some(p => Math.abs(p - Math.round(x)) <= 1);
    const l = LANES[y];
    if (!l) return true;
    return l.log ? covered(y, x) : ![0, .1, .2, .3].some(dt => covered(y, x, dt));
  }
  const src = document.getElementById('src'), run = document.getElementById('run'), sample = src.value;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let worker = null;
  function stop(text) { if (worker) worker.terminate(); worker = null; run.textContent = 'Run'; if (text) msg.textContent = text; }
  const API = {
    async hop(d) {
      if (!['up', 'down', 'left', 'right'].includes(d)) throw "hop() wants 'up', 'down', 'left' or 'right'";
      while (!visible) await sleep(200);
      const r = hop(d);
      await sleep(130);
      while (splat > 0) await sleep(50);
      return r;
    },
    safe, where: () => ({ x: Math.round(frog.x), y: frog.y }),
    print: s => { msg.textContent = s; }, done: () => stop(), fail: e => stop(e),
  };
  const BOOT = `let n = 0; const calls = {};
    const call = (f, ...a) => new Promise((ok, no) => { calls[++n] = [ok, no]; postMessage([n, f, a]); });
    const hop = d => call('hop', d), safe = d => call('safe', d), where = () => call('where'), wait = ms => new Promise(r => setTimeout(r, ms));
    const print = (...a) => call('print', a.map(x => typeof x === 'object' ? JSON.stringify(x) : String(x)).join(' '));
    onmessage = e => {
      if (typeof e.data === 'string') {
        const F = (async () => {}).constructor;
        (async () => new F('hop', 'safe', 'where', 'wait', 'print', e.data)(hop, safe, where, wait, print))().then(() => call('done'), x => call('fail', String(x)));
      } else { const [id, ok, v] = e.data; calls[id][ok ? 0 : 1](v); delete calls[id]; }
    };`;
  function start() {
    const url = URL.createObjectURL(new Blob([BOOT], { type: 'text/javascript' })), w = worker = new Worker(url);
    URL.revokeObjectURL(url);
    run.textContent = 'Stop'; playing = true; msg.textContent = 'frog.js is driving.';
    w.onmessage = async ({ data: [id, f, a] }) => {
      let out;
      try { out = [id, true, await API[f](...a)]; } catch (e) { out = [id, false, String(e)]; }
      if (worker === w) w.postMessage(out);
    };
    w.postMessage(src.value);
  }
  run.addEventListener('click', () => worker ? stop('Stopped.') : start());
  document.getElementById('reset').addEventListener('click', () => { stop('Back to the original code.'); src.value = sample; });
  src.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); stop(); start(); } });

  let visible = false, raf = 0;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(cv);

  const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
  cv.addEventListener('keydown', e => { const d = KEYS[e.key]; if (d && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); hop(d); } });
  cv.addEventListener('click', () => cv.focus({ preventScroll: true }));
  document.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => hop(b.dataset.d)));
  if (matchMedia('(pointer: coarse)').matches) msg.textContent = 'Hop with the buttons. Every lily pad is one of my projects.';
  addEventListener('resize', size);
  size();
})();

// tiny highlighter for the code samples
(() => {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const RE = /(\/\/.*|\/\*[\s\S]*?\*\/|(?:^|(?<=\s))# .*)|("[^"\n]*"|'[^'\n]*')|\b(if|else|for|break|case|switch|return|not|and|static|volatile|size_t|uint8_t|uint32_t|while|global|Name|Package)\b|(\b0x[\dA-Fa-f]+\b|\b\d[\d.]*\b)/gm;
  document.querySelectorAll('code[data-lang]').forEach(c => {
    const paint = s => { let out = '', i = 0; for (const m of s.matchAll(RE)) { out += esc(s.slice(i, m.index)) + `<i class="${m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n'}">${esc(m[0])}</i>`; i = m.index + m[0].length; } return out + esc(s.slice(i)); };
    c.innerHTML = c.dataset.lang === 'diff' ? c.textContent.split('\n').map(l => `<span class="${l[0] === '+' ? 'add' : ''}">${paint(l)}</span>`).join('') : paint(c.textContent);
  });
})();
