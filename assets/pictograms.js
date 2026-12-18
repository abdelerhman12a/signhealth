// Hand-drawn inline SVG pictograms — zero external requests, works offline.
// Every icon is real vector line-art (no unicode symbols, no emoji).
(function () {
"use strict";
var S = 'fill="none" stroke="#0a4d5c" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
var A = 'fill="none" stroke="#e4572e" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
var F = 'fill="#0e7c86"';
var FA = 'fill="#e4572e"';
var hand = '<path d="M22 30V14a3.5 3.5 0 0 1 7 0v12V10a3.5 3.5 0 0 1 7 0v16V12a3.5 3.5 0 0 1 7 0v18l4-6a3.6 3.6 0 0 1 6 3.4L46 42c-2.4 7-7 12-14 12S20 48 17.5 40L14 29a3.6 3.6 0 0 1 6.6-2.4L22 30z" ' + S + ' fill="#ffe3c2"/>';
var person = '<circle cx="32" cy="15" r="8" ' + S + ' fill="#ffe3c2"/><path d="M14 54c1-11 8-17 18-17s17 6 18 17" ' + S + '/>';
var torso = '<path d="M22 10h20l4 14-3 30H21L18 24z" ' + S + ' fill="#e6f2f4"/>';
var ICONS = {
  abdomen: torso + '<circle cx="32" cy="40" r="9" ' + A + '/><circle cx="32" cy="40" r="2.4" ' + FA + '/>',
  allergy: '<rect x="12" y="24" width="34" height="17" rx="8.5" transform="rotate(-32 29 32)" ' + S + ' fill="#fff"/><path d="M27 20l9 14" ' + S + '/><path d="M50 12v14" ' + A + '/><circle cx="50" cy="33" r="2.6" ' + FA + '/>',
  arm: '<path d="M18 8l10 22 20 12-5 9L22 39 12 16z" ' + S + ' fill="#ffe3c2"/><circle cx="47" cy="47" r="6" ' + S + ' fill="#ffe3c2"/>',
  back: '<path d="M26 6c10 8 10 16 2 24s-8 16 2 24" ' + S + '/><path d="M40 10h8M38 22h9M38 34h9M40 46h8" ' + A + '/>',
  bathroom: '<circle cx="26" cy="11" r="6" ' + S + ' fill="#ffe3c2"/><path d="M26 19v16M14 27h24M26 35l-7 19M26 35l8 19" ' + S + '/><path d="M46 8v48M46 8h10v48" ' + A + '/>',
  breathing: '<path d="M32 8v16" ' + S + '/><path d="M32 24c-4-6-14-8-17 0-2.6 7-1 22 4 24 4 1.6 10-2 13-7z" ' + S + ' fill="#cdeef2"/><path d="M32 24c4-6 14-8 17 0 2.6 7 1 22-4 24-4 1.6-10-2-13-7z" ' + S + ' fill="#cdeef2"/>',
  burning: '<path d="M32 6c4 10 14 15 14 27a14 14 0 1 1-28 0c0-7 4-11 7-16 1 4 3 6 5 7-1-7 0-13 2-18z" ' + A + ' fill="#ffd9a8"/><path d="M32 34c3 4 6 6 6 10a6 6 0 1 1-12 0c0-4 3-6 6-10z" fill="#f4a259"/>',
  calm: '<path d="M32 44c-8 0-16-6-18-15 7 0 13 3 18 8 5-5 11-8 18-8-2 9-10 15-18 15z" ' + S + ' fill="#cdeef2"/><path d="M10 54c7-4 14 4 22 0s15 4 22 0" ' + A + '/>',
  chest: torso + '<path d="M32 44s-11-6.6-11-13a6 6 0 0 1 11-3.4A6 6 0 0 1 43 31c0 6.4-11 13-11 13z" fill="#e4572e"/>',
  child: '<circle cx="32" cy="18" r="10" ' + S + ' fill="#ffe3c2"/><path d="M18 56c1-9 6-14 14-14s13 5 14 14" ' + S + '/><circle cx="28" cy="17" r="1.8" ' + F + '/><circle cx="36" cy="17" r="1.8" ' + F + '/><path d="M27 23q5 4 10 0" ' + S + '/>',
  clock: '<circle cx="32" cy="32" r="24" ' + S + ' fill="#fff"/><path d="M32 18v14l10 7" ' + A + '/><path d="M32 12v4M52 32h-4M32 52v-4M12 32h4" ' + S + '/>',
  consent: '<path d="M32 6l20 7v16c0 14-8 23-20 29C20 52 12 43 12 29V13z" ' + S + ' fill="#dff3e4"/><path d="M22 32l7 7 14-15" ' + A + '/>',
  discharge: '<path d="M14 8h26v48H14z" ' + S + ' fill="#e6f2f4"/><circle cx="34" cy="32" r="2.4" ' + F + '/><path d="M38 32h16M47 23l9 9-9 9" ' + A + '/>',
  doctor: person + '<path d="M32 40v14M25 47h14" ' + A + '/><path d="M20 34c0 8 5 12 12 12" ' + S + '/>',
  face1: "", face2: "", face3: "", face4: "", face5: "",
  hand: hand,
  head: '<circle cx="30" cy="26" r="18" ' + S + ' fill="#ffe3c2"/><path d="M22 56c1-7 4-11 8-12 4 1 7 5 8 12" ' + S + '/><path d="M48 18l6-6M52 28h8M48 38l6 6" ' + A + '/>',
  hearing: '<path d="M42 12a18 18 0 1 0 6 24c-4 4-6 7-6 12" ' + S + '/><path d="M42 22a9 9 0 1 0 2 12c-3 2-4 4-4 7" ' + A + '/>',
  help: '<circle cx="32" cy="32" r="25" ' + S + ' fill="#fff3d6"/><path d="M24 24a8 8 0 1 1 11 7c-2.4 1.2-3 2.6-3 6" ' + A + '/><circle cx="32" cy="47" r="2.8" ' + FA + '/>',
  interpreter: '<circle cx="20" cy="14" r="7" ' + S + ' fill="#ffe3c2"/><path d="M8 40c1-8 5-12 12-12" ' + S + '/><path d="M34 22h22v16H42l-8 8z" ' + A + ' fill="#fff3d6"/><path d="M40 30h10" ' + A + '/><path d="M14 46c6-2 10 2 16 0" ' + S + '/>',
  leg: '<path d="M24 6h16l-3 24 6 20-9 4-8-20-4-12z" ' + S + ' fill="#ffe3c2"/><path d="M34 54h18" ' + A + '/>',
  medication: '<path d="M24 14h16M26 14v8l-5 6v24a4 4 0 0 0 4 4h14a4 4 0 0 0 4-4V28l-5-6v-8" ' + S + ' fill="#fff"/><rect x="21" y="34" width="22" height="14" fill="#cdeef2"/><path d="M32 37v8M28 41h8" ' + A + '/>',
  numbness: hand + '<circle cx="12" cy="12" r="2.2" ' + FA + '/><circle cx="54" cy="14" r="2.2" ' + FA + '/><circle cx="56" cy="34" r="2.2" ' + FA + '/>',
  nurse: person + '<path d="M20 12c4-5 20-5 24 0l-3 7H23z" ' + S + ' fill="#fff"/><path d="M32 8v7M28.5 11.5h7" ' + A + '/>',
  pain: '<path d="M36 4L14 38h14l-4 22L48 26H33z" fill="#f4a259" stroke="#e4572e" stroke-width="3" stroke-linejoin="round"/>',
  pregnancy: '<circle cx="26" cy="12" r="8" ' + S + ' fill="#ffe3c2"/><path d="M24 22c-4 8-4 14 2 20l-2 14M24 22c10 0 18 8 18 18a14 14 0 0 1-16 13" ' + S + '/><circle cx="34" cy="40" r="3" ' + FA + '/>',
  pressure: torso + '<path d="M32 8v18M22 17l10 10 10-10" ' + A + '/><path d="M20 44h24" ' + A + '/>',
  repeat: '<path d="M50 24a20 20 0 1 0 4 14" ' + S + '/><path d="M54 10v16H38" ' + A + '/>',
  room: '<path d="M8 34h40a8 8 0 0 1 8 8v8H8z" ' + S + ' fill="#e6f2f4"/><path d="M8 34V16M8 50v6M56 50v6" ' + S + '/><rect x="12" y="26" width="16" height="8" rx="3" fill="#fff" stroke="#0a4d5c" stroke-width="3"/>',
  schedule: '<rect x="10" y="12" width="44" height="42" rx="6" ' + S + ' fill="#fff"/><path d="M10 24h44M20 6v10M44 6v10" ' + S + '/><path d="M32 32v8l6 4" ' + A + '/>',
  sharp: '<path d="M32 6l20 44H12z" ' + A + ' fill="#fff3d6"/><path d="M32 22v14" ' + A + '/><circle cx="32" cy="43" r="2.6" ' + FA + '/>',
  stop: '<path d="M22 8h20l14 14v20L42 56H22L8 42V22z" fill="#e4572e"/><path d="M22 22l20 20M42 22L22 42" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
  surgery: '<circle cx="18" cy="18" r="8" ' + S + '/><circle cx="18" cy="46" r="8" ' + S + '/><path d="M24 23L54 50M24 41L54 14" ' + S + '/>',
  tests: '<path d="M26 6h12M28 6v18L14 50a4 4 0 0 0 4 6h28a4 4 0 0 0 4-6L36 24V6" ' + S + ' fill="#e6f2f4"/><path d="M20 40h24l5 10H15z" fill="#7fd1d9"/><circle cx="29" cy="46" r="2.4" fill="#fff"/><circle cx="38" cy="50" r="1.8" fill="#fff"/>',
  vision: '<path d="M4 32c8-14 18-20 28-20s20 6 28 20c-8 14-18 20-28 20S12 46 4 32z" ' + S + ' fill="#fff"/><circle cx="32" cy="32" r="11" ' + S + ' fill="#cdeef2"/><circle cx="32" cy="32" r="4.5" ' + F + '/>',
  warning: '<path d="M32 8l26 46H6z" fill="#ffd166" stroke="#b7791f" stroke-width="3.4" stroke-linejoin="round"/><path d="M32 26v15" stroke="#7a4d00" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="47" r="3" fill="#7a4d00"/>',
  water: '<path d="M32 6c8 12 16 20 16 30a16 16 0 1 1-32 0c0-10 8-18 16-30z" ' + S + ' fill="#bde6f2"/><path d="M24 38a8 8 0 0 0 6 9" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>',
  write: '<path d="M12 52l4-14L44 10a6 6 0 0 1 8 8L24 46z" ' + S + ' fill="#fff3d6"/><path d="M38 16l8 8M10 60h44" ' + A + '/>'
};
window.PICTOGRAMS = ICONS;
window.pictogramSVG = function (id, size) {
  size = size || 64;
  if (/^face[1-5]$/.test(id)) return window.painFaceSVG(Number(id.slice(4)), size);
  var inner = ICONS[id] || ICONS.help;
  return '<svg class="pictogram" width="' + size + '" height="' + size + '" viewBox="0 0 64 64" role="img" aria-label="' + id + '">'
    + '<rect x="1.5" y="1.5" width="61" height="61" rx="16" fill="#f4fafb" stroke="#cfe3e8" stroke-width="2"/>'
    + inner + '</svg>';
};
window.painFaceSVG = function (level, size) {
  size = size || 72;
  var fills = ["#bfe8c9", "#e4f0b8", "#ffe08a", "#ffb26b", "#ff8f7a"];
  var mouths = ["M30 60 Q50 78 70 60", "M32 64 Q50 73 68 64", "M32 68 L68 68",
                "M32 76 Q50 62 68 76", "M30 78 Q50 60 70 78"];
  var brows = ["M26 34 Q36 29 45 34 M55 34 Q64 29 74 34",
               "M26 35 Q36 31 45 35 M55 35 Q64 31 74 35",
               "M26 36 L45 36 M55 36 L74 36",
               "M26 31 L45 38 M74 31 L55 38",
               "M25 29 L46 39 M75 29 L54 39"];
  var extra = level >= 4 ? '<path d="M24 48c-3 6-3 10 0 13 3-3 3-7 0-13z" fill="#57b6d9"/>' : '';
  if (level === 5) extra += '<path d="M76 48c-3 6-3 10 0 13 3-3 3-7 0-13z" fill="#57b6d9"/>'
    + '<path d="M28 84q22-8 44 0" fill="none" stroke="#b00020" stroke-width="4" stroke-linecap="round"/>';
  var eyes = level === 5
    ? '<path d="M29 44l12 8M41 44L29 52M59 44l12 8M71 44L59 52" stroke="#5b2333" stroke-width="4.5" stroke-linecap="round"/>'
    : '<circle cx="35" cy="46" r="4.6" fill="#33302e"/><circle cx="65" cy="46" r="4.6" fill="#33302e"/>';
  return '<svg class="pictogram pain-face" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" role="img" aria-label="pain ' + level + ' of 5">'
    + '<circle cx="50" cy="50" r="45" fill="' + fills[level - 1] + '" stroke="#8a5a00" stroke-width="3.5"/>'
    + '<path d="' + brows[level - 1] + '" fill="none" stroke="#5b4636" stroke-width="4" stroke-linecap="round"/>'
    + eyes + extra
    + '<circle cx="24" cy="60" r="6" fill="#f2a18c" opacity=".55"/><circle cx="76" cy="60" r="6" fill="#f2a18c" opacity=".55"/>'
    + '<path d="' + mouths[level - 1] + '" fill="none" stroke="#8c2f1b" stroke-width="5.5" stroke-linecap="round"/></svg>';
};
})();
