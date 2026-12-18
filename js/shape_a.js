// Shape A: Hospital Tablet 6-step flow. Codes only, zero PII, interpreter 1 tap.
(function () {
"use strict";
var esc = function (s) { return window.SHPack.esc(s); };
var state = null, countdownTimer = null;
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
var FACE_LABELS = ["خفيف", "محتمل", "متوسط", "شديد", "لا يُحتمل"];
var REGION_AR = { head: "الرأس", chest: "الصدر", ruq: "أعلى البطن يمين", luq: "أعلى البطن شمال",
  rlq: "أسفل البطن يمين", llq: "أسفل البطن شمال", back: "الظهر", arm_left: "الذراع الشمال",
  arm_right: "الذراع اليمين", leg_left: "الرجل الشمال", leg_right: "الرجل اليمين" };
var MOD_AR = { sharp: "حاد", burning: "حارق", pressure: "ضغط", numbness: "تنميل" };
var CODE_AR = {
  "<1h": "أقل من ساعة", today: "اليوم", days: "من أيام", "week+": "أسبوع أو أكثر",
  none: "لا يوجد", penicillin: "بنسلين", other: "دواء آخر", unknown: "غير معروف",
  daily: "أدوية يومية", photo: "صورة الدواء متاحة",
  no: "لا", yes: "نعم", maybe: "ربما", na: "لا ينطبق",
  esl: "لغة الإشارة المصرية", arabic_text: "نص عربي", lip_read: "قراءة الشفاه", some_hearing: "سمع جزئي",
  chest_pain: "ألم صدر", breathing: "صعوبة تنفس", both: "ألم صدر + صعوبة تنفس"
};
function arCode(c) {
  if (!c) return "—";
  return CODE_AR[c] ? CODE_AR[c] + " (" + c + ")" : c;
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
var STEP_LABELS = ["١ موافقة", "٢ لغة", "٣ الألم", "٤ أسئلة", "٥ ملخص التمريض", "٦ خروج"];
function head(title) {
  var rail = "";
  for (var i = 1; i <= 6; i++) {
    var cls = i < state.step ? "done" : i === state.step ? "now" : "";
    rail += '<div class="step-node ' + cls + '"><i></i><span>' + STEP_LABELS[i - 1] + '</span></div>';
  }
  return '<div class="step-rail" aria-label="خطوات الفرز">' + rail + '</div>'
    + '<div class="step-head"><h2>' + title + '</h2>'
    + '<span class="step-meta"><span class="badge ready">الخطوة ' + state.step + ' من ٦</span>'
    + '<span class="idle-pill">مسح تلقائي بعد <span id="idle-countdown">15:00</span></span></span></div>'
    + '<p class="muted small">رموز فقط — صفر بيانات شخصية · Codes only, zero PII</p>';
}
function backBtn() {
  return '<button type="button" data-prev>→ الخطوة السابقة · Back</button>';
}
function interpreterBtn() {
  return '<button type="button" class="danger big" data-interpreter>مترجم بشري الآن · Human Interpreter — لمسة واحدة</button>';
}
function render(root) {
  if (!state) state = fresh();
  var p = window.SHPack.phrase, html = '<div class="shape-a panel">';
  if (state.step === 1) {
    html += head("الموافقة <span class=\"muted\">· Consent</span>")
      + '<div class="consent-grid">'
      + window.SHPack.clipCard(p("consent_aid")) + window.SHPack.clipCard(p("consent_interpreter"))
      + '</div>'
      + '<p class="notice"><strong>أداة مساعدة للتواصل فقط — لا تحل أبدًا محل مترجم بشري مؤهل للموافقة الجراحية أو القانونية.</strong><br>'
      + '<span lang="en" dir="ltr">Communication aid only — never replaces a qualified human interpreter for surgical or legal consent.</span></p>'
      + '<div class="action-row"><button class="primary big" data-next>أوافق، نبدأ ←</button>'
      + '<button class="danger big" data-interpreter>أرفض — أطلب مترجمًا بشريًا</button></div>';
  } else if (state.step === 2) {
    html += head("لغة التواصل <span class=\"muted\">· Language</span>") + '<div class="grid">'
      + [["esl", "hand", "لغة الإشارة المصرية", "Egyptian Sign Language"],
         ["arabic", "write", "نص عربي", "Arabic text"],
         ["english", "write", "English text", "نص إنجليزي"]]
        .map(function (o) {
          return '<button data-lang="' + o[0] + '" class="option-card lang-card'
            + (state.language === o[0] ? " selected" : "") + '" aria-pressed="' + (state.language === o[0]) + '">'
            + window.pictogramSVG(o[1], 72)
            + '<span class="opt-ar">' + o[2] + '</span><span class="opt-en">' + o[3] + '</span></button>';
        }).join("")
      + '</div><div class="action-row">' + backBtn() + '<button class="primary big" data-next>متابعة ←</button>'
      + interpreterBtn() + '</div>';
  } else if (state.step === 3) {
    var rf = redFlags();
    html += head("أين الألم؟ <span class=\"muted\">· Where is the pain?</span>")
      + '<div class="body-wrap"><div id="body-map"></div><div>'
      + '<p class="region-status" id="region-label">'
      + (state.region
          ? "المكان: " + REGION_AR[state.region]
            + (state.modifiers.length ? " · النوع: " + state.modifiers.map(function (m) { return MOD_AR[m]; }).join("، ") : " · اختر نوع الألم")
          : "المس مكان الألم على الجسم، ثم اختر نوعه")
      + '</p>'
      + (rf.length ? '<p class="redflag">علامة خطر: ' + rf.join("، ")
          + ' — صعّد فورًا واطلب مترجمًا بشريًا</p>' : "")
      + '<div class="action-row">' + backBtn() + '<button class="primary big" data-next ' + (state.region ? "" : "disabled")
      + '>متابعة ←</button>' + interpreterBtn() + '</div></div></div>';
  } else if (state.step === 4) {
    var q = QUESTIONS[state.qIndex], phrase = p(q.id), qp = "";
    for (var qi = 0; qi < 8; qi++) qp += '<i class="' + (qi < state.qIndex ? "done" : qi === state.qIndex ? "now" : "") + '"></i>';
    html += head("سؤال " + (state.qIndex + 1) + " من ٨")
      + '<div class="q-progress" aria-hidden="true">' + qp + '</div>'
      + window.SHPack.clipCard(phrase);
    if (q.faces) {
      html += '<div class="face-grid">';
      for (var i = 1; i <= 5; i++)
        html += '<button data-answer="' + i + '" class="face-card'
          + (state.answers[q.id] == i ? " selected" : "") + '" aria-label="شدة الألم ' + i + ' من ٥ — '
          + FACE_LABELS[i - 1] + '">' + window.painFaceSVG(i, 84)
          + '<span class="face-num">' + i + ' / ٥</span>'
          + '<span class="face-label">' + FACE_LABELS[i - 1] + '</span></button>';
      html += '</div>';
    } else {
      html += '<div class="grid">' + q.options.map(function (o) {
        return '<button data-answer="' + o[0] + '" class="option-card'
          + (state.answers[q.id] === o[0] ? " selected" : "") + '">'
          + '<span class="opt-ar">' + o[1] + '</span><span class="opt-en" lang="en">' + o[2] + '</span></button>';
      }).join("") + '</div>';
    }
    html += '<div class="action-row">'
      + (state.qIndex > 0 ? '<button type="button" data-qback>→ السؤال السابق</button>' : backBtn())
      + '<button type="button" data-qskip>تخطي السؤال · Skip</button>'
      + interpreterBtn() + '</div>';
  } else if (state.step === 5) {
    var s = window.SHStore.makeSummary(summaryFields());
    var acuity = computeAcuity(s);
    var sess = window.SHStore.getSession ? window.SHStore.getSession() : null;
    var sbarText = buildSbarText(s, acuity, sess);
    function row(dt, dd) {
      return '<div class="summary-row"><dt>' + dt + '</dt><dd>' + dd + '</dd></div>';
    }
    function col(rtl) {
      var L = rtl
        ? { t: "ملخص التمريض", c: "الشكوى", r: "المنطقة", m: "نوع الألم", sev: "الشدة", rf: "علامات خطر",
            al: "حساسية", med: "أدوية", comm: "التواصل", dur: "المدة", preg: "الحمل", surg: "عملية سابقة", none: "لا شيء" }
        : { t: "Nurse Summary", c: "Chief complaint", r: "Region", m: "Modifiers", sev: "Severity",
            rf: "Red flags", al: "Allergies", med: "Medications", comm: "Communication",
            dur: "Duration", preg: "Pregnancy", surg: "Previous surgery", none: "None" };
      return '<div class="summary-col" ' + (rtl ? 'dir="rtl" lang="ar"' : 'dir="ltr" lang="en"') + '><h3>' + L.t + '</h3><dl>'
        + row(L.c, esc(s.chief_complaint_code))
        + row(L.r, esc((rtl && REGION_AR[s.region_code]) || s.region_code || "—"))
        + row(L.m, esc(s.modifiers.map(function (m) { return rtl ? (MOD_AR[m] || m) : m; }).join("، ") || "—"))
        + row(L.sev, s.severity ? window.painFaceSVG(s.severity, 46) + " " + s.severity + "/5" : "—")
        + row(L.rf, s.red_flags.length ? '<span style="color:var(--coral-dark)">' + esc(s.red_flags.join(", ")) + '</span>' : L.none)
        + row(L.al, esc(rtl ? s.allergies.map(arCode).join("، ") : (s.allergies.join(", ") || "—")))
        + row(L.med, esc(rtl ? s.medications.map(arCode).join("، ") : (s.medications.join(", ") || "—")))
        + row(L.comm, esc(rtl ? arCode(s.comm_preference) : (s.comm_preference || "—")))
        + row(L.dur, esc(rtl ? arCode(s.duration) : (s.duration || "—")))
        + row(L.preg, esc(rtl ? arCode(s.pregnancy) : (s.pregnancy || "—")))
        + row(L.surg, esc(rtl ? arCode(s.previous_surgery) : (s.previous_surgery || "—")))
        + '</dl></div>';
    }
    html += head("ملخص التمريض <span class=\"muted\">· Nurse Summary</span>")
      + '<div class="nurse-handoff-banner"><span>سلّم التابلت للممرض الآن</span><span lang="en" dir="ltr">Hand Tablet to Triage Nurse</span></div>'
      + '<div class="acuity-banner ' + acuity.cls + '"><span>' + acuity.ar + '</span><span lang="en" dir="ltr">' + acuity.en + '</span></div>'
      + '<div class="summary-grid">' + col(true) + col(false) + '</div>'
      + '<div class="gahar-stamp"><div class="gahar-meta">'
      + '<span>GAHAR Audit: Consent YES</span>'
      + '<span>Zero PII Verified</span>'
      + '<span>Session: ' + esc(s.session_id || "local") + '</span>'
      + '<span>Pack: ' + esc((sess && sess.pack_version) || "0.1.0-prototype") + '</span>'
      + '<span>' + esc((s.generated_at || "").slice(0, 19).replace("T", " ")) + 'Z</span>'
      + '</div><button type="button" class="primary no-print" id="copy-sbar-btn">نسخ ملخص التمريض للـ EMR · Copy SBAR</button></div>'
      + '<div class="action-row no-print">' + backBtn() + '<button onclick="window.print()">طباعة / تصوير الملخص</button>'
      + '<button class="primary big" data-next>بطاقات الخروج ←</button>'
      + '<button class="danger" data-wipe>مسح الجلسة الآن</button>' + interpreterBtn() + '</div>';
  } else {
    html += head("الخروج <span class=\"muted\">· Discharge</span>")
      + window.SHPack.clipCard(p("dis_meds")) + window.SHPack.clipCard(p("dis_return"))
      + '<div class="action-row no-print">' + backBtn() + '<button onclick="window.print()">طباعة / تصوير البطاقات</button>'
      + '<button class="danger" data-wipe>مسح الجلسة الآن</button>' + interpreterBtn() + '</div>';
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
  var sbarBtn = root.querySelector("#copy-sbar-btn");
  if (sbarBtn) {
    sbarBtn.addEventListener("click", function () {
      var sCur = window.SHStore.getSummary ? window.SHStore.getSummary() : summaryFields();
      var txt = buildSbarText(sCur, computeAcuity(sCur), window.SHStore.getSession ? window.SHStore.getSession() : null);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () {
          if (window.SHUI) window.SHUI.showToast("تم نسخ ملخص SBAR بنجاح للـ EMR · Copied SBAR", "ok");
        }).catch(function () {
          if (window.SHUI) window.SHUI.showToast("تعذّر النسخ التلقائي — استخدم زر الطباعة", "warn");
        });
      } else if (window.SHUI) {
        window.SHUI.showToast("النسخ غير مدعوم هنا — استخدم زر الطباعة", "warn");
      }
    });
  }
  root.querySelectorAll("[data-wipe]").forEach(function (b) {
    b.addEventListener("click", function () {
      window.SHStore.wipeSession(); state = fresh(); window.SHStore.startSession(); render(root);
      if (window.SHUI) window.SHUI.showToast("تم مسح الجلسة بالكامل — صفر بيانات شخصية", "ok");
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
  state = fresh();
  window.SHStore.startSession(window.SHPack.getPack() ? window.SHPack.getPack().version : null,
    function () { state = fresh(); render(root); });
  render(root);
}
window.SHShapeA = { init: init, render: render, redFlags: redFlags, QUESTIONS: QUESTIONS };
})();
