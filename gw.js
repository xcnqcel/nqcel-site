// Market Bandit · nqcel.com/giveaway/: this month's giveaway, the visitor's entries and the free entry (no purchase necessary), past
// winners. Everything shown comes from MBC Cloud (/v1/web/giveaway) and goes on the page as text.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const el = (tag, props, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return e;
  };
  const when = (t) => new Date(t).toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
  let D = null, tick = 0;
  function clock(box, end) {
    const parts = [['d', 'Days'], ['h', 'Hours'], ['m', 'Minutes'], ['s', 'Seconds']].map(([k, l]) => { const b = el('b', null, '0'); box.append(el('div', null, b, el('span', null, l))); return [k, b]; });
    const draw = () => { const s = Math.max(0, Math.floor((end - Date.now()) / 1000)), v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      for (const [k, b] of parts) b.textContent = String(v[k]).padStart(k === 'd' ? 1 : 2, '0'); if (!s) clearInterval(tick); };
    draw(); clearInterval(tick); tick = setInterval(draw, 1000);
  }
  function render() {
    const g = D.giveaway, hero = $('herobox'); hero.replaceChildren();
    $('fw').textContent = String(D.freeWeight || 2);
    if (g) {
      $('tbstate').textContent = g.endsAt > Date.now() ? 'Open now' : 'Ended';
      const c = el('div', { class: 'clock', 'aria-label': 'Time left' });
      hero.append(el('span', { class: 'lab' }, 'This month'), el('h1', null, g.title), g.prize ? el('p', { class: 'prize' }, g.prize) : null, g.details ? el('p', { class: 'det' }, g.details) : null, c,
        el('p', { class: 'ends' }, `Ends ${when(g.endsAt)} · ${g.winners} winner${g.winners === 1 ? '' : 's'}`));
      clock(c, g.endsAt);
    } else {
      $('tbstate').textContent = 'Between giveaways';
      hero.append(el('span', { class: 'lab' }, 'Monthly giveaway'), el('h1', null, 'The next giveaway starts soon'), el('p', { class: 'det' }, 'Every month we give something away to the Market Bandit community. Check back, or join the waitlist to hear first.'),
        el('div', { class: 'row' }, el('a', { class: 'btn', href: '/#waitlist' }, 'Join the waitlist')));
    }
    // their entries
    const box = $('mine'); box.replaceChildren(); const me = D.me, m = el('p', { class: 'msg', role: 'status' });
    if (!D.signedIn) {
      $('tbme').textContent = '';
      box.append(el('p', { class: 'small' }, 'Market Bandit members are in automatically. Anyone else can enter free: sign in, or make a free account, then press Enter free.'),
        el('div', { class: 'row' }, el('a', { class: 'btn', href: '/login/?next=giveaway' }, 'Sign in'), el('a', { class: 'btn ghost', href: '/signup/?next=giveaway' }, 'Make a free account')));
      return past();
    }
    const n = (me && me.entries) || 0;
    $('tbme').textContent = n ? "You're in" : g ? 'Not in yet' : '';
    const why = !me ? '' : me.code ? 'You bought Market Bandit with a creator code: 2 entries every month you stay subscribed.' : me.paid ? 'Your subscription gives you 1 entry every month.'
      : me.free ? 'You entered free.' : g ? "You're not in this month's giveaway yet." : 'Your entries show here when a giveaway is open.';
    const col = el('div', null, el('p', null, el('b', null, `${n === 1 ? 'entry' : 'entries'} this month`)), el('p', { class: 'small' }, why));
    if (g && me && me.canEnterFree && (n === 0 || (D.freeWeight || 2) > n)) {
      const b = el('button', { class: 'btn', type: 'button' }, n ? `Enter free too (counts as ${D.freeWeight})` : 'Enter free');
      b.addEventListener('click', async () => {
        b.disabled = true; const r = await MB.call('POST', '/v1/web/giveaway/free', {});
        if (r.ok) { D = r.j; render(); const ok = el('p', { class: 'msg ok', role: 'status' }, "You're in. Good luck!"); $('mine').append(ok); return; }
        b.disabled = false; m.textContent = r.j.message || 'That did not go through. Try again.'; m.className = 'msg bad';
      });
      col.append(el('div', { class: 'row' }, b), m);
    }
    box.append(el('div', { class: 'mine' }, el('span', { class: 'big' }, String(n)), col));
    past();
  }
  function past() {
    const list = D.past || []; $('pastbox').hidden = !list.length; const ul = $('past'); ul.replaceChildren();
    for (const x of list) ul.append(el('li', null, el('b', null, x.title), x.prize ? el('span', null, x.prize) : null, el('small', null, `Won by ${(x.winnerNames || []).join(', ') || '—'} · ${Number(x.entrants) || 0} in`)));
  }
  (async () => {
    await MB.ready;
    const r = await MB.call('GET', '/v1/web/giveaway');
    if (!r.ok) {
      $('tbstate').textContent = ''; $('herobox').replaceChildren(el('span', { class: 'lab' }, 'Monthly giveaway'), el('h1', null, 'Coming soon'), el('p', { class: 'det' }, r.status === 0 ? r.j.message : 'Our monthly giveaways start with Market Bandit. Check back soon.'));
      $('mine').replaceChildren(el('p', { class: 'small' }, 'Nothing to enter yet.')); return;
    }
    D = r.j; render();
  })();
})();
