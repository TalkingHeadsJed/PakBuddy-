// Ad attribution pass-through to thefloorlord.com (same pattern as mukbuddy.com)
(function () {
  var KEY = 'pb_attribution_v1';
  var MAX_AGE = 90 * 24 * 60 * 60 * 1000;
  var PRODUCT_ID = '6551';
  var CHECKOUT = 'https://thefloorlord.com/checkout/';
  var PARAMS = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid', 'ttclid',
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
    'gad_source', 'gad_campaignid'];

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!d || !d._ts || Date.now() - d._ts > MAX_AGE) { localStorage.removeItem(KEY); return {}; }
      return d;
    } catch (e) { return {}; }
  }

  function capture() {
    var q = new URLSearchParams(window.location.search);
    var found = {};
    var any = false;
    PARAMS.forEach(function (p) { var v = q.get(p); if (v) { found[p] = v; any = true; } });
    if (!any) return;
    var d = load();
    PARAMS.forEach(function (p) { if (found[p]) d[p] = found[p]; });
    d._ts = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }

  function isBuy(a, u) {
    return a.hasAttribute('data-qty') || u.pathname.indexOf('/product/pak-buddy') === 0 ||
      (u.pathname.indexOf('/checkout') === 0 && u.searchParams.get('add-to-cart') === PRODUCT_ID);
  }

  function decorate(a) {
    var u;
    try { u = new URL(a.href); } catch (e) { return; }
    if (!/(^|\.)thefloorlord\.com$/.test(u.hostname)) return;
    if (isBuy(a, u)) {
      var qty = parseInt(a.getAttribute('data-qty') || u.searchParams.get('quantity') || '1', 10);
      var gl = u.searchParams.get('_gl');
      u = new URL(CHECKOUT);
      u.searchParams.set('add-to-cart', PRODUCT_ID);
      u.searchParams.set('quantity', String(qty > 0 ? qty : 1));
      if (gl) u.searchParams.set('_gl', gl);
    }
    var d = load();
    PARAMS.forEach(function (p) { if (d[p]) u.searchParams.set(p, d[p]); });
    a.href = u.toString();
  }

  function onEvent(e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (a) decorate(a);
  }

  capture();
  ['mousedown', 'touchstart', 'keydown', 'click', 'auxclick', 'contextmenu'].forEach(function (t) {
    document.addEventListener(t, onEvent, true);
  });
  window.pbAttribution = { load: load, decorate: decorate };
})();
