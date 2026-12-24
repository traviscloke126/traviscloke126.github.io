---
layout: default
title: Request a Quote
description: "Request a drone service quote from Apex Vector LLC in Hutchinson, KS. Now booking crop-health mapping, site mapping, inspections, and aerial media for the 2027 season."
---

# Request a Quote
## Tell me about your job

<div style="background:#1a1d29; border-left:4px solid #FFB300; padding:14px 18px; border-radius:4px; margin-bottom:1.5rem; color:#E0E4E6;"><strong style="color:#FFB300;">Now booking for the 2027 season.</strong> Flights start in spring 2027. Send your request now to get on the schedule, and I'll confirm dates as the season gets closer.</div>

Serving Hutchinson, Reno County, and the surrounding counties. Have these four things handy, then fill in the form below. It comes straight to me.

<div class="intake-grid" style="margin-bottom: 2.5rem; display: flex; flex-direction: column; gap: 1.5rem;">
  <div class="card" style="background: #12141c; padding: 20px; border-radius: 8px; border: 1px solid #2d3748;">
    <h3 style="color:#FFB300; font-size:1.1rem; margin-top:0; margin-bottom:0.5rem;">1. Where is it?</h3>
    <p style="font-size:0.9rem; color:#E0E4E6; margin:0;">A street address, nearest town and road, section/township, or GPS coordinates.</p>
  </div>
  
  <div class="card" style="background: #12141c; padding: 20px; border-radius: 8px; border: 1px solid #2d3748;">
    <h3 style="color:#FFB300; font-size:1.1rem; margin-top:0; margin-bottom:0.5rem;">2. How big is it?</h3>
    <p style="font-size:0.9rem; color:#E0E4E6; margin:0;">Rough acreage, the height of the structure, or the length of the line or fence to be flown.</p>
  </div>
  
  <div class="card" style="background: #12141c; padding: 20px; border-radius: 8px; border: 1px solid #2d3748;">
    <h3 style="color:#FFB300; font-size:1.1rem; margin-top:0; margin-bottom:0.5rem;">3. What do you need?</h3>
    <p style="font-size:0.9rem; color:#E0E4E6; margin:0;">A field map, crop-health map, 3D model or stockpile measurement, roof or structure inspection, or aerial photos and video.</p>
  </div>
  
  <div class="card" style="background: #12141c; padding: 20px; border-radius: 8px; border: 1px solid #2d3748;">
    <h3 style="color:#FFB300; font-size:1.1rem; margin-top:0; margin-bottom:0.5rem;">4. When do you need it?</h3>
    <p style="font-size:0.9rem; color:#E0E4E6; margin:0;">Your preferred dates, any deadline, or whether you'd like repeat flights through the season.</p>
  </div>
</div>

<div id="av-quote" style="background:#1a1d29; padding:25px; border-radius:8px; border:1px solid #2d3748;">
  <h3 style="margin-top:0;">Send your request</h3>
  <p style="margin:0 0 1.25rem; color:#E0E4E6; font-size:0.95rem;">You'll hear back within one business day. Fields marked * are required.</p>
  <form id="av-quote-form" novalidate>
    <div class="avq-grid">
      <label class="avq-field">Your name *<input name="name" required maxlength="120" autocomplete="name"></label>
      <label class="avq-field">Farm or business (optional)<input name="business" maxlength="160" autocomplete="organization"></label>
      <label class="avq-field">Email *<input name="email" type="email" required maxlength="200" autocomplete="email"></label>
      <label class="avq-field">Phone<input name="phone" type="tel" maxlength="40" autocomplete="tel"></label>
      <label class="avq-field avq-wide">1. Where is it? *<input name="location" required maxlength="500" data-address-suggest placeholder="Start typing an address or town, or describe the spot"><span class="avq-hint">Pick a match to pin it on the map. No match for a field? Just type the nearest road, section/township, or GPS.</span></label>
      <label class="avq-field avq-wide">2. How big is it?<input name="size" maxlength="200" placeholder="e.g. 160 acres, a 120-ft grain leg, 2 roofs"></label>
      <fieldset class="avq-field avq-wide avq-checks">
        <legend>3. What do you need?</legend>
        <label><input type="checkbox" name="services" value="field_map"> Field map</label>
        <label><input type="checkbox" name="services" value="crop_health"> Crop-health map (NDVI / NDRE)</label>
        <label><input type="checkbox" name="services" value="model_stockpile"> 3D model / stockpile measurement</label>
        <label><input type="checkbox" name="services" value="inspection"> Roof or structure inspection</label>
        <label><input type="checkbox" name="services" value="media"> Aerial photos / 4K video</label>
        <label><input type="checkbox" name="services" value="real_estate"> Real estate package (photos + short video)</label>
      </fieldset>
      <label class="avq-field avq-wide">4. When do you need it?<input name="timing" maxlength="300" placeholder="Preferred dates, a deadline, or repeat flights through the season"></label>
      <label class="avq-field avq-wide">Anything I should know about the site?<textarea name="siteNotes" rows="3" maxlength="2000" placeholder="Power lines, livestock, gates, trees, near an airport…"></textarea></label>
      <label class="avq-wide avq-optin"><input type="checkbox" name="updates" value="yes"> <span>Send me occasional Apex Vector updates, like new services or rate changes. <span class="avq-optin-note">A few emails a year, never spam. Unsubscribe anytime.</span></span></label>
      <!-- spam trap: hidden from people, bots fill it in -->
      <label class="avq-hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    </div>
    <p id="avq-error" role="alert" style="display:none; color:#ff8a80; margin:1rem 0 0;"></p>
    <button type="submit" id="avq-submit" class="btn-intake">Send My Request</button>
    <p style="margin:0.9rem 0 0; font-size:0.8rem; color:#9EB1C2;">I use your information only to respond to this request, plus the occasional update if you tick the box above. See the <a href="{{ '/privacy.html' | relative_url }}" style="color:#FFB300;">Privacy Policy</a>.</p>
  </form>
  <div id="avq-done" style="display:none; text-align:center;" tabindex="-1">
    <h3 style="color:#FFB300; margin-top:0;">Got it. Thank you!</h3>
    <p style="color:#E0E4E6; margin:0;">Your request is in. You'll get a confirmation email now, and you'll hear back within one business day.</p>
  </div>
</div>

<style>
  #av-quote .avq-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:14px; }
  #av-quote .avq-wide { grid-column:1 / -1; }
  #av-quote .avq-field { display:flex; flex-direction:column; gap:6px; min-width:0; color:#E0E4E6; font-size:0.9rem; font-weight:600; }
  #av-quote input:not([type=checkbox]), #av-quote textarea { width:100%; box-sizing:border-box; background:#12141c; color:#E0E4E6; border:1px solid #2d3748; border-radius:4px; padding:10px 12px; font:inherit; font-weight:400; }
  #av-quote textarea { resize:vertical; }
  #av-quote input:focus, #av-quote textarea:focus { outline:2px solid #FFB300; outline-offset:1px; }
  #av-quote .avq-checks { border:1px solid #2d3748; border-radius:4px; padding:10px 14px; margin:0; }
  #av-quote .avq-checks legend { padding:0 6px; }
  #av-quote .avq-checks label { display:flex; align-items:flex-start; gap:8px; font-weight:400; margin:6px 0; }
  #av-quote .avq-checks input { margin-top:0.3em; flex:none; }
  #av-quote .avq-optin { display:flex; align-items:flex-start; gap:10px; color:#E0E4E6; font-size:0.9rem; cursor:pointer; }
  #av-quote .avq-optin input { margin-top:0.25em; flex:none; width:1rem; height:1rem; accent-color:#2563eb; }
  #av-quote .avq-optin-note { display:block; font-size:0.8rem; color:#9EB1C2; margin-top:2px; }
  #av-quote .avq-hint { font-size:0.78rem; font-weight:400; color:#9EB1C2; order:3; }
  #av-quote .avq-field .avaddr-list, #av-quote .avq-field .avaddr-note { order:2; }
  #av-quote .avq-hp { position:absolute; left:-10000px; width:1px; height:1px; overflow:hidden; }
  #av-quote #avq-submit { margin-top:1.25rem; background:#2563eb; color:#fff; border:0; padding:12px 24px; border-radius:4px; font:inherit; font-weight:bold; text-transform:uppercase; cursor:pointer; }
  #av-quote #avq-submit:disabled { background:#4b5563; cursor:wait; }
  @media (max-width:640px) {
    #av-quote { padding:18px !important; }
    #av-quote .avq-grid { grid-template-columns:minmax(0,1fr); }
    #av-quote #avq-submit { width:100%; }
  }
</style>

<script src="{{ '/assets/address-suggest.js' | relative_url }}?v={{ site.time | date: '%s' }}"></script>
<script>
(function () {
  var ENDPOINT = "https://portal.apexvectoruas.com/_api/public/quote_request";
  var startedAt = Date.now();
  var form = document.getElementById("av-quote-form");
  var btn = document.getElementById("avq-submit");
  var err = document.getElementById("avq-error");
  var done = document.getElementById("avq-done");

  function fallbackLink(data) {
    var body = "Name: " + data.name + "\nBusiness: " + data.business + "\nEmail: " + data.email + "\nPhone: " + data.phone +
      "\nLocation: " + data.location + "\nSize: " + data.size + "\nServices: " + data.services.join(", ") +
      "\nTiming: " + data.timing + "\nSite notes: " + data.siteNotes +
      (data.updates ? "\nYes, send me occasional updates." : "");
    return "mailto:travis@apexvectoruas.com?subject=" + encodeURIComponent("Quote Request - Apex Vector LLC") + "&body=" + encodeURIComponent(body);
  }

  // The server's message goes in as plain text; only the email link is built here.
  function showError(message, data) {
    err.textContent = message + " ";
    if (data) {
      err.appendChild(document.createTextNode("You can "));
      var a = document.createElement("a");
      a.href = fallbackLink(data);
      a.style.color = "#FFB300";
      a.textContent = "send it by email instead";
      err.appendChild(a);
      err.appendChild(document.createTextNode("."));
    }
    err.style.display = "block";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    err.style.display = "none";
    var f = new FormData(form);
    var data = {
      name: (f.get("name") || "").trim(), business: (f.get("business") || "").trim(),
      email: (f.get("email") || "").trim(), phone: (f.get("phone") || "").trim(),
      location: (f.get("location") || "").trim(), size: (f.get("size") || "").trim(),
      services: f.getAll("services"), timing: (f.get("timing") || "").trim(),
      siteNotes: (f.get("siteNotes") || "").trim(), updates: f.get("updates") === "yes",
      website: f.get("website") || "", startedAt: startedAt
    };
    if (window.ApexAddress) window.ApexAddress.addTo(data, form.elements.location);
    if (!data.name || !data.email || !data.location) {
      showError("Please fill in your name, email, and where the job is.");
      return;
    }
    btn.disabled = true; btn.textContent = "Sending…";
    fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) {
        return r.json().catch(function () { return null; }).then(function (j) { return { ok: r.ok, j: j }; });
      })
      .then(function (res) {
        if (!res.ok || !res.j || !res.j.ok) {
          var msg = res.j && typeof res.j.error === "string" ? res.j.error : "Something went wrong sending your request.";
          throw { userMessage: msg };
        }
        form.style.display = "none";
        done.style.display = "block";
        done.focus();
      })
      .catch(function (ex) {
        showError(ex && ex.userMessage ? ex.userMessage : "Couldn't reach the server.", data);
        btn.disabled = false; btn.textContent = "Send My Request";
      });
  });
})();
</script>
