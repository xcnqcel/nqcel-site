// Market Bandit · nqcel.com: what every page shares. Affiliate links (?ref=CODE kept 30 days and counted once), whether sales are
// open, and the header's Sign in / Account button. The account itself lives on MBC Cloud (desk.nqcel.com); its sign-in is a cookie
// only that server can read.
(() => {
  'use strict';
  const API = 'https://desk.nqcel.com';
  const REF_DAYS = 30;
  const MB = (window.MB = window.MB || {});
  MB.api = API;
  MB.call = async (method, path, body) => {
    const o = { method, credentials: 'include', headers: { 'X-MB': '1' } };
    if (body !== undefined) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
    let r, j = null;
    try { r = await fetch(API + path, o); } catch { return { ok: false, status: 0, j: { message: "Can't reach the server. Check your connection and try again." } }; }
    try { j = await r.json(); } catch {}
    return { ok: r.ok, status: r.status, j: j || {} };
  };
  // ---- affiliate links: the newest one opened wins, for 30 days
  MB.ref = () => {
    try { const v = JSON.parse(localStorage.getItem('mb-ref') || 'null'); if (v && /^[A-Za-z0-9._-]{3,40}$/.test(v.code) && Date.now() - v.at < REF_DAYS * 864e5) return v; } catch {}
    return null;
  };
  try {
    const u = new URL(location.href), code = u.searchParams.get('ref');
    if (code && /^[A-Za-z0-9._-]{3,40}$/.test(code)) {
      try { localStorage.setItem('mb-ref', JSON.stringify({ code, at: Date.now() })); } catch {}
      MB.call('POST', '/v1/web/ref', { code });
      u.searchParams.delete('ref');
      history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    }
  } catch {}
  // ---- sales open? (the Buy buttons) and who is signed in (the header)
  MB.ready = (async () => {
    const [c, m] = await Promise.all([MB.call('GET', '/v1/web/config'), MB.call('GET', '/v1/web/me')]);
    MB.config = c.ok ? c.j : { sales: false, google: null };
    MB.sales = !!MB.config.sales;
    MB.me = m.ok && m.j && m.j.signedIn ? m.j : null;
    const b = document.getElementById('hdr-acct');
    if (b && MB.me) { b.textContent = 'Account'; b.href = '/account/'; }
    return MB;
  })();
})();
