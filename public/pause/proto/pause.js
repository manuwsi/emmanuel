/* PAUSE — a console-style home for a Steam library. Prototype by Emmanuel Ijjou.
   Everything shown comes from a real Steam install (see data.js). Nothing is invented. */
(() => {
  'use strict';
  const G = window.PAUSE_GAMES;
  const SNAP = window.PAUSE_SNAPSHOT;
  const Q = new URLSearchParams(location.search);
  const EMBED = Q.has('embed');
  const ASSETS = Q.get('assets') || 'assets/';
  const W = 1920, H = 1080, S = 14, C = Math.ceil(W / S), R = Math.ceil(H / S), N = C * R;
  const ROW_MAX = 12;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const body = document.body;
  const stage = $('#stage');

  const reducedOS = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st = {
    screen: 'boot', zone: 'boot', prevZone: 'row', i: 0, gi: 0, sort: 'recent', q: '',
    idx: { head: 0, act: 0, dact: 0, sorts: 0, grid: 0, keys: 0, res: 0, menu: 0, boot: 0 },
    fade: true, motion: !reducedOS, sound: !EMBED, pad: false, lastSel: 0, menu: false, from: 'home',
  };
  let order = G.slice(); // home order: most recent first

  /* ---------- data helpers ---------- */
  const days = (g) => (g.last ? Math.max(0, Math.floor((SNAP - g.last) / 86400)) : null);
  const VIT = Q.has('vit') ? +Q.get('vit') : null;
  function vitality(g) {
    if (VIT !== null && g.last) return VIT;
    const d = days(g);
    if (d === null) return 0.08;
    if (d <= 7) return 1;
    return Math.max(0.12, 1 - (Math.log2(d / 7) / Math.log2(365 / 7)) * 0.88);
  }
  const stateName = (g) => {
    if (!g.last) return 'Never played';
    const v = vitality(g);
    return v >= 0.85 ? 'Awake' : v >= 0.5 ? 'Resting' : 'Asleep';
  };
  const meterCount = (g) => (g.last ? Math.max(1, Math.round(vitality(g) * 5)) : 0);
  function ago(g) {
    const d = days(g);
    if (d === null) return 'never launched';
    if (d === 0) return 'today';
    if (d === 1) return 'yesterday';
    if (d < 60) return d + ' days ago';
    return Math.round(d / 30.44) + ' months ago';
  }
  const fmtD = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Paris' });
  const fmtT = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
  const dateStr = (ts, time) => (ts ? fmtD.format(ts * 1000) + (time ? ', ' + fmtT.format(ts * 1000) : '') : '—');
  const playStr = (m) => (!m ? '—' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''));
  const sizeStr = (b) => (b / 1e9).toFixed(1) + ' GB';
  const cover = (g) => ASSETS + 'cover/' + g.id + '.jpg';
  const hero = (g) => ASSETS + 'hero/' + g.id + '.jpg';
  const initials = (n) => (n.match(/\b[A-Z0-9]/g) || [n[0]]).join('').slice(0, 4);

  /* ---------- sound ---------- */
  let ac = null;
  function audio() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f0, f1, dur, gain, type = 'sine', delay = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function sfx(k) {
    if (!st.sound) return;
    if (k === 'move') tone(1400, 1300, 0.05, 0.025);
    else if (k === 'select') { tone(700, 700, 0.07, 0.035); tone(1050, 1050, 0.09, 0.03, 'sine', 0.06); }
    else if (k === 'back') { tone(1050, 1050, 0.06, 0.03); tone(700, 700, 0.08, 0.03, 'sine', 0.05); }
    else if (k === 'wake') tone(380, 760, 0.5, 0.018, 'triangle');
    else if (k === 'boot') { [392, 523, 659, 784].forEach((f, n) => tone(f, f, 1.4, 0.022, 'sine', n * 0.09)); }
    else if (k === 'launch') tone(900, 140, 0.7, 0.03, 'sine');
  }

  /* ---------- halftone engine ---------- */
  const cv = $('#hero'), ctx = cv.getContext('2d');
  let K = 1;
  const CX = new Float32Array(N), CY = new Float32Array(N), HS = new Float32Array(N);
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const k = r * C + c; CX[k] = c * S + S / 2; CY[k] = r * S + S / 2;
    const h = Math.sin(k * 12.9898 + 78.233) * 43758.5453; HS[k] = h - Math.floor(h);
  }
  const cur = { r: new Float32Array(N), c: new Array(N).fill('#000') };
  const grids = new Map();

  function sampleFrom(src, sx, sw, sh, v) {
    const o = document.createElement('canvas'); o.width = C; o.height = R;
    const x = o.getContext('2d');
    x.drawImage(src, sx, 0, sw, sh, 0, 0, C, R);
    const d = x.getImageData(0, 0, C, R).data;
    const r = new Float32Array(N), c = new Array(N), rd = new Float32Array(N), cd = new Array(N);
    const keepAt = 0.2 + 0.8 * v, shrink = 0.45 + 0.55 * v, desat = (1 - v) * 0.85, dim = 0.55 + 0.45 * v;
    for (let k = 0; k < N; k++) {
      const R0 = d[k * 4], G0 = d[k * 4 + 1], B0 = d[k * 4 + 2];
      const l = (0.2126 * R0 + 0.7152 * G0 + 0.0722 * B0) / 255;
      r[k] = S * 0.5 * (0.12 + 0.88 * Math.pow(l, 0.8));
      c[k] = 'rgb(' + Math.round(R0 * 0.86) + ',' + Math.round(G0 * 0.86) + ',' + Math.round(B0 * 0.86) + ')';
      const Y = l * 255;
      const m = (ch) => Math.round((ch + (Y - ch) * desat) * dim * 0.86);
      rd[k] = HS[k] < keepAt ? r[k] * shrink : 0;
      cd[k] = 'rgb(' + m(R0) + ',' + m(G0) + ',' + m(B0) + ')';
    }
    return { r, c, rd, cd };
  }
  function gridsFor(g) {
    if (grids.has(g.id) && grids.get(g.id).v === vitality(g)) return grids.get(g.id).p;
    const v = vitality(g);
    const p = new Promise((res) => {
      if (!g.art) {
        // no artwork in the Steam cache: the game's initials become its picture
        const o = document.createElement('canvas'); o.width = 1920; o.height = 620;
        const x = o.getContext('2d');
        x.fillStyle = '#0c0c0c'; x.fillRect(0, 0, 1920, 620);
        x.fillStyle = '#d9d9d4'; x.font = '600 420px "General Sans", sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'center';
        x.fillText(initials(g.name), 1920 * 0.6, 330);
        return res(sampleFrom(o, 1920 * 0.6 - 0.62 * (620 * W / H), 620 * W / H, 620, v));
      }
      const im = new Image();
      im.onload = () => {
        const nw = im.naturalWidth, nh = im.naturalHeight, sw = Math.min(nw, nh * W / H);
        const sx = Math.max(0, Math.min(nw - sw, g.fx * nw - 0.62 * sw));
        try { res(sampleFrom(im, sx, sw, nh, v)); } catch (e) { res(null); }
      };
      im.onerror = () => res(null);
      im.src = hero(g);
    });
    grids.set(g.id, { v, p });
    return p;
  }

  function fit() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = 'scale(' + s + ')';
    const k = Math.max(0.5, Math.min(2, s * (devicePixelRatio || 1)));
    if (Math.abs(k - K) > 0.01 || cv.width !== Math.round(W * k)) { K = k; cv.width = Math.round(W * K); cv.height = Math.round(H * K); draw(); }
  }
  function draw() {
    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const TAU = Math.PI * 2;
    for (let k = 0; k < N; k++) {
      const r = cur.r[k]; if (r < 0.35) continue;
      ctx.fillStyle = cur.c[k]; ctx.beginPath(); ctx.arc(CX[k], CY[k], r, 0, TAU); ctx.fill();
    }
  }
  let anim = null, raf = 0;
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  function animateTo(tr, tc, o) {
    if (!st.motion || o.dur <= 0) {
      cur.r.set(tr); for (let k = 0; k < N; k++) cur.c[k] = tc ? tc[k] : '#000';
      anim = null; draw(); o.done && o.done(); return;
    }
    anim = { sr: cur.r.slice(), sc: cur.c.slice(), tr, tc, t0: performance.now(), ...o };
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function loop(now) {
    raf = 0; const a = anim; if (!a) return;
    const t = Math.min(1, (now - a.t0) / a.dur), sp = a.spread || 0, maxD = Math.hypot(W, H);
    for (let k = 0; k < N; k++) {
      const dn = sp ? Math.hypot(CX[k] - a.ox, CY[k] - a.oy) / maxD : 0;
      const p = Math.max(0, Math.min(1, (t - dn * sp) / (1 - sp)));
      if (a.mode === 'lerp') {
        const e = easeOut(p), d = a.tr[k] - a.sr[k];
        cur.r[k] = a.sr[k] + d * e + d * 0.12 * Math.sin(e * Math.PI);
        cur.c[k] = e > 0.2 ? a.tc[k] : a.sc[k];
      } else if (p < 0.5) {
        const q = p * 2; cur.r[k] = a.sr[k] * (1 - q * q); cur.c[k] = a.sc[k];
      } else {
        const e = easeOut((p - 0.5) * 2); cur.r[k] = a.tr[k] * (e + 0.16 * Math.sin(e * Math.PI)); cur.c[k] = a.tc ? a.tc[k] : '#000';
      }
    }
    draw();
    if (t < 1) raf = requestAnimationFrame(loop);
    else { anim = null; a.done && a.done(); }
  }
  const ZERO = new Float32Array(N);

  let showTok = 0, wakeT = 0, shownId = null;
  /** Put a game on the screen. Dormant games arrive as they are (fewer dots), then wake up from where they were picked. */
  function showGame(g, origin, opts = {}) {
    const now = performance.now();
    const fast = !opts.slow && now - st.lastSel < 420;
    st.lastSel = now;
    clearTimeout(wakeT);
    const tok = ++showTok;
    const o = origin || { x: 960, y: 540 };
    gridsFor(g).then((gr) => {
      if (tok !== showTok) return;
      if (!gr) { animateTo(ZERO, null, { mode: 'swap', dur: 300 }); return; }
      const v = vitality(g), decayed = st.fade && v < 0.97;
      if (shownId === g.id && !opts.force) {
        if (!decayed) animateTo(gr.r, gr.c, { mode: 'lerp', dur: 500 });
        return;
      }
      shownId = g.id;
      animateTo(decayed ? gr.rd : gr.r, decayed ? gr.cd : gr.c, {
        mode: 'swap', dur: fast ? 280 : 950, spread: fast ? 0 : 0.5, ox: o.x, oy: o.y,
        done: () => {
          if (!decayed || tok !== showTok || Q.has('hold')) return;
          wakeT = setTimeout(() => {
            if (tok !== showTok) return;
            sfx('wake');
            animateTo(gr.r, gr.c, { mode: 'lerp', dur: 450 + 1300 * (1 - v), spread: 0.55, ox: o.x, oy: o.y });
          }, fast ? 420 : 180);
        },
      });
    });
    // warm the neighbours
    const at = order.indexOf(g);
    [order[at + 1], order[at - 1]].forEach((n) => n && gridsFor(n));
  }

  /* ---------- building the screens ---------- */
  function tileHTML(g) {
    const v = vitality(g);
    const style = `--r:${(16 + 30 * v).toFixed(1)}%;--g:${(1 - v * 0.9).toFixed(2)};opacity:${(0.4 + 0.6 * v).toFixed(2)}`;
    const inner = g.art ? `<img src="${cover(g)}" alt="" loading="lazy" decoding="async">` : `<span class="noart">${g.name}</span>`;
    return `<span class="img" style="${style}">${inner}</span>`;
  }
  const row = $('#row');
  function buildRow() {
    const list = order.slice(0, ROW_MAX);
    row.innerHTML = list.map((g, n) => `<div class="item" data-n="${n}"><button class="tile" tabindex="-1" aria-label="${g.name.replace(/"/g, '&quot;')}">${tileHTML(g)}</button><span class="name">${g.name}</span></div>`).join('') +
      `<div class="item lib" data-n="${list.length}"><button class="tile libTile" tabindex="-1" aria-label="Library"><span class="img" style="--r:100%;--g:0;opacity:1"><span class="libIcon">${'<i></i>'.repeat(9)}</span></span></button><span class="name">Library</span></div>`;
    $$('.item', row).forEach((el) => el.addEventListener('click', () => {
      const n = +el.dataset.n;
      if (n === st.i && st.zone === 'row') activate(); else { setZone('row'); setI(n); }
    }));
  }
  function rowOrigin(n) {
    const off = Math.max(0, n - 4) * 136;
    return { x: 80 + n * 136 - off + 88, y: 262, off };
  }
  function setI(n, silent) {
    const max = Math.min(order.length, ROW_MAX);
    n = Math.max(0, Math.min(max, n));
    const changed = n !== st.i;
    st.i = n;
    const o = rowOrigin(n);
    row.style.transform = `translateX(${-o.off}px)`;
    $$('.item', row).forEach((el, k) => { el.classList.toggle('sel', k === n); });
    if (changed && !silent) sfx('move');
    renderInfo();
    if (n < max) showGame(order[n], o);
    paintFocus();
  }
  function renderInfo() {
    const max = Math.min(order.length, ROW_MAX);
    const info = $('#info'), facts = $('#facts');
    if (st.i >= max) {
      $('#title').textContent = 'Library'; $('#title').className = 'rise';
      $('#stateTxt').textContent = order.length + ' games installed';
      $('#meter').innerHTML = '';
      info.querySelector('.actions').style.visibility = 'hidden'; facts.style.visibility = 'hidden';
      animateTo(ZERO, null, { mode: 'swap', dur: 500, spread: 0.4, ox: rowOrigin(st.i).x, oy: 262 }); shownId = null;
      return;
    }
    info.querySelector('.actions').style.visibility = ''; facts.style.visibility = '';
    const g = order[st.i];
    const t = $('#title'); t.textContent = g.name; t.className = (g.name.length > 24 ? 'long ' : '') + 'rise';
    void t.offsetWidth;
    $('#stateTxt').textContent = g.last ? stateName(g) + ' · last played ' + ago(g) : 'Never played';
    $('#meter').innerHTML = meter(meterCount(g));
    $('#fLast').textContent = dateStr(g.last);
    $('#fTime').textContent = playStr(g.mins);
    $('#fSize').textContent = sizeStr(g.size);
  }
  const meter = (n) => Array.from({ length: 5 }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('');

  function openDetail(g, from) {
    st.gi = G.indexOf(g); st.from = from || st.screen;
    const kick = g.last ? stateName(g) + ' · last played ' + ago(g) : 'Installed, never launched';
    $('#dKick').textContent = kick;
    const t = $('#dTitle'); t.textContent = g.name; t.className = g.name.length > 24 ? 'long' : '';
    const rows = [
      ['Last session', dateStr(g.last, true)],
      ['Time played', playStr(g.mins)],
      ['On disk', sizeStr(g.size)],
      ['Drive', g.drive + ':'],
      ['Steam app', String(g.id)],
      ['Library read', dateStr(SNAP)],
    ];
    $('#dFacts').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    $('#dMeter').innerHTML = meter(meterCount(g));
    $('#dStateTxt').textContent = stateName(g);
    const d = days(g);
    $('#dExplain').textContent = !g.last
      ? 'Installed, never launched. It stays a handful of dots until you give it a try.'
      : d <= 7 ? 'Played this week. Every dot is there.'
      : vitality(g) >= 0.5 ? `Not launched for ${d} days. A game starts losing dots after a week without play.`
      : `Not launched for ${d} days. It keeps a trace of itself; picking it wakes it up for a moment.`;
    setScreen('detail', 'dact');
    st.idx.dact = 0;
    showGame(g, { x: 480, y: 540 }, { slow: true, force: shownId !== g.id });
    paintFocus();
  }

  const SORTS = [['recent', 'Recent'], ['played', 'Most played'], ['size', 'Size'], ['az', 'A–Z']];
  function libList() {
    const l = G.slice();
    if (st.sort === 'recent') l.sort((a, b) => b.last - a.last);
    if (st.sort === 'played') l.sort((a, b) => b.mins - a.mins);
    if (st.sort === 'size') l.sort((a, b) => b.size - a.size);
    if (st.sort === 'az') l.sort((a, b) => a.name.localeCompare(b.name));
    return l;
  }
  function cardHTML(g) {
    const meta = st.sort === 'played' ? playStr(g.mins) : st.sort === 'size' ? sizeStr(g.size) : g.last ? ago(g) : 'never launched';
    return `<button class="card" tabindex="-1" data-id="${g.id}"><span class="tile">${tileHTML(g)}</span><span class="cn">${g.name}</span><span class="cm">${meta}</span></button>`;
  }
  function buildLibrary(keepId) {
    $('#libCount').textContent = G.length;
    $('#sorts').innerHTML = SORTS.map(([k, l]) => `<button class="sort${k === st.sort ? ' on' : ''}" tabindex="-1" data-k="${k}">${l}</button>`).join('');
    const list = libList();
    $('#grid').innerHTML = list.map(cardHTML).join('');
    if (keepId) st.idx.grid = Math.max(0, list.findIndex((g) => g.id === keepId));
    $$('.sort').forEach((b, n) => b.addEventListener('click', () => { st.idx.sorts = n; setZone('sorts'); activate(); }));
    $$('#grid .card').forEach((b, n) => b.addEventListener('click', () => { if (st.zone === 'grid' && st.idx.grid === n) activate(); else { st.idx.grid = n; setZone('grid'); libFocus(); } }));
  }
  function libFocus() {
    const cards = $$('#grid .card');
    cards.forEach((c, n) => c.classList.toggle('sel', n === st.idx.grid && st.zone === 'grid'));
    const rowN = Math.floor(st.idx.grid / 8);
    $('#grid').style.transform = `translateY(${-Math.max(0, rowN - 1) * 410}px)`;
    const g = libList()[st.idx.grid];
    if (g && st.zone === 'grid') showGame(g, { x: 960, y: 540 });
  }

  const KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').concat(['-', ':', '␣', '⌫']);
  function buildSearch() {
    $('#keys').innerHTML = KEYS.map((k) => `<button class="key" tabindex="-1">${k}</button>`).join('');
    $$('.key').forEach((b, n) => b.addEventListener('click', () => { st.idx.keys = n; setZone('keys'); activate(); }));
    renderResults();
  }
  function results() {
    const q = st.q.trim().toLowerCase();
    const l = G.slice().sort((a, b) => b.last - a.last);
    return q ? l.filter((g) => g.name.toLowerCase().replace(/[^a-z0-9 :-]/g, '').includes(q)) : l.slice(0, 8);
  }
  function renderResults() {
    $('#qText').textContent = st.q;
    const r = results();
    $('#resLbl').textContent = st.q ? r.length + (r.length === 1 ? ' result' : ' results') : 'Recently played';
    $('#results').innerHTML = r.slice(0, 8).map(cardHTML).join('');
    st.idx.res = Math.min(st.idx.res, Math.max(0, Math.min(8, r.length) - 1));
    $$('#results .card').forEach((b, n) => b.addEventListener('click', () => { st.idx.res = n; setZone('res'); activate(); }));
  }
  function type(k) {
    if (k === '⌫') st.q = st.q.slice(0, -1);
    else if (k === '␣') st.q += ' ';
    else if (st.q.length < 24) st.q += k.toLowerCase();
    renderResults(); paintFocus();
  }

  /* ---------- menu ---------- */
  function renderMenu() {
    const now = new Date();
    $('#mClock').textContent = fmtT.format(now).replace(/^(\d\d):(\d\d)$/, '$1:$2');
    $('#mDate').textContent = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
    const last = G.slice().sort((a, b) => b.last - a.last)[0];
    $('#mResume').textContent = last.name;
    $('#mFade').textContent = st.fade ? 'On' : 'Off';
    $('#mMotion').textContent = st.motion ? 'Full' : 'Reduced';
    $('#mSound').textContent = st.sound ? 'On' : 'Off';
    $('#mSnap').textContent = dateStr(SNAP) + ' · ' + G.length + ' games';
  }
  function openMenu(on) {
    st.menu = on;
    $('#menu').classList.toggle('open', on);
    $('#menu').setAttribute('aria-hidden', on ? 'false' : 'true');
    if (on) { st.prevZone = st.zone; st.zone = 'menu'; renderMenu(); sfx('select'); }
    else { st.zone = st.prevZone || 'row'; sfx('back'); }
    paintFocus();
  }

  /* ---------- screens, zones, focus ---------- */
  function setScreen(name, zone) {
    st.screen = name;
    [...body.classList].filter((c) => c.startsWith('s-')).forEach((c) => body.classList.remove(c));
    body.classList.add('s-' + name);
    $$('.tab').forEach((t) => t.classList.toggle('on', (t.dataset.act === 'home' && (name === 'home' || name === 'detail')) || t.dataset.act === name));
    if (zone) st.zone = zone;
  }
  function setZone(z) { st.zone = z; paintFocus(); }
  function zoneEls(z) {
    switch (z) {
      case 'head': return $$('[data-zone=head]');
      case 'act': return $$('[data-zone=act]');
      case 'dact': return $$('[data-zone=dact]');
      case 'sorts': return $$('.sort');
      case 'grid': return $$('#grid .card');
      case 'keys': return $$('.key');
      case 'res': return $$('#results .card');
      case 'menu': return $$('[data-zone=menu]');
      case 'boot': return $$('.pAvatar');
      default: return [];
    }
  }
  function paintFocus() {
    $$('.focus').forEach((e) => e.classList.remove('focus'));
    if (st.zone === 'row') { const it = $$('.item', row)[st.i]; it && it.classList.add('focus'); }
    else if (st.zone === 'grid') libFocus();
    else { const el = zoneEls(st.zone)[st.idx[st.zone]]; el && el.classList.add('focus'); }
    if (st.zone !== 'grid') $$('#grid .card').forEach((c) => c.classList.remove('sel'));
    $$('#results .card').forEach((c, n) => c.classList.toggle('sel', st.zone === 'res' && n === st.idx.res));
    hints();
  }
  function mainZone() { return { home: 'row', library: 'grid', search: 'keys', detail: 'dact' }[st.screen] || 'row'; }

  function move(dx, dy) {
    const z = st.zone, ix = st.idx;
    const clampIn = (k, n) => Math.max(0, Math.min(n - 1, k));
    let moved = true;
    if (z === 'row') {
      if (dx) setI(st.i + dx);
      else if (dy > 0 && st.i < Math.min(order.length, ROW_MAX)) { ix.act = 0; setZone('act'); }
      else if (dy < 0) { ix.head = 0; setZone('head'); }
      else moved = false;
      if (dx) return;
    } else if (z === 'act' || z === 'dact' || z === 'menu' || z === 'sorts' || z === 'head') {
      const n = zoneEls(z).length;
      if (dx) ix[z] = clampIn(ix[z] + dx, n);
      else if (dy < 0 && (z === 'act')) { setZone('row'); return; }
      else if (dy < 0 && (z === 'dact' || z === 'sorts')) { setZone('head'); }
      else if (dy > 0 && z === 'head') { setZone(mainZone()); if (st.screen === 'home') setI(st.i, true); return; }
      else if (dy > 0 && z === 'sorts') { setZone('grid'); return; }
      else moved = false;
    } else if (z === 'grid' || z === 'keys' || z === 'res') {
      const cols = z === 'grid' ? 8 : z === 'keys' ? 10 : 4, n = zoneEls(z).length;
      const k = ix[z], col = k % cols;
      if (dx > 0 && z === 'keys' && col === cols - 1 && $$('#results .card').length) { ix.res = 0; setZone('res'); sfx('move'); return; }
      if (dx < 0 && z === 'res' && col === 0) { setZone('keys'); sfx('move'); return; }
      if (dy < 0 && k < cols) { setZone(z === 'grid' ? 'sorts' : 'head'); sfx('move'); return; }
      const nk = k + dx + dy * cols;
      if (nk >= 0 && nk < n && !(dx && Math.floor(nk / cols) !== Math.floor(k / cols))) ix[z] = nk; else moved = false;
    }
    if (moved) sfx('move');
    paintFocus();
  }

  function activate() {
    const z = st.zone;
    if (z === 'boot') return start();
    if (z === 'row') {
      if (st.i >= Math.min(order.length, ROW_MAX)) return goLibrary();
      return play(order[st.i]);
    }
    const el = zoneEls(z)[st.idx[z]];
    if (!el) return;
    if (z === 'head') {
      const a = el.dataset.act;
      if (a === 'menu') return openMenu(true);
      sfx('select');
      if (a === 'home') return goHome();
      if (a === 'library') return goLibrary();
      if (a === 'search') return goSearch();
    }
    if (z === 'act') { if (el.dataset.act === 'play') return play(order[st.i]); sfx('select'); return openDetail(order[st.i], 'home'); }
    if (z === 'dact') { if (el.dataset.act === 'play') return play(G[st.gi]); return back(); }
    if (z === 'sorts') { const id = (libList()[st.idx.grid] || {}).id; st.sort = el.dataset.k; buildLibrary(id); sfx('select'); paintFocus(); return; }
    if (z === 'grid' || z === 'res') { sfx('select'); return openDetail(G.find((g) => g.id === +el.dataset.id), st.screen); }
    if (z === 'keys') { sfx('move'); return type(KEYS[st.idx.keys]); }
    if (z === 'menu') {
      const a = el.dataset.act; sfx('select');
      if (a === 'resume') { openMenu(false); return play(G.slice().sort((x, y) => y.last - x.last)[0]); }
      if (a === 'fade') { st.fade = !st.fade; refreshAll(); }
      if (a === 'motion') { st.motion = !st.motion; body.classList.toggle('reduced', !st.motion); }
      if (a === 'sound') { st.sound = !st.sound; if (st.sound) sfx('select'); }
      renderMenu(); paintFocus();
    }
  }
  function back() {
    if (st.menu) return openMenu(false);
    if (st.screen === 'detail') { sfx('back'); return st.from === 'library' ? goLibrary(true) : st.from === 'search' ? goSearch(true) : goHome(); }
    if (st.screen === 'library' || st.screen === 'search') { sfx('back'); return goHome(); }
    if (st.screen === 'home') { if (st.zone !== 'row') { setZone('row'); sfx('back'); } else openMenu(true); }
  }
  function goHome() { setScreen('home', 'row'); setI(st.i, true); shownId = null; setI(st.i, true); }
  function goLibrary(keep) { setScreen('library', 'grid'); if (!keep) { buildLibrary(); st.idx.grid = 0; } paintFocus(); }
  function goSearch(keep) { setScreen('search', 'keys'); if (!keep) { st.q = ''; st.idx.keys = 0; renderResults(); } paintFocus(); }
  function refreshAll() { buildRow(); setI(st.i, true); if (st.screen === 'library') buildLibrary((libList()[st.idx.grid] || {}).id); shownId = null; if (st.screen === 'home') setI(st.i, true); }

  /* ---------- launch ---------- */
  let launching = false;
  function play(g) {
    if (launching || !g) return;
    launching = true; sfx('launch');
    animateTo(ZERO, null, { mode: 'swap', dur: 700, spread: 0.45, ox: 960, oy: 540, done: () => {
      $('#lName').textContent = g.name; setScreen('launch', 'none'); hints();
      setTimeout(() => {
        // back from the game: it is played now, so it is awake again (in this session only)
        g.last = SNAP; grids.delete(g.id);
        order = [g].concat(order.filter((x) => x !== g));
        launching = false; shownId = null; st.i = 0;
        buildRow(); setScreen('home', 'row'); setI(0, true); paintFocus();
      }, 2600);
    } });
  }

  /* ---------- boot ---------- */
  function boot() {
    setScreen('boot', 'boot');
    const bc = $('#bootCv'), bx = bc.getContext('2d');
    const k = Math.max(1, Math.min(2, devicePixelRatio || 1));
    bc.width = W * k; bc.height = H * k;
    const o = document.createElement('canvas'); o.width = W / 8; o.height = H / 8;
    const x = o.getContext('2d');
    x.fillStyle = '#fff'; x.font = '600 34px "General Sans", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    if ('letterSpacing' in x) x.letterSpacing = '9px';
    x.fillText('PAUSE', o.width / 2 + 4, o.height / 2 - 14);
    const d = x.getImageData(0, 0, o.width, o.height).data, pts = [];
    for (let yy = 0; yy < o.height; yy++) for (let xx = 0; xx < o.width; xx++) { const a = d[(yy * o.width + xx) * 4 + 3]; if (a > 60) pts.push([xx * 8 + 4, yy * 8 + 4, a / 255]); }
    const t0 = performance.now(), dur = st.motion ? 1500 : 1;
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      bx.setTransform(k, 0, 0, k, 0, 0); bx.clearRect(0, 0, W, H); bx.fillStyle = '#F2F2EE';
      for (const [px, py, a] of pts) {
        const dn = Math.hypot(px - 960, py - 430) / 600, p = Math.max(0, Math.min(1, (t - dn * 0.5) / 0.5)), e = easeOut(p);
        const rr = 3.4 * a * (e + 0.2 * Math.sin(e * Math.PI)); if (rr < 0.2) continue;
        bx.beginPath(); bx.arc(px, py, rr, 0, Math.PI * 2); bx.fill();
      }
      if (t < 1) requestAnimationFrame(tick); else { $('#profile').classList.add('show'); paintFocus(); }
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(tick));
    $('#pHint').textContent = 'Library read ' + dateStr(SNAP) + ' · ' + G.length + ' games';
  }
  let started = false;
  function start() {
    if (started) return; started = true;
    audio(); sfx('boot');
    setScreen('home', 'row'); buildRow(); st.i = 0; setI(0, true);
    paintFocus();
  }

  /* ---------- hints ---------- */
  const HINTS = {
    row: [['↵', 'A', 'Play'], ['↓', '↓', 'Options'], ['M', '☰', 'Menu']],
    lib: [['↵', 'A', 'Open library'], ['M', '☰', 'Menu']],
    act: [['↵', 'A', 'Select'], ['Esc', 'B', 'Back']],
    dact: [['↵', 'A', 'Select'], ['Esc', 'B', 'Back']],
    head: [['↵', 'A', 'Open'], ['↓', '↓', 'Down']],
    grid: [['↵', 'A', 'Details'], ['Esc', 'B', 'Back']],
    res: [['↵', 'A', 'Details'], ['Esc', 'B', 'Back']],
    sorts: [['↵', 'A', 'Sort'], ['Esc', 'B', 'Back']],
    keys: [['↵', 'A', 'Type'], ['⌫', 'X', 'Delete'], ['Esc', 'B', 'Back']],
    menu: [['↵', 'A', 'Toggle'], ['Esc', 'B', 'Close']],
    boot: [['↵', 'A', 'Start']],
  };
  function hints() {
    let z = st.zone;
    if (z === 'row' && st.i >= Math.min(order.length, ROW_MAX)) z = 'lib';
    const h = HINTS[z] || [];
    $('#hints').innerHTML = h.map(([kb, pad, l]) => `<span><b class="${st.pad && pad.length === 1 && /[A-Z]/.test(pad) ? 'pad' : ''}">${st.pad ? pad : kb}</b>${l}</span>`).join('');
  }

  /* ---------- input ---------- */
  function usePad(on) { if (st.pad !== on) { st.pad = on; hints(); } }
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    usePad(false);
    const k = e.key;
    const map = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (map[k]) { e.preventDefault(); if (!launching) move(...map[k]); return; }
    if (k === 'Enter' || (k === ' ' && st.screen !== 'search')) { e.preventDefault(); if (!launching) activate(); return; }
    if (k === 'Escape') { e.preventDefault(); back(); return; }
    if (st.screen === 'search' && !st.menu) {
      if (k === 'Backspace') { e.preventDefault(); type('⌫'); return; }
      if (k === ' ') { e.preventDefault(); type('␣'); return; }
      if (/^[a-z0-9:\-]$/i.test(k)) { type(k.toUpperCase()); return; }
    }
    if (k === 'Backspace') { e.preventDefault(); back(); return; }
    if ((k === 'm' || k === 'M') && st.screen !== 'boot' && st.screen !== 'launch') openMenu(!st.menu);
  });
  $$('.focusable[data-zone]').forEach((el) => el.addEventListener('click', () => {
    const z = el.dataset.zone, list = zoneEls(z), n = list.indexOf(el);
    if (z === 'menu' && !st.menu) return;
    if (n >= 0) st.idx[z] = n;
    st.zone = z; activate(); paintFocus();
  }));
  $('#menu').addEventListener('click', (e) => { if (e.target === $('#menu')) openMenu(false); });
  let wheelT = 0;
  stage.addEventListener('wheel', (e) => {
    if (st.screen !== 'home' || st.menu) return;
    e.preventDefault();
    const now = performance.now(); if (now - wheelT < 140) return; wheelT = now;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (st.zone !== 'row') setZone('row');
    setI(st.i + (d > 0 ? 1 : -1));
  }, { passive: false });

  // gamepad: A=0 B=1 X=2 Y=3 Start=9 Home=16, d-pad 12-15, left stick
  const padPrev = {}; let padRep = { dir: '', t: 0, n: 0 };
  function pollPad(now) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p) continue;
      const b = (i) => p.buttons[i] && p.buttons[i].pressed;
      const edge = (i) => { const v = b(i), was = padPrev[p.index + ':' + i]; padPrev[p.index + ':' + i] = v; return v && !was; };
      if (edge(0)) { usePad(true); if (!launching) activate(); }
      if (edge(1)) { usePad(true); back(); }
      if (edge(2)) { usePad(true); if (st.screen === 'search') type('⌫'); }
      if (edge(9) || edge(16)) { usePad(true); if (st.screen !== 'boot' && st.screen !== 'launch') openMenu(!st.menu); }
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      let dir = '';
      if (b(14) || ax < -0.55) dir = 'L'; else if (b(15) || ax > 0.55) dir = 'R'; else if (b(12) || ay < -0.55) dir = 'U'; else if (b(13) || ay > 0.55) dir = 'D';
      if (dir) {
        usePad(true);
        const wait = padRep.n === 0 ? 0 : padRep.n === 1 ? 380 : 110;
        if (dir !== padRep.dir) padRep = { dir, t: now, n: 0 };
        if (now - padRep.t >= wait) { padRep.t = now; padRep.n++; if (!launching) move(dir === 'L' ? -1 : dir === 'R' ? 1 : 0, dir === 'U' ? -1 : dir === 'D' ? 1 : 0); }
      } else padRep = { dir: '', t: 0, n: 0 };
      break;
    }
    requestAnimationFrame(pollPad);
  }
  addEventListener('gamepadconnected', () => usePad(true));
  requestAnimationFrame(pollPad);

  /* ---------- clock + start ---------- */
  // the clock shows the visitor's own time
  const localT = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
  function tickClock() { $('#clock').textContent = localT.format(new Date()); }
  tickClock(); setInterval(tickClock, 10000);

  addEventListener('resize', fit); fit();
  body.classList.toggle('reduced', !st.motion);
  if (Q.has('clean')) body.classList.add('clean');
  buildSearch();
  const startAt = Q.get('screen');
  if (EMBED || startAt) {
    started = true; buildRow();
    setScreen('home', 'row'); setI(Math.min(+(Q.get('i') || 0), ROW_MAX), true);
    if (startAt === 'library') goLibrary();
    if (startAt === 'search') { goSearch(); st.q = Q.get('q') || ''; renderResults(); }
    if (startAt === 'detail') openDetail(order[+(Q.get('i') || 0)], 'home');
    if (startAt === 'menu') openMenu(true);
    if (Q.has('fadeoff')) { st.fade = false; refreshAll(); }
    paintFocus();
  } else boot();
})();
