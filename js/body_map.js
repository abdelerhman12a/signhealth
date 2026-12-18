// Interactive anatomical SVG body map (front + back figures).
// Regions + pain modifiers; red-flag logic lives in shape_a.
(function () {
"use strict";
var REGIONS = [
  ["head", "الرأس", "Head"], ["chest", "الصدر", "Chest"],
  ["ruq", "أعلى البطن يمين", "RUQ"], ["luq", "أعلى البطن شمال", "LUQ"],
  ["rlq", "أسفل البطن يمين", "RLQ"], ["llq", "أسفل البطن شمال", "LLQ"],
  ["back", "الظهر", "Back"],
  ["arm_left", "الذراع الشمال", "L arm"], ["arm_right", "الذراع اليمين", "R arm"],
  ["leg_left", "الرجل الشمال", "L leg"], ["leg_right", "الرجل اليمين", "R leg"]
];
var MODIFIERS = [["sharp", "حاد", "Sharp"], ["burning", "حارق", "Burning"],
                 ["pressure", "ضغط", "Pressure"], ["numbness", "تنميل", "Numbness"]];

// Front figure centred x=120, back figure centred x=300 (viewBox 400x540).
function silhouette(cx, back) {
  var skin = back ? "#e8d5c4" : "#f6ddc9";
  return '<g class="silhouette" aria-hidden="true">'
    + '<ellipse cx="' + cx + '" cy="46" rx="27" ry="32" fill="' + skin + '"/>'
    + '<path d="M' + (cx - 12) + ' 72h24l4 16h-32z" fill="' + skin + '"/>'
    // arms: tapered, slightly angled away from torso, rounded hands
    + '<path d="M' + (cx - 44) + ' 96q-14 60-20 118-1 12 8 13t12-9q8-56 14-104z" fill="' + skin + '"/>'
    + '<path d="M' + (cx + 44) + ' 96q14 60 20 118 1 12-8 13t-12-9q-8-56-14-104z" fill="' + skin + '"/>'
    + '<circle cx="' + (cx - 52) + '" cy="232" r="11" fill="' + skin + '"/>'
    + '<circle cx="' + (cx + 52) + '" cy="232" r="11" fill="' + skin + '"/>'
    // torso: shoulders -> waist -> hips
    + '<path d="M' + (cx - 46) + ' 92q46-16 92 0l-8 74q-3 34-10 58H' + (cx - 28) + 'q-7-24-10-58z" fill="' + skin + '"/>'
    // legs
    + '<path d="M' + (cx - 28) + ' 222h26l-3 150q0 14-11 14t-12-13z" fill="' + skin + '"/>'
    + '<path d="M' + (cx + 2) + ' 222h26l2 151q0 13-11 13t-12-14z" fill="' + skin + '"/>'
    + '<ellipse cx="' + (cx - 16) + '" cy="392" rx="15" ry="7" fill="' + skin + '"/>'
    + '<ellipse cx="' + (cx + 17) + '" cy="392" rx="15" ry="7" fill="' + skin + '"/>'
    + (back
        ? '<path d="M' + cx + ' 92v130" stroke="#c9a582" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 9"/>'
          + '<path d="M' + (cx - 34) + ' 108q16 10 30 4M' + (cx + 34) + ' 108q-16 10-30 4" fill="none" stroke="#c9a582" stroke-width="3.5" stroke-linecap="round"/>'
        : '<path d="M' + (cx - 30) + ' 128q30 14 60 0" fill="none" stroke="#dcb894" stroke-width="3.5" stroke-linecap="round"/>'
          + '<circle cx="' + cx + '" cy="196" r="3.4" fill="#c9a582"/>')
    + '</g>';
}
function regionShape(id, cx) {
  // Invisible-until-hover/selected anatomical overlays on the silhouette.
  switch (id) {
    case "head": return '<ellipse cx="' + cx + '" cy="46" rx="28" ry="33"/>';
    case "chest": return '<path d="M' + (cx - 44) + ' 94q44-15 88 0l-6 56H' + (cx - 38) + 'z"/>';
    case "ruq": return '<path d="M' + (cx - 38) + ' 152h38v36h-33z"/>';
    case "luq": return '<path d="M' + cx + ' 152h38l-3 36H' + cx + 'z"/>';
    case "rlq": return '<path d="M' + (cx - 35) + ' 190h35v34h-27z"/>';
    case "llq": return '<path d="M' + cx + ' 190h35l-7 34H' + cx + 'z"/>';
    case "arm_left": return '<path d="M' + (cx - 44) + ' 96q-14 60-20 118-1 12 8 13t12-9q8-56 14-104z"/>';
    case "arm_right": return '<path d="M' + (cx + 44) + ' 96q14 60 20 118 1 12-8 13t-12-9q-8-56-14-104z"/>';
    case "leg_left": return '<path d="M' + (cx - 28) + ' 222h26l-3 150q0 14-11 14t-12-13z"/>';
    case "leg_right": return '<path d="M' + (cx + 2) + ' 222h26l2 151q0 13-11 13t-12-14z"/>';
    case "back": return '<path d="M' + (cx - 44) + ' 94q44-15 88 0l-8 74q-3 34-10 56H' + (cx - 28) + 'q-7-22-10-56z"/>';
  }
  return "";
}
var LABELS = { // [x, y, anchor] leader labels around front figure (cx=120)
  head: [120, 446, "middle"], chest: [120, 446, "middle"]
};
function renderBodyMap(el, onSelect, selected) {
  selected = selected || {};
  var front = ["head", "chest", "ruq", "luq", "rlq", "llq", "arm_left", "arm_right", "leg_left", "leg_right"];
  function regionEl(id, cx) {
    var meta = REGIONS.filter(function (r) { return r[0] === id; })[0];
    var sel = selected.region === id;
    return '<g class="region-wrap"><g class="region' + (sel ? " selected" : "") + '" data-region="' + id
      + '" tabindex="0" role="button" aria-pressed="' + sel + '" aria-label="' + meta[1] + " " + meta[2] + '">'
      + regionShape(id, cx) + '</g></g>';
  }
  function T(ar, en) { return window.SHLang ? window.SHLang.t(ar, en) : ar; }
  var svg = '<svg class="body-map" viewBox="0 0 400 430" role="group" aria-label="' + T("خريطة الجسم", "Body map") + '">'
    + '<defs><linearGradient id="bm-bg" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0" stop-color="#eef7f8"/><stop offset="1" stop-color="#dceef0"/></linearGradient></defs>'
    + '<rect x="2" y="2" width="396" height="426" rx="24" fill="url(#bm-bg)"/>'
    + silhouette(118, false) + silhouette(302, true)
    + front.map(function (id) { return regionEl(id, 118); }).join("")
    + regionEl("back", 302)
    + '<text class="bm-caption" x="118" y="420" text-anchor="middle">' + T("من الأمام", "Front") + '</text>'
    + '<text class="bm-caption" x="302" y="420" text-anchor="middle">' + T("من الخلف", "Back") + '</text>'
    + '</svg>';
  var legend = '<div class="region-legend" role="group" aria-label="' + T("مناطق الجسم", "Body regions") + '">'
    + REGIONS.map(function (r) {
        return '<button type="button" data-region-btn="' + r[0] + '" class="chip'
          + (selected.region === r[0] ? " selected" : "") + '" aria-pressed="' + (selected.region === r[0]) + '">'
          + T(r[1], r[2]) + '</button>';
      }).join("") + '</div>';
  el.innerHTML = svg + legend
    + '<p class="modifier-title">' + T("نوع الألم", "Pain type") + '</p>'
    + '<div class="modifier-grid">'
    + MODIFIERS.map(function (m) {
        var on = (selected.modifiers || []).indexOf(m[0]) > -1;
        return '<button type="button" data-modifier="' + m[0] + '" class="modifier-card' + (on ? " selected" : "")
          + '" aria-pressed="' + on + '">' + window.pictogramSVG(m[0], 54)
          + '<span class="modifier-ar">' + T(m[1], m[2]) + '</span></button>';
      }).join("") + '</div>';
  function pickRegion(id) {
    el.querySelectorAll(".region").forEach(function (x) {
      var on = x.dataset.region === id;
      x.classList.toggle("selected", on); x.setAttribute("aria-pressed", on);
    });
    el.querySelectorAll("[data-region-btn]").forEach(function (x) {
      var on = x.dataset.regionBtn === id;
      x.classList.toggle("selected", on); x.setAttribute("aria-pressed", on);
    });
    onSelect("region", id);
  }
  el.querySelectorAll("[data-region]").forEach(function (n) {
    n.addEventListener("click", function () { pickRegion(n.dataset.region); });
    n.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickRegion(n.dataset.region); }
    });
  });
  el.querySelectorAll("[data-region-btn]").forEach(function (b) {
    b.addEventListener("click", function () { pickRegion(b.dataset.regionBtn); });
  });
  el.querySelectorAll("[data-modifier]").forEach(function (b) {
    b.addEventListener("click", function () {
      var on = b.classList.toggle("selected");
      b.setAttribute("aria-pressed", on);
      onSelect("modifier", b.dataset.modifier);
    });
  });
}
window.SHBody = { renderBodyMap: renderBodyMap, REGIONS: REGIONS, MODIFIERS: MODIFIERS };
})();
