// Market Bandit · nqcel.com/affiliates/: the affiliate application. It goes to the owner's Apps Script, which emails it to
// xc@nqcel.com and keeps it in the "Affiliate applications" tab. Every required field is checked here and again there.
(() => {
  'use strict';
  const URL_ = 'https://script.google.com/macros/s/AKfycbxGP8c5wzmWh__cb9wUSQz8ld9h7-wahimx5Cy2_Oa8fRbbKIWoTnAXvFozbXLfvAMD/exec';
  const $ = (id) => document.getElementById(id);
  const MIN = { about: 80, content: 20, why: 80, promote: 50 };
  const say = (t, cls) => { const m = $('msg'); m.textContent = t || ''; m.className = `msg${cls ? ' ' + cls : ''}`; };

  // the counters under the long answers
  const count = (id) => {
    const c = document.querySelector(`.cnt[data-for="${id}"]`), n = $(id).value.trim().length, min = MIN[id];
    c.textContent = n >= min ? `${n} characters` : `${min - n} more characters`;
    c.classList.toggle('ok', n >= min);
  };
  for (const id of Object.keys(MIN)) { $(id).addEventListener('input', () => count(id)); count(id); }
  // a field fixed stops showing red
  document.addEventListener('input', (e) => { if (e.target.getAttribute && e.target.getAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid'); });
  document.addEventListener('change', (e) => {
    if (e.target.closest && e.target.closest('#markets')) $('markets').classList.remove('bad');
    if (e.target.id === 'adult' || e.target.id === 'agree') e.target.closest('.check').classList.remove('bad');
    if (e.target.tagName === 'SELECT') e.target.removeAttribute('aria-invalid');
  });

  // signed in: the name, email and user name filled in
  if (window.MB && MB.ready) MB.ready.then(() => {
    const u = MB.me && MB.me.user; if (!u) return;
    if (!$('name').value && u.display) $('name').value = u.display;
    if (!$('email').value && u.email) $('email').value = u.email;
    if (!$('username').value) $('username').value = u.username;
  }).catch(() => {});

  const val = (id) => $(id).value.trim();
  function check() {
    const bad = [];
    const need = (id, ok, why) => { if (!ok) { bad.push([$(id), why]); $(id).setAttribute('aria-invalid', 'true'); } };
    need('name', val('name').length >= 2, 'your full name');
    need('email', /^[^\s@<>,;"']+@[^\s@<>,;"']+\.[^\s@<>,;"']{2,}$/.test(val('email')), 'a valid email address');
    need('country', val('country').length >= 2, 'your country');
    need('discord', val('discord').length >= 2, 'your Discord user name');
    need('about', val('about').length >= MIN.about, `who you are (${MIN.about}+ characters)`);
    need('platform', !!val('platform'), 'your main platform');
    need('audience', !!val('audience'), 'your audience size');
    need('profile', /^https?:\/\/[^\s<>"]{4,}$/i.test(val('profile')), 'a link to your main profile (starting with https://)');
    need('content', val('content').length >= MIN.content, 'what content you make');
    need('experience', !!val('experience'), 'your trading experience');
    need('prop', !!val('prop'), 'whether you trade prop firm accounts');
    const markets = [...document.querySelectorAll('#markets input:checked')].map((x) => x.value);
    if (!markets.length) { $('markets').classList.add('bad'); bad.push([$('markets'), 'the markets you trade']); }
    need('why', val('why').length >= MIN.why, `why you want to be an affiliate (${MIN.why}+ characters)`);
    need('promote', val('promote').length >= MIN.promote, `how you'll promote Market Bandit (${MIN.promote}+ characters)`);
    for (const id of ['adult', 'agree']) if (!$(id).checked) { $(id).closest('.check').classList.add('bad'); bad.push([$(id), id === 'adult' ? 'that you are 18 or older' : 'the affiliate rules']); }
    return { bad, markets };
  }

  $('af').addEventListener('submit', async (e) => {
    e.preventDefault();
    const { bad, markets } = check();
    if (bad.length) {
      say(`Still needed: ${bad.map((b) => b[1]).slice(0, 3).join(', ')}${bad.length > 3 ? ` and ${bad.length - 3} more` : ''}.`, 'bad');
      bad[0][0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (bad[0][0].focus) setTimeout(() => bad[0][0].focus({ preventScroll: true }), 350);
      return;
    }
    const go = $('go'); go.disabled = true; go.textContent = 'Sending…'; say('');
    const body = { action: 'affiliate', name: val('name'), email: val('email'), country: val('country'), discord: val('discord'), about: val('about'),
      platform: val('platform'), audience: val('audience'), profile: val('profile'), others: val('others'), content: val('content'),
      experience: val('experience'), prop: val('prop'), markets, username: val('username'), why: val('why'), promote: val('promote'),
      adult: $('adult').checked, agree: $('agree').checked, hp: $('hp').value, page: location.hostname };
    let j = null;
    // (4 Dec) to the owner's email and Sheet (the Apps Script), and to MBC Cloud too, where the Dev Panel approves it in one click
    const toServer = window.MB ? MB.call('POST', '/v1/web/affiliate/apply', { ...body, action: undefined, page: undefined }).catch(() => null) : Promise.resolve(null);
    try {
      const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
      const r = await fetch(URL_, { method: 'POST', body: JSON.stringify(body), signal: ac.signal });
      clearTimeout(t); j = await r.json().catch(() => null);
    } catch {}
    const k = await toServer;
    go.disabled = false; go.textContent = 'Send my application';
    if ((j && j.ok) || (k && k.ok)) { sent(body.email); return; }
    if (j && j.error === 'missing' && j.field) {
      const el = $(j.field) || $('markets'); if (el) { el.setAttribute('aria-invalid', 'true'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      say('One answer needs another look: it is marked in red.', 'bad'); return;
    }
    say(j && j.error === 'busy' ? 'Lots of applications right now. Try again in a minute.' : "That didn't go through. Check your connection and try again.", 'bad');
  });

  function sent(email) {
    const box = $('formbox');
    const wrap = document.createElement('div'); wrap.className = 'sent';
    const gem = document.createElement('div'); gem.className = 'gem';
    const h = document.createElement('h1'); h.textContent = 'Application sent';
    const p = document.createElement('p'); p.textContent = `Thanks! The team reads every application. We'll reply to ${email}, usually within a few days.`;
    const a = document.createElement('a'); a.className = 'btn'; a.href = '/'; a.textContent = 'Back to nqcel.com';
    wrap.append(gem, h, p, a);
    box.replaceChildren(wrap);
    box.closest('.sheet').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
