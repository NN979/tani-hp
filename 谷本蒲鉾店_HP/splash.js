/* 共通スタートページ制御: 約2.2秒で自動フェード / クリックで即スキップ / セッション1回 */
(function () {
  var splash = document.querySelector(".splash");
  if (!splash) return;
  var key = "tk_splash_" + (document.body.dataset.variant || "v");
  if (sessionStorage.getItem(key)) { splash.remove(); return; }

  var done = false;
  function dismiss() {
    if (done) return; done = true;
    sessionStorage.setItem(key, "1");
    splash.classList.add("is-hidden");
    setTimeout(function () { splash.remove(); }, 800);
  }
  var timer = setTimeout(dismiss, 2200);
  splash.addEventListener("click", function () { clearTimeout(timer); dismiss(); });

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    clearTimeout(timer); dismiss();
  }
})();
