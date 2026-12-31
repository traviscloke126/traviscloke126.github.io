---
layout: default
title: Proof of Work
seo_title: "Drone Video Before and After | Proof of Work"
description: "Real Apex Vector LLC drone flights in Hutchinson and Reno County, Kansas: the raw footage straight off the drone beside the finished edit, so you can see exactly what you get."
---

<style>
  .work-project { background-color: var(--card-bg); border: 1px solid var(--accent-border); border-radius: 6px; padding: 24px; margin-top: 30px; }
  .work-project h2 { margin-top: 0; border-bottom: none; padding-bottom: 0; font-size: 1.5rem; }
  .work-meta { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0 14px; padding: 0; list-style: none; }
  .work-meta li { background-color: #161B1F; border: 1px solid var(--accent-border); border-radius: 4px; padding: 3px 10px; font-size: 0.85rem; color: var(--text-secondary); margin: 0; }
  .work-meta li strong { color: var(--accent-amber); font-weight: 600; }
  .work-section-title { color: var(--accent-amber); font-size: 1.1rem; margin: 26px 0 4px; }

  .wv-pair, .work-photos { display: grid; grid-template-columns: 1fr; gap: 18px; margin-top: 12px; }
  @media (min-width: 720px) { .wv-pair, .work-photos { grid-template-columns: 1fr 1fr; } }

  .wv { margin: 0; }
  .wv-label { font-weight: 700; color: var(--text-primary); font-size: 0.95rem; margin-bottom: 8px; }
  .wv-frame { position: relative; display: block; width: 100%; aspect-ratio: 16 / 9; border-radius: 6px; overflow: hidden; background: #0b0d10; border: 1px solid var(--accent-border); padding: 0; }
  .wv-frame img, .wv-frame iframe { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border: 0; }
  .wv-play { cursor: pointer; }
  .wv-btn { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 64px; height: 64px; border-radius: 50%; background: var(--accent-amber); color: #111416; font-size: 1.5rem; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 12px rgba(0,0,0,0.6); padding-left: 4px; box-sizing: border-box; }
  .wv-play:hover .wv-btn, .wv-play:focus-visible .wv-btn { background: var(--accent-hover); }
  .wv-play:focus-visible { outline: 2px solid var(--accent-amber); outline-offset: 2px; }
  .wv-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; border: 2px dashed var(--accent-border); background: #14191D; }
  .wv-empty-icon { width: 54px; height: 54px; border-radius: 50%; border: 2px solid #3A4852; color: #627280; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; padding-left: 3px; box-sizing: border-box; }
  .wv-empty-text { color: #627280; font-weight: 600; font-size: 0.95rem; }
  .wv-note { font-size: 0.85rem; color: #8b98a5; margin: 6px 0 0; }

  .work-photos .cmp { margin: 0; }
  .work-photo-cap { font-size: 0.9rem; color: var(--text-secondary); margin: 6px 0 0; }
  .work-edit-notes { border-left: 2px solid var(--accent-amber); padding-left: 12px; margin-top: 18px; font-size: 0.95rem; }
</style>

# Proof of Work

Anyone can say they fly drones. Here's the footage. Each project below shows the **raw clip straight off the drone** beside the **finished edit**, so you can see what the camera captured and what you'd get back.

{% for p in site.data.work %}
<section class="work-project">
  <h2>{{ p.title }}</h2>
  <ul class="work-meta">
    {% if p.location != "" %}<li><strong>Where:</strong> {{ p.location }}</li>{% endif %}
    {% if p.date != "" %}<li><strong>When:</strong> {{ p.date }}</li>{% endif %}
    {% if p.drone != "" %}<li><strong>Drone:</strong> {{ p.drone }}</li>{% endif %}
    {% if p.deliverable != "" %}<li><strong>Delivered:</strong> {{ p.deliverable }}</li>{% endif %}
  </ul>
  {% if p.summary != "" %}<p>{{ p.summary }}</p>{% endif %}

  <h3 class="work-section-title">Video: Raw vs. Edited</h3>
  <div class="wv-pair">
    {% include work-video.html id=p.raw_youtube label="Raw footage" note="Straight off the drone. No color, no cuts." title=p.title %}
    {% include work-video.html id=p.edit_youtube label="Finished edit" note="What a client receives." title=p.title %}
  </div>
  {% if p.edit_notes != "" %}<p class="work-edit-notes"><strong>What the edit did:</strong> {{ p.edit_notes }}</p>{% endif %}

  {% if p.photos and p.photos.size > 0 %}
  <h3 class="work-section-title">Photos: Before and After</h3>
  <p style="margin: 0; font-size: 0.95rem;">Drag the slider across each photo.</p>
  <div class="work-photos">
    {% for ph in p.photos %}
    {% assign before = ph.before | default: "/assets/images/work/placeholder-before.svg" %}
    {% assign after = ph.after | default: "/assets/images/work/placeholder-after.svg" %}
    <div>
      {% include compare-slider.html before=before before_label="Before" after=after after_label="After" alt=ph.caption %}
      <p class="work-photo-cap">{{ ph.caption }}</p>
    </div>
    {% endfor %}
  </div>
  {% endif %}
</section>
{% endfor %}

<p style="margin-top: 30px;">Want footage like this of your farm, property, or business? <a href="#" class="trigger-quote-modal" style="color: var(--accent-amber);">Ask for a quote</a> and I'll plan the flight with you.</p>

<script>
(function () {
  document.querySelectorAll('.wv-play').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(btn.getAttribute('data-yt')) + '?autoplay=1&rel=0&playsinline=1';
      f.title = btn.getAttribute('aria-label').replace('Play video: ', '');
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      var wrap = document.createElement('div');
      wrap.className = 'wv-frame';
      wrap.appendChild(f);
      btn.replaceWith(wrap);
    });
  });
})();
</script>
