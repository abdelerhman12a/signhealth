// Loads the versioned ESL pack; renders honest placeholder clip cards.
// No AI avatar, no fake recognition. Embedded fallback (js/pack_data.js)
// makes opening index.html directly via file:// work fully — fetch() is
// blocked on file://, so we never depend on it there.
(function () {
"use strict";
var pack = null, source = null;
function validate(j) {
  if (!j || !j.version || !Array.isArray(j.phrases) || j.phrases.length !== 25)
    throw new Error("invalid pack: expected 25 phrases");
  var fields = ["id", "category", "ar", "en", "esl_gloss_note", "pictogram_id",
    "duration_sec", "signer_id", "region", "validation_status", "back_translation_verified"];
  j.phrases.forEach(function (p) {
    fields.forEach(function (f) { if (!(f in p)) throw new Error("pack phrase missing " + f); });
    if (p.validation_status !== "PENDING_DEAF_VALIDATION" && p.back_translation_verified !== true)
      throw new Error("unvalidated phrase not marked pending: " + p.id);
    if (window.PICTOGRAMS && !window.PICTOGRAMS[p.pictogram_id])
      throw new Error("missing pictogram " + p.pictogram_id);
  });
  return j;
}
function embedded() {
  if (window.SH_PACK_DATA) { source = "embedded"; return Promise.resolve(validate(window.SH_PACK_DATA)); }
  return Promise.reject(new Error("no embedded pack"));
}
function loadPack() {
  if (pack) return Promise.resolve(pack);
  var done = function (j) { pack = j; return j; };
  // file:// — fetch() always fails; go straight to the embedded copy.
  if (location.protocol === "file:") return embedded().then(done);
  return fetch("pack/manifest.json").then(function (r) {
    if (!r.ok) throw new Error("pack fetch " + r.status);
    return r.json();
  }).then(function (j) { source = "network"; return validate(j); })
    .catch(function () { return embedded(); })
    .then(done);
}
function phrase(id) { return pack ? pack.phrases.find(function (p) { return p.id === id; }) : null; }
function byCategory(cat) { return pack ? pack.phrases.filter(function (p) { return p.category === cat; }) : []; }
function esc(s) {
  return String(s || "").replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
function T(ar, en) { return window.SHLang ? window.SHLang.t(ar, en) : ar; }
function clipCard(p) {
  if (!p) return "";
  var isEn = window.SHLang && window.SHLang.isEn();
  var tokens = String(p.esl_gloss_note || "").trim().split(/\s+/).filter(Boolean);
  var beatsHtml = tokens.map(function (t, i) {
    return '<span class="gloss-beat" data-beat="' + i + '">' + esc(t) + '</span>';
  }).join(" ");
  var dur = Number(p.duration_sec || 6);
  var text = isEn ? p.en : p.ar;
  return '<section class="clip-card" data-clip-id="' + esc(p.id) + '" aria-label="' + T("بطاقة عرض حركي", "Sign cue card") + '">'
    + '<div class="clip-stage">'
    + '<div class="clip-motion-box">'
    + '<div class="motion-glyph">' + window.pictogramSVG(p.pictogram_id, 92) + '</div>'
    + '<svg class="motion-arc-svg" viewBox="0 0 112 112" aria-hidden="true">'
    + '<path class="arc-a" d="M14 26 Q56 6 98 26" />'
    + '<path class="arc-b" d="M98 86 Q56 106 14 86" />'
    + '</svg>'
    + '<span class="motion-frame-tag">0 / ' + (tokens.length || 1) + '</span>'
    + '</div>'
    + '<div><div class="clip-gloss-label">' + T("عرض حركي إرشادي", "ESL Motion Cue") + '</div>'
    + '<div class="gloss-beats" lang="en" dir="ltr">' + beatsHtml + '</div>'
    + '<div class="clip-meta">' + esc(p.signer_id) + ' · ' + esc(p.region) + '</div>'
    + '<span class="badge clip-pending">' + T("بانتظار تحقق الصمّ", "PENDING_DEAF_VALIDATION") + '</span>'
    + '</div></div>'
    + '<div class="clip-subtitle-box">'
    + '<div class="clip-sub-label">' + T("للتمريض والمريض", "Nurse & Patient") + '</div>'
    + '<p class="' + (isEn ? "clip-en" : "ar clip-ar") + '" dir="' + (isEn ? "ltr" : "rtl") + '" lang="' + (isEn ? "en" : "ar") + '">' + esc(text) + '</p>'
    + '</div>'
    + '<div class="clip-actions">'
    + '<div class="progress" aria-hidden="true"><i></i></div>'
    + '<span class="clip-time" dir="ltr">0.0s / ' + dur.toFixed(1) + 's</span>'
    + '<button type="button" class="replay primary" data-replay="' + esc(p.id) + '" data-dur="' + dur + '">' + T("▶ عرض الحركة", "▶ Play Motion") + '</button>'
    + '<button type="button" class="chip" data-slow aria-pressed="false">0.75x</button>'
    + '</div>'
    + '</section>';
}
var activeClips = new WeakMap();
function stopCard(card) {
  var state = activeClips.get(card);
  if (state && state.rafId) cancelAnimationFrame(state.rafId);
  activeClips.delete(card);
  card.classList.remove("is-playing");
  var btn = card.querySelector("[data-replay]");
  if (btn) btn.textContent = T("▶ إعادة العرض", "▶ Replay");
}
function playCard(card) {
  if (activeClips.has(card)) { stopCard(card); return; }
  var btn = card.querySelector("[data-replay]");
  var bar = card.querySelector(".progress>i");
  var timeEl = card.querySelector(".clip-time");
  var frameTag = card.querySelector(".motion-frame-tag");
  var beats = Array.prototype.slice.call(card.querySelectorAll(".gloss-beat"));
  var slowBtn = card.querySelector("[data-slow]");
  var baseDur = parseFloat((btn && btn.dataset.dur) || "6") || 6;
  var speed = (slowBtn && slowBtn.getAttribute("aria-pressed") === "true") ? 0.75 : 1;
  var totalMs = (baseDur / speed) * 1000;
  var totalBeats = beats.length || 1;
  var start = performance.now();
  card.classList.add("is-playing");
  if (btn) btn.textContent = T("■ إيقاف", "■ Stop");
  function step(now) {
    if (!document.body.contains(card)) { stopCard(card); return; }
    var elapsed = now - start;
    var ratio = Math.min(1, elapsed / totalMs);
    if (bar) bar.style.width = (ratio * 100).toFixed(1) + "%";
    if (timeEl) timeEl.textContent = (ratio * baseDur).toFixed(1) + "s / " + baseDur.toFixed(1) + "s";
    var activeIdx = Math.min(totalBeats - 1, Math.floor(ratio * totalBeats));
    beats.forEach(function (el, idx) {
      el.classList.toggle("active", idx === activeIdx);
      el.classList.toggle("passed", idx < activeIdx);
    });
    if (frameTag) frameTag.textContent = (activeIdx + 1) + " / " + totalBeats;
    if (ratio < 1) {
      var st = activeClips.get(card);
      if (st) st.rafId = requestAnimationFrame(step);
    } else {
      beats.forEach(function (el) { el.classList.remove("active"); el.classList.add("passed"); });
      stopCard(card);
    }
  }
  activeClips.set(card, { rafId: requestAnimationFrame(step) });
}
document.addEventListener("click", function (e) {
  var slow = e.target.closest("[data-slow]");
  if (slow) {
    var on = slow.getAttribute("aria-pressed") === "true";
    slow.setAttribute("aria-pressed", String(!on));
    slow.classList.toggle("selected", !on);
    return;
  }
  var b = e.target.closest("[data-replay]");
  if (!b) return;
  var p = phrase(b.dataset.replay);
  if (window.SHMotion && p) {
    window.SHMotion.openTheater(p);
    return;
  }
  var card = b.closest(".clip-card");
  if (card) playCard(card);
});
window.SHPack = { loadPack: loadPack, phrase: phrase, byCategory: byCategory,
  clipCard: clipCard, esc: esc, validate: validate,
  getPack: function () { return pack; }, getSource: function () { return source; } };
})();
