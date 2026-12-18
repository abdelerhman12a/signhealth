// Shape B: Patient phone PWA. Telling + Dealing + 8 adaptive modes. On-device only.
(function () {
"use strict";
var esc = function (s) { return window.SHPack.esc(s); };
var CONDITIONS = [
  ["severe_pain", "ألم شديد", "Severe pain"], ["one_handed", "يد واحدة", "One hand"],
  ["vision", "بدون نظارة", "No glasses"], ["low_literacy", "قراءة صعبة", "Low literacy"],
  ["hard_hearing", "ضعف سمع", "Hard of hearing"], ["child", "طفل", "Child"],
  ["distressed", "مضطرب", "Distressed"], ["prefers_human", "أفضّل إنسانًا", "Prefers human"]];
var profile = { locale: "esl", one_handed: false, literacy_level: "standard", residual_hearing: false,
  pain_level: 0, is_child: false, distressed: false, prefers_human: false, conditions: [] };
var tab = "dealing", tellingIndex = 0;
function has(c) { return profile.conditions.indexOf(c) > -1; }
function syncProfile() {
  profile.one_handed = has("one_handed"); profile.is_child = has("child");
  profile.distressed = has("distressed"); profile.prefers_human = has("prefers_human");
  profile.residual_hearing = has("hard_hearing");
  profile.literacy_level = has("low_literacy") ? "low" : "standard";
  profile.pain_level = has("severe_pain") ? 5 : 0;
}
function speak(text) {
  if ("speechSynthesis" in window) {
    var u = new SpeechSynthesisUtterance(text); u.lang = "ar-EG";
    u.rate = has("hard_hearing") ? 0.75 : 1; speechSynthesis.speak(u);
  } else if (window.SHUI) {
    window.SHUI.showToast("الوصف الصوتي غير متاح على هذا المتصفح · Speech unavailable", "warn");
  }
}
function interpreterFooter() {
  return '<footer class="phone-footer hide-severe">'
    + '<button class="danger" data-interpreter>مترجم بشري · Human Interpreter — دائمًا بلمسة واحدة</button>'
    + '<p class="muted small">أداة مساعدة للتواصل فقط — لا تحل أبدًا محل مترجم بشري مؤهل للموافقة الجراحية أو القانونية.</p></footer>';
}
function render(root) {
  syncProfile();
  var p = window.SHPack.phrase;
  var modeClasses = profile.conditions.map(function (c) { return "mode-" + c.replace(/_/g, "-"); }).join(" ");
  var qs = new URLSearchParams(location.search);
  var html = '<div class="shape-b panel ' + modeClasses + '">';
  html += '<div class="phone-head hide-severe hide-distressed"><h2>تليفون المريض '
    + '<span class="muted">· Patient Phone</span></h2>'
    + '<p class="muted small">المستشفى: <bdi>' + esc(qs.get("hospital") || "demo") + '</bdi> · اللغة: <bdi>'
    + esc(qs.get("locale") || profile.locale) + '</bdi> · ملفك يبقى على هذا الجهاز فقط (IndexedDB) — صفر بيانات شخصية</p></div>';
  // 4 quick emergency mode buttons immediately accessible
  html += '<div class="quick-modes hide-distressed">'
    + [["severe_pain", "ألم شديد", "Severe Pain"],
       ["distressed", "تهدئة", "Calm Screen"],
       ["one_handed", "يد واحدة", "One Hand"],
       ["prefers_human", "أفضّل إنسانًا", "Human"]]
      .map(function (c) {
        return '<button type="button" data-cond="' + c[0] + '" class="' + (has(c[0]) ? "selected" : "")
          + '" aria-pressed="' + has(c[0]) + '"><span>' + c[1] + '</span>'
          + '<span class="chip-en">' + c[2] + '</span></button>';
      }).join("") + '</div>';
  if (has("child"))
    html += '<p class="notice"><strong>وضع الوصي</strong> — يجب أن يبقى أحد الوالدين أو الوصي مع الطفل. '
      + '<span lang="en">Guardian Mode</span></p>';
  if (has("distressed")) {
    html += '<section class="calm-screen">' + window.pictogramSVG("calm", 132)
      + '<p class="ar" dir="rtl">المساعدة قادمة — إليك ما يحدث الآن</p>'
      + '<p lang="en" dir="ltr">Help is coming — here is what is happening.</p>'
      + '<button class="danger" data-interpreter>مترجم بشري · Human Interpreter</button>'
      + '<button data-cond="distressed">خروج من شاشة التهدئة</button></section>';
  } else if (has("severe_pain")) {
    html += '<section><h3 class="section-title" style="text-align:center">المس واحدًا · Tap one</h3>'
      + '<div class="giant-grid">'
      + [["pain", "ألم", "Pain", "deal_pain_board"], ["breathing", "تنفس", "Breathing", "q_redflag"],
         ["interpreter", "مساعدة / مترجم", "Help", "deal_interpreter"],
         ["medication", "دواء", "Medication", "deal_meds_photo"]]
        .map(function (g) {
          return '<button class="giant" data-deal="' + g[3] + '">' + window.pictogramSVG(g[0], 104)
            + g[1] + '<span class="chip-en">' + g[2] + '</span></button>';
        }).join("") + '</div>'
      + '<p style="text-align:center"><button data-cond="severe_pain">إنهاء وضع الألم الشديد</button></p></section>';
  } else if (has("prefers_human")) {
    html += '<section class="interpreter-hero">' + window.pictogramSVG("interpreter", 96)
      + '<h3>تم طلب مترجم بشري</h3>'
      + '<p class="ar" dir="rtl">انتظر هنا من فضلك، المساعدة في الطريق.</p>'
      + '<button class="danger" data-interpreter>اطلب مرة أخرى · Request again</button></section>';
  }
  // tabs
  html += '<div class="phone-controls"><div class="tab-row hide-distressed hide-severe">'
    + '<button data-tab="telling" class="' + (tab === "telling" ? "selected" : "") + '">الشرح لي · The Telling</button>'
    + '<button data-tab="dealing" class="' + (tab === "dealing" ? "selected" : "") + '">أتعامل · The Dealing</button></div>';
  if (tab === "telling" && !has("distressed")) {
    var states = window.SHPack.byCategory("telling_states"), cur = states[tellingIndex % states.length];
    var dots = states.map(function (_, i) {
      return '<i class="' + (i === tellingIndex % states.length ? "now" : "") + '"></i>';
    }).join("");
    html += '<section class="hide-severe"><div class="telling-dots" aria-hidden="true">' + dots + '</div>'
      + window.SHPack.clipCard(cur)
      + '<p class="caption ar" dir="rtl">' + esc(cur.ar) + '</p>'
      + '<div class="telling-nav"><button data-tell="-1">→ السابق</button>'
      + '<button data-speak="' + esc(cur.ar) + '">وصف صوتي</button>'
      + '<button data-tell="1" class="primary">التالي ←</button></div></section>';
  }
  if (tab === "dealing" && !has("distressed")) {
    html += '<section class="hide-severe"><h3 class="section-title">المس بطاقة — تظهر بعربي يُقرأ من متر</h3>'
      + '<div class="dealing-grid">'
      + window.SHPack.byCategory("dealing_requests").map(function (ph) {
          return '<button class="dealing-card" data-deal="' + ph.id + '">'
            + window.pictogramSVG(ph.pictogram_id, 72)
            + '<span><span class="deal-ar" dir="rtl">' + esc(ph.ar) + '</span><br>'
            + '<span class="deal-en" lang="en" dir="ltr">' + esc(ph.en) + '</span></span></button>';
        }).join("") + '</div>'
      + '<label class="med-photo">صورة علبة الدواء — معاينة محلية فقط، لا تُرفع أبدًا'
      + '<input type="file" accept="image/*" data-medphoto></label><div id="med-preview"></div></section>';
  }
  html += '<details class="sh-drawer hide-severe hide-distressed"><summary>إعداد سريع بـ٤ لمسات وجميع أوضاع التكيّف (٨) · Setup &amp; Modes</summary>'
    + '<div class="setup-grid">'
    + [["locale", "hand", "لغة الإشارة / عربي / EN", "اللغة: " + profile.locale],
       ["one_handed", "hand", "يد واحدة حرة؟", "One hand?"],
       ["low_literacy", "vision", "الصور أولًا؟", "Pictures first?"],
       ["prefers_human", "interpreter", "مترجم بشري؟", "Human interpreter?"]]
      .map(function (o, i) {
        var on = o[0] !== "locale" && has(o[0]);
        return '<button data-setup="' + o[0] + '" class="setup-card' + (on ? " selected" : "")
          + '" aria-pressed="' + on + '">' + window.pictogramSVG(o[1], 56)
          + '<span class="setup-ar">' + (i + 1) + ' · ' + o[2] + '</span>'
          + '<span class="setup-en">' + o[3] + '</span></button>';
      }).join("") + '</div>'
    + '<nav class="condition-bar" aria-label="أوضاع التكيّف">'
    + CONDITIONS.map(function (c) {
        return '<button data-cond="' + c[0] + '" class="' + (has(c[0]) ? "selected" : "")
          + '" aria-pressed="' + has(c[0]) + '">' + c[1]
          + ' <span class="chip-en">' + c[2] + '</span></button>';
      }).join("") + '</nav></details>'
    + '<details class="sh-drawer hide-severe hide-distressed"><summary>نقل ملفك لتليفون آخر / محاكاة QR · Transfer &amp; QR</summary>'
    + '<div class="grid" style="margin-top:.65rem"><button data-qr>محاكاة مسح QR عند مكتب الفرز</button>'
    + '<button data-export>تصدير كود الملف</button>'
    + '<div class="inline-code-row"><input class="inline-input" id="import-code-input" dir="ltr" placeholder="الصق كود الملف · Paste profile code">'
    + '<button data-import>تطبيق الكود · Apply</button></div></div>'
    + '<p class="muted" id="profile-code" dir="ltr" style="word-break:break-all"></p></details>';
  html += interpreterFooter() + '</div></div>';
  root.innerHTML = html;

  root.querySelectorAll("[data-cond]").forEach(function (b) {
    b.addEventListener("click", function () {
      var c = b.dataset.cond, i = profile.conditions.indexOf(c);
      if (i > -1) profile.conditions.splice(i, 1); else profile.conditions.push(c);
      syncProfile(); window.SHStore.saveProfile(profile); render(root);
    });
  });
  root.querySelectorAll("[data-setup]").forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.dataset.setup;
      if (k === "locale") profile.locale = profile.locale === "esl" ? "ar" : (profile.locale === "ar" ? "en" : "esl");
      else {
        var i = profile.conditions.indexOf(k);
        if (i > -1) profile.conditions.splice(i, 1); else profile.conditions.push(k);
      }
      syncProfile(); window.SHStore.saveProfile(profile); render(root);
    });
  });
  root.querySelectorAll("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () { tab = b.dataset.tab; render(root); });
  });
  root.querySelectorAll("[data-tell]").forEach(function (b) {
    b.addEventListener("click", function () {
      tellingIndex = (tellingIndex + Number(b.dataset.tell) + 5) % 5; render(root);
    });
  });
  root.querySelectorAll("[data-speak]").forEach(function (b) {
    b.addEventListener("click", function () { speak(b.dataset.speak); });
  });
  root.querySelectorAll("[data-deal]").forEach(function (b) {
    b.addEventListener("click", function () {
      var ph = p(b.dataset.deal); window.SHStore.logRequest(ph.id);
      var ov = document.createElement("div"); ov.className = "fullscreen-card";
      ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
      ov.innerHTML = window.pictogramSVG(ph.pictogram_id, 110)
        + '<p class="ar" dir="rtl" lang="ar">' + esc(ph.ar) + '</p>'
        + '<p class="fs-en" lang="en" dir="ltr">' + esc(ph.en) + '</p>'
        + '<div style="display:flex;gap:.8rem;justify-content:center;flex-wrap:wrap;max-width:760px;margin-inline:auto;width:100%">'
        + '<button type="button" class="primary" data-fs-speak style="flex:1 1 240px;min-height:68px;font-size:1.15rem">اقرأ للممرض بالصوت · Speak Aloud</button>'
        + '<button type="button" data-fs-contrast style="flex:0 1 220px;min-height:68px;font-size:1.05rem">تباين عالي · High Contrast</button>'
        + '</div>'
        + window.SHPack.clipCard(ph)
        + '<button class="primary" data-close>إغلاق · Close</button>';
      ov.querySelector(".pictogram").style.marginInline = "auto";
      ov.querySelector("[data-fs-speak]").addEventListener("click", function () { speak(ph.ar); });
      ov.querySelector("[data-fs-contrast]").addEventListener("click", function () { ov.classList.toggle("fs-dark"); });
      ov.querySelector("[data-close]").addEventListener("click", function () { ov.remove(); });
      document.body.appendChild(ov);
      ov.querySelector("[data-close]").focus();
    });
  });
  root.querySelectorAll("[data-interpreter]").forEach(function (b) {
    b.addEventListener("click", function () {
      window.SHStore.logRequest("deal_interpreter");
      if (window.SHUI) window.SHUI.openInterpreterModal();
    });
  });
  var qr = root.querySelector("[data-qr]");
  if (qr) qr.addEventListener("click", function () {
    history.replaceState(null, "", "?hospital=cairo-er&locale=esl");
    window.SHStore.savePackRef({ hospital_id: "cairo-er", pack_version: window.SHPack.getPack().version });
    render(root);
    if (window.SHUI) window.SHUI.showToast("تمت محاكاة مسح QR: cairo-er (locale=esl)", "ok");
  });
  var ex = root.querySelector("[data-export]");
  if (ex) ex.addEventListener("click", function () {
    root.querySelector("#profile-code").textContent =
      "Profile code (copy it): " + window.SHStore.exportProfileCode(profile);
    if (window.SHUI) window.SHUI.showToast("تم توليد كود الملف محليًا", "ok");
  });
  var im = root.querySelector("[data-import]");
  if (im) im.addEventListener("click", function () {
    var inp = root.querySelector("#import-code-input");
    var code = (inp ? inp.value : "").trim();
    if (!code) { if (window.SHUI) window.SHUI.showToast("الصق كود الملف أولًا", "warn"); return; }
    window.SHStore.importProfileCode(code).then(function (pr) {
      profile = Object.assign(profile, pr); render(root);
      if (window.SHUI) window.SHUI.showToast("تم استيراد الملف على هذا الجهاز", "ok");
    }).catch(function () {
      if (window.SHUI) window.SHUI.showToast("كود ملف غير صالح · Invalid profile code", "warn");
    });
  });
  var mp = root.querySelector("[data-medphoto]");
  if (mp) mp.addEventListener("change", function () {
    var f = mp.files[0]; if (!f) return;
    var img = document.createElement("img");
    img.style.maxWidth = "100%"; img.alt = "علبة الدواء — محلي فقط";
    img.src = URL.createObjectURL(f);
    root.querySelector("#med-preview").replaceChildren(img);
  });
}
function init(root) {
  var q = new URLSearchParams(location.search);
  if (q.get("locale")) profile.locale = q.get("locale");
  if (q.get("hospital") && window.SHPack.getPack())
    window.SHStore.savePackRef({ hospital_id: q.get("hospital"), pack_version: window.SHPack.getPack().version });
  window.SHStore.loadProfile().then(function (saved) {
    if (saved) profile = Object.assign(profile, saved);
    if (!profile.conditions) profile.conditions = [];
    render(root);
  }).catch(function () { render(root); });
}
window.SHShapeB = { init: init, render: render, CONDITIONS: CONDITIONS };
})();
