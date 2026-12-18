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
function verify() {
  if (isFile()) {
    setBadge("وضع ملف محلي — يعمل كاملًا بدون إنترنت", true);
    return Promise.resolve(true);
  }
  if (!("serviceWorker" in navigator) || !("caches" in window)) {
    setBadge("المتصفح لا يدعم التخزين دون إنترنت — الورقة المطبوعة احتياطي", false);
    return Promise.resolve(false);
  }
  return caches.keys().then(function (keys) {
    var name = keys.filter(function (k) { return k.indexOf("signhealth-") === 0; })[0];
    if (!name) { setBadge("جارٍ الحفظ للعمل دون إنترنت…", false); return false; }
    return caches.open(name).then(function (c) { return c.keys(); }).then(function (reqs) {
      var ok = reqs.length >= 16 && !!navigator.serviceWorker.controller;
      setBadge(ok ? "جاهز دون إنترنت · OFFLINE READY (" + reqs.length + " ملفًا محفوظًا)"
                  : "جارٍ الحفظ للعمل دون إنترنت…", ok);
      return ok;
    });
  }).catch(function () {
    setBadge("تعذّر التحقق من الحفظ — الورقة المطبوعة احتياطي", false);
    return false;
  });
}
function init() {
  if (isFile()) { verify(); return; }
  setBadge("جارٍ الحفظ للعمل دون إنترنت…", false);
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
