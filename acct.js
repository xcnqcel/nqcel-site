// Market Bandit · nqcel.com: sign in, sign up and the account page. Everything from the server goes on the page as text, never HTML.
(() => {
  'use strict';
  const MB = window.MB, page = document.body.dataset.page;
  const $ = (id) => document.getElementById(id);
  const TERMS = '2026-12-03';
  const say = (el, text, cls) => { if (!el) return; el.textContent = text || ''; el.className = `msg${cls ? ' ' + cls : ''}`; };
  const day = (ms) => new Date(Number(ms)).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const money = (c) => (Number(c) / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  const next = () => { const n = new URLSearchParams(location.search).get('next'); return n === 'buy' ? '/account/?buy=1' : '/account/'; };
  const el = (tag, props, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return e;
  };

  // ---- the scene's stars (drawn once, again on resize)
  (function stars() {
    const c = $('stars'); if (!c) return;
    const draw = () => {
      const r = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
      c.width = w * r; c.height = h * r;
      const g = c.getContext('2d'); g.scale(r, r);
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0, n = Math.round(w * h / 5200); i < n; i++) {
        const y = rnd() * h * .72, a = .15 + rnd() * .55;
        g.fillStyle = rnd() < .06 ? `rgba(0,199,253,${a})` : `rgba(255,255,255,${a})`;
        g.fillRect(rnd() * w, y, rnd() < .1 ? 1.6 : 1, rnd() < .1 ? 1.6 : 1);
      }
    };
    draw(); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 150); });
  })();

  // ---- (4 Dec) the sign-in page's demo chart: simulated candles (buyers cyan, sellers white), Compass-style levels, delta
  // bubbles. Made up as it goes (labelled "Demo · simulated"); still when reduced motion is asked for.
  (function demo() {
    const c = $('demo'); if (!c) return;
    const g = c.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const W = 9, GAP = 4, STEP = W + GAP, TICK = 0.25;
    let seed = 20261204; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const bars = []; let px = 21450, vol = 3.2, drift = 0;
    const next = () => {
      drift = drift * 0.9 + (rnd() - 0.5) * 0.9; vol = Math.max(1.4, Math.min(6, vol + (rnd() - 0.5) * 0.6));
      const o = px, cl = Math.round((o + drift * vol + (rnd() - 0.5) * vol * 2) / TICK) * TICK;
      const h = Math.max(o, cl) + rnd() * vol * 0.9, l = Math.min(o, cl) - rnd() * vol * 0.9;
      px = cl; return { o, h, l, c: cl, d: rnd() < 0.12 ? (cl >= o ? 1 : -1) * (0.5 + rnd()) : 0 };
    };
    let w = 0, hgt = 0, dpr = 1, lo = 0, hi = 0, off = 0, last = 0, live = null;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); w = c.clientWidth; hgt = c.clientHeight; c.width = Math.round(w * dpr); c.height = Math.round(hgt * dpr); };
    size(); addEventListener('resize', () => { size(); draw(); });
    const N = () => Math.ceil(w / STEP) + 2;
    while (bars.length < N() + 4) bars.push(next());
    live = next(); live.c = live.o; live.h = live.l = live.o;
    const y = (v) => hgt - 14 - ((v - lo) / Math.max(1, hi - lo)) * (hgt - 28);
    function draw() {
      const n = N(), view = bars.slice(-n).concat([live]);
      let mn = Infinity, mx = -Infinity; for (const b of view) { mn = Math.min(mn, b.l); mx = Math.max(mx, b.h); }
      const pad = (mx - mn) * 0.12 + 2;
      if (!hi) { lo = mn - pad; hi = mx + pad; } else { lo += (mn - pad - lo) * 0.08; hi += (mx + pad - hi) * 0.08; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, hgt);
      // the grid
      g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1; g.beginPath();
      for (let x = (-off % 52) + 52; x < w; x += 52) { g.moveTo(Math.round(x) + .5, 0); g.lineTo(Math.round(x) + .5, hgt); }
      g.stroke();
      // the levels: a ladder around the session's middle, every 8 points
      const mid = Math.round(((lo + hi) / 2) / 8) * 8;
      g.font = '600 9px "JetBrains Mono", ui-monospace, monospace'; g.textAlign = 'right'; g.textBaseline = 'bottom';
      for (let k = -4; k <= 4; k++) {
        const v = mid + k * 8, yy = Math.round(y(v)) + .5; if (yy < 4 || yy > hgt - 4) continue;
        g.setLineDash(k === 0 ? [] : [4, 5]); g.strokeStyle = k === 0 ? 'rgba(0,199,253,.55)' : 'rgba(255,255,255,.22)';
        g.beginPath(); g.moveTo(0, yy); g.lineTo(w - 64, yy); g.stroke();
        g.fillStyle = k === 0 ? 'rgba(0,199,253,.9)' : 'rgba(255,255,255,.5)';
        g.fillText(k === 0 ? 'PIVOT' : `${k > 0 ? '+' : '−'}${Math.abs(k) * 8}`, w - 66, yy - 2);
      }
      g.setLineDash([]);
      // the candles
      const x0 = w - 70 - (view.length - 1) * STEP + off;
      view.forEach((b, i) => {
        const x = Math.round(x0 + i * STEP), up = b.c >= b.o, col = up ? '#00C7FD' : '#F2F2F2';
        g.fillStyle = col; g.globalAlpha = up ? 1 : 0.86;
        g.fillRect(x + W / 2 - 0.5, Math.round(y(b.h)), 1, Math.max(1, Math.round(y(b.l) - y(b.h))));
        const t = Math.round(y(Math.max(b.o, b.c))), bh = Math.max(1, Math.round(y(Math.min(b.o, b.c))) - t);
        g.fillRect(x, t, W, bh); g.globalAlpha = 1;
        if (b.d) { const r = 3 + Math.abs(b.d) * 5; g.beginPath(); g.arc(x + W / 2, y(b.d > 0 ? b.l : b.h) + (b.d > 0 ? r + 3 : -r - 3), r, 0, 7);
          g.fillStyle = b.d > 0 ? 'rgba(0,199,253,.22)' : 'rgba(242,242,242,.16)'; g.fill(); g.strokeStyle = b.d > 0 ? 'rgba(0,199,253,.8)' : 'rgba(242,242,242,.6)'; g.stroke(); }
      });
      // the price tag
      const py = Math.round(y(live.c)) + .5, up = live.c >= live.o;
      g.strokeStyle = up ? 'rgba(0,199,253,.6)' : 'rgba(242,242,242,.5)'; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(0, py); g.lineTo(w - 60, py); g.stroke(); g.setLineDash([]);
      g.fillStyle = up ? '#00C7FD' : '#F2F2F2'; g.fillRect(w - 58, py - 9, 58, 18);
      g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      g.fillText(live.c.toFixed(2), w - 29, py + 1);
    }
    function tick(t) {
      const dt = Math.min(100, t - (last || t)); last = t;
      // the live candle moves; every ~1.6s it closes and the chart slides one candle left
      const k = live.c + (rnd() - 0.5 + drift * 0.08) * vol * 0.35, v = Math.round(k / TICK) * TICK;
      if (rnd() < 0.35) { live.c = v; live.h = Math.max(live.h, v); live.l = Math.min(live.l, v); }
      off += (dt / 1600) * STEP;
      if (off >= STEP) { off -= STEP; bars.push(live); if (bars.length > 400) bars.splice(0, 200); px = live.c; live = next(); live.o = live.h = live.l = live.c = px; }
      draw(); if (!document.hidden) requestAnimationFrame(tick); else { last = 0; running = false; }
    }
    let running = false; const go = () => { if (running || still) return; running = true; requestAnimationFrame(tick); };
    draw(); go(); document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
  })();
  for (const b of document.querySelectorAll('[data-eye]')) b.addEventListener('click', () => {
    const i = $(b.dataset.eye), show = i.type === 'password';
    i.type = show ? 'text' : 'password'; b.textContent = show ? 'Hide' : 'Show'; b.setAttribute('aria-label', show ? 'Hide the password' : 'Show the password');
  });
  const busy = (btn, on, label) => {
    if (!btn) return;
    if (on) { btn.dataset.label = btn.textContent; btn.disabled = true; btn.replaceChildren(Object.assign(document.createElement('i'), { className: 'spin' }), document.createTextNode(label || btn.textContent)); }
    else { btn.disabled = false; btn.textContent = btn.dataset.label || btn.textContent; }
  };

  // ---- sign in and create account: one page, the two forms swapped in place (no reload, no jump)
  let MODE = page === 'signup' ? 'signup' : 'login';
  const msgOf = () => $(MODE === 'signup' ? 'msg' : 'lmsg');
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function switchTo(mode, push) {
    if (mode === MODE || (mode !== 'login' && mode !== 'signup')) return;
    const sheet = $('authsheet'), h0 = sheet.getBoundingClientRect().height;
    MODE = mode; document.body.dataset.page = mode;
    for (const x of document.querySelectorAll('.pane, .pitch')) x.hidden = x.dataset.for !== mode;
    for (const a of document.querySelectorAll('.seg a')) { if (a.dataset.mode === mode) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
    $('tbmode').textContent = mode === 'signup' ? 'Create' : 'Sign in';
    const sw = $('hdrswap'), other = mode === 'signup' ? 'login' : 'signup';
    sw.dataset.mode = other; sw.href = `/${other}/`; sw.textContent = other === 'signup' ? 'Create account' : 'Sign in';
    document.title = `${mode === 'signup' ? 'Create your account' : 'Sign in'} · Market Bandit`;
    sheet.setAttribute('aria-labelledby', `h-${mode}`);
    if (push) history.pushState({ mode }, '', `/${mode}/${location.search}`);
    // the card grows or shrinks to its new form smoothly; the new form fades in
    const pane = document.querySelector(`.pane[data-for="${mode}"]`), pitch = document.querySelector(`.pitch[data-for="${mode}"]`);
    if (!REDUCED) {
      for (const x of [pane, pitch]) { x.classList.remove('enter'); void x.offsetWidth; x.classList.add('enter'); }
      const h1 = sheet.getBoundingClientRect().height;
      if (Math.abs(h1 - h0) > 1) {
        sheet.style.height = `${h0}px`; sheet.style.overflow = 'hidden'; void sheet.offsetHeight;
        sheet.style.transition = 'height .32s cubic-bezier(.2,.8,.2,1)'; sheet.style.height = `${h1}px`;
        const done = () => { sheet.style.height = ''; sheet.style.overflow = ''; sheet.style.transition = ''; sheet.removeEventListener('transitionend', done); };
        sheet.addEventListener('transitionend', done); setTimeout(done, 450);
      }
    }
    const first = pane.querySelector(mode === 'signup' ? '.gdoc' : '#login');
    if (push && first && matchMedia('(pointer: fine)').matches) first.focus({ preventScroll: true });
  }

  // ---- Sign in with Google (Google's own button, in both forms; the server checks what it gives)
  function google(onCred) {
    const id = MB.config && MB.config.google;
    if (!id) { $('lgwrap').hidden = true; $('gwrap').hidden = true; return; }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = () => {
      try {
        window.google.accounts.id.initialize({ client_id: id, callback: (r) => onCred(r && r.credential), ux_mode: 'popup', auto_select: false, itp_support: true });
        const o = { theme: 'filled_black', size: 'large', shape: 'rectangular', width: 320, logo_alignment: 'left' };
        window.google.accounts.id.renderButton($('lgbtn'), { ...o, text: 'signin_with' });
        window.google.accounts.id.renderButton($('gbtn'), { ...o, text: 'signup_with' });
      } catch {}
    };
    document.head.append(s);
  }
  async function withGoogle(cred, terms, version) {
    const m = msgOf();
    if (!cred) { say(m, 'Google sign-in did not go through. Try again.', 'bad'); return; }
    say(m, 'Signing you in…');
    const r = await MB.call('POST', '/v1/web/google', { credential: cred, terms: !!terms, termsVersion: version || TERMS, ref: MB.ref() });
    if (r.ok) { location.href = next(); return; }
    if (r.j.error === 'terms') { say(m, ''); switchTo('signup', true); say($('msg'), "You're new here: read the Terms and the Privacy Policy above, tick the box, then continue with Google again."); return; }
    say(m, r.j.message || 'That did not go through. Try again.', 'bad');
  }

  // ---- sign up
  function strength(pw) {
    if (!pw) return 0;
    let s = pw.length >= 8 ? 1 : 0;
    if (pw.length >= 12) s++;
    if (/[a-z]/.test(pw) && /[A-Z0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 16) s++;
    return Math.max(1, Math.min(4, s));
  }
  // ---- the terms gate: the Terms of Service and the Privacy Policy (the home page's own text) read to the end, each, before the
  // box that accepts them unlocks; Google's button waits for it too
  const DOCS = { terms: { id: 'l-terms', title: 'Terms of Service' }, privacy: { id: 'l-privacy', title: 'Privacy Policy' } };
  const G = { docs: null, version: TERMS, read: new Set(), cur: 'terms', back: null };
  const isoOf = (t) => { const m = /effective\s+([A-Za-z]+ \d{1,2}, \d{4})/.exec(t || ''); const d = m ? new Date(m[1]) : null; return d && !isNaN(d) ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : ''; };
  async function loadLegal() {
    if (G.docs) return G.docs;
    const html = await fetch('/', { cache: 'no-cache' }).then((r) => r.text());
    const doc = new DOMParser().parseFromString(html, 'text/html'), out = {};
    for (const [k, d] of Object.entries(DOCS)) {
      const src = doc.getElementById(d.id); if (!src) throw new Error('missing ' + k);
      const box = document.createElement('div');
      for (const n of src.childNodes) box.append(document.importNode(n, true));
      box.querySelectorAll('script,style,iframe,object,embed,form,input,button').forEach((x) => x.remove());
      box.querySelectorAll('*').forEach((x) => { for (const a of [...x.attributes]) if (/^on/i.test(a.name) || a.name === 'id' || a.name === 'style') x.removeAttribute(a.name); });
      box.querySelectorAll('a[href]').forEach((a) => { if (!/^(https?:|mailto:|\/|#)/i.test(a.getAttribute('href'))) a.removeAttribute('href'); a.target = '_blank'; a.rel = 'noopener'; });
      box.append(el('p', { class: 'endmark' }, `End of the ${d.title}`));
      out[k] = { node: box, date: isoOf((src.querySelector('.ldate') || {}).textContent) };
    }
    G.docs = out;
    G.version = `read T${out.terms.date || '?'} P${out.privacy.date || '?'}`.slice(0, 32);
    try { for (const k of JSON.parse(sessionStorage.getItem('mb-read:' + G.version) || '[]')) if (DOCS[k]) G.read.add(k); } catch {}
    gateUi();
    return out;
  }
  const allRead = () => G.read.has('terms') && G.read.has('privacy');
  function gateUi() {
    for (const k of Object.keys(DOCS)) {
      const r = G.read.has(k);
      document.querySelector(`.gdoc[data-doc="${k}"]`).classList.toggle('read', r);
      $('st-' + k).textContent = r ? 'Read to the end' : 'Not read yet';
      document.querySelector(`.gdoc[data-doc="${k}"] .go`).textContent = r ? 'Read again' : 'Read';
      document.querySelector(`.ltabs button[data-doc="${k}"]`).classList.toggle('read', r);
    }
    $('gcount').textContent = `${G.read.size} of 2 read`;
    const ok = allRead();
    $('gate').classList.toggle('done', ok);
    $('terms').disabled = !ok; $('termsl').classList.toggle('locked', !ok);
    if (!ok) $('terms').checked = false;
  }
  function markRead(k) {
    if (G.read.has(k)) return;
    G.read.add(k);
    try { sessionStorage.setItem('mb-read:' + G.version, JSON.stringify([...G.read])); } catch {}
    gateUi();
    if (allRead()) { $('gate').classList.remove('need'); const m = $('msg'); if (m && /Read the Terms/.test(m.textContent)) say(m, ''); }
  }
  function progress() {
    const b = $('rd-body'), room = b.scrollHeight - b.clientHeight;
    const pct = room <= 4 ? 1 : Math.min(1, b.scrollTop / room);
    $('rd-bar').style.width = `${Math.round(pct * 100)}%`;
    if (room <= 4 || b.scrollTop + b.clientHeight >= b.scrollHeight - 6) markRead(G.cur);
    const done = G.read.has(G.cur), other = G.cur === 'terms' ? 'privacy' : 'terms';
    $('rd-hint').textContent = done ? `${DOCS[G.cur].title}: read` : `Scroll to the end to continue · ${Math.round(pct * 100)}%`;
    $('rd-hint').className = done ? 'ok' : '';
    $('rd-next').disabled = !done;
    $('rd-next').textContent = !G.read.has(other) ? `Next: ${DOCS[other].title}` : 'Done';
  }
  function show(k) {
    G.cur = k;
    for (const b of document.querySelectorAll('.ltabs button')) b.setAttribute('aria-selected', String(b.dataset.doc === k));
    $('rd-title').textContent = DOCS[k].title;
    $('rd-step').textContent = `Legal · ${k === 'terms' ? 1 : 2} of 2`;
    $('rd-body').replaceChildren(G.docs[k].node);
    $('rd-body').scrollTop = 0;
    requestAnimationFrame(progress);
    $('rd-body').focus({ preventScroll: true });
  }
  async function openReader(k) {
    G.back = document.activeElement;
    $('reader').hidden = false; document.body.classList.add('noscroll');
    try { await loadLegal(); } catch { $('rd-body').replaceChildren(el('p', null, "The terms didn't load. Check your connection and try again, or read them at ", el('a', { href: '/#legal', target: '_blank', rel: 'noopener' }, 'nqcel.com'), '.')); return; }
    show(k || (!G.read.has('terms') ? 'terms' : !G.read.has('privacy') ? 'privacy' : 'terms'));
  }
  function closeReader() { $('reader').hidden = true; document.body.classList.remove('noscroll'); if (G.back && G.back.focus) G.back.focus(); }
  function gate() {
    $('rd-body').addEventListener('scroll', progress, { passive: true });
    addEventListener('resize', () => { if (!$('reader').hidden) progress(); });
    for (const b of document.querySelectorAll('.gdoc')) b.addEventListener('click', () => openReader(b.dataset.doc));
    for (const b of document.querySelectorAll('.ltabs button')) b.addEventListener('click', () => show(b.dataset.doc));
    $('rd-next').addEventListener('click', () => { const other = G.cur === 'terms' ? 'privacy' : 'terms'; if (!G.read.has(other)) show(other); else { closeReader(); if (allRead()) $('terms').focus(); } });
    $('rd-x').addEventListener('click', closeReader);
    $('reader').addEventListener('click', (e) => { if (e.target === $('reader')) closeReader(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('reader').hidden) closeReader(); });
    $('termsl').addEventListener('click', (e) => { if (!allRead()) { e.preventDefault(); openReader(); } });
    loadLegal().catch(() => {});
  }

  async function auth() {
    gate();
    for (const a of document.querySelectorAll('a[data-mode]')) a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); switchTo(a.dataset.mode, true); });
    addEventListener('popstate', () => switchTo(/\/signup\/?$/.test(location.pathname) ? 'signup' : 'login', false));
    $('pw').addEventListener('input', () => { const n = strength($('pw').value); $('meter').dataset.s = String(n); $('pwhint').textContent = !$('pw').value ? '8 or more' : $('pw').value.length < 8 ? `${8 - $('pw').value.length} more` : ['', 'okay', 'good', 'strong', 'very strong'][n]; });
    $('terms').addEventListener('change', () => { $('termsl').classList.remove('need'); $('gate').classList.remove('need'); });
    const needTerms = (m, text) => {
      if (!allRead()) { $('gate').classList.add('need'); say(m, 'Read the Terms of Service and the Privacy Policy to the end first.', 'bad'); openReader(); return; }
      $('termsl').classList.add('need'); say(m, text, 'bad'); $('terms').focus();
    };
    await MB.ready;
    if (MB.me) { location.replace(next()); return; }
    const ref = MB.ref();
    if (ref) { $('refnote').textContent = `Invited by ${ref.code}`; $('refnote').hidden = false; }
    if (new URLSearchParams(location.search).get('google')) say($('msg'), "You're new here: read the Terms and the Privacy Policy above, tick the box, then continue with Google again.");
    google((cred) => {
      if (MODE !== 'signup') { withGoogle(cred, false); return; }
      if (!allRead() || !$('terms').checked) { needTerms($('msg'), 'Tick the box to accept the terms first, then continue with Google.'); return; }
      withGoogle(cred, true, G.version);
    });
    // sign in
    $('lf').addEventListener('submit', async (e) => {
      e.preventDefault();
      const login = $('login').value.trim(), pw = $('lpw').value, m = $('lmsg');
      if (!login || !pw) { say(m, 'Type your email (or user name) and password.', 'bad'); return; }
      busy($('lgo'), true, 'Signing in'); say(m, '');
      const r = await MB.call('POST', '/v1/web/login', { login, password: pw });
      if (r.ok) { location.href = next(); return; }
      busy($('lgo'), false);
      say(m, r.j.message || 'That did not go through. Try again.', 'bad');
    });
    // create account
    $('f').addEventListener('submit', async (e) => {
      e.preventDefault();
      const m = $('msg'), email = $('email').value.trim(), pw = $('pw').value;
      if (!allRead() || !$('terms').checked) { needTerms(m, 'Tick the box to accept the terms first.'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say(m, 'Type the email address you want to use.', 'bad'); $('email').focus(); return; }
      if (pw.length < 8) { say(m, 'Use at least 8 characters for the password.', 'bad'); $('pw').focus(); return; }
      busy($('go'), true, 'Creating'); say(m, '');
      const r = await MB.call('POST', '/v1/web/signup', { email, password: pw, name: $('name').value.trim(), terms: true, termsVersion: G.version, ref: MB.ref(), hp: $('hp').value });
      if (r.ok) { location.href = next(); return; }
      busy($('go'), false);
      say(m, r.j.message || 'That did not go through. Try again.', 'bad');
    });
  }

  // ---- the account page
  async function buy(btn, m) {
    busy(btn, true, 'Opening checkout'); say(m, '');
    const r = await MB.call('POST', '/v1/web/checkout', {});
    if (r.ok && r.j.url && /^https:\/\/checkout\.stripe\.com\//.test(r.j.url)) { location.href = r.j.url; return; }
    busy(btn, false); say(m, r.j.message || 'Checkout did not open. Try again in a moment.', r.status === 503 ? '' : 'bad');
  }
  async function billing(btn, m) {
    btn.disabled = true;
    const r = await MB.call('POST', '/v1/web/billing', {});
    if (r.ok && r.j.url && /^https:\/\/billing\.stripe\.com\//.test(r.j.url)) { location.href = r.j.url; return; }
    btn.disabled = false; say(m, r.j.message || 'That did not open. Try again in a moment.', 'bad');
  }
  function render(d) {
    const u = d.user, a = d.access;
    $('hello').textContent = u.display ? `Hi, ${u.display.split(' ')[0]}` : 'Your account';
    $('uline').textContent = `User name ${u.username}${u.email ? ` · ${u.email}` : ''}${u.google ? ' · Google' : ''}`;
    $('planb').textContent = a.app ? d.planName : a.expired ? 'Access ended' : 'No Market Bandit yet';
    $('planb').className = `badge ${a.app ? 'on' : a.expired ? 'end' : 'off'}`;
    $('tbplan').textContent = u.google ? 'Signed in with Google' : 'Signed in';
    $('tbapp').textContent = a.app ? 'Active' : a.expired ? 'Ended' : 'Not yet';
    // Market Bandit
    const box = $('app'); box.replaceChildren();
    const m = el('p', { class: 'msg', role: 'status' });
    if (a.app) {
      box.append(el('div', { class: 'kv' },
        el('span', { class: 'k' }, 'Access'), el('span', { class: 'v' }, a.expiresAt ? `until ${day(a.expiresAt)}` : 'no end date'),
        el('span', { class: 'k' }, 'Computers'), el('span', { class: 'v' }, String(a.computers || 1)),
        d.sub && d.sub.status ? el('span', { class: 'k' }, 'Subscription') : null, d.sub && d.sub.status ? el('span', { class: 'v' }, `${d.sub.status}${d.sub.until ? ` · renews ${day(d.sub.until)}` : ''}`) : null));
      box.append(el('p', { class: 'small' }, 'Sign in to the app with your user name (or email) and ', u.noPassword ? 'a password you set here first.' : 'your password.'));
      const row = el('div', { class: 'row' });
      if (d.download) row.append(el('a', { class: 'btn', href: d.download, rel: 'noopener' }, 'Download Market Bandit'));
      if (d.sub) { const b = el('button', { class: 'btn ghost', type: 'button' }, 'Manage billing'); b.addEventListener('click', () => billing(b, m)); row.append(b); }
      box.append(row, m);
    } else {
      box.append(el('p', { class: 'small' }, a.expired ? `Your access ended on ${day(a.expiresAt)}.` : "This account doesn't have Market Bandit yet.",
        ' Market Bandit is ', (MB.config && MB.config.price) || '$10 / month', ': every concept included.'));
      const b = el('button', { class: 'btn', type: 'button' }, d.sales ? `Buy · ${(MB.config && MB.config.price) || '$10 / month'}` : 'Checkout opens at release');
      if (d.sales) b.addEventListener('click', () => buy(b, m)); else b.disabled = true;
      box.append(el('div', { class: 'row' }, b), m);
      if (!d.sales) box.append(el('p', { class: 'note' }, "We'll email you the moment you can buy. Your account is ready for it."));
      if (d.sub) { const g = el('button', { class: 'btn ghost', type: 'button' }, 'Manage billing'); g.addEventListener('click', () => billing(g, m)); box.append(el('div', { class: 'row', style: 'margin-top:10px' }, g)); }
    }
    // password
    $('oldl').hidden = !!u.noPassword;
    $('pwh').textContent = u.noPassword ? 'Set a password' : 'Password';
    $('pwnote').textContent = u.noPassword ? 'You sign in here with Google. Set a password to sign in to the Market Bandit app.' : 'Changing it signs the app out on your computers: sign in again with the new one.';
    // affiliate dashboard (MBC Cloud 1.2.23 sends the deal; an older one only the cut)
    const f = d.affiliate; $('aff').hidden = !f;
    if (f) {
      const n = (v) => Number(v) || 0, num = (v) => n(v).toLocaleString('en-US');
      $('affcode').textContent = f.code;
      $('afflink').textContent = f.link;
      $('affwait').textContent = f.waitlistLink || `${f.link}#waitlist`;
      const st = (label, v, hi) => el('div', { class: `stat${hi ? ' hi' : ''}` }, el('b', null, v), el('span', null, label));
      $('affstats').replaceChildren(st('Link clicks', num(f.clicks)), st('Waitlist joins', num(f.waitlist)), st('Accounts made', num(f.signups)),
        st('Paying members', num(f.members != null ? f.members : f.customers), true), st('Earned', money(f.earned)), st('Owed to you', money(f.owed), true));
      // the next payout
      const pay = $('affpay'), N = n(f.unlockEvery), M = n(f.members);
      const big = (t) => el('b', { class: 'big' }, t);
      if (N > 0) {
        const from = n(f.nextAt) - N, pct = Math.max(0, Math.min(100, ((M - from) / N) * 100));
        pay.replaceChildren(el('h2', null, 'Next payout'), big(f.unlocked ? 'Unlocked' : `${num(f.toGo)} to go`),
          el('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(N), 'aria-valuenow': String(Math.max(0, M - from)) }, el('i', { style: `width:${pct}%` })),
          el('span', { class: 'small' }, `${num(M)} of ${num(f.nextAt)} paying members`), el('span', { class: 'small' }, f.unlocked ? (f.enough ? `${money(f.owed)} is ready to be paid.` : `Payouts are at least ${money(f.minPayout)}.`) : `Unlocks at ${num(f.nextAt)}: ${money(f.owed)} so far.`));
      } else {
        pay.replaceChildren(el('h2', null, 'Next payout'), big(money(f.owed)), el('span', { class: 'small' }, f.minPayout && !f.enough ? `Paid once it reaches ${money(f.minPayout)}.` : n(f.owed) > 0 ? 'Owed to you, paid in the next payout.' : 'Nothing owed yet. Share your links.'));
      }
      // the deal, in plain words
      const parts = [`${n(f.pct)}% of every payment your members make`];
      if (n(f.perMember)) parts[0] += `, plus ${money(f.perMember)} for each new paying member`;
      parts[0] += n(f.months) ? `, for each member's first ${n(f.months)} month${n(f.months) === 1 ? '' : 's'}.` : ', for as long as they pay.';
      if (N) parts.push(`Payouts unlock every ${num(N)} paying members.`);
      if (n(f.minPayout)) parts.push(`The smallest payout is ${money(f.minPayout)}.`);
      $('affdeal').textContent = parts.join(' ');
      const tm = $('affterms'); tm.hidden = !f.terms; tm.textContent = f.terms || '';
      const ul = $('affpaid'), list = Array.isArray(f.payouts) ? f.payouts : [];
      ul.replaceChildren(...(list.length ? list.map((p) => el('li', null, el('b', null, money(p.amount)), el('span', null, `${day(p.at)} · ${num(p.members)} members`))) : [el('li', { class: 'none' }, 'No payouts yet.')]));
      if (f.paidOut) ul.append(el('li', { class: 'tot' }, el('b', null, money(f.paidOut)), el('span', null, 'paid to you in all')));
    }
    $('wait').hidden = true; $('acct').hidden = false; $('out').hidden = false;
  }
  async function account() {
    await MB.ready;
    if (!MB.me) { location.replace(`/login/${location.search.includes('buy=1') ? '?next=buy' : ''}`); return; }
    let d = MB.me; render(d);
    const q = new URLSearchParams(location.search);
    if (q.get('paid')) {
      say($('waitmsg'), '');
      for (let i = 0; i < 10 && !d.access.app; i++) { await new Promise((r) => setTimeout(r, 1500)); const r = await MB.call('GET', '/v1/web/me'); if (r.ok && r.j.signedIn) { d = r.j; render(d); } }
      const m = $('app').querySelector('.msg'); if (m) say(m, d.access.app ? 'Thank you! Market Bandit is yours. Your sign-in details are on their way to your email.' : 'Thank you! Your payment is being confirmed: this page updates in a moment.', 'ok');
      history.replaceState(null, '', '/account/');
    } else if (q.get('buy') && d.sales && !d.access.app) { history.replaceState(null, '', '/account/'); buy(null, $('app').querySelector('.msg')); }
    else if (q.get('canceled')) history.replaceState(null, '', '/account/');
    $('out').addEventListener('click', async () => { await MB.call('POST', '/v1/web/logout', {}); location.href = '/'; });
    document.querySelectorAll('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => { try { await navigator.clipboard.writeText($(btn.dataset.copy).textContent); btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = 'Copy'; }, 1600); } catch {} }));
    $('pwf').addEventListener('submit', async (e) => {
      e.preventDefault();
      const m = $('pwmsg'), nw = $('new').value;
      if (nw.length < 8) { say(m, 'Use at least 8 characters.', 'bad'); return; }
      busy($('pwgo'), true, 'Saving');
      const r = await MB.call('POST', '/v1/web/password', { old: $('old').value, new: nw });
      busy($('pwgo'), false);
      if (r.ok) { $('old').value = ''; $('new').value = ''; render(r.j); say(m, 'Saved. Use it to sign in to the app.', 'ok'); } else say(m, r.j.message || 'That did not go through.', 'bad');
    });
  }

  if (page === 'login' || page === 'signup') auth(); else if (page === 'account') account();
})();
