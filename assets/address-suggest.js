/* Address suggestions for the quote forms.
   As the customer types the job location, matching places show under the box
   (from Photon, photon.komoot.io, using OpenStreetMap data: free, no key).
   Picking one fills the box and remembers its GPS; the form sends that with the request.
   Free typing still works: rural jobs (section/township, nearest road) need no match.

   Usage: <input data-address-suggest>  then  ApexAddress.get(input) -> {lat, lng, label, precision} or null */
(function () {
  var API = "https://photon.komoot.io/api/";
  var BIAS = "&lat=38.06&lon=-97.93";      // Hutchinson, KS: nearby results first
  var BBOX = "&bbox=-125,24,-66.5,49.5";   // lower 48 states
  var HOME = [38.06, -97.93], NEAR_KM = 160;
  var MIN_CHARS = 4, DELAY = 350, LIMIT = 5;
  var STATES = { Alabama:"AL", Alaska:"AK", Arizona:"AZ", Arkansas:"AR", California:"CA", Colorado:"CO", Connecticut:"CT",
    Delaware:"DE", Florida:"FL", Georgia:"GA", Hawaii:"HI", Idaho:"ID", Illinois:"IL", Indiana:"IN", Iowa:"IA", Kansas:"KS",
    Kentucky:"KY", Louisiana:"LA", Maine:"ME", Maryland:"MD", Massachusetts:"MA", Michigan:"MI", Minnesota:"MN", Mississippi:"MS",
    Missouri:"MO", Montana:"MT", Nebraska:"NE", Nevada:"NV", "New Hampshire":"NH", "New Jersey":"NJ", "New Mexico":"NM",
    "New York":"NY", "North Carolina":"NC", "North Dakota":"ND", Ohio:"OH", Oklahoma:"OK", Oregon:"OR", Pennsylvania:"PA",
    "Rhode Island":"RI", "South Carolina":"SC", "South Dakota":"SD", Tennessee:"TN", Texas:"TX", Utah:"UT", Vermont:"VT",
    Virginia:"VA", Washington:"WA", "West Virginia":"WV", Wisconsin:"WI", Wyoming:"WY", "District of Columbia":"DC" };
  var cache = {};
  var uid = 0;

  function injectStyle() {
    if (document.getElementById("avaddr-style")) return;
    var s = document.createElement("style");
    s.id = "avaddr-style";
    s.textContent =
      ".avaddr-list{list-style:none;margin:4px 0 0;padding:4px 0;background:#12141c;border:1px solid #4a5568;border-radius:4px;text-align:left;font-weight:400;}" +
      ".avaddr-list[hidden]{display:none;}" +
      ".avaddr-opt{padding:8px 12px;cursor:pointer;color:#E0E4E6;font-size:0.9rem;line-height:1.3;}" +
      ".avaddr-opt small{display:block;color:#9EB1C2;font-size:0.78rem;}" +
      ".avaddr-opt[aria-selected=true],.avaddr-opt:hover{background:#1c2640;}" +
      ".avaddr-credit{padding:4px 12px 2px;font-size:0.7rem;color:#8b98a5;}" +
      ".avaddr-credit a{color:#8b98a5;}" +
      ".avaddr-note{margin:4px 0 0;font-size:0.78rem;font-weight:400;color:#9EB1C2;min-height:0;}" +
      ".avaddr-note.ok{color:#7ddc9b;}";
    document.head.appendChild(s);
  }

  function coordsIn(text) {
    var m = String(text).match(/(-?\d{1,2}\.\d{3,})\s*[,\s]\s*(-?\d{1,3}\.\d{3,})/);
    if (!m) return null;
    var lat = +m[1], lng = +m[2];
    if (lat > 0 && lng > 60) lng = -lng; // Kansas folks often drop the minus
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
    return { lat: lat, lng: lng };
  }

  function label(p) {
    var state = p.state ? (STATES[p.state] || p.state) : "";
    var first = p.housenumber && p.street ? p.housenumber + " " + p.street : (p.name || p.street || "");
    var town = p.city && p.city !== first ? p.city : (p.type === "city" ? "" : (p.county || ""));
    var broad = p.type === "city" || p.type === "county" || p.type === "state";
    var tail = [state, broad ? "" : (p.postcode || "")].filter(Boolean).join(" ");
    return { main: first || town, rest: [first ? town : "", tail].filter(Boolean).join(", ") };
  }

  function km(a1, o1, a2, o2) {
    var r = Math.PI / 180, x = (o2 - o1) * r * Math.cos((a1 + a2) / 2 * r), y = (a2 - a1) * r;
    return Math.sqrt(x * x + y * y) * 6371;
  }

  function precision(p) {
    if (p.housenumber) return "house";
    if (p.type === "street" || p.osm_key === "highway") return "street";
    return "place";
  }

  function attach(input) {
    if (!input || input._avAddr) return;
    injectStyle();
    var id = "avaddr-" + (++uid);
    var list = document.createElement("ul");
    list.className = "avaddr-list";
    list.id = id;
    list.setAttribute("role", "listbox");
    list.hidden = true;
    var note = document.createElement("p");
    note.className = "avaddr-note";
    note.setAttribute("aria-live", "polite");
    input.insertAdjacentElement("afterend", note);
    input.insertAdjacentElement("afterend", list);
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", id);
    input.setAttribute("autocomplete", "off");

    var state = { items: [], active: -1, timer: null, ctrl: null, picked: null, lastQ: "" };
    input._avAddr = state;

    function setNote(text, ok) { note.textContent = text || ""; note.className = "avaddr-note" + (ok ? " ok" : ""); }
    function close() { list.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); state.active = -1; }
    function highlight(i) {
      state.active = i;
      var opts = list.querySelectorAll(".avaddr-opt");
      for (var k = 0; k < opts.length; k++) opts[k].setAttribute("aria-selected", k === i ? "true" : "false");
      if (i >= 0 && opts[i]) input.setAttribute("aria-activedescendant", opts[i].id); else input.removeAttribute("aria-activedescendant");
    }
    function choose(i) {
      var it = state.items[i];
      if (!it) return;
      input.value = it.text;
      state.picked = { lat: it.lat, lng: it.lng, label: it.text, precision: it.precision, text: it.text };
      setNote("Location found on the map.", true);
      close();
    }
    function render(typed) {
      list.textContent = "";
      if (!state.items.length) { close(); return; }
      state.items.forEach(function (it, i) {
        var li = document.createElement("li");
        li.className = "avaddr-opt";
        li.id = id + "-" + i;
        li.setAttribute("role", "option");
        li.appendChild(document.createTextNode(it.main));
        if (it.rest) { var sm = document.createElement("small"); sm.textContent = it.rest; li.appendChild(sm); }
        li.addEventListener("mousedown", function (e) { e.preventDefault(); choose(i); });
        list.appendChild(li);
      });
      var credit = document.createElement("li");
      credit.className = "avaddr-credit";
      credit.setAttribute("role", "presentation");
      credit.appendChild(document.createTextNode("Suggestions by "));
      var a = document.createElement("a");
      a.href = "https://www.openstreetmap.org/copyright";
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "OpenStreetMap";
      credit.appendChild(a);
      list.appendChild(credit);
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
      highlight(-1);
    }
    function toItems(features, typed) {
      var num = (typed.match(/^\s*(\d+[A-Za-z]?)\s+\S/) || [])[1];
      var out = [];
      (features || []).forEach(function (f) {
        var p = f.properties || {};
        if (p.countrycode !== "US" || !f.geometry) return;
        var l = label(p);
        var prec = precision(p);
        // A house number elsewhere that isn't the one they typed is a wrong match.
        if (num && p.housenumber && String(p.housenumber).toLowerCase() !== num.toLowerCase()) return;
        // They typed a house number but the map only knows the street: keep their number in the box.
        var main = num && prec === "street" ? num + " " + l.main : l.main;
        if (!main) return;
        var lat = f.geometry.coordinates[1], lng = f.geometry.coordinates[0];
        var dupe = out.some(function (o) { return o.main === main && o.town === (p.city || "") && km(o.lat, o.lng, lat, lng) < 1.5; });
        if (dupe) return;
        out.push({ main: main, rest: l.rest, town: p.city || "", text: [main, l.rest].filter(Boolean).join(", "),
          lat: lat, lng: lng, precision: prec, near: km(lat, lng, HOME[0], HOME[1]) < NEAR_KM, exact: !!(num && p.housenumber) });
      });
      // Nearby places first (exact house matches ahead of streets), then the rest in the map's order.
      var near = out.filter(function (o) { return o.near; }), far = out.filter(function (o) { return !o.near; });
      near.sort(function (a, b) { return (b.exact - a.exact) || (km(a.lat, a.lng, HOME[0], HOME[1]) - km(b.lat, b.lng, HOME[0], HOME[1])); });
      return near.concat(far).slice(0, LIMIT);
    }
    function photon(q, signal) {
      if (cache[q]) return Promise.resolve(cache[q]);
      return fetch(API + "?lang=en&limit=8" + BIAS + BBOX + "&q=" + encodeURIComponent(q), signal ? { signal: signal } : undefined)
        .then(function (r) { return r.ok ? r.json() : { features: [] }; })
        .then(function (j) { cache[q] = j.features || []; return cache[q]; });
    }
    function lookup(q) {
      if (state.ctrl) state.ctrl.abort();
      var ctrl = window.AbortController ? new AbortController() : null;
      state.ctrl = ctrl;
      var signal = ctrl ? ctrl.signal : null;
      // With a house number and no town yet, the map matches that number in far-off towns.
      // Also look up the street alone, which favors streets near Hutchinson.
      var street = q.replace(/^\s*\d+[A-Za-z]?\s+/, "");
      var asks = [photon(q, signal)];
      if (street !== q && street.length >= MIN_CHARS) asks.push(photon(street, signal).catch(function () { return []; }));
      Promise.all(asks)
        .then(function (lists) {
          if (input.value.trim() !== q) return; // they kept typing
          state.items = toItems((lists[1] || []).concat(lists[0]), q);
          render(q);
        })
        .catch(function () { /* offline or blocked: free typing still works */ });
    }

    input.addEventListener("input", function () {
      var q = input.value.trim();
      if (state.picked && input.value !== state.picked.text) { state.picked = null; setNote(""); }
      clearTimeout(state.timer);
      var gps = coordsIn(q);
      if (gps) {
        close();
        state.picked = { lat: gps.lat, lng: gps.lng, label: null, precision: "gps", text: input.value };
        setNote("GPS coordinates noted.", true);
        return;
      }
      if (q.length < MIN_CHARS) { close(); return; }
      state.timer = setTimeout(function () { lookup(q); }, DELAY);
    });
    input.addEventListener("keydown", function (e) {
      if (list.hidden) return;
      var n = state.items.length;
      if (e.key === "ArrowDown") { e.preventDefault(); highlight((state.active + 1) % n); }
      else if (e.key === "ArrowUp") { e.preventDefault(); highlight(state.active <= 0 ? n - 1 : state.active - 1); }
      else if (e.key === "Enter" && state.active >= 0) { e.preventDefault(); choose(state.active); }
      else if (e.key === "Escape") { e.preventDefault(); close(); }
    });
    input.addEventListener("blur", function () { setTimeout(close, 150); });
    if (input.form) input.form.addEventListener("reset", function () { state.picked = null; setNote(""); close(); });
  }

  function get(input) {
    var st = input && input._avAddr;
    if (!st || !st.picked) return null;
    if (st.picked.precision !== "gps" && input.value !== st.picked.text) return null;
    return { lat: st.picked.lat, lng: st.picked.lng, label: st.picked.label, precision: st.picked.precision };
  }

  /** Adds lat/lng/geoLabel/geoPrecision to a request payload when the customer picked a match. */
  function addTo(payload, input) {
    var g = get(input);
    if (!g) return payload;
    payload.lat = Math.round(g.lat * 1e6) / 1e6;
    payload.lng = Math.round(g.lng * 1e6) / 1e6;
    if (g.label) payload.geoLabel = String(g.label).slice(0, 300);
    payload.geoPrecision = g.precision;
    return payload;
  }

  window.ApexAddress = { attach: attach, get: get, addTo: addTo };
  function init() {
    var els = document.querySelectorAll("input[data-address-suggest]");
    for (var i = 0; i < els.length; i++) attach(els[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
