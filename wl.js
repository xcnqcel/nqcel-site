// Market Bandit · nqcel.com: the waitlist's affiliate code (5 Dec, xc: "people can type affiliate codes when they're joining the wait list,
// like if they got sent from somebody"). Filled from the affiliate link they came through, checked as they type (MBC Cloud's
// /v1/web/code); a code that isn't valid stops the form with a message; a good one goes with the sign-up (the Sheet's "Referred by" and
// MBC Cloud's waitlist record, which makes the person that affiliate's whenever they make an account). An empty box is fine.
(() => {
  'use strict';
  const inp = document.getElementById('wl-code'), out = document.getElementById('wl-codemsg'), form = document.getElementById('wl');
  if (!inp || !out || !form) return;
  const ST = { v: '', ok: null, code: '', seq: 0 }, okShape = (v) => /^[A-Za-z0-9._-]{3,40}$/.test(v);
  const say = (t, cls) => { out.textContent = t; out.className = `wl-cmsg${cls ? ' ' + cls : ''}`; inp.classList.toggle('good', cls === 'good'); inp.classList.toggle('bad', cls === 'bad'); };
  async function check() {
    const v = inp.value.trim(), my = ++ST.seq; ST.v = v; ST.ok = null; ST.code = '';
    if (!v) return say('');
    if (!okShape(v)) { ST.ok = false; return say('Codes are 3 to 40 letters, digits, . _ or -', 'bad'); }
    if (!window.MB) return say('');
    say('Checking…');
    const r = await MB.call('GET', `/v1/web/code?code=${encodeURIComponent(v)}`);
    if (my !== ST.seq) return;
    if (r.status !== 200) { ST.ok = null; return say(''); }          // can't check now: it goes along as typed
    ST.ok = r.j.ok === true; ST.code = ST.ok ? r.j.code : '';
    say(ST.ok ? `Code ${r.j.code} applied. Thanks for coming through them.` : "That code isn't valid. Check it, or leave it empty.", ST.ok ? 'good' : 'bad');
  }
  let t = 0; inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(check, 350); });
  // the code the waitlist sends (the page's own submit reads it); empty when the box is empty or the code is bad
  window.wlCode = () => { const v = inp.value.trim(); if (!v || ST.ok === false || !okShape(v)) return ''; return ST.code || v; };
  // a bad code stops the sign-up (capture: before the page's own handler)
  form.addEventListener('submit', (e) => {
    const v = inp.value.trim();
    if (v && (ST.ok === false || !okShape(v))) { e.preventDefault(); e.stopImmediatePropagation(); say("That code isn't valid. Fix it or clear the box.", 'bad'); inp.focus(); }
  }, true);
  // filled from the link they came through
  const fill = () => { const r = window.MB && MB.ref && MB.ref(); if (r && r.code && !inp.value) { inp.value = r.code; check(); } };
  if (window.MB && MB.ready) MB.ready.then(fill, fill); else window.addEventListener('load', fill);
})();
