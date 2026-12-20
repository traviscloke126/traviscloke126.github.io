// =====================================================================
// APEX VECTOR LLC — PUBLISHED RATES
// The prices live in ONE place: the Rate card in the customer portal
// (portal.apexvectoruas.com → Admin → Rate card). This file reads them
// from the portal when a page opens, so the estimator, the ROI proposal,
// the written rate list and the payment split all follow the portal.
//
// If the portal can't be reached, the page uses the last prices this
// browser got from the portal, and failing that the BACKUP copy below.
// The backup only matters when the portal is down; it never overrides
// the portal.
//
// The math matches the portal's quote builder (helpers/quoteMath.tsx):
// tiers are MARGINAL, like tax brackets, so a bigger job never costs
// less in total than a smaller one.
// =====================================================================
(function () {
  'use strict';
  if (window.ApexPricing) return;   // already loaded on this page

  var SOURCE = window.APEX_RATES_URL || 'https://portal.apexvectoruas.com/_api/public/rates';
  var CACHE_KEY = 'apexRates.v2';
  var CACHE_DAYS = 45;     // ignore a saved copy older than this
  var TIMEOUT_MS = 6000;

  // Backup copy of the portal rate card (as of 2026-12-16).
  var BACKUP = {
    profiles: {
      ag:         { baseFee: 0,   baseCovers: 0,  tier1UpTo: 160,  tier1Rate: 5,   tier2UpTo: 640,  tier2Rate: 4,    tier3Rate: 3.25 },
      earthwork:  { baseFee: 750, baseCovers: 20, tier1UpTo: 100,  tier1Rate: 30,  tier2UpTo: null, tier2Rate: 15,   tier3Rate: null },
      inspection: { baseFee: 350, baseCovers: 1,  tier1UpTo: null, tier1Rate: 175, tier2UpTo: null, tier2Rate: null, tier3Rate: null },
      media:      { baseFee: 0,   baseCovers: 0,  tier1UpTo: null, tier1Rate: 150, tier2UpTo: null, tier2Rate: null, tier3Rate: null },
      realestate: { baseFee: 300, baseCovers: 2,  tier1UpTo: null, tier1Rate: 50,  tier2UpTo: null, tier2Rate: null, tier3Rate: null }
    },
    agMinimum: 350,
    mediaMinHours: 2,
    phases: [0.3, 0.4, 0.3]
  };

  var ROUND_UP = { inspection: true };   // structures are whole numbers
  var UNIT = { ag: 'acre', earthwork: 'acre', inspection: 'structure', media: 'hour', realestate: 'hour' };
  var PROFILES = ['ag', 'earthwork', 'inspection', 'media', 'realestate'];

  // ------------------------------------------------------------------
  // Checking data from the portal before it is used
  // ------------------------------------------------------------------
  function num(v, allowNull) {
    if (v === null && allowNull) return true;
    return typeof v === 'number' && isFinite(v) && v >= 0;
  }

  function valid(d) {
    if (!d || typeof d !== 'object' || !d.profiles) return false;
    for (var i = 0; i < PROFILES.length; i++) {
      var p = d.profiles[PROFILES[i]];
      if (!p) return false;
      if (!num(p.baseFee) || !num(p.baseCovers) || !num(p.tier1Rate)) return false;
      if (!num(p.tier1UpTo, true) || !num(p.tier2UpTo, true) || !num(p.tier2Rate, true) || !num(p.tier3Rate, true)) return false;
    }
    if (!num(d.agMinimum) || !num(d.mediaMinHours)) return false;
    // Step 3 is whatever is left after steps 1 and 2, as in the portal
    if (!d.phases || !num(d.phases[0]) || !num(d.phases[1])) return false;
    return d.phases[0] + d.phases[1] <= 1.0001;
  }

  function pick(d) {
    var p1 = d.phases[0], p2 = d.phases[1];
    var out = { profiles: {}, agMinimum: d.agMinimum, mediaMinHours: d.mediaMinHours, phases: [p1, p2, Math.max(0, Math.round((1 - p1 - p2) * 10000) / 10000)] };
    PROFILES.forEach(function (k) {
      var p = d.profiles[k];
      out.profiles[k] = {
        baseFee: p.baseFee, baseCovers: p.baseCovers,
        tier1UpTo: p.tier1UpTo, tier1Rate: p.tier1Rate,
        tier2UpTo: p.tier2UpTo, tier2Rate: p.tier2Rate, tier3Rate: p.tier3Rate
      };
    });
    return out;
  }

  // ------------------------------------------------------------------
  // Current rates: last good copy from the portal, else the backup
  // ------------------------------------------------------------------
  var current = BACKUP;
  var source = 'backup';

  try {
    var saved = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (saved && saved.from === SOURCE && valid(saved.rates) && Date.now() - saved.savedAt < CACHE_DAYS * 86400000) {
      current = pick(saved.rates);
      source = 'saved';
    }
  } catch (e) { /* storage blocked: use the backup */ }

  // ------------------------------------------------------------------
  // Quote math (same as the portal quote builder)
  // ------------------------------------------------------------------
  function cents(d) { return Math.round(d * 100); }

  function money(v) {
    // $5.00 and $3.25 keep their cents; $750 and $30 don't need them
    if (v >= 10 && Math.round(v) === v) return '$' + v.toLocaleString('en-US');
    return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function lastRate(r) {
    if (r.tier1UpTo != null && r.tier2UpTo != null && r.tier3Rate != null) return r.tier3Rate;
    if (r.tier1UpTo != null && r.tier2Rate != null) return r.tier2Rate;
    return r.tier1Rate;
  }

  function unitText(profile) {
    var r = current.profiles[profile];
    var u = UNIT[profile];
    if (!r) return '';
    if (profile === 'inspection') {
      return money(r.baseFee) + ' first + ' + money(r.tier1Rate) + " each add'l (same trip)";
    }
    if (profile === 'media') {
      return money(r.tier1Rate) + ' / ' + u + ' (' + current.mediaMinHours + '-' + u + ' minimum)';
    }
    if (profile === 'realestate') {
      return money(r.baseFee) + ' package (up to ' + r.baseCovers + ' ' + u + 's) + ' + money(r.tier1Rate) + ' / ' + u + ' after';
    }
    var last = lastRate(r);
    if (r.baseFee > 0) {
      var tiers = last !== r.tier1Rate ? money(r.tier1Rate) + ' / ' + money(last) : money(r.tier1Rate);
      return money(r.baseFee) + ' base (≤' + r.baseCovers + ' ac) + ' + tiers + ' per ' + u;
    }
    if (last !== r.tier1Rate) return money(r.tier1Rate) + ' → ' + money(last) + ' / ' + u + ' (tiered)';
    return money(r.tier1Rate) + ' / ' + u;
  }

  // Returns { capture, adjustment, total, unitText }
  //   capture    = work billed at the published rate
  //   adjustment = top-up to reach the job minimum (0 if not needed)
  function quote(profile, units) {
    var r = current.profiles[profile];
    var qRaw = Math.max(0, Number(units) || 0);
    var q = ROUND_UP[profile] ? Math.ceil(qRaw) : qRaw;
    if (!r || q === 0) return { capture: 0, adjustment: 0, total: 0, unitText: r ? unitText(profile) : '' };

    var t1Cap = r.tier1UpTo == null ? Infinity : r.tier1UpTo;
    var t2Cap = r.tier2UpTo == null ? Infinity : r.tier2UpTo;
    var work = 0;
    if (r.baseFee > 0) work += cents(r.baseFee);
    work += cents(Math.max(0, Math.min(q, t1Cap) - r.baseCovers) * r.tier1Rate);
    if (t1Cap !== Infinity && r.tier2Rate != null) work += cents(Math.max(0, Math.min(q, t2Cap) - t1Cap) * r.tier2Rate);
    if (t2Cap !== Infinity && r.tier3Rate != null) work += cents(Math.max(0, q - t2Cap) * r.tier3Rate);

    var minimum = profile === 'ag' ? cents(current.agMinimum)
      : profile === 'media' ? cents(current.mediaMinHours * r.tier1Rate) : 0;
    var adj = Math.max(0, minimum - work);

    return { capture: work / 100, adjustment: adj / 100, total: (work + adj) / 100, unitText: unitText(profile) };
  }

  // Splits a total into the three payment steps; step 3 takes any rounding.
  function split(total) {
    var t = cents(total);
    var p1 = Math.round(t * current.phases[0]);
    var p2 = Math.round(t * current.phases[1]);
    return [p1 / 100, p2 / 100, (t - p1 - p2) / 100];
  }

  // ------------------------------------------------------------------
  // Written-out rates on pages: <span data-apex-price="key">fallback</span>
  // ------------------------------------------------------------------
  function pct(f) { return Math.round(f * 1000) / 10 + '%'; }
  function b(t) { return '<strong>' + t + '</strong>'; }

  // e.g. "$5.00 / acre for the first 160 acres • $4.00 / acre for acres 161–640 • ..."
  function tierLine(profile) {
    var r = current.profiles[profile];
    var u = UNIT[profile];
    var parts = [];
    var start = r.baseCovers;
    var rate = function (v) { return b(money(v) + ' / ' + u); };
    if (r.baseFee > 0) parts.push(b(money(r.baseFee) + ' base') + ' covers sites up to ' + start + ' ' + u + 's');
    if (r.tier1UpTo == null) {
      parts.push(rate(r.tier1Rate) + (start > 0 ? ' for each ' + u + ' over ' + start : ''));
      return parts.join(' &bull; ');
    }
    parts.push(rate(r.tier1Rate) + (start > 0
      ? ' for ' + u + 's ' + (start + 1) + '&ndash;' + r.tier1UpTo
      : ' for the first ' + r.tier1UpTo + ' ' + u + 's'));
    if (r.tier2Rate == null) return parts.join(' &bull; ');
    if (r.tier2UpTo == null || r.tier3Rate == null) {
      parts.push(rate(r.tier2Rate) + ' beyond ' + r.tier1UpTo);
      return parts.join(' &bull; ');
    }
    parts.push(rate(r.tier2Rate) + ' for ' + u + 's ' + (r.tier1UpTo + 1) + '&ndash;' + r.tier2UpTo);
    parts.push(rate(r.tier3Rate) + ' beyond ' + r.tier2UpTo);
    return parts.join(' &bull; ');
  }

  var TEXT = {
    'ag-line': function () { return tierLine('ag'); },
    'ag-min': function () { return money(current.agMinimum); },
    'earthwork-line': function () { return tierLine('earthwork'); },
    'inspection-line': function () {
      var r = current.profiles.inspection;
      return b(money(r.baseFee)) + ' for the first structure &bull; ' + b(money(r.tier1Rate)) + ' for each additional structure inspected on the same trip';
    },
    'media-line': function () {
      var r = current.profiles.media, h = current.mediaMinHours;
      return b(money(r.tier1Rate) + ' / hour') + ' on site, ' + b(h + '-hour minimum (' + money(h * r.tier1Rate) + ')');
    },
    'realestate-line': function () {
      var r = current.profiles.realestate;
      return b(money(r.baseFee)) + ' covers up to ' + r.baseCovers + ' hours on site &bull; ' + b(money(r.tier1Rate) + ' / hour') + ' after that';
    },
    'ag-unit': function () { return unitText('ag'); },
    'earthwork-unit': function () { return unitText('earthwork'); },
    'inspection-unit': function () { return unitText('inspection'); },
    'media-unit': function () { return unitText('media'); },
    'realestate-unit': function () { return unitText('realestate'); },
    'phase-1': function () { return pct(current.phases[0]); },
    'phase-2': function () { return pct(current.phases[1]); },
    'phase-3': function () { return pct(current.phases[2]); }
  };

  function render() {
    var els = document.querySelectorAll('[data-apex-price]');
    for (var i = 0; i < els.length; i++) {
      var f = TEXT[els[i].getAttribute('data-apex-price')];
      if (f) els[i].innerHTML = f();
    }
  }

  function changed() {
    render();
    try { document.dispatchEvent(new CustomEvent('apexpricing:updated')); } catch (e) { /* very old browser */ }
  }

  // ------------------------------------------------------------------
  // Ask the portal for the current rate card
  // ------------------------------------------------------------------
  function load() {
    if (!window.fetch) return;
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS) : null;
    fetch(SOURCE, ctrl ? { signal: ctrl.signal } : {})
      .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
      .then(function (d) {
        if (timer) clearTimeout(timer);
        if (!valid(d)) throw new Error('rate card did not check out');
        var next = pick(d);
        var differs = JSON.stringify(next) !== JSON.stringify(current);
        current = next;
        source = 'portal';
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ from: SOURCE, savedAt: Date.now(), rates: next })); } catch (e) { /* ignore */ }
        if (differs) changed();
      })
      .catch(function () { if (timer) clearTimeout(timer); /* keep the saved or backup rates */ });
  }

  window.ApexPricing = {
    quote: quote,
    split: split,
    unitText: unitText,
    rates: function () { return JSON.parse(JSON.stringify(current)); },
    source: function () { return source; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
  load();
})();
