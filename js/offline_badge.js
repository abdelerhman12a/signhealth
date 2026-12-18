// Offline badge. Service workers need http(s); on file:// we degrade
// gracefully — the app still works fully from the embedded pack, so the
// badge says that in plain Arabic instead of raising a scary fallback.
(function () {
"use strict";
function setBadge(text, ready) {
  document.querySelectorAll("#offline-badge,.offline-badge").forEach(function (el) {
    el.textContent = text; el.classList.toggle("ready", !!ready);
  });
}
function isFile() { return location.protocol === "file:"; }
function T(ar, en) { return window.SHLang ? window.SHLang.t(ar, en) : ar; }
function verify() {
  if (isFile()) {
    setBadge(T("ملف محلي — أوفلاين", "Local file — Offline"), true);
    return Promise.resolve(true);
  }
  if (!("serviceWorker" in navigator) || !("caches" in window)) {
    setBadge(T("بدون دعم كاش — الورقة بديل", "No cache — Use Print"), false);
    return Promise.resolve(false);
  }
  return caches.keys().then(function (keys) {
    var name = keys.filter(function (k) { return k.indexOf("signhealth-") === 0; })[0];
    if (!name) { setBadge(T("جارٍ الحفظ…", "Caching…"), false); return false; }
    return caches.open(name).then(function (c) { return c.keys(); }).then(function (reqs) {
      var ok = reqs.length >= 16 && !!navigator.serviceWorker.controller;
      setBadge(ok ? T("جاهز أوفلاين (" + reqs.length + ")", "Offline Ready (" + reqs.length + ")")
                  : T("جارٍ الحفظ…", "Caching…"), ok);
      return ok;
    });
  }).catch(function () {
    setBadge(T("تعذّر الحفظ — الورقة بديل", "Cache error — Use Print"), false);
    return false;
  });
}
function init() {
  if (isFile()) { verify(); return; }
  setBadge(T("جارٍ الحفظ…", "Caching…"), false);
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(function () {
      return navigator.serviceWorker.ready;
    }).then(function () { setTimeout(verify, 400); })
    .catch(function () {
      setBadge("تعذّر تفعيل الحفظ دون إنترنت — الورقة المطبوعة احتياطي", false);
    });
    navigator.serviceWorker.addEventListener("controllerchange", verify);
  } else { verify(); }
  window.addEventListener("online", verify);
  window.addEventListener("offline", verify);
}
window.SHOffline = { init: init, verify: verify };
})();
