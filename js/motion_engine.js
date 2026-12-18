// Hyperframe-style SVG Motion-Graphic Theater Engine for SignHealth ESL Pack.
// Renders interpolated keyframe sign choreography + directional motion trajectories
// with synchronized Arabic/English nurse subtitles directly below the stage.
// Honest status: code motion-graphic storyboard ONLY — never an AI avatar or validated video.
(function () {
  "use strict";

  function esc(s) {
    return window.SHPack && window.SHPack.esc
      ? window.SHPack.esc(s)
      : String(s || "").replace(/[&<>"]/g, function (c) {
          return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
        });
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  // Distinct keyframe choreographies across all 25 clinical ESL phrases.
  // Coordinates are in the 480x250 SVG stage; signer torso is centered at x=165.
  var CHOREO = {
    consent_aid: {
      arrow: "M108 128 Q165 82 224 128",
      frames: [
        { t: 0.0, lh: [115, 165, -18], rh: [215, 165, 18], head: [0, 0, 0], ps: 0.96 },
        { t: 0.32, lh: [130, 126, -8], rh: [200, 126, 8], head: [0, 2, -4], ps: 1.06 },
        { t: 0.68, lh: [102, 118, -32], rh: [228, 118, 32], head: [0, -1, 4], ps: 1.1 },
        { t: 1.0, lh: [115, 165, -18], rh: [215, 165, 18], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    deal_no_consent: {
      arrow: "M100 116 L232 116",
      frames: [
        { t: 0.0, lh: [120, 160, -10], rh: [210, 160, 10], head: [0, 0, 0], ps: 1.0 },
        { t: 0.3, lh: [148, 118, 12], rh: [182, 118, -12], head: [-4, 0, -7], ps: 1.12 },
        { t: 0.65, lh: [96, 116, -34], rh: [236, 116, 34], head: [4, 0, 7], ps: 1.08 },
        { t: 1.0, lh: [120, 158, -12], rh: [210, 158, 12], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    consent_interpreter: {
      arrow: "M228 96 Q275 112 238 148",
      frames: [
        { t: 0.0, lh: [122, 172, -10], rh: [222, 162, 22], head: [0, 0, 0], ps: 0.96 },
        { t: 0.35, lh: [135, 146, 14], rh: [244, 108, 35], head: [2, -2, 6], ps: 1.08 },
        { t: 0.7, lh: [135, 146, 14], rh: [198, 134, -18], head: [0, 3, -3], ps: 1.1 },
        { t: 1.0, lh: [122, 172, -10], rh: [222, 162, 22], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    deal_interpreter: {
      arrow: "M236 92 Q280 120 218 146",
      frames: [
        { t: 0.0, lh: [120, 170, -8], rh: [228, 158, 25], head: [0, 0, 0], ps: 0.98 },
        { t: 0.33, lh: [132, 142, 16], rh: [248, 100, 38], head: [3, -2, 6], ps: 1.12 },
        { t: 0.68, lh: [132, 142, 16], rh: [196, 134, -16], head: [0, 2, -4], ps: 1.08 },
        { t: 1.0, lh: [120, 170, -8], rh: [228, 158, 25], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    q_duration: {
      arrow: "M126 116 A40 40 0 1 1 206 116",
      frames: [
        { t: 0.0, lh: [118, 154, -22], rh: [212, 154, 15], head: [0, 0, 0], ps: 0.98 },
        { t: 0.35, lh: [148, 150, 25], rh: [176, 134, -24], head: [-2, 2, -5], ps: 1.08 },
        { t: 0.7, lh: [148, 150, 25], rh: [224, 106, 36], head: [2, -2, 6], ps: 1.12 },
        { t: 1.0, lh: [118, 154, -22], rh: [212, 154, 15], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    q_severity: {
      arrow: "M165 178 L165 98",
      frames: [
        { t: 0.0, lh: [128, 178, -14], rh: [202, 178, 14], head: [0, 0, 0], ps: 0.95 },
        { t: 0.38, lh: [142, 142, 10], rh: [188, 142, -10], head: [0, 2, -4], ps: 1.08 },
        { t: 0.72, lh: [130, 104, -24], rh: [200, 104, 24], head: [0, -3, 5], ps: 1.14 },
        { t: 1.0, lh: [128, 178, -14], rh: [202, 178, 14], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    deal_pain_board: {
      arrow: "M122 146 Q165 102 208 146",
      frames: [
        { t: 0.0, lh: [122, 168, -15], rh: [208, 168, 15], head: [0, 0, 0], ps: 0.98 },
        { t: 0.32, lh: [146, 142, 18], rh: [184, 142, -18], head: [0, 3, -5], ps: 1.14 },
        { t: 0.66, lh: [116, 128, -28], rh: [214, 128, 28], head: [0, 1, 5], ps: 1.1 },
        { t: 1.0, lh: [122, 168, -15], rh: [208, 168, 15], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    q_redflag: {
      arrow: "M124 148 Q165 104 206 148",
      frames: [
        { t: 0.0, lh: [126, 162, -12], rh: [204, 162, 12], head: [0, 0, 0], ps: 0.96 },
        { t: 0.35, lh: [148, 138, 22], rh: [182, 138, -22], head: [0, 3, 0], ps: 1.15 },
        { t: 0.7, lh: [112, 128, -32], rh: [218, 128, 32], head: [0, -3, 0], ps: 1.18 },
        { t: 1.0, lh: [126, 162, -12], rh: [204, 162, 12], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    q_allergies: {
      arrow: "M116 126 Q165 98 228 134",
      frames: [
        { t: 0.0, lh: [124, 162, -10], rh: [206, 162, 10], head: [0, 0, 0], ps: 0.98 },
        { t: 0.36, lh: [144, 136, 16], rh: [188, 132, -24], head: [-3, 1, -5], ps: 1.1 },
        { t: 0.72, lh: [116, 146, -24], rh: [238, 118, 38], head: [4, -1, 6], ps: 1.12 },
        { t: 1.0, lh: [124, 162, -10], rh: [206, 162, 10], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    deal_penicillin: {
      arrow: "M118 130 L236 112",
      frames: [
        { t: 0.0, lh: [122, 164, -12], rh: [208, 164, 12], head: [0, 0, 0], ps: 0.98 },
        { t: 0.34, lh: [148, 136, 20], rh: [182, 136, -20], head: [-3, 0, -6], ps: 1.12 },
        { t: 0.68, lh: [108, 128, -32], rh: [242, 114, 36], head: [4, 0, 6], ps: 1.14 },
        { t: 1.0, lh: [122, 164, -12], rh: [208, 164, 12], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    q_medications: {
      arrow: "M196 156 Q204 114 176 98",
      frames: [
        { t: 0.0, lh: [126, 166, -12], rh: [212, 166, 14], head: [0, 0, 0], ps: 0.96 },
        { t: 0.38, lh: [144, 148, 18], rh: [186, 134, -22], head: [0, -1, 4], ps: 1.1 },
        { t: 0.72, lh: [144, 148, 18], rh: [176, 102, -32], head: [0, 2, -4], ps: 1.12 },
        { t: 1.0, lh: [126, 166, -12], rh: [212, 166, 14], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    deal_meds_photo: {
      arrow: "M126 116 H204 V156 H126 Z",
      frames: [
        { t: 0.0, lh: [124, 164, -10], rh: [206, 164, 10], head: [0, 0, 0], ps: 0.96 },
        { t: 0.35, lh: [132, 124, 8], rh: [198, 124, -8], head: [0, 0, 0], ps: 1.1 },
        { t: 0.7, lh: [142, 136, 18], rh: [188, 136, -18], head: [0, 3, 0], ps: 1.14 },
        { t: 1.0, lh: [124, 164, -10], rh: [206, 164, 10], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    dis_meds: {
      arrow: "M120 132 L222 132",
      frames: [
        { t: 0.0, lh: [122, 166, -12], rh: [208, 166, 12], head: [0, 0, 0], ps: 0.98 },
        { t: 0.35, lh: [142, 138, 16], rh: [186, 132, -16], head: [0, 2, -3], ps: 1.1 },
        { t: 0.72, lh: [126, 142, -12], rh: [224, 128, 28], head: [0, -1, 4], ps: 1.12 },
        { t: 1.0, lh: [122, 166, -12], rh: [208, 166, 12], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    q_pregnancy: {
      arrow: "M130 162 Q165 186 200 162",
      frames: [
        { t: 0.0, lh: [124, 174, -14], rh: [206, 174, 14], head: [0, 0, 0], ps: 0.98 },
        { t: 0.4, lh: [144, 160, 22], rh: [186, 160, -22], head: [0, 2, -4], ps: 1.1 },
        { t: 0.75, lh: [134, 168, 10], rh: [196, 168, -10], head: [0, 0, 4], ps: 1.08 },
        { t: 1.0, lh: [124, 174, -14], rh: [206, 174, 14], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    q_surgery: {
      arrow: "M186 154 Q226 106 190 88",
      frames: [
        { t: 0.0, lh: [124, 168, -10], rh: [206, 168, 10], head: [0, 0, 0], ps: 0.98 },
        { t: 0.36, lh: [136, 152, 12], rh: [186, 142, -20], head: [0, 2, -4], ps: 1.1 },
        { t: 0.72, lh: [136, 152, 12], rh: [216, 96, 42], head: [3, -2, 6], ps: 1.12 },
        { t: 1.0, lh: [124, 168, -10], rh: [206, 168, 10], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    q_hearing: {
      arrow: "M212 92 Q234 114 212 138",
      frames: [
        { t: 0.0, lh: [122, 168, -10], rh: [210, 162, 16], head: [0, 0, 0], ps: 0.98 },
        { t: 0.35, lh: [130, 158, 6], rh: [216, 96, 28], head: [-2, 0, -8], ps: 1.12 },
        { t: 0.72, lh: [140, 142, 16], rh: [192, 134, -14], head: [2, 2, 4], ps: 1.08 },
        { t: 1.0, lh: [122, 168, -10], rh: [210, 162, 16], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    deal_simple: {
      arrow: "M138 148 Q165 138 198 148",
      frames: [
        { t: 0.0, lh: [124, 166, -12], rh: [208, 166, 12], head: [0, 0, 0], ps: 0.98 },
        { t: 0.34, lh: [148, 152, 22], rh: [176, 142, -26], head: [0, 3, -3], ps: 1.1 },
        { t: 0.7, lh: [148, 152, 22], rh: [202, 144, 14], head: [0, 3, 3], ps: 1.12 },
        { t: 1.0, lh: [124, 166, -12], rh: [208, 166, 12], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    deal_repeat: {
      arrow: "M130 132 A36 36 0 1 1 200 132 A36 36 0 1 1 130 132",
      frames: [
        { t: 0.0, lh: [126, 162, -14], rh: [204, 162, 14], head: [0, 0, 0], ps: 0.98 },
        { t: 0.28, lh: [142, 134, 18], rh: [188, 114, -18], head: [0, -2, -4], ps: 1.08 },
        { t: 0.56, lh: [142, 148, 12], rh: [212, 136, 26], head: [0, 2, 4], ps: 1.12 },
        { t: 0.82, lh: [142, 134, 18], rh: [180, 126, -24], head: [0, 0, 0], ps: 1.08 },
        { t: 1.0, lh: [126, 162, -14], rh: [204, 162, 14], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    deal_bathroom_water: {
      arrow: "M212 154 Q212 114 182 100",
      frames: [
        { t: 0.0, lh: [124, 168, -10], rh: [212, 164, 12], head: [0, 0, 0], ps: 0.98 },
        { t: 0.35, lh: [134, 152, 12], rh: [182, 102, -28], head: [0, -2, 4], ps: 1.12 },
        { t: 0.72, lh: [134, 152, 12], rh: [236, 126, 36], head: [3, 0, 6], ps: 1.1 },
        { t: 1.0, lh: [124, 168, -10], rh: [212, 164, 12], head: [0, 0, 0], ps: 1.0 }
      ]
    },
    dis_return: {
      arrow: "M232 106 Q165 78 124 128",
      frames: [
        { t: 0.0, lh: [122, 164, -12], rh: [212, 164, 12], head: [0, 0, 0], ps: 0.98 },
        { t: 0.32, lh: [144, 134, 14], rh: [228, 106, 32], head: [0, -2, 6], ps: 1.14 },
        { t: 0.68, lh: [128, 126, -18], rh: [176, 130, -26], head: [0, 3, -5], ps: 1.16 },
        { t: 1.0, lh: [122, 164, -12], rh: [212, 164, 12], head: [0, 0, 0], ps: 1.0 }
      ]
    }
  };

  var DEFAULT_CHOREO = {
    arrow: "M118 140 Q165 98 216 140",
    frames: [
      { t: 0.0, lh: [122, 166, -12], rh: [208, 166, 12], head: [0, 0, 0], ps: 0.98 },
      { t: 0.36, lh: [140, 134, 14], rh: [192, 130, -14], head: [0, -2, 4], ps: 1.1 },
      { t: 0.72, lh: [116, 138, -22], rh: [222, 128, 24], head: [0, 2, -4], ps: 1.12 },
      { t: 1.0, lh: [122, 166, -12], rh: [208, 166, 12], head: [0, 0, 0], ps: 1.0 }
    ]
  };

  function sampleKeyframes(frames, progress) {
    if (progress <= 0) return frames[0];
    if (progress >= 1) return frames[frames.length - 1];
    var prev = frames[0], next = frames[frames.length - 1];
    for (var i = 0; i < frames.length - 1; i++) {
      if (progress >= frames[i].t && progress <= frames[i + 1].t) {
        prev = frames[i];
        next = frames[i + 1];
        break;
      }
    }
    var span = (next.t - prev.t) || 1;
    var u = easeInOut((progress - prev.t) / span);
    return {
      lh: [lerp(prev.lh[0], next.lh[0], u), lerp(prev.lh[1], next.lh[1], u), lerp(prev.lh[2], next.lh[2], u)],
      rh: [lerp(prev.rh[0], next.rh[0], u), lerp(prev.rh[1], next.rh[1], u), lerp(prev.rh[2], next.rh[2], u)],
      head: [lerp(prev.head[0], next.head[0], u), lerp(prev.head[1], next.head[1], u), lerp(prev.head[2], next.head[2], u)],
      ps: lerp(prev.ps, next.ps, u)
    };
  }

  function T(ar, en) { return window.SHLang ? window.SHLang.t(ar, en) : ar; }
  function clinicalCueSVG(id) {
    if (id === "q_redflag" || id === "dis_return") {
      return '<circle cx="165" cy="186" r="22" fill="none" stroke="#e4572e" stroke-width="2.5" stroke-dasharray="6 5" opacity="0.85" />'
        + '<circle cx="165" cy="186" r="34" fill="none" stroke="#ffd166" stroke-width="1.8" opacity="0.55" />';
    }
    if (id === "q_severity" || id === "deal_pain_board") {
      return '<path d="M136 168 L120 156 M194 168 L210 156 M165 154 V136" stroke="#ffd166" stroke-width="2.4" stroke-linecap="round" opacity="0.8" />';
    }
    if (id === "deal_no_consent" || id === "q_allergies" || id === "deal_penicillin") {
      return '<path d="M250 56 L268 74 M268 56 L250 74" stroke="#e4572e" stroke-width="3.2" stroke-linecap="round" />';
    }
    if (id === "consent_aid") {
      return '<path d="M248 64 L256 72 L270 56" fill="none" stroke="#4ade80" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />';
    }
    return "";
  }

  function extractInnerPictogram(id) {
    if (!window.pictogramSVG) return "";
    var raw = window.pictogramSVG(id, 64);
    var m = raw.match(/<svg[^>]*>([\s\S]*)<\/svg>/i);
    return m ? m[1] : raw;
  }

  function openTheater(phrase) {
    if (!phrase) return;
    var prev = document.getElementById("sh-theater-modal");
    if (prev) {
      if (prev._cleanup) prev._cleanup();
      prev.remove();
    }

    var isEn = window.SHLang && window.SHLang.isEn();
    var text = isEn ? phrase.en : phrase.ar;
    var choreo = CHOREO[phrase.id] || DEFAULT_CHOREO;
    var tokens = String(phrase.esl_gloss_note || "").trim().split(/\s+/).filter(Boolean);
    var totalBeats = tokens.length || 1;
    var baseDur = Number(phrase.duration_sec || 6) || 6;
    var totalFrames = Math.round(baseDur * 20);
    var beatsHtml = tokens.map(function (t, i) {
      return '<span class="gloss-beat" data-tbeat="' + i + '">' + esc(t) + '</span>';
    }).join(" ");

    var propViewBox = /^face[1-5]$/.test(phrase.pictogram_id) ? "0 0 100 100" : "0 0 64 64";
    var propInner = extractInnerPictogram(phrase.pictogram_id);

    var wrap = document.createElement("div");
    wrap.id = "sh-theater-modal";
    wrap.className = "sh-theater-backdrop";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", T("مشغّل العرض الحركي", "Motion Cue Player"));

    wrap.innerHTML =
      '<div class="sh-theater">'
      + '<div class="sh-theater-top">'
      + '<span class="badge">' + T("عرض حركي إرشادي · بانتظار تحقق الصمّ", "Code Motion Cue · PENDING_DEAF_VALIDATION") + '</span>'
      + '<span class="sh-theater-frame" id="sh-th-frame">Frame 001 / ' + String(totalFrames).padStart(3, "0") + '</span>'
      + '</div>'
      + '<div class="sh-theater-stage">'
      + '<svg class="sh-theater-svg" viewBox="0 0 480 245" role="img" aria-label="' + esc(phrase.esl_gloss_note) + '">'
      + '<defs>'
      + '<marker id="sh-arrow-tip" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">'
      + '<path d="M 0 1 L 10 5 L 0 9 z" fill="#ffd166" />'
      + '</marker>'
      + '</defs>'
      + '<rect x="0" y="0" width="480" height="245" rx="10" fill="#073b4c" />'
      + '<path d="M295 20 V225 M24 125 H285" stroke="rgba(159,216,220,0.14)" stroke-width="1" stroke-dasharray="4 4" />'
      + clinicalCueSVG(phrase.id)
      + '<path d="M118 228 C122 178 136 164 165 164 C194 164 208 178 212 228 Z" fill="#0e7c86" stroke="#9fd8dc" stroke-width="2.5" />'
      + '<rect x="157" y="144" width="16" height="22" rx="6" fill="#ffe3c2" />'
      + '<g id="sh-th-head" transform="translate(165, 118)">'
      + '<circle cx="0" cy="0" r="26" fill="#ffe3c2" stroke="#0a4d5c" stroke-width="2.5" />'
      + '<circle cx="-9" cy="-4" r="2.6" fill="#073b4c" />'
      + '<circle cx="9" cy="-4" r="2.6" fill="#073b4c" />'
      + '<path d="M-7 9 Q0 14 7 9" fill="none" stroke="#073b4c" stroke-width="2.4" stroke-linecap="round" />'
      + '</g>'
      + '<path id="sh-th-larm" d="M126 178 Q112 180 120 165" fill="none" stroke="#ffe3c2" stroke-width="11" stroke-linecap="round" />'
      + '<path id="sh-th-rarm" d="M204 178 Q218 180 210 165" fill="none" stroke="#ffe3c2" stroke-width="11" stroke-linecap="round" />'
      + '<path id="sh-th-arrow" d="' + choreo.arrow + '" fill="none" stroke="#ffd166" stroke-width="3.5" stroke-dasharray="10 7" stroke-linecap="round" marker-end="url(#sh-arrow-tip)" />'
      + '<g id="sh-th-lh" transform="translate(120,165)">'
      + '<path d="M-11 4 L-19 -4" stroke="#073b4c" stroke-width="6.5" stroke-linecap="round" />'
      + '<path d="M-11 4 L-19 -4" stroke="#ffe3c2" stroke-width="4" stroke-linecap="round" />'
      + '<ellipse cx="0" cy="0" rx="12" ry="14" fill="#ffe3c2" stroke="#073b4c" stroke-width="2.4" />'
      + '<path d="M-7 -10 V-22 M-2 -12 V-25 M3 -12 V-24 M8 -9 V-20" stroke="#073b4c" stroke-width="2.6" stroke-linecap="round" />'
      + '<path d="M-5 3 Q0 6 5 3" fill="none" stroke="#c89b72" stroke-width="1.8" stroke-linecap="round" />'
      + '</g>'
      + '<g id="sh-th-rh" transform="translate(210,165)">'
      + '<path d="M11 4 L19 -4" stroke="#073b4c" stroke-width="6.5" stroke-linecap="round" />'
      + '<path d="M11 4 L19 -4" stroke="#ffe3c2" stroke-width="4" stroke-linecap="round" />'
      + '<ellipse cx="0" cy="0" rx="12" ry="14" fill="#ffe3c2" stroke="#073b4c" stroke-width="2.4" />'
      + '<path d="M-8 -9 V-20 M-3 -12 V-24 M2 -12 V-25 M7 -10 V-22" stroke="#073b4c" stroke-width="2.6" stroke-linecap="round" />'
      + '<path d="M-5 3 Q0 6 5 3" fill="none" stroke="#c89b72" stroke-width="1.8" stroke-linecap="round" />'
      + '</g>'
      + '<circle cx="388" cy="122" r="64" fill="rgba(14,124,134,0.28)" stroke="rgba(159,216,220,0.45)" stroke-width="1.5" />'
      + '<circle id="sh-th-pulse" cx="388" cy="122" r="56" fill="none" stroke="#ffd166" stroke-width="2" opacity="0.4" />'
      + '<g id="sh-th-prop" transform="translate(388,122) scale(1)">'
      + '<svg x="-48" y="-48" width="96" height="96" viewBox="' + propViewBox + '">' + propInner + '</svg>'
      + '</g>'
      + '<text x="388" y="212" text-anchor="middle" fill="#9fd8dc" font-size="11" font-weight="700" font-family="ui-monospace, Menlo, monospace">' + esc(phrase.id.toUpperCase()) + '</text>'
      + '</svg>'
      + '<div class="sh-theater-gloss" lang="en" dir="ltr">' + beatsHtml + '</div>'
      + '</div>'
      + '<div class="sh-theater-sub">'
      + '<div class="sh-theater-sub-label">' + T("ترجمة للتمريض والمريض", "Nurse & Patient Translation") + '</div>'
      + '<p class="' + (isEn ? "" : "ar") + '" dir="' + (isEn ? "ltr" : "rtl") + '" lang="' + (isEn ? "en" : "ar") + '" style="margin:.15rem 0;font-size:1.3rem;font-weight:800">' + esc(text) + '</p>'
      + '</div>'
      + '<div class="sh-theater-timeline" dir="ltr">'
      + '<div class="progress" id="sh-th-track" role="slider" aria-label="' + T("شريط التقدم", "Timeline") + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><i id="sh-th-bar"></i></div>'
      + '<span class="clip-time" id="sh-th-time" dir="ltr">0.0s / ' + baseDur.toFixed(1) + 's</span>'
      + '</div>'
      + '<div class="sh-theater-controls">'
      + '<button type="button" class="primary" id="sh-th-replay">' + T("▶ إعادة", "▶ Replay") + '</button>'
      + '<button type="button" id="sh-th-pause">' + T("❚❚ إيقاف", "❚❚ Pause") + '</button>'
      + '<button type="button" class="chip" id="sh-th-slow" aria-pressed="false">0.75x</button>'
      + '<button type="button" id="sh-th-close">' + T("إغلاق", "Close") + '</button>'
      + '</div>'
      + '<p class="muted small" style="margin:.35rem 0 0">' + esc(phrase.signer_id) + ' · ' + esc(phrase.region) + ' · ' + T("بانتظار مُوقِّعَين أصمَّين + ترجمة عكسية", "Requires 2 deaf signers + back-translation") + '</p>'
      + '</div>';

    document.body.appendChild(wrap);

    var headEl = wrap.querySelector("#sh-th-head");
    var lhEl = wrap.querySelector("#sh-th-lh");
    var rhEl = wrap.querySelector("#sh-th-rh");
    var larmEl = wrap.querySelector("#sh-th-larm");
    var rarmEl = wrap.querySelector("#sh-th-rarm");
    var arrowEl = wrap.querySelector("#sh-th-arrow");
    var propEl = wrap.querySelector("#sh-th-prop");
    var pulseEl = wrap.querySelector("#sh-th-pulse");
    var barEl = wrap.querySelector("#sh-th-bar");
    var trackEl = wrap.querySelector("#sh-th-track");
    var timeEl = wrap.querySelector("#sh-th-time");
    var frameEl = wrap.querySelector("#sh-th-frame");
    var beatEls = Array.prototype.slice.call(wrap.querySelectorAll("[data-tbeat]"));
    var pauseBtn = wrap.querySelector("#sh-th-pause");
    var slowBtn = wrap.querySelector("#sh-th-slow");
    var replayBtn = wrap.querySelector("#sh-th-replay");
    var closeBtn = wrap.querySelector("#sh-th-close");

    var progress = 0;
    var playing = true;
    var slow = false;
    var lastTs = performance.now();
    var rafId = null;

    function applyFrame(p) {
      var k = sampleKeyframes(choreo.frames, p);
      headEl.setAttribute("transform", "translate(" + (165 + k.head[0]).toFixed(1) + "," + (118 + k.head[1]).toFixed(1) + ") rotate(" + k.head[2].toFixed(1) + ")");
      lhEl.setAttribute("transform", "translate(" + k.lh[0].toFixed(1) + "," + k.lh[1].toFixed(1) + ") rotate(" + k.lh[2].toFixed(1) + ")");
      rhEl.setAttribute("transform", "translate(" + k.rh[0].toFixed(1) + "," + k.rh[1].toFixed(1) + ") rotate(" + k.rh[2].toFixed(1) + ")");
      larmEl.setAttribute("d", "M126 176 Q110 182 " + k.lh[0].toFixed(1) + " " + (k.lh[1] + 6).toFixed(1));
      rarmEl.setAttribute("d", "M204 176 Q220 182 " + k.rh[0].toFixed(1) + " " + (k.rh[1] + 6).toFixed(1));
      arrowEl.setAttribute("stroke-dashoffset", (-p * 96).toFixed(1));
      propEl.setAttribute("transform", "translate(388,122) scale(" + k.ps.toFixed(3) + ")");
      pulseEl.setAttribute("r", (54 + Math.sin(p * Math.PI * 4) * 7).toFixed(1));
      pulseEl.setAttribute("opacity", (0.25 + 0.45 * Math.abs(Math.sin(p * Math.PI * 2))).toFixed(2));

      barEl.style.width = (p * 100).toFixed(1) + "%";
      trackEl.setAttribute("aria-valuenow", String(Math.round(p * 100)));
      timeEl.textContent = (p * baseDur).toFixed(1) + "s / " + baseDur.toFixed(1) + "s";
      var curFrame = Math.max(1, Math.min(totalFrames, Math.round(p * totalFrames) || 1));
      frameEl.textContent = "Frame " + String(curFrame).padStart(3, "0") + " / " + String(totalFrames).padStart(3, "0");

      var activeIdx = Math.min(totalBeats - 1, Math.floor(p * totalBeats));
      beatEls.forEach(function (el, idx) {
        el.classList.toggle("active", idx === activeIdx && p < 1);
        el.classList.toggle("passed", idx < activeIdx || p >= 1);
      });
    }

    function tick(now) {
      var dt = (now - lastTs) / 1000;
      lastTs = now;
      if (playing) {
        var speed = slow ? 0.75 : 1;
        progress = Math.min(1, progress + (dt * speed) / baseDur);
        applyFrame(progress);
        if (progress >= 1) {
          playing = false;
          pauseBtn.textContent = T("▶ تشغيل", "▶ Play");
        }
      }
      if (document.body.contains(wrap)) rafId = requestAnimationFrame(tick);
    }

    function close() {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("keydown", onKey);
      wrap.remove();
    }

    function onKey(e) {
      if (e.key === "Escape") close();
    }

    wrap._cleanup = close;
    document.addEventListener("keydown", onKey);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    closeBtn.addEventListener("click", close);

    replayBtn.addEventListener("click", function () {
      progress = 0;
      playing = true;
      lastTs = performance.now();
      pauseBtn.textContent = T("❚❚ إيقاف", "❚❚ Pause");
      applyFrame(0);
    });

    pauseBtn.addEventListener("click", function () {
      if (progress >= 1) {
        progress = 0;
        playing = true;
      } else {
        playing = !playing;
      }
      lastTs = performance.now();
      pauseBtn.textContent = playing ? T("❚❚ إيقاف", "❚❚ Pause") : T("▶ استئناف", "▶ Resume");
    });

    slowBtn.addEventListener("click", function () {
      slow = !slow;
      slowBtn.setAttribute("aria-pressed", String(slow));
      slowBtn.classList.toggle("selected", slow);
    });

    trackEl.addEventListener("click", function (e) {
      var rect = trackEl.getBoundingClientRect();
      var ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / (rect.width || 1)));
      progress = ratio;
      applyFrame(progress);
    });

    applyFrame(0);
    rafId = requestAnimationFrame(tick);
    closeBtn.focus();
  }

  window.SHMotion = { openTheater: openTheater, CHOREO: CHOREO };
})();
