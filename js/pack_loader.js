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
function clipCard(p) {
  if (!p) return "";
  return '<section class="clip-card" aria-label="بطاقة عبارة لغة إشارة — بانتظار التسجيل">'
    + '<div class="clip-stage">' + window.pictogramSVG(p.pictogram_id, 104)
    + '<div><div class="clip-gloss-label">ESL gloss · نص الإشارة</div>'
    + '<div class="clip-gloss" lang="en" dir="ltr">' + esc(p.esl_gloss_note) + '</div>'
    + '<div class="clip-meta">المُوقِّع: ' + esc(p.signer_id) + ' · ' + esc(p.region)
    + ' · يلزم مُوقِّعان أصمّان + ترجمة عكسية</div>'
    + '<span class="badge clip-pending">بانتظار تسجيل مُوقِّع أصمّ · PENDING_DEAF_VALIDATION</span>'
    + '</div></div>'
    + '<p class="ar clip-ar" dir="rtl" lang="ar">' + esc(p.ar) + '</p>'
    + '<p class="clip-en" lang="en" dir="ltr">' + esc(p.en) + '</p>'
    + '<div class="clip-actions"><div class="progress" aria-hidden="true"><i></i></div>'
    + '<button type="button" class="replay" data-replay="' + esc(p.id) + '">▶ إعادة العرض (' + p.duration_sec + 's)</button></div>'
    + '</section>';
}
document.addEventListener("click", function (e) {
  var b = e.target.closest("[data-replay]"); if (!b) return;
  var bar = b.closest(".clip-card").querySelector(".progress>i"); if (!bar) return;
  var secs = parseFloat((b.textContent.match(/\((\d+)s\)/) || [])[1] || 8);
  bar.style.transition = "none"; bar.style.width = "0";
  requestAnimationFrame(function () {
    bar.style.transition = "width " + secs + "s linear"; bar.style.width = "100%";
  });
});
window.SHPack = { loadPack: loadPack, phrase: phrase, byCategory: byCategory,
  clipCard: clipCard, esc: esc, validate: validate,
  getPack: function () { return pack; }, getSource: function () { return source; } };
})();
