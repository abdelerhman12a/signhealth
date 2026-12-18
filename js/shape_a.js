// Shape A: Hospital Tablet 6-step flow. Codes only, zero PII, single active language.
(function () {
"use strict";
var esc = function (s) { return window.SHPack.esc(s); };
var T = function (ar, en) { return window.SHLang ? window.SHLang.t(ar, en) : ar; };
var state = null, countdownTimer = null, summaryLang = null;
function fresh() { return { step: 1, language: "esl", region: null, modifiers: [], answers: {}, qIndex: 0 }; }
var QUESTIONS = [
  { id: "q_duration", options: [["<1h", "أقل من ساعة", "< 1 hour"], ["today", "اليوم", "Today"], ["days", "من أيام", "Days"], ["week+", "أسبوع أو أكثر", "Week+"]] },
  { id: "q_severity", faces: true },
  { id: "q_allergies", options: [["none", "لا", "None"], ["penicillin", "بنسلين", "Penicillin"], ["other", "دواء آخر", "Other drug"], ["unknown", "لا أعرف", "Don't know"]] },
  { id: "q_medications", options: [["none", "لا", "None"], ["daily", "أدوية يومية", "Daily meds"], ["photo", "سأريكم صورة", "Show photo"], ["unknown", "لا أعرف", "Don't know"]] },
  { id: "q_pregnancy", options: [["no", "لا", "No"], ["yes", "نعم", "Yes"], ["maybe", "ربما", "Maybe"], ["na", "لا ينطبق", "N/A"]] },
  { id: "q_surgery", options: [["no", "لا", "No"], ["yes", "نعم", "Yes"], ["unknown", "لا أعرف", "Don't know"]] },
  { id: "q_hearing", options: [["esl", "لغة الإشارة", "ESL"], ["arabic_text", "نص عربي", "Arabic text"], ["lip_read", "قراءة الشفاه", "Lip-read"], ["some_hearing", "سمع جزئي", "Some hearing"]] },
  { id: "q_redflag", options: [["no", "لا", "No"], ["chest_pain", "ألم صدر", "Chest pain"], ["breathing", "صعوبة تنفس", "Breathing difficulty"], ["both", "كلاهما", "Both"]] }
];
var FACE_LABELS_AR = ["خفيف", "محتمل", "متوسط", "شديد", "لا يُحتمل"];
var FACE_LABELS_EN = ["Mild", "Bearable", "Moderate", "Severe", "Unbearable"];
var REGION_AR = { head: "الرأس", chest: "الصدر", ruq: "أعلى البطن يمين", luq: "أعلى البطن شمال",
  rlq: "أسفل البطن يمين", llq: "أسفل البطن شمال", back: "الظهر", arm_left: "الذراع الشمال",
  arm_right: "الذراع اليمين", leg_left: "الرجل الشمال", leg_right: "الرجل اليمين" };
var REGION_EN = { head: "Head", chest: "Chest", ruq: "RUQ Abdomen", luq: "LUQ Abdomen",
  rlq: "RLQ Abdomen", llq: "LLQ Abdomen", back: "Back", arm_left: "Left Arm",
  arm_right: "Right Arm", leg_left: "Left Leg", leg_right: "Right Leg" };
var MOD_AR = { sharp: "حاد", burning: "حارق", pressure: "ضغط", numbness: "تنميل" };
var MOD_EN = { sharp: "Sharp", burning: "Burning", pressure: "Pressure", numbness: "Numbness" };
var CODE_AR = {
  "<1h": "أقل من ساعة", today: "اليوم", days: "من أيام", "week+": "أسبوع أو أكثر",
  none: "لا يوجد", penicillin: "بنسلين", other: "دواء آخر", unknown: "غير معروف",
  daily: "أدوية يومية", photo: "صورة متاحة",
  no: "لا", yes: "نعم", maybe: "ربما", na: "لا ينطبق",
  esl: "لغة الإشارة المصرية", arabic_text: "نص عربي", lip_read: "قراءة الشفاه", some_hearing: "سمع جزئي",
  chest_pain: "ألم صدر", breathing: "صعوبة تنفس", both: "ألم صدر + تنفس"
};
var CODE_EN = {
  "<1h": "< 1 hour", today: "Today", days: "Days", "week+": "Week+",
  none: "None", penicillin: "Penicillin", other: "Other drug", unknown: "Unknown",
  daily: "Daily meds", photo: "Photo available",
  no: "No", yes: "Yes", maybe: "Maybe", na: "N/A",
  esl: "Egyptian Sign Language", arabic_text: "Arabic text", lip_read: "Lip-read", some_hearing: "Some hearing",
  chest_pain: "Chest pain", breathing: "Breathing difficulty", both: "Chest pain + Breathing"
};
function arCode(c, rtl) {
  if (!c) return "—";
  var map = rtl ? CODE_AR : CODE_EN;
  return map[c] || c;
}
function computeAcuity(s) {
  var rf = s.red_flags || [];
  if (rf.indexOf("CHEST_PRESSURE") > -1 || rf.indexOf("CHEST_BREATHING_REPORTED") > -1 || rf.indexOf("SEVERITY_5") > -1) {
    return { level: "IMMEDIATE", cls: "acuity-immediate", ar: "أولوية قصوى — فوري (ESI-1/2)", en: "IMMEDIATE · ESI-1/2 Escalation" };
  }
  if (rf.indexOf("RLQ_SEVERE_PAIN") > -1 || (s.severity && s.severity >= 4)) {
    return { level: "URGENT", cls: "acuity-urgent", ar: "عاجل — مراجعة سريعة", en: "URGENT · Priority Review" };
  }
  return { level: "STANDARD", cls: "acuity-standard", ar: "فرز قياسي", en: "STANDARD · Routine Triage" };
}
function buildSbarText(s, acuity, sess) {
  return [
    "SIGNHEALTH SBAR HANDOFF (ZERO PII)",
    "Session: " + (s.session_id || "local") + " | Pack: " + ((sess && sess.pack_version) || "0.1.0-prototype") + " | Time: " + (s.generated_at || ""),
    "Acuity: " + acuity.en + " / " + acuity.ar,
    "Complaint: " + s.chief_complaint_code + " | Region: " + (s.region_code || "none") + " | Pain Type: " + (s.modifiers.join(", ") || "none"),
    "Severity: " + (s.severity ? s.severity + "/5" : "unrated") + " | Duration: " + (s.duration || "unspecified"),
    "Red Flags: " + (s.red_flags.length ? s.red_flags.join(", ") : "None"),
    "Allergies: " + (s.allergies.join(", ") || "unspecified") + " | Medications: " + (s.medications.join(", ") || "unspecified"),
    "Pregnancy: " + (s.pregnancy || "unspecified") + " | Previous Surgery: " + (s.previous_surgery || "unspecified"),
    "Communication Preference: " + (s.comm_preference || "esl") + " | Consent: YES (aid only, human interpreter available)"
  ].join("\n");
}
function redFlags() {
  var f = [], a = state.answers;
  if (state.region === "chest" && state.modifiers.indexOf("pressure") > -1) f.push("CHEST_PRESSURE");
  if (state.region === "rlq" && Number(a.q_severity || 0) >= 4) f.push("RLQ_SEVERE_PAIN");
  if (a.q_redflag && a.q_redflag !== "no") f.push("CHEST_BREATHING_REPORTED");
  if (Number(a.q_severity || 0) === 5) f.push("SEVERITY_5");
  return f;
}
function summaryFields() {
  var a = state.answers;
  return { chief_complaint_code: state.region ? ("PAIN_" + state.region.toUpperCase()) : "UNSPECIFIED",
    region_code: state.region, modifiers: state.modifiers.slice(),
    severity: Number(a.q_severity || 0) || null, red_flags: redFlags(),
    allergies: a.q_allergies ? [a.q_allergies] : [], medications: a.q_medications ? [a.q_medications] : [],
    comm_preference: a.q_hearing || state.language, duration: a.q_duration || null,
    pregnancy: a.q_pregnancy || null, previous_surgery: a.q_surgery || null };
}
function head(title) {
  var labels = window.SHLang && window.SHLang.isEn()
    ? ["1 Consent", "2 Language", "3 Pain", "4 Questions", "5 Summary", "6 Discharge"]
    : ["١ موافقة", "٢ لغة", "٣ الألم", "٤ أسئلة", "٥ الملخص", "٦ خروج"];
  var rail = "";
  for (var i = 1; i <= 6; i++) {
    var cls = i < state.step ? "done" : i === state.step ? "now" : "";
    rail += '<div class="step-node ' + cls + '"><i></i><span>' + labels[i - 1] + '</span></div>';
  }
  return '<div class="step-rail" aria-label="' + T("خطوات الفرز", "Triage steps") + '">' + rail + '</div>'
    + '<div class="step-head"><h2>' + title + '</h2>'
    + '<span class="step-meta"><span class="badge ready">' + T("الخطوة " + state.step + " من ٦", "Step " + state.step + " of 6") + '</span>'
    + '<span class="idle-pill">' + T("مسح بعد ", "Auto-wipe ") + '<span id="idle-countdown">15:00</span></span></span></div>'
    + '<p class="muted small">' + T("رموز فقط — صفر بيانات شخصية", "Codes only — zero PII") + '</p>';
}
function backBtn() {
  return '<button type="button" data-prev>' + T("← السابق", "← Back") + '</button>';
}
function interpreterBtn() {
  return '<button type="button" class="danger big" data-interpreter>' + T("مترجم بشري الآن", "Human Interpreter") + '</button>';
}
function render(root) {
  if (!state) state = fresh();
  var isEn = window.SHLang && window.SHLang.isEn();
  var p = window.SHPack.phrase, html = '<div class="shape-a panel">';
  if (state.step === 1) {
    html += head(T("الموافقة", "Consent"))
      + '<div class="consent-grid">'
      + window.SHPack.clipCard(p("consent_aid")) + window.SHPack.clipCard(p("consent_interpreter"))
      + '</div>'
      + '<p class="notice">' + T("أداة مساعدة فقط — لا تحل محل مترجم بشري للموافقة الجراحية أو القانونية.", "Communication aid only — never replaces a qualified human interpreter for surgical or legal consent.") + '</p>'
      + '<div class="action-row"><button class="primary big" data-next>' + T("أوافق، ابدأ", "Agree & Start") + '</button>'
      + '<button class="danger big" data-interpreter>' + T("أطلب مترجمًا بشريًا", "Request Interpreter") + '</button></div>';
  } else if (state.step === 2) {
    html += head(T("لغة التواصل", "Language")) + '<div class="grid">'
      + [["esl", "hand", "لغة الإشارة المصرية", "Egyptian Sign Language"],
         ["arabic", "write", "نص عربي", "Arabic Text"],
         ["english", "write", "نص إنجليزي", "English Text"]]
        .map(function (o) {
          return '<button data-lang="' + o[0] + '" class="option-card lang-card'
            + (state.language === o[0] ? " selected" : "") + '" aria-pressed="' + (state.language === o[0]) + '">'
            + window.pictogramSVG(o[1], 68)
            + '<span class="opt-ar">' + T(o[2], o[3]) + '</span></button>';
        }).join("")
      + '</div><div class="action-row">' + backBtn() + '<button class="primary big" data-next>' + T("متابعة", "Continue") + '</button>'
      + interpreterBtn() + '</div>';
  } else if (state.step === 3) {
    var rf = redFlags();
    var rMap = isEn ? REGION_EN : REGION_AR;
    var mMap = isEn ? MOD_EN : MOD_AR;
    html += head(T("أين الألم؟", "Where is the pain?"))
      + '<div class="body-wrap"><div id="body-map"></div><div>'
      + '<p class="region-status" id="region-label">'
      + (state.region
          ? T("المكان: ", "Region: ") + rMap[state.region]
            + (state.modifiers.length ? " · " + state.modifiers.map(function (m) { return mMap[m]; }).join("، ") : " · " + T("اختر نوع الألم", "Select pain type"))
          : T("المس مكان الألم على الجسم", "Tap pain location on body map"))
      + '</p>'
      + (rf.length ? '<p class="redflag">' + T("علامة خطر: ", "Red flag: ") + rf.join(", ")
          + T(" — اطلب مترجمًا فورًا", " — escalate immediately") + '</p>' : "")
      + '<div class="action-row">' + backBtn() + '<button class="primary big" data-next ' + (state.region ? "" : "disabled")
      + '>' + T("متابعة", "Continue") + '</button>' + interpreterBtn() + '</div></div></div>';
  } else if (state.step === 4) {
    var q = QUESTIONS[state.qIndex], phrase = p(q.id), qp = "";
    var fLabels = isEn ? FACE_LABELS_EN : FACE_LABELS_AR;
    for (var qi = 0; qi < 8; qi++) qp += '<i class="' + (qi < state.qIndex ? "done" : qi === state.qIndex ? "now" : "") + '"></i>';
    html += head(T("سؤال " + (state.qIndex + 1) + " من ٨", "Question " + (state.qIndex + 1) + " of 8"))
      + '<div class="q-progress" aria-hidden="true">' + qp + '</div>'
      + window.SHPack.clipCard(phrase);
    if (q.faces) {
      html += '<div class="face-grid">';
      for (var i = 1; i <= 5; i++)
        html += '<button data-answer="' + i + '" class="face-card'
          + (state.answers[q.id] == i ? " selected" : "") + '" aria-label="' + T("شدة الألم " + i + " من ٥", "Pain " + i + " of 5") + '">'
          + window.painFaceSVG(i, 82)
          + '<span class="face-num">' + i + '/5</span>'
          + '<span class="face-label">' + fLabels[i - 1] + '</span></button>';
      html += '</div>';
    } else {
      html += '<div class="grid">' + q.options.map(function (o) {
        return '<button data-answer="' + o[0] + '" class="option-card'
          + (state.answers[q.id] === o[0] ? " selected" : "") + '">'
          + '<span class="opt-ar">' + T(o[1], o[2]) + '</span></button>';
      }).join("") + '</div>';
    }
    html += '<div class="action-row">'
      + (state.qIndex > 0 ? '<button type="button" data-qback>' + T("← السؤال السابق", "← Previous") + '</button>' : backBtn())
      + '<button type="button" data-qskip>' + T("تخطي السؤال", "Skip") + '</button>'
      + interpreterBtn() + '</div>';
  } else if (state.step === 5) {
    var s = window.SHStore.makeSummary(summaryFields());
    var acuity = computeAcuity(s);
    var sess = window.SHStore.getSession ? window.SHStore.getSession() : null;
    var sRtl = summaryLang ? summaryLang === "ar" : !isEn;
    function row(dt, dd) {
      return '<div class="summary-row"><dt>' + dt + '</dt><dd>' + dd + '</dd></div>';
    }
    var L = sRtl
      ? { t: "ملخص التمريض", c: "الشكوى", r: "المنطقة", m: "نوع الألم", sev: "الشدة", rf: "علامات خطر",
          al: "حساسية", med: "أدوية", comm: "التواصل", dur: "المدة", preg: "الحمل", surg: "عملية سابقة", none: "لا شيء" }
      : { t: "Nurse Summary", c: "Chief complaint", r: "Region", m: "Pain type", sev: "Severity",
          rf: "Red flags", al: "Allergies", med: "Medications", comm: "Communication",
          dur: "Duration", preg: "Pregnancy", surg: "Previous surgery", none: "None" };
    var colHtml = '<div class="summary-col" ' + (sRtl ? 'dir="rtl" lang="ar"' : 'dir="ltr" lang="en"') + '>'
      + '<div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem;flex-wrap:wrap;border-bottom:2px solid var(--teal-soft);padding-bottom:.5rem;margin-bottom:.3rem">'
      + '<h3 style="border:none;margin:0;padding:0">' + L.t + '</h3>'
      + '<button type="button" class="chip no-print" id="flip-summary-lang">' + (sRtl ? "View in English" : "عرض بالعربية") + '</button></div><dl>'
      + row(L.c, esc(s.chief_complaint_code))
      + row(L.r, esc((sRtl ? REGION_AR[s.region_code] : REGION_EN[s.region_code]) || s.region_code || "—"))
      + row(L.m, esc(s.modifiers.map(function (m) { return sRtl ? (MOD_AR[m] || m) : (MOD_EN[m] || m); }).join(", ") || "—"))
      + row(L.sev, s.severity ? window.painFaceSVG(s.severity, 42) + " " + s.severity + "/5" : "—")
      + row(L.rf, s.red_flags.length ? '<span style="color:var(--coral-dark)">' + esc(s.red_flags.join(", ")) + '</span>' : L.none)
      + row(L.al, esc(s.allergies.map(function (x) { return arCode(x, sRtl); }).join(", ") || "—"))
      + row(L.med, esc(s.medications.map(function (x) { return arCode(x, sRtl); }).join(", ") || "—"))
      + row(L.comm, esc(arCode(s.comm_preference, sRtl)))
      + row(L.dur, esc(arCode(s.duration, sRtl)))
      + row(L.preg, esc(arCode(s.pregnancy, sRtl)))
      + row(L.surg, esc(arCode(s.previous_surgery, sRtl)))
      + '</dl></div>';

    html += head(T("ملخص التمريض", "Nurse Summary"))
      + '<div class="nurse-handoff-banner"><span>' + T("سلّم التابلت للممرض الآن", "Hand Tablet to Triage Nurse") + '</span></div>'
      + '<div class="acuity-banner ' + acuity.cls + '"><span>' + (sRtl ? acuity.ar : acuity.en) + '</span></div>'
      + colHtml
      + '<div class="gahar-stamp"><div class="gahar-meta">'
      + '<span>GAHAR Audit: Consent YES</span>'
      + '<span>Zero PII</span>'
      + '<span>Session: ' + esc(s.session_id || "local") + '</span>'
      + '<span>Pack: ' + esc((sess && sess.pack_version) || "0.1.0-prototype") + '</span>'
      + '<span>' + esc((s.generated_at || "").slice(0, 19).replace("T", " ")) + 'Z</span>'
      + '</div><button type="button" class="primary no-print" id="copy-sbar-btn">' + T("نسخ SBAR للـ EMR", "Copy SBAR for EMR") + '</button></div>'
      + '<div class="action-row no-print">' + backBtn() + '<button onclick="window.print()">' + T("طباعة الملخص", "Print Summary") + '</button>'
      + '<button class="primary big" data-next>' + T("بطاقات الخروج", "Discharge Cards") + '</button>'
      + '<button class="danger" data-wipe>' + T("مسح الجلسة", "Wipe Session") + '</button>' + interpreterBtn() + '</div>';
  } else {
    html += head(T("الخروج", "Discharge"))
      + window.SHPack.clipCard(p("dis_meds")) + window.SHPack.clipCard(p("dis_return"))
      + '<div class="action-row no-print">' + backBtn() + '<button onclick="window.print()">' + T("طباعة البطاقات", "Print Cards") + '</button>'
      + '<button class="danger" data-wipe>' + T("مسح الجلسة", "Wipe Session") + '</button>' + interpreterBtn() + '</div>';
  }
  html += '</div>'; root.innerHTML = html;
  if (state.step === 3) {
    window.SHBody.renderBodyMap(root.querySelector("#body-map"), function (kind, val) {
      if (kind === "region") { state.region = val; window.SHStore.record("region", val); }
      else {
        var i = state.modifiers.indexOf(val);
        if (i > -1) state.modifiers.splice(i, 1); else state.modifiers.push(val);
        window.SHStore.record("modifiers", state.modifiers.join("+"));
      }
      render(root);
    }, { region: state.region, modifiers: state.modifiers });
  }
  root.querySelectorAll("[data-qback]").forEach(function (b) {
    b.addEventListener("click", function () { state.qIndex = Math.max(0, state.qIndex - 1); render(root); });
  });
  root.querySelectorAll("[data-qskip]").forEach(function (b) {
    b.addEventListener("click", function () { if (state.qIndex < 7) state.qIndex++; else state.step = 5; render(root); });
  });
  root.querySelectorAll("[data-prev]").forEach(function (b) {
    b.addEventListener("click", function () { state.step = Math.max(1, state.step - 1); render(root); });
  });
  root.querySelectorAll("[data-next]").forEach(function (b) {
    b.addEventListener("click", function () { state.step = Math.min(6, state.step + 1); render(root); });
  });
  root.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.language = b.dataset.lang; window.SHStore.record("language", state.language); render(root);
    });
  });
  root.querySelectorAll("[data-answer]").forEach(function (b) {
    b.addEventListener("click", function () {
      var q = QUESTIONS[state.qIndex]; state.answers[q.id] = b.dataset.answer;
      window.SHStore.record(q.id, b.dataset.answer);
      if (state.qIndex < 7) state.qIndex++; else state.step = 5;
      render(root);
    });
  });
  var flipBtn = root.querySelector("#flip-summary-lang");
  if (flipBtn) {
    flipBtn.addEventListener("click", function () {
      var curRtl = summaryLang ? summaryLang === "ar" : !(window.SHLang && window.SHLang.isEn());
      summaryLang = curRtl ? "en" : "ar";
      render(root);
    });
  }
  var sbarBtn = root.querySelector("#copy-sbar-btn");
  if (sbarBtn) {
    sbarBtn.addEventListener("click", function () {
      var sCur = window.SHStore.getSummary ? window.SHStore.getSummary() : summaryFields();
      var txt = buildSbarText(sCur, computeAcuity(sCur), window.SHStore.getSession ? window.SHStore.getSession() : null);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () {
          if (window.SHUI) window.SHUI.showToast(T("تم نسخ ملخص SBAR", "SBAR copied for EMR"), "ok");
        }).catch(function () {
          if (window.SHUI) window.SHUI.showToast(T("تعذّر النسخ — استخدم الطباعة", "Copy unavailable — use Print"), "warn");
        });
      } else if (window.SHUI) {
        window.SHUI.showToast(T("استخدم زر الطباعة", "Use Print"), "warn");
      }
    });
  }
  root.querySelectorAll("[data-wipe]").forEach(function (b) {
    b.addEventListener("click", function () {
      window.SHStore.wipeSession(); state = fresh(); summaryLang = null; window.SHStore.startSession(); render(root);
      if (window.SHUI) window.SHUI.showToast(T("تم مسح الجلسة — صفر بيانات", "Session wiped — zero PII"), "ok");
    });
  });
  root.querySelectorAll("[data-interpreter]").forEach(function (b) {
    b.addEventListener("click", function () {
      window.SHStore.record("interpreter_request", "REQUESTED");
      if (window.SHUI) window.SHUI.openInterpreterModal();
    });
  });
  var cd = root.querySelector("#idle-countdown");
  if (cd) {
    var tick = function () {
      var s = window.SHStore.idleSecondsLeft();
      cd.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    };
    tick(); clearInterval(countdownTimer); countdownTimer = setInterval(tick, 1000);
  }
}
function init(root) {
  state = fresh(); summaryLang = null;
  window.SHStore.startSession(window.SHPack.getPack() ? window.SHPack.getPack().version : null,
    function () { state = fresh(); render(root); });
  render(root);
}
window.SHShapeA = { init: init, render: render, redFlags: redFlags, QUESTIONS: QUESTIONS };
})();
